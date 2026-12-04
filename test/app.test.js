import test from "node:test";
import assert from "node:assert/strict";
import createApp from "../src/app.js";
import createStorage from "../src/storage.js";
import Todo from "../src/todo.js";
import { describeDue } from "../src/dates.js";

// A stand-in for localStorage: same two methods, backed by a Map.
function fakeStore(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    map,
  };
}
const KEY = "todo-list.v1";
const fresh = (store = fakeStore()) => ({ store, app: createApp(createStorage(store)) });

test("first run creates a default project and saves it", () => {
  const { store, app } = fresh();
  assert.deepEqual(
    app.getProjects().map((p) => p.name),
    ["Inbox"],
  );
  assert.equal(JSON.parse(store.map.get(KEY))[0].name, "Inbox");
});

test("bad saved data does not crash the app", () => {
  for (const bad of [
    "not json",
    "{}",
    "[]",
    "null",
    '[{"name":""}]',
    '[{"name":"ok","todos":[{"title":""}]}]',
    "42",
  ]) {
    const { app } = fresh(fakeStore({ [KEY]: bad }));
    assert.deepEqual(
      app.getProjects().map((p) => p.name),
      ["Inbox"],
      bad,
    );
  }
});

test("a store that throws does not crash the app", () => {
  const broken = {
    getItem() {
      throw new Error("blocked");
    },
    setItem() {
      throw new Error("full");
    },
  };
  const app = createApp(createStorage(broken));
  const todo = app.addTodo(app.getDefaultProject().id, { title: "Still works" });
  assert.equal(app.getDefaultProject().getTodo(todo.id).title, "Still works");
});

test("every change is saved, and a second app loads it all back", () => {
  const { store, app } = fresh();
  const inbox = app.getDefaultProject();
  const braai = app.addProject("Braai");
  const wood = app.addTodo(braai.id, {
    title: "Buy wood",
    dueDate: "2026-12-24",
    priority: "high",
    description: "Two bags",
    notes: "kameeldoring",
  });
  const salt = app.addTodo(inbox.id, { title: "Buy salt" });
  app.toggleTodo(inbox.id, salt.id);
  app.updateTodo(braai.id, wood.id, { priority: "low" });

  const again = createApp(createStorage(store));
  assert.deepEqual(
    again.getProjects().map((p) => p.name),
    ["Inbox", "Braai"],
  );
  const loaded = again.getProject(braai.id).getTodo(wood.id);
  assert.equal(loaded instanceof Todo, true);
  assert.deepEqual(
    [loaded.title, loaded.dueDate, loaded.priority, loaded.description, loaded.notes, loaded.done],
    ["Buy wood", "2026-12-24", "low", "Two bags", "kameeldoring", false],
  );
  assert.equal(again.getDefaultProject().getTodo(salt.id).done, true);
  again.toggleTodo(inbox.id, salt.id); // methods are back
  assert.equal(again.getDefaultProject().getTodo(salt.id).done, false);
});

test("deleting a todo and a project", () => {
  const { store, app } = fresh();
  const inbox = app.getDefaultProject();
  const other = app.addProject("Other");
  const todo = app.addTodo(other.id, { title: "x" });
  assert.equal(app.deleteTodo(other.id, todo.id), true);
  assert.equal(app.deleteTodo(other.id, todo.id), false);
  assert.equal(app.deleteProject(inbox.id), false, "the default project stays");
  assert.equal(app.deleteProject(other.id), true);
  assert.equal(app.deleteProject("nope"), false);
  assert.equal(JSON.parse(store.map.get(KEY)).length, 1);
});

test("moving a todo between projects keeps the same todo", () => {
  const { app } = fresh();
  const inbox = app.getDefaultProject();
  const other = app.addProject("Other");
  const todo = app.addTodo(inbox.id, { title: "Move me" });
  assert.equal(app.moveTodo(todo.id, inbox.id, other.id), true);
  assert.equal(inbox.todos.length, 0);
  assert.equal(other.getTodo(todo.id), todo);
  assert.equal(app.moveTodo(todo.id, other.id, other.id), false);
  assert.throws(() => app.moveTodo(todo.id, other.id, "nope"), /No such project/);
  assert.equal(other.getTodo(todo.id), todo, "a bad target does not lose the todo");
});

test("a refused change is not saved and unknown ids throw", () => {
  const { store, app } = fresh();
  const inbox = app.getDefaultProject();
  const todo = app.addTodo(inbox.id, { title: "Keep" });
  const before = store.map.get(KEY);
  assert.throws(() => app.updateTodo(inbox.id, todo.id, { title: " " }), /title/);
  assert.throws(() => app.addTodo(inbox.id, { title: "" }), /title/);
  assert.throws(() => app.addProject("  "), /name/);
  assert.throws(() => app.toggleTodo(inbox.id, "nope"), /No such todo/);
  assert.throws(() => app.addTodo("nope", { title: "x" }), /No such project/);
  assert.equal(store.map.get(KEY), before);
});

test("getProjects hands out a copy of the list", () => {
  const { app } = fresh();
  app.getProjects().length = 0;
  assert.equal(app.getProjects().length, 1);
});

test("due dates are described in words", () => {
  const today = new Date(2026, 11, 4, 15, 30); // 4 December 2026, mid afternoon
  const say = (date) => describeDue(date, today);
  assert.deepEqual(say(""), { label: "No due date", overdue: false });
  assert.deepEqual(say("2026-12-04"), { label: "Due today", overdue: false });
  assert.deepEqual(say("2026-12-05"), { label: "Due tomorrow", overdue: false });
  assert.deepEqual(say("2026-12-03"), { label: "Overdue by 1 day", overdue: true });
  assert.deepEqual(say("2026-11-24"), { label: "Overdue by 10 days", overdue: true });
  assert.deepEqual(say("2026-12-24"), { label: "Due Thu 24 Dec 2026", overdue: false });
});

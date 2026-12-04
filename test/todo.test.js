import test from "node:test";
import assert from "node:assert/strict";
import Todo from "../src/todo.js";
import Project from "../src/project.js";

test("a todo gets defaults and a unique id", () => {
  const a = new Todo({ title: "  Buy wood  " });
  const b = new Todo({ title: "Buy firelighters" });
  assert.equal(a.title, "Buy wood");
  assert.deepEqual(
    [a.description, a.dueDate, a.priority, a.notes, a.done],
    ["", "", "medium", "", false],
  );
  assert.notEqual(a.id, b.id);
});

test("a todo refuses a blank title, an unknown priority and a malformed date", () => {
  assert.throws(() => new Todo({ title: "   " }), /title/);
  assert.throws(() => new Todo({}), /title/);
  assert.throws(() => new Todo({ title: "x", priority: "urgent" }), /Priority/);
  assert.throws(() => new Todo({ title: "x", dueDate: "24/12/2026" }), /Due date/);
});

test("update changes only what it is given and never the id", () => {
  const todo = new Todo({ title: "Marinate chops", priority: "low" });
  const { id } = todo;
  todo.update({ priority: "high", dueDate: "2026-12-24", id: "hacked", extra: 1 });
  assert.deepEqual(
    [todo.title, todo.priority, todo.dueDate, todo.id],
    ["Marinate chops", "high", "2026-12-24", id],
  );
  assert.equal("extra" in todo, false);
});

test("a failed update changes nothing", () => {
  const todo = new Todo({ title: "Keep me", priority: "low" });
  assert.throws(() => todo.update({ priority: "high", title: "" }));
  assert.deepEqual([todo.title, todo.priority], ["Keep me", "low"]);
});

test("toggleDone flips done", () => {
  const todo = new Todo({ title: "x" });
  todo.toggleDone();
  assert.equal(todo.done, true);
  todo.toggleDone();
  assert.equal(todo.done, false);
});

test("a project adds, finds and removes todos", () => {
  const project = new Project({ name: " Braai " });
  const wood = project.addTodo({ title: "Buy wood" });
  const salt = project.addTodo({ title: "Buy salt" });
  assert.equal(project.name, "Braai");
  assert.equal(wood instanceof Todo, true);
  assert.equal(project.getTodo(salt.id), salt);
  assert.equal(project.removeTodo(wood.id), wood);
  assert.equal(project.removeTodo("nope"), null);
  assert.deepEqual(project.todos, [salt]);
  assert.throws(() => new Project({ name: "" }), /name/);
});

test("openCount ignores finished todos", () => {
  const project = new Project({ name: "p" });
  project.addTodo({ title: "a" }).toggleDone();
  project.addTodo({ title: "b" });
  assert.equal(project.openCount, 1);
});

test("a project survives JSON and its todos get their methods back", () => {
  const project = new Project({ name: "Braai" });
  project.addTodo({
    title: "Buy wood",
    dueDate: "2026-12-24",
    priority: "high",
    notes: "kameeldoring",
  });
  const revived = new Project(JSON.parse(JSON.stringify(project)));
  assert.deepEqual(JSON.parse(JSON.stringify(revived)), JSON.parse(JSON.stringify(project)));
  assert.equal(revived.todos[0] instanceof Todo, true);
  revived.todos[0].toggleDone();
  assert.equal(revived.todos[0].done, true);
});

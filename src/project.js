// A named list of todos. No page code in this file.
import Todo from "./todo.js";

export default class Project {
  constructor({ id = crypto.randomUUID(), name, todos = [] }) {
    const trimmed = String(name ?? "").trim();
    if (trimmed === "") throw new Error("A project needs a name");
    this.id = id;
    this.name = trimmed;
    // Plain objects (from storage) are turned into real Todos here,
    // which is how they get their methods back after JSON.
    this.todos = todos.map((todo) => (todo instanceof Todo ? todo : new Todo(todo)));
  }

  addTodo(data) {
    const todo = data instanceof Todo ? data : new Todo(data);
    this.todos.push(todo);
    return todo;
  }

  getTodo(todoId) {
    return this.todos.find((todo) => todo.id === todoId) ?? null;
  }

  // Takes the todo out of the list and hands it back, or null if it was not here.
  removeTodo(todoId) {
    const index = this.todos.findIndex((todo) => todo.id === todoId);
    if (index === -1) return null;
    return this.todos.splice(index, 1)[0];
  }

  get openCount() {
    return this.todos.filter((todo) => !todo.done).length;
  }
}

// One todo item. No page code in this file.

export const PRIORITIES = ["low", "medium", "high"];

// The only fields update() is allowed to change. The id is never one of them.
const EDITABLE = ["title", "description", "dueDate", "priority", "notes", "done"];

function clean(changes) {
  const result = {};
  for (const key of EDITABLE) {
    if (changes[key] !== undefined) result[key] = changes[key];
  }
  if (result.title !== undefined) {
    result.title = String(result.title).trim();
    if (result.title === "") throw new Error("A todo needs a title");
  }
  if (result.priority !== undefined && !PRIORITIES.includes(result.priority)) {
    throw new Error(`Priority must be one of: ${PRIORITIES.join(", ")}`);
  }
  // A due date is the text a date input gives, like "2026-12-24", or "" for none.
  // Keeping it as text means it survives a trip through JSON unchanged.
  if (
    result.dueDate !== undefined &&
    result.dueDate !== "" &&
    !/^\d{4}-\d{2}-\d{2}$/.test(result.dueDate)
  ) {
    throw new Error("Due date must look like 2026-12-24");
  }
  return result;
}

export default class Todo {
  // Takes one object, so a new todo and one read back from storage
  // are built the same way: new Todo(data).
  constructor({
    id = crypto.randomUUID(),
    title,
    description = "",
    dueDate = "",
    priority = "medium",
    notes = "",
    done = false,
  }) {
    this.id = id;
    Object.assign(
      this,
      clean({ title: title ?? "", description, dueDate, priority, notes, done: Boolean(done) }),
    );
  }

  toggleDone() {
    this.done = !this.done;
  }

  update(changes) {
    Object.assign(this, clean(changes));
  }
}

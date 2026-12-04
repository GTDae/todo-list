// Everything that touches the page. This file never changes a todo itself.
// It asks the app to make a change, then redraws from what the app now holds.
import { describeDue } from "./dates.js";

function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export default function createDisplay(app) {
  const projectList = document.querySelector("#projects");
  const projectForm = document.querySelector("#project-form");
  const projectTitle = document.querySelector("#project-title");
  const deleteProjectButton = document.querySelector("#delete-project");
  const todoList = document.querySelector("#todos");
  const emptyMessage = document.querySelector("#empty");
  const dialog = document.querySelector("#todo-dialog");
  const dialogTitle = document.querySelector("#dialog-title");
  const todoForm = document.querySelector("#todo-form");
  const projectSelect = document.querySelector("#todo-project");

  // The two things the page remembers that are not data:
  // which project is showing, and which todo (if any) is open in the dialog.
  let currentProjectId = app.getDefaultProject().id;
  let editingTodoId = null;

  const currentProject = () => app.getProject(currentProjectId) ?? app.getDefaultProject();

  // ---------- Drawing ----------

  const renderProjects = () => {
    const items = app.getProjects().map((project) => {
      const item = element("li");
      const button = element("button", "", "project");
      button.type = "button";
      button.dataset.projectId = project.id;
      button.append(
        element("span", project.name),
        element("span", String(project.openCount), "count"),
      );
      if (project.id === currentProject().id) {
        button.classList.add("current");
        button.setAttribute("aria-current", "true");
      }
      item.append(button);
      return item;
    });
    projectList.replaceChildren(...items);
  };

  const createTodoItem = (todo) => {
    const item = element("li", "", `todo priority-${todo.priority}`);
    item.dataset.todoId = todo.id;
    if (todo.done) item.classList.add("done");

    const checkbox = element("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.dataset.action = "toggle";
    checkbox.setAttribute("aria-label", `Done: ${todo.title}`);

    // The title is a button: pressing it opens the todo to see and edit everything.
    const open = element("button", "", "open");
    open.type = "button";
    open.dataset.action = "open";
    const due = describeDue(todo.dueDate);
    open.append(
      element("span", todo.title, "title"),
      element("span", due.label, due.overdue && !todo.done ? "due overdue" : "due"),
    );

    const remove = element("button", "Delete", "quiet");
    remove.type = "button";
    remove.dataset.action = "delete";
    remove.setAttribute("aria-label", `Delete: ${todo.title}`);

    item.append(checkbox, open, element("span", todo.priority, "badge"), remove);
    return item;
  };

  const renderTodos = () => {
    const project = currentProject();
    projectTitle.textContent = project.name;
    deleteProjectButton.hidden = project.id === app.getDefaultProject().id;
    // Unfinished todos first. The order inside each group stays as added.
    const sorted = [...project.todos].sort((a, b) => Number(a.done) - Number(b.done));
    todoList.replaceChildren(...sorted.map(createTodoItem));
    emptyMessage.hidden = project.todos.length > 0;
  };

  const render = () => {
    renderProjects();
    renderTodos();
  };

  // ---------- The dialog: one form for a new todo and for editing ----------

  const openDialog = (todo = null) => {
    editingTodoId = todo?.id ?? null;
    dialogTitle.textContent = todo ? "Edit todo" : "New todo";
    todoForm.reset();

    const options = app.getProjects().map((project) => {
      const option = element("option", project.name);
      option.value = project.id;
      return option;
    });
    projectSelect.replaceChildren(...options);
    projectSelect.value = currentProject().id;

    if (todo) {
      for (const field of ["title", "description", "dueDate", "priority", "notes"]) {
        todoForm.elements[field].value = todo[field];
      }
    }
    dialog.showModal();
  };

  // ---------- Listening ----------

  projectList.addEventListener("click", (event) => {
    const button = event.target.closest(".project");
    if (!button) return;
    currentProjectId = button.dataset.projectId;
    render();
  });

  projectForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = new FormData(projectForm).get("name").trim();
    if (name === "") return;
    currentProjectId = app.addProject(name).id;
    projectForm.reset();
    render();
  });

  deleteProjectButton.addEventListener("click", () => {
    const project = currentProject();
    const count = project.todos.length;
    const question =
      count === 0
        ? `Delete the project "${project.name}"?`
        : `Delete the project "${project.name}" and the ${count} todo${count === 1 ? "" : "s"} in it?`;
    if (!window.confirm(question)) return;
    app.deleteProject(project.id);
    currentProjectId = app.getDefaultProject().id;
    render();
  });

  document.querySelector("#new-todo").addEventListener("click", () => openDialog());
  document.querySelector("#cancel-todo").addEventListener("click", () => dialog.close());

  // One listener for every checkbox, title and delete button in the list.
  todoList.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    const todoId = event.target.closest(".todo")?.dataset.todoId;
    if (!action || !todoId) return;
    const project = currentProject();

    if (action === "toggle") app.toggleTodo(project.id, todoId);
    if (action === "delete") app.deleteTodo(project.id, todoId);
    if (action === "open") {
      openDialog(project.getTodo(todoId));
      return;
    }
    render();
  });

  todoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const { projectId, ...fields } = Object.fromEntries(new FormData(todoForm));
    if (fields.title.trim() === "") return;

    if (editingTodoId === null) {
      app.addTodo(projectId, fields);
    } else {
      app.updateTodo(currentProject().id, editingTodoId, fields);
      app.moveTodo(editingTodoId, currentProject().id, projectId); // does nothing when the project is unchanged
    }
    dialog.close();
    render();
  });

  return { render };
}

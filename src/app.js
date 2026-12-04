// The application logic: every change a user can make to their projects and
// todos. No page code in this file. The display calls these functions and
// then redraws, and every change is saved before the function returns.
import Project from "./project.js";

const DEFAULT_NAME = "Inbox";

export default function createApp(storage) {
  let projects = [];

  const save = () => storage.save(projects);

  // Saved data that cannot be turned back into projects is thrown away
  // as a whole, so the app starts clean instead of crashing.
  const start = () => {
    try {
      projects = (storage.load() ?? []).map((data) => new Project(data));
    } catch {
      projects = [];
    }
    if (projects.length === 0) {
      projects = [new Project({ name: DEFAULT_NAME })];
      save();
    }
  };

  const getProjects = () => [...projects];
  const getProject = (projectId) => projects.find((project) => project.id === projectId) ?? null;
  // The first project is the default one. New todos land there unless told otherwise.
  const getDefaultProject = () => projects[0];

  const need = (projectId) => {
    const project = getProject(projectId);
    if (!project) throw new Error("No such project");
    return project;
  };

  const needTodo = (projectId, todoId) => {
    const todo = need(projectId).getTodo(todoId);
    if (!todo) throw new Error("No such todo");
    return todo;
  };

  const addProject = (name) => {
    const project = new Project({ name });
    projects.push(project);
    save();
    return project;
  };

  // The default project cannot be deleted, so there is always somewhere for a todo to go.
  const deleteProject = (projectId) => {
    if (projectId === getDefaultProject().id) return false;
    const index = projects.findIndex((project) => project.id === projectId);
    if (index === -1) return false;
    projects.splice(index, 1);
    save();
    return true;
  };

  const addTodo = (projectId, data) => {
    const todo = need(projectId).addTodo(data);
    save();
    return todo;
  };

  const updateTodo = (projectId, todoId, changes) => {
    const todo = needTodo(projectId, todoId);
    todo.update(changes);
    save();
    return todo;
  };

  const toggleTodo = (projectId, todoId) => {
    const todo = needTodo(projectId, todoId);
    todo.toggleDone();
    save();
    return todo;
  };

  const deleteTodo = (projectId, todoId) => {
    const removed = need(projectId).removeTodo(todoId) !== null;
    if (removed) save();
    return removed;
  };

  const moveTodo = (todoId, fromProjectId, toProjectId) => {
    if (fromProjectId === toProjectId) return false;
    const target = need(toProjectId); // checked first, so a bad target cannot lose the todo
    const todo = need(fromProjectId).removeTodo(todoId);
    if (!todo) return false;
    target.addTodo(todo);
    save();
    return true;
  };

  start();

  return {
    getProjects,
    getProject,
    getDefaultProject,
    addProject,
    deleteProject,
    addTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    moveTodo,
  };
}

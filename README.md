# todo-list

The Todo List project from [The Odin Project](https://www.theodinproject.com/lessons/node-path-javascript-todo-list), JavaScript course. Todos grouped into projects, saved in the browser.

![The todo list with its projects and tasks](docs/screenshot.jpg)

**Live:** https://gtdae.github.io/todo-list/

## What it does

- A default project, Inbox, that is always there. Add more projects and delete them again.
- Each todo has a title, description, due date, priority and notes.
- The list shows each todo's title, its due date in words (Due today, Overdue by 3 days) and its priority as both a colour and a word.
- Press a todo's title to open it, see everything and edit it, including moving it to another project.
- Tick a todo off, or delete it.
- Everything is saved to `localStorage`, so it is still there after a reload. On this computer and this browser only.

## How it is put together

The brief's main rule is to keep the application logic away from the page code. Three layers, each handed the one below it in `src/index.js`:

| File                            | Knows about                                                           | Touches the page? |
| ------------------------------- | --------------------------------------------------------------------- | ----------------- |
| `src/todo.js`, `src/project.js` | What a todo and a project are, and what counts as valid               | No                |
| `src/storage.js`                | `localStorage` and JSON                                               | No                |
| `src/app.js`                    | Every change a user can make. Saves after each one                    | No                |
| `src/dates.js`                  | Turning a due date into words, with [date-fns](https://date-fns.org/) | No                |
| `src/display.js`                | The page. Asks `app` for a change, then redraws                       | Yes, the only one |

Two details worth knowing:

- **JSON cannot store methods.** What comes back from `localStorage` is plain objects. `Project`'s constructor passes each one through `new Todo(...)`, which is how `toggleDone` and `update` come back.
- **Storage is passed in, not reached for.** `createStorage(window.localStorage)` in the browser, a small fake in the tests. Missing data, broken data and a browser that blocks storage are all handled, and the app starts with an empty Inbox instead of crashing.

## Running it

```
npm install
npm test         # 17 tests of the logic, no browser needed
npm run dev      # dev server on http://localhost:8080
npm run build    # production build into dist
npm run lint     # ESLint: looks for likely mistakes
npm run format   # Prettier: rewrites every file in one consistent layout
```

Deployed the same way as the Restaurant Page: `dist` is pushed to a `gh-pages` branch with `git subtree`.

## Checked

17 tests with Node's built-in test runner cover the logic. The production build was then driven in headless Chrome: add, edit, move between projects, complete, delete, a title containing HTML shown as plain text, and a reload that brought everything back.

Not built: the optional checklist inside a todo, and sorting or filtering by date.

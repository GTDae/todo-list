import "./styles.css";
import createStorage from "./storage.js";
import createApp from "./app.js";
import createDisplay from "./display.js";

// The three layers are joined here and nowhere else.
// storage knows localStorage, app knows the rules, display knows the page.
const app = createApp(createStorage(window.localStorage));
createDisplay(app).render();

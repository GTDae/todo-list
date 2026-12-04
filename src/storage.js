// Saving and loading. The only file that knows localStorage exists.
//
// The store is passed in instead of being reached for. In the browser it is
// localStorage. In the tests it is a small fake object with the same two
// methods, so the tests need no browser.

export default function createStorage(store, key = "todo-list.v1") {
  // Returns the saved array of projects as plain data, or null when there is
  // nothing saved or what is saved cannot be used. It never throws.
  const load = () => {
    try {
      const data = JSON.parse(store.getItem(key));
      return Array.isArray(data) && data.length > 0 ? data : null;
    } catch {
      return null;
    }
  };

  // Returns false when the save failed (storage full or switched off),
  // so the app keeps working and simply does not remember.
  const save = (projects) => {
    try {
      store.setItem(key, JSON.stringify(projects));
      return true;
    } catch {
      return false;
    }
  };

  return { load, save };
}

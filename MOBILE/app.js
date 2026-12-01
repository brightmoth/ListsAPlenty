const STORAGE_KEY = "listsaplenty.mobile.test.lists";

const storageMessage = document.querySelector("#storage-message");
const listsScreen = document.querySelector("#lists-screen");
const detailScreen = document.querySelector("#detail-screen");
const listForm = document.querySelector("#create-list-form");
const listNameInput = document.querySelector("#list-name");
const listList = document.querySelector("#list-list");
const backButton = document.querySelector("#back-button");
const activeListName = document.querySelector("#active-list-name");
const itemCount = document.querySelector("#item-count");
const removeListButton = document.querySelector("#remove-list");
const itemForm = document.querySelector("#add-item-form");
const itemNameInput = document.querySelector("#item-name");
const sortItemsButton = document.querySelector("#sort-items");
const itemList = document.querySelector("#item-list");

let lists = loadLists();
let activeListId = null;

function showStorageError(message) {
  storageMessage.textContent = message;
  storageMessage.hidden = false;
}

function loadLists() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      throw new Error("Saved data is not a list.");
    }
    return parsed.filter((list) =>
      list &&
      typeof list.id === "string" &&
      typeof list.name === "string" &&
      Array.isArray(list.items)
    );
  } catch (error) {
    showStorageError(`Could not read saved lists: ${error.message}`);
    return [];
  }
}

function saveLists() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
    storageMessage.hidden = true;
  } catch (error) {
    showStorageError(`Could not save your lists: ${error.message}`);
  }
}

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getActiveList() {
  return lists.find((list) => list.id === activeListId) || null;
}

function openList(id) {
  activeListId = id;
  render();
}

function createList(name) {
  const cleanName = name.trim();
  if (!cleanName) {
    return;
  }
  if (lists.some((list) => list.name.toLowerCase() === cleanName.toLowerCase())) {
    showStorageError("A list with that name already exists.");
    return;
  }

  const list = { id: createId(), name: cleanName, items: [] };
  lists.push(list);
  activeListId = list.id;
  saveLists();
  render();
}

function removeList() {
  const list = getActiveList();
  if (!list || !confirm(`Remove "${list.name}" and all its items?`)) {
    return;
  }
  lists = lists.filter((candidate) => candidate.id !== list.id);
  activeListId = null;
  saveLists();
  render();
}

function addItem(name) {
  const list = getActiveList();
  const cleanName = name.trim();
  if (!list || !cleanName) {
    return;
  }
  list.items.push({ id: createId(), name: cleanName, completed: false });
  saveLists();
  renderItems();
}

function editItem(item) {
  const changedName = prompt("Edit item", item.name);
  if (changedName === null) {
    return;
  }
  const cleanName = changedName.trim();
  if (!cleanName) {
    showStorageError("Item name cannot be empty.");
    return;
  }
  item.name = cleanName;
  saveLists();
  renderItems();
}

function deleteItem(itemId) {
  const list = getActiveList();
  if (!list) {
    return;
  }
  list.items = list.items.filter((item) => item.id !== itemId);
  saveLists();
  renderItems();
}

function sortItems() {
  const list = getActiveList();
  if (!list) {
    return;
  }
  list.items.sort((first, second) => {
    if (first.completed !== second.completed) {
      return first.completed ? 1 : -1;
    }
    return first.name.localeCompare(second.name, undefined, { sensitivity: "base" });
  });
  saveLists();
  renderItems();
}

function makeEmptyState(message) {
  const empty = document.createElement("li");
  empty.className = "empty-state";
  empty.textContent = message;
  return empty;
}

function renderLists() {
  listList.replaceChildren();
  const sortedLists = [...lists].sort((first, second) =>
    first.name.localeCompare(second.name, undefined, { sensitivity: "base" })
  );

  if (sortedLists.length === 0) {
    listList.append(makeEmptyState("No lists yet. Create one above."));
    return;
  }

  for (const list of sortedLists) {
    const row = document.createElement("li");
    const button = document.createElement("button");
    const name = document.createElement("strong");
    const count = document.createElement("span");

    button.type = "button";
    button.className = "list-card";
    name.textContent = list.name;
    count.textContent = `${list.items.length} ${list.items.length === 1 ? "item" : "items"}  ›`;
    button.append(name, count);
    button.addEventListener("click", () => openList(list.id));
    row.append(button);
    listList.append(row);
  }
}

function renderItems() {
  const list = getActiveList();
  listsScreen.hidden = Boolean(list);
  detailScreen.hidden = !list;
  if (!list) {
    return;
  }

  activeListName.textContent = list.name;
  const remaining = list.items.filter((item) => !item.completed).length;
  itemCount.textContent = `${remaining} left · ${list.items.length} total`;
  itemList.replaceChildren();

  if (list.items.length === 0) {
    itemList.append(makeEmptyState("Nothing here yet. Add your first item above."));
    return;
  }

  for (const item of list.items) {
    const row = document.createElement("li");
    const checkbox = document.createElement("input");
    const name = document.createElement("span");
    const edit = document.createElement("button");
    const remove = document.createElement("button");

    row.className = "item-row";
    if (item.completed) {
      row.classList.add("completed");
    }

    checkbox.type = "checkbox";
    checkbox.checked = Boolean(item.completed);
    checkbox.setAttribute("aria-label", `Mark ${item.name} ${item.completed ? "not done" : "done"}`);
    checkbox.addEventListener("change", () => {
      item.completed = checkbox.checked;
      sortItems();
    });

    name.className = "item-name";
    name.textContent = item.name;

    edit.type = "button";
    edit.className = "item-action";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => editItem(item));

    remove.type = "button";
    remove.className = "item-action";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => deleteItem(item.id));

    row.append(checkbox, name, edit, remove);
    itemList.append(row);
  }
}

function render() {
  renderLists();
  renderItems();
}

listForm.addEventListener("submit", (event) => {
  event.preventDefault();
  createList(listNameInput.value);
  listNameInput.value = "";
  listNameInput.focus();
});

itemForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addItem(itemNameInput.value);
  itemNameInput.value = "";
  itemNameInput.focus();
});

backButton.addEventListener("click", () => {
  activeListId = null;
  render();
});

removeListButton.addEventListener("click", removeList);
sortItemsButton.addEventListener("click", sortItems);

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      showStorageError(`Offline support could not be enabled: ${error.message}`);
    });
  });
}

render();

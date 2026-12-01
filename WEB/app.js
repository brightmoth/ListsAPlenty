const STORAGE_KEY = "listsaplenty.web.lists";

let lists = loadLists();
let activeListId = null;

const listForm = document.querySelector("#create-list-form");
const listNameInput = document.querySelector("#list-name");
const listList = document.querySelector("#list-list");
const itemPanel = document.querySelector("#item-panel");
const activeListName = document.querySelector("#active-list-name");
const itemForm = document.querySelector("#add-item-form");
const itemNameInput = document.querySelector("#item-name");
const itemList = document.querySelector("#item-list");
const removeListButton = document.querySelector("#remove-list");
const sortItemsButton = document.querySelector("#sort-items");

function loadLists() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveLists() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
}

function newId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getActiveList() {
  return lists.find((list) => list.id === activeListId) || null;
}

function createList(name) {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return;
  }
  if (lists.some((list) => list.name.toLowerCase() === trimmedName.toLowerCase())) {
    alert("A list with that name already exists.");
    return;
  }

  const list = {
    id: newId(),
    name: trimmedName,
    items: [],
  };
  lists.push(list);
  activeListId = list.id;
  saveLists();
  render();
}

function removeActiveList() {
  const list = getActiveList();
  if (!list) {
    return;
  }
  if (!confirm(`Remove "${list.name}"?`)) {
    return;
  }

  lists = lists.filter((candidate) => candidate.id !== list.id);
  activeListId = null;
  saveLists();
  render();
}

function addItem(name) {
  const list = getActiveList();
  const trimmedName = name.trim();
  if (!list || !trimmedName) {
    return;
  }

  list.items.push({
    id: newId(),
    name: trimmedName,
    completed: false,
  });
  saveLists();
  renderItems();
}

function editItem(item) {
  const name = prompt("Edit item", item.name);
  if (name === null) {
    return;
  }
  const trimmedName = name.trim();
  if (!trimmedName) {
    return;
  }

  item.name = trimmedName;
  saveLists();
  renderItems();
}

function removeItem(itemId) {
  const list = getActiveList();
  if (!list) {
    return;
  }
  list.items = list.items.filter((item) => item.id !== itemId);
  saveLists();
  renderItems();
}

function toggleItem(item) {
  item.completed = !item.completed;
  sortItems();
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

function render() {
  renderLists();
  renderItems();
}

function renderLists() {
  listList.replaceChildren();

  const sortedLists = [...lists].sort((first, second) =>
    first.name.localeCompare(second.name, undefined, { sensitivity: "base" })
  );

  for (const list of sortedLists) {
    const listItem = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "list-button";
    if (list.id === activeListId) {
      button.classList.add("active");
    }
    button.textContent = `${list.name} (${list.items.length})`;
    button.addEventListener("click", () => {
      activeListId = list.id;
      render();
    });
    listItem.append(button);
    listList.append(listItem);
  }

  if (!sortedLists.length) {
    const empty = document.createElement("li");
    empty.textContent = "No lists yet.";
    listList.append(empty);
  }
}

function renderItems() {
  const list = getActiveList();
  itemPanel.hidden = !list;
  if (!list) {
    return;
  }

  activeListName.textContent = list.name;
  itemList.replaceChildren();

  if (!list.items.length) {
    const empty = document.createElement("li");
    empty.textContent = "This list is empty.";
    itemList.append(empty);
    return;
  }

  for (const item of list.items) {
    const row = document.createElement("li");
    row.className = "item-row";
    if (item.completed) {
      row.classList.add("completed");
    }

    const text = document.createElement("span");
    text.className = "item-text";
    text.textContent = item.name;

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "small-button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => editItem(item));

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "small-button danger";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => removeItem(item.id));

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = `small-button ${item.completed ? "" : "done"}`;
    toggle.textContent = item.completed ? "Undone" : "Done";
    toggle.addEventListener("click", () => toggleItem(item));

    row.append(toggle, text, editButton, removeButton);
    itemList.append(row);
  }
}

listForm.addEventListener("submit", (event) => {
  event.preventDefault();
  createList(listNameInput.value);
  listNameInput.value = "";
});

itemForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addItem(itemNameInput.value);
  itemNameInput.value = "";
  itemNameInput.focus();
});

removeListButton.addEventListener("click", removeActiveList);
sortItemsButton.addEventListener("click", sortItems);

render();

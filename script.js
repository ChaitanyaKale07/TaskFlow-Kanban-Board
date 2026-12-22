const STORAGE_KEY = "taskflow-tasks";

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    if (!savedTasks) return [];
    const parsedTasks = JSON.parse(savedTasks);
    return Array.isArray(parsedTasks) ? parsedTasks : [];
  } catch (error) {
    console.error("Could not load saved tasks:", error);
    return [];
  }
}

let tasks = loadTasks();
const statuses = ["todo", "doing", "done"];
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const priorityInput = document.querySelector("#task-priority");
const board = document.querySelector("#board");
const formMessage = document.querySelector("#form-message");
const searchInput = document.querySelector("#search-input");
const importButton = document.querySelector("#import-button");
const importMessage = document.querySelector("#import-message");

const listElements = {
  todo: document.querySelector("#list-todo"),
  doing: document.querySelector("#list-doing"),
  done: document.querySelector("#list-done")
};
const countElements = {
  todo: document.querySelector("#count-todo"),
  doing: document.querySelector("#count-doing"),
  done: document.querySelector("#count-done")
};
const priorityLabels = { high: "High", medium: "Medium", low: "Low" };

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.error("Could not save tasks:", error);
    formMessage.textContent = "Warning: tasks could not be saved in this browser.";
    formMessage.classList.add("error");
    return false;
  }
}

function createTaskCard(task) {
  const card = document.createElement("article");
  card.className = "task-card";
  card.draggable = true;
  card.dataset.id = task.id;
  card.setAttribute("aria-label", `Task: ${task.title}. Use the move buttons to change its column.`);
  const topLine = document.createElement("div");
  topLine.className = "card-topline";
  const priority = document.createElement("span");
  priority.className = `priority priority-${task.priority}`;
  priority.textContent = priorityLabels[task.priority] || "Medium";
  const taskId = document.createElement("span");
  taskId.className = "task-id";
  taskId.textContent = `TF-${String(task.id).slice(-3).padStart(3, "0")}`;
  topLine.append(priority, taskId);

  const title = document.createElement("h4");
  title.className = "task-title";
  title.textContent = task.title;
  const footer = document.createElement("div");
  footer.className = "card-footer";
  const footerText = document.createElement("span");
  footerText.className = "task-id";
  footerText.textContent = "Task";
  footer.append(footerText);

  const actions = document.createElement("div");
  actions.className = "card-actions";
  const currentIndex = statuses.indexOf(task.status);
  if (currentIndex > 0) {
    const leftButton = document.createElement("button");
    leftButton.type = "button";
    leftButton.dataset.action = "left";
    leftButton.dataset.id = task.id;
    leftButton.textContent = "← Move left";
    leftButton.setAttribute("aria-label", `Move ${task.title} to the previous column`);
    actions.append(leftButton);
  }
  if (currentIndex < statuses.length - 1) {
    const rightButton = document.createElement("button");
    rightButton.type = "button";
    rightButton.dataset.action = "right";
    rightButton.dataset.id = task.id;
    rightButton.textContent = "Move right →";
    rightButton.setAttribute("aria-label", `Move ${task.title} to the next column`);
    actions.append(rightButton);
  }
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-button";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = task.id;
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", `Delete task: ${task.title}`);
  actions.append(deleteButton);
  card.append(topLine, title, footer, actions);
  return card;
}

function render() {
  const searchText = searchInput.value.trim().toLowerCase();
  statuses.forEach((status) => {
    listElements[status].innerHTML = "";
    const allTasks = tasks.filter((task) => task.status === status);
    const visibleTasks = allTasks.filter((task) =>
      task.title.toLowerCase().includes(searchText)
    );
    countElements[status].textContent = allTasks.length;
    if (visibleTasks.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "empty-state";
      emptyMessage.textContent = searchText ? "No matching tasks" : "No tasks here yet";
      listElements[status].append(emptyMessage);
    } else {
      visibleTasks.forEach((task) => listElements[status].append(createTaskCard(task)));
    }
  });
  const total = tasks.length;
  document.querySelector("#board-total").textContent =
    `${total} ${total === 1 ? "task" : "tasks"} in this workspace`;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) {
    formMessage.textContent = "Please enter a task title before adding.";
    formMessage.classList.add("error");
    taskInput.focus();
    return;
  }
  tasks.push({ id: Date.now(), title, priority: priorityInput.value, status: "todo" });
  saveTasks();
  taskForm.reset();
  formMessage.textContent = "Task added successfully!";
  formMessage.classList.remove("error");
  render();
  taskInput.focus();
});

board.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const taskId = Number(button.dataset.id);
  const action = button.dataset.action;
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  if (action === "delete") {
    if (!confirm(`Delete "${task.title}"?`)) return;
    const taskIndex = tasks.findIndex((item) => item.id === taskId);
    tasks.splice(taskIndex, 1);
  } else if (action === "left" || action === "right") {
    const currentIndex = statuses.indexOf(task.status);
    const newIndex = currentIndex + (action === "left" ? -1 : 1);
    if (newIndex >= 0 && newIndex < statuses.length) task.status = statuses[newIndex];
  }
  saveTasks();
  render();
});

// Drag a task card between columns. Move buttons remain available for keyboard and touch users.
board.addEventListener("dragstart", (event) => {
  const card = event.target.closest(".task-card");
  if (!card) return;
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", String(card.dataset.id));
  requestAnimationFrame(() => card.classList.add("is-dragging"));
});

board.addEventListener("dragend", (event) => {
  const card = event.target.closest(".task-card");
  if (card) card.classList.remove("is-dragging");
  board.querySelectorAll(".column.drag-over").forEach((column) => {
    column.classList.remove("drag-over");
  });
});

board.querySelectorAll(".column").forEach((column) => {
  column.addEventListener("dragover", (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    column.classList.add("drag-over");
  });

  column.addEventListener("dragleave", (event) => {
    if (!column.contains(event.relatedTarget)) {
      column.classList.remove("drag-over");
    }
  });

  column.addEventListener("drop", (event) => {
    event.preventDefault();
    column.classList.remove("drag-over");
    const taskId = Number(event.dataTransfer.getData("text/plain"));
    const task = tasks.find((item) => item.id === taskId);
    const newStatus = column.dataset.status;
    if (!task || !statuses.includes(newStatus) || task.status === newStatus) return;

    task.status = newStatus;
    saveTasks();
    render();
  });
});

searchInput.addEventListener("input", render);

importButton.addEventListener("click", async () => {
  importButton.disabled = true;
  importButton.textContent = "Importing...";
  importMessage.textContent = "Importing sample tasks. Please wait...";
  importMessage.classList.remove("error");
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/todos?_limit=5");
    if (!response.ok) throw new Error("The server returned an error.");
    const sampleItems = await response.json();
    if (!Array.isArray(sampleItems)) throw new Error("Unexpected API response.");

    const importedTasks = sampleItems.map((item, index) => ({
      id: Date.now() + index,
      title: item.title,
      priority: "medium",
      status: item.completed === true ? "done" : "todo"
    }));
    tasks.push(...importedTasks);
    saveTasks();
    render();
    importMessage.textContent = `${importedTasks.length} sample tasks imported successfully.`;
  } catch (error) {
    console.error("Task import failed:", error);
    importMessage.textContent = "Could not import tasks. Check your internet connection and try again.";
    importMessage.classList.add("error");
  } finally {
    importButton.disabled = false;
    importButton.textContent = "Import Sample Tasks";
  }
});

render();
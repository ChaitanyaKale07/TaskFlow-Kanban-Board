// TaskFlow Week 2: tasks array is the single source of truth.
const tasks = [
  { id: 1, title: "Design the landing page", priority: "high", status: "todo" },
  { id: 2, title: "Collect project requirements", priority: "medium", status: "todo" },
  { id: 3, title: "Build the navigation bar", priority: "high", status: "doing" },
  { id: 4, title: "Choose colour palette", priority: "low", status: "doing" },
  { id: 5, title: "Set up the repository", priority: "medium", status: "done" },
  { id: 6, title: "Plan the first sprint", priority: "low", status: "done" }
];

const statuses = ["todo", "doing", "done"];
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const priorityInput = document.querySelector("#task-priority");
const board = document.querySelector("#board");
const formMessage = document.querySelector("#form-message");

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

function createTaskCard(task) {
  const card = document.createElement("article");
  card.className = "task-card";

  const topLine = document.createElement("div");
  topLine.className = "card-topline";
  const priority = document.createElement("span");
  priority.className = `priority priority-${task.priority}`;
  priority.textContent = priorityLabels[task.priority];
  const taskId = document.createElement("span");
  taskId.className = "task-id";
  taskId.textContent = `TF-${String(task.id).padStart(3, "0")}`;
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
    actions.append(leftButton);
  }
  if (currentIndex < statuses.length - 1) {
    const rightButton = document.createElement("button");
    rightButton.type = "button";
    rightButton.dataset.action = "right";
    rightButton.dataset.id = task.id;
    rightButton.textContent = "Move right →";
    actions.append(rightButton);
  }

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-button";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = task.id;
  deleteButton.textContent = "Delete";
  actions.append(deleteButton);

  card.append(topLine, title, footer, actions);
  return card;
}

// Clear and rebuild all columns from the tasks array.
function render() {
  statuses.forEach((status) => {
    listElements[status].innerHTML = "";
    const tasksInColumn = tasks.filter((task) => task.status === status);
    countElements[status].textContent = tasksInColumn.length;

    if (tasksInColumn.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "empty-state";
      emptyMessage.textContent = "No tasks here yet";
      listElements[status].append(emptyMessage);
    } else {
      tasksInColumn.forEach((task) => {
        listElements[status].append(createTaskCard(task));
      });
    }
  });

  const total = tasks.length;
  document.querySelector("#board-total").textContent =
    `${total} ${total === 1 ? "task" : "tasks"} in this workspace`;
}

// Add task: form submit event.
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();

  if (!title) {
    formMessage.textContent = "Please enter a task title before adding.";
    formMessage.classList.add("error");
    taskInput.focus();
    return;
  }

  tasks.push({
    id: Date.now(),
    title: title,
    priority: priorityInput.value,
    status: "todo"
  });

  taskForm.reset();
  formMessage.textContent = "Task added successfully!";
  formMessage.classList.remove("error");
  render();
  taskInput.focus();
});

// Event delegation: one listener handles all card action buttons.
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
    const direction = action === "left" ? -1 : 1;
    const newIndex = currentIndex + direction;
    if (newIndex >= 0 && newIndex < statuses.length) {
      task.status = statuses[newIndex];
    }
  }

  render();
});

// Initial display.
render();

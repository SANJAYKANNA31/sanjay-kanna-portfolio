"use strict";

const STORAGE_KEY = "daybook.tasks.v1";

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const feedback = document.querySelector("#task-feedback");
const storageNotice = document.querySelector("#storage-notice");
const clearCompletedButton = document.querySelector("#clear-completed");
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const countLabels = [...document.querySelectorAll("[data-count]")];

let tasks = [];
let currentFilter = "all";
let storageAvailable = true;
let feedbackTimeout;

function showStorageError(message, error) {
  storageAvailable = false;
  console.error(message, error);
  storageNotice.textContent = `${message} Tasks will only stay available in this tab until storage works again.`;
  storageNotice.hidden = false;
}

function isTask(value) {
  return value !== null
    && typeof value === "object"
    && typeof value.id === "string"
    && typeof value.title === "string"
    && typeof value.completed === "boolean";
}

function loadTasks() {
  try {
    const savedTasks = window.localStorage.getItem(STORAGE_KEY);
    if (savedTasks === null) return [];

    const parsedTasks = JSON.parse(savedTasks);
    if (!Array.isArray(parsedTasks) || !parsedTasks.every(isTask)) {
      throw new TypeError("Saved task data has an unexpected format.");
    }

    return parsedTasks;
  } catch (error) {
    showStorageError(
      "Saved tasks could not be read. The saved data was left unchanged.",
      error
    );
    return [];
  }
}

function saveTasks() {
  if (!storageAvailable) return false;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    showStorageError("Your latest change could not be saved.", error);
    return false;
  }
}

function announce(message) {
  window.clearTimeout(feedbackTimeout);
  feedback.textContent = message;
  feedbackTimeout = window.setTimeout(() => {
    feedback.textContent = "";
  }, 3000);
}

function visibleTasks() {
  if (currentFilter === "active") return tasks.filter((task) => !task.completed);
  if (currentFilter === "completed") return tasks.filter((task) => task.completed);
  return tasks;
}

function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = `task-item${task.completed ? " is-complete" : ""}`;
  item.dataset.taskId = task.id;

  const toggle = document.createElement("button");
  toggle.className = "task-toggle";
  toggle.type = "button";
  toggle.dataset.action = "toggle";
  toggle.setAttribute("aria-pressed", String(task.completed));
  toggle.setAttribute(
    "aria-label",
    `${task.completed ? "Mark as not done" : "Mark as done"}: ${task.title}`
  );

  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;

  const remove = document.createElement("button");
  remove.className = "task-delete";
  remove.type = "button";
  remove.dataset.action = "delete";
  remove.setAttribute("aria-label", `Delete task: ${task.title}`);
  remove.textContent = "×";

  item.append(toggle, title, remove);
  return item;
}

function render() {
  const displayedTasks = visibleTasks();
  const fragment = document.createDocumentFragment();

  displayedTasks.forEach((task) => fragment.append(createTaskElement(task)));
  taskList.replaceChildren(fragment);
  taskList.hidden = displayedTasks.length === 0;
  emptyState.hidden = displayedTasks.length !== 0;

  const counts = {
    all: tasks.length,
    active: tasks.filter((task) => !task.completed).length,
    completed: tasks.filter((task) => task.completed).length,
  };

  countLabels.forEach((label) => {
    label.textContent = String(counts[label.dataset.count]);
  });

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === currentFilter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  clearCompletedButton.hidden = counts.completed === 0;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) {
    input.focus();
    return;
  }

  const id = typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  tasks.unshift({ id, title, completed: false });
  saveTasks();
  currentFilter = "all";
  render();
  input.value = "";
  input.focus();
  announce(`Added task: ${title}`);
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const item = button.closest("[data-task-id]");
  const task = tasks.find((entry) => entry.id === item?.dataset.taskId);
  if (!task) return;

  if (button.dataset.action === "toggle") {
    task.completed = !task.completed;
    saveTasks();
    render();
    announce(task.completed ? `Completed: ${task.title}` : `Reopened: ${task.title}`);
    return;
  }

  if (button.dataset.action === "delete") {
    tasks = tasks.filter((entry) => entry.id !== task.id);
    saveTasks();
    render();
    announce(`Deleted: ${task.title}`);
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    render();
  });
});

clearCompletedButton.addEventListener("click", () => {
  const completedCount = tasks.filter((task) => task.completed).length;
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
  announce(`Cleared ${completedCount} completed ${completedCount === 1 ? "task" : "tasks"}`);
});

tasks = loadTasks();
render();

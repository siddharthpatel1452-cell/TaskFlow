
const STORAGE_KEY = "taskflow-tasks-v1";

const statuses = ["todo", "doing", "done"];

let tasks = loadTasks();

const taskLists = {
  todo: document.getElementById("todoTasks"),
  doing: document.getElementById("doingTasks"),
  done: document.getElementById("doneTasks")
};

const counts = {
  todo: document.getElementById("todoCount"),
  doing: document.getElementById("doingCount"),
  done: document.getElementById("doneCount")
};

const addTaskForm = document.getElementById("addTaskForm");
const searchInput = document.getElementById("searchInput");
const importTasksBtn = document.getElementById("importTasksBtn");
const statusMessage = document.getElementById("statusMessage");

// Load tasks from localStorage
function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);

    if (!savedTasks) return [];

    const parsedTasks = JSON.parse(savedTasks);

    return Array.isArray(parsedTasks) ? parsedTasks : [];

  } catch (error) {
    console.error("Loading error:", error);
    return [];
  }
}

// Save tasks to localStorage
function saveTasks() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(tasks)
    );
  } catch (error) {
    console.error("Saving error:", error);
    showMessage("Could not save tasks.", "error");
  }
}

// Show messages
function showMessage(message, type = "info") {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
}

// Safely display text
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// Display tasks
function render() {
  Object.values(taskLists).forEach(list => {
    list.innerHTML = "";
  });

  const searchTerm = searchInput.value.trim().toLowerCase();

  const visibleTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(searchTerm)
  );

  visibleTasks.forEach(task => {
    const card = document.createElement("article");

    card.className = "task-card";

    card.innerHTML = `
      <h3>${escapeHTML(task.title)}</h3>

      <span class="priority ${task.priority}">
        ${task.priority.toUpperCase()}
      </span>

      <p>Due: ${escapeHTML(task.dueDate || "Not set")}</p>

      <div class="task-actions">

        <button class="move-btn"
          data-action="left"
          data-id="${escapeHTML(task.id)}"
          ${task.status === "todo" ? "disabled" : ""}>
          ← Move Left
        </button>

        <button class="move-btn"
          data-action="right"
          data-id="${escapeHTML(task.id)}"
          ${task.status === "done" ? "disabled" : ""}>
          Move Right →
        </button>

        <button class="delete-btn"
          data-action="delete"
          data-id="${escapeHTML(task.id)}">
          Delete
        </button>

      </div>
    `;

    taskLists[task.status].appendChild(card);
  });

  statuses.forEach(status => {
    counts[status].textContent =
      tasks.filter(task => task.status === status).length;

    if (taskLists[status].children.length === 0) {
      const empty = document.createElement("p");

      empty.className = "empty-message";
      empty.textContent = searchTerm
        ? "No matching tasks."
        : "No tasks yet.";

      taskLists[status].appendChild(empty);
    }
  });
}

// Add new task
addTaskForm.addEventListener("submit", event => {
  event.preventDefault();

  const titleInput = document.getElementById("taskInput");
  const priorityInput = document.getElementById("priorityInput");

  const title = titleInput.value.trim();

  if (!title) return;

  tasks.push({
    id: `task-${Date.now()}-${Math.random()}`,
    title: title,
    priority: priorityInput.value,
    status: "todo",
    dueDate: "Not set"
  });

  saveTasks();

  addTaskForm.reset();

  render();

  showMessage("Task added successfully!", "success");
});

// Move and delete tasks
document.getElementById("board").addEventListener("click", event => {

  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const task = tasks.find(item =>
    String(item.id) === button.dataset.id
  );

  if (!task) return;

  const action = button.dataset.action;

  if (action === "delete") {

    if (!confirm("Are you sure you want to delete this task?")) {
      return;
    }

    tasks = tasks.filter(item =>
      String(item.id) !== button.dataset.id
    );

  } else {

    const currentIndex = statuses.indexOf(task.status);

    const nextIndex = action === "left"
      ? currentIndex - 1
      : currentIndex + 1;

    if (nextIndex >= 0 && nextIndex < statuses.length) {
      task.status = statuses[nextIndex];
    }
  }

  saveTasks();
  render();

  showMessage("Board updated successfully!", "success");
});

// Search tasks
searchInput.addEventListener("input", render);

// Import sample tasks from API
importTasksBtn.addEventListener("click", async () => {

  importTasksBtn.disabled = true;
  importTasksBtn.textContent = "Importing...";

  showMessage("Importing sample tasks...", "info");

  try {

    const response = await fetch(
      "https://jsonplaceholder.typicode.com/todos?_limit=5"
    );

    if (!response.ok) {
      throw new Error("Failed to fetch tasks");
    }

    const sampleItems = await response.json();

    if (!Array.isArray(sampleItems) || sampleItems.length === 0) {
      throw new Error("No sample tasks received");
    }

    const importedTasks = sampleItems.map(item => ({
      id: `api-${item.id}-${Date.now()}-${Math.random()}`,
      title: item.title,
      priority: "medium",
      status: item.completed ? "done" : "todo",
      dueDate: "Not set"
    }));

    tasks.push(...importedTasks);

    saveTasks();

    render();

    showMessage(
      `${importedTasks.length} sample tasks imported successfully!`,
      "success"
    );

  } catch (error) {

    console.error("Import error:", error);

    showMessage(
      "Unable to import tasks. Please check your internet connection and try again.",
      "error"
    );

  } finally {

    importTasksBtn.disabled = false;
    importTasksBtn.textContent = "Import sample tasks";

  }
});

// Initial display
render();

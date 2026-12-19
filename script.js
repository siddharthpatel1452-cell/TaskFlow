
const tasks = [
  {
    id: 1,
    title: "Design homepage",
    priority: "high",
    status: "todo",
    dueDate: "Dec 22, 2026"
  },
  {
    id: 2,
    title: "Research competitors",
    priority: "medium",
    status: "todo",
    dueDate: "Dec 24, 2026"
  },
  {
    id: 3,
    title: "Create wireframes",
    priority: "low",
    status: "todo",
    dueDate: "Dec 26, 2026"
  },
  {
    id: 4,
    title: "Develop login page",
    priority: "high",
    status: "doing",
    dueDate: "Dec 23, 2026"
  },
  {
    id: 5,
    title: "Build navigation bar",
    priority: "medium",
    status: "doing",
    dueDate: "Dec 25, 2026"
  },
  {
    id: 6,
    title: "Setup project folder",
    priority: "low",
    status: "done",
    dueDate: "Dec 19, 2026"
  }
];

const statuses = ["todo", "doing", "done"];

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

// Prevent task titles from being treated as HTML
function escapeHTML(value) {
  return value.replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return entities[character];
  });
}

// Display all tasks on the board
function render() {
  // Clear the existing cards
  Object.values(taskLists).forEach(list => {
    list.innerHTML = "";
  });

  // Display tasks in their correct columns
  tasks.forEach(task => {
    const card = document.createElement("article");
    card.className = "task-card";

    card.innerHTML = `
      <h3>${escapeHTML(task.title)}</h3>

      <span class="priority ${task.priority}">
        ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
      </span>

      <p>Due: ${escapeHTML(task.dueDate)}</p>

      <div class="task-actions">
        <button class="move-btn"
          data-action="left"
          data-id="${task.id}"
          ${task.status === "todo" ? "disabled" : ""}>
          ← Move Left
        </button>

        <button class="move-btn"
          data-action="right"
          data-id="${task.id}"
          ${task.status === "done" ? "disabled" : ""}>
          Move Right →
        </button>

        <button class="delete-btn"
          data-action="delete"
          data-id="${task.id}">
          Delete
        </button>
      </div>
    `;

    taskLists[task.status].appendChild(card);
  });

  // Update column counts
  statuses.forEach(status => {
    const total = tasks.filter(task => task.status === status).length;
    counts[status].textContent = total;
  });
}

// Add a new task
const addTaskForm = document.getElementById("addTaskForm");

addTaskForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const titleInput = document.getElementById("taskInput");
  const priorityInput = document.getElementById("priorityInput");

  const title = titleInput.value.trim();

  if (title === "") {
    alert("Please enter a task title!");
    return;
  }

  const newTask = {
    id: Date.now(),
    title: title,
    priority: priorityInput.value,
    status: "todo",
    dueDate: "Not set"
  };

  tasks.push(newTask);

  addTaskForm.reset();
  render();
});

// Handle move and delete buttons using event delegation
document.getElementById("board").addEventListener("click", function(event) {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const taskId = Number(button.dataset.id);
  const action = button.dataset.action;

  const task = tasks.find(item => item.id === taskId);

  if (!task) return;

  if (action === "delete") {
    const confirmed = confirm("Are you sure you want to delete this task?");

    if (confirmed) {
      const index = tasks.findIndex(item => item.id === taskId);
      tasks.splice(index, 1);
    }
  }

  if (action === "left") {
    const currentIndex = statuses.indexOf(task.status);

    if (currentIndex > 0) {
      task.status = statuses[currentIndex - 1];
    }
  }

  if (action === "right") {
    const currentIndex = statuses.indexOf(task.status);

    if (currentIndex < statuses.length - 1) {
      task.status = statuses[currentIndex + 1];
    }
  }

  render();
});

// Show initial tasks
render();

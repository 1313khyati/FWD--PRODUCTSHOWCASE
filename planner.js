document.addEventListener("DOMContentLoaded", function () {
  const taskInput = document.getElementById("taskInput");
  const taskDeadline = document.getElementById("taskDeadline");
  const importantCheck = document.getElementById("importantCheck");
  const addBtn = document.getElementById("addBtn");
  const taskList = document.getElementById("taskList");
  const taskCounter = document.getElementById("taskCounter");
  const undoToast = document.getElementById("undoToast");
  const progressBar = document.getElementById("progressBar");
  const viewDate = document.getElementById("viewDate");
  const resetBtn = document.getElementById("resetBtn");

  // Load tasks from localStorage (organized by date)
  let tasksByDate = JSON.parse(localStorage.getItem("tasksByDate")) || {};
  let editIndex = null;
  let lastDeletedTask = null;

  // Default view: today
  if (!viewDate.value) {
    viewDate.value = new Date().toISOString().split("T")[0];
  }

  renderTasks();

  // Add task events
  addBtn.addEventListener("click", handleTask);
  taskInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleTask();
  });
  viewDate.addEventListener("change", renderTasks);

  resetBtn.addEventListener("click", () => {
    const selectedDate = viewDate.value;
    if (selectedDate && confirm("Do you want to reset tasks for this date?")) {
      tasksByDate[selectedDate] = [];
      saveTasks();
      renderTasks();
    }
  });

  function handleTask() {
    const text = taskInput.value.trim();
    const deadline = taskDeadline.value;
    const isImportant = importantCheck.checked;
    const selectedDate = viewDate.value;

    if (!text) return;

    if (!tasksByDate[selectedDate]) {
      tasksByDate[selectedDate] = [];
    }

    if (editIndex !== null) {
      tasksByDate[selectedDate][editIndex] = {
        ...tasksByDate[selectedDate][editIndex],
        text,
        deadline,
        important: isImportant,
      };
      editIndex = null;
      addBtn.textContent = "➕ Add Task";
    } else {
      tasksByDate[selectedDate].push({
        text,
        deadline,
        important: isImportant,
        completed: false,
      });
    }

    taskInput.value = "";
    taskDeadline.value = "";
    importantCheck.checked = false;

    saveTasks();
    renderTasks();
  }

  function saveTasks() {
    localStorage.setItem("tasksByDate", JSON.stringify(tasksByDate));
  }

  function renderTasks() {
    taskList.innerHTML = "";
    const selectedDate = viewDate.value;
    const today = new Date().toISOString().split("T")[0];
    const tasks = tasksByDate[selectedDate] || [];

    tasks.forEach((task, i) => {
      const li = document.createElement("li");
      if (task.completed) li.classList.add("completed");
      if (task.important) li.style.borderLeft = "6px solid gold";

      if (task.deadline && task.deadline <= today && !task.completed) {
        li.classList.add("upcoming");
      }

      const textSpan = document.createElement("span");
      textSpan.textContent = task.text + (task.important ? " ⭐" : "");
      textSpan.addEventListener("click", () => {
        tasksByDate[selectedDate][i].completed =
          !tasksByDate[selectedDate][i].completed;
        saveTasks();
        renderTasks();
      });

      const deadlineSpan = document.createElement("div");
      deadlineSpan.className = "deadline";
      if (task.deadline) deadlineSpan.textContent = "Deadline: " + task.deadline;

      const actionDiv = document.createElement("div");
      actionDiv.className = "actions";

      const editBtn = document.createElement("button");
      editBtn.textContent = "✏";
      editBtn.addEventListener("click", () => {
        taskInput.value = task.text;
        taskDeadline.value = task.deadline;
        importantCheck.checked = task.important;
        editIndex = i;
        addBtn.textContent = "💾 Save Task";
      });

      const delBtn = document.createElement("button");
      delBtn.textContent = "❌";
      delBtn.addEventListener("click", () => {
        lastDeletedTask = { task, index: i, date: selectedDate };
        tasksByDate[selectedDate].splice(i, 1);
        saveTasks();
        renderTasks();
        showUndo();
      });

      actionDiv.appendChild(editBtn);
      actionDiv.appendChild(delBtn);

      li.appendChild(textSpan);
      li.appendChild(deadlineSpan);
      li.appendChild(actionDiv);

      taskList.appendChild(li);
    });

    updateCounter(tasks);
    updateProgress(tasks);
  }

  function updateCounter(tasks) {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    taskCounter.textContent =
      "Total Tasks: " + total + " | Completed: " + completed;
  }

  function updateProgress(tasks) {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const percent = total ? Math.round((completed / total) * 100) : 0;
    progressBar.style.width = percent + "%";
    progressBar.textContent = percent + "%";
  }

  function showUndo() {
    undoToast.style.display = "block";
    setTimeout(() => (undoToast.style.display = "none"), 5000);
  }

  undoToast.addEventListener("click", () => {
    if (lastDeletedTask) {
      const { task, index, date } = lastDeletedTask;
      if (!tasksByDate[date]) tasksByDate[date] = [];
      tasksByDate[date].splice(index, 0, task);
      saveTasks();
      renderTasks();
      lastDeletedTask = null;
      undoToast.style.display = "none";
    }
  });
});
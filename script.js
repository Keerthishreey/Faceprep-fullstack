const taskInput = document.getElementById("taskInput");
const dueDate = document.getElementById("dueDate");
const category = document.getElementById("category");
const priority = document.getElementById("priority");
const dailyTask = document.getElementById("dailyTask");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const stats = document.getElementById("stats");
const themeToggle = document.getElementById("themeToggle");

let tasks = JSON.parse(localStorage.getItem("taskflow")) || [];
let dragIndex = null;

/* Theme toggle */
themeToggle.onclick = () => {
    document.body.classList.toggle("dark");
};

/* Reset daily tasks once per day */
const today = new Date().toDateString();
const lastVisit = localStorage.getItem("lastVisit");

if (lastVisit !== today) {
    tasks.forEach(task => {
        if (task.daily) {
            task.done = false;
        }
    });
    localStorage.setItem("lastVisit", today);
    localStorage.setItem("taskflow", JSON.stringify(tasks));
}

/* Add task */
addBtn.onclick = () => {
    if (!taskInput.value.trim()) return;

    tasks.push({
        text: taskInput.value,
        date: dueDate.value,
        category: category.value,
        priority: priority.value,
        daily: dailyTask.checked,
        done: false
    });

    taskInput.value = "";
    dailyTask.checked = false;
    save();
};

/* Render */
function render() {
    taskList.innerHTML = "";
    let completed = 0;

    tasks.forEach((task, index) => {
        const li = document.createElement("li");
        li.className = task.priority;
        li.draggable = true;

        if (task.done) {
            li.classList.add("completed");
            completed++;
        }

        if (task.date && new Date(task.date) < new Date() && !task.done) {
            li.classList.add("overdue");
        }

        li.addEventListener("dragstart", () => dragIndex = index);
        li.addEventListener("dragover", e => e.preventDefault());
        li.addEventListener("drop", () => {
            [tasks[dragIndex], tasks[index]] = [tasks[index], tasks[dragIndex]];
            save();
        });

        const info = document.createElement("div");
        info.className = "task-info";
        info.innerHTML = `
            <strong>${task.text}</strong>
            <span class="meta">
                ${task.category} • 
                ${task.daily ? "Daily" : (task.date || "No due date")}
            </span>
        `;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;
        checkbox.onchange = () => {
            task.done = checkbox.checked;
            save();
        };

        li.appendChild(info);
        li.appendChild(checkbox);
        taskList.appendChild(li);
    });

    stats.textContent = `${completed} / ${tasks.length} completed`;
}

/* Save */
function save() {
    localStorage.setItem("taskflow", JSON.stringify(tasks));
    render();
}

render();

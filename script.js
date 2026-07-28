const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");

const todoList = document.querySelector("#todo .task-list");
const progressList = document.querySelector("#progress .task-list");
const doneList = document.querySelector("#done .task-list");

const quote = document.getElementById("quote");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

renderTasks();
fetchQuote();

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        addTask();
    }
});

// Added missing fetchQuote implementation using a public API
async function fetchQuote() {
    try {
        const response = await fetch("https://dummyjson.com/quotes/random");
        const data = await response.json();
        quote.textContent = `"${data.quote}" — ${data.author}`;
    } catch (error) {
        quote.textContent = "Stay organized and keep pushing forward!";
    }
}

function addTask() {
    const text = taskInput.value.trim();

    if (text === "") {
        alert("Please enter a task.");
        return;
    }

    const task = {
        id: Date.now(),
        title: text,
        status: "todo"
    };

    tasks.push(task);
    saveTasks();
    renderTasks();
    taskInput.value = "";
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function renderTasks() {
    todoList.innerHTML = "";
    progressList.innerHTML = "";
    doneList.innerHTML = "";

    tasks.forEach(task => {
        const card = document.createElement("div");

        card.className = "task-card";
        card.draggable = true;
        card.dataset.id = task.id;
        card.addEventListener("dragstart", dragStart);

        card.innerHTML = `
            <p>${task.title}</p>
            <button class="delete-btn">Delete</button>
        `;

        if (task.status === "todo") {
            todoList.appendChild(card);
        } else if (task.status === "progress") {
            progressList.appendChild(card);
        } else {
            doneList.appendChild(card);
        }
    });
}

document.querySelector(".board").addEventListener("click", function (e) {
    if (e.target.classList.contains("delete-btn")) {
        const id = Number(e.target.parentElement.dataset.id);

        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }
});

let draggedTaskId = null;

function dragStart(e) {
    draggedTaskId = Number(e.target.dataset.id);
}

const lists = document.querySelectorAll(".task-list");

lists.forEach(list => {
    list.addEventListener("dragover", function (e) {
        e.preventDefault();
    });

    list.addEventListener("drop", function () {
        let status = "";

        if (this.parentElement.id === "todo") {
            status = "todo";
        } else if (this.parentElement.id === "progress") {
            status = "progress";
        } else {
            status = "done";
        }

        const task = tasks.find(t => t.id === draggedTaskId);

        if (task) {
            task.status = status;
            saveTasks();
            renderTasks();
        }
    });
});
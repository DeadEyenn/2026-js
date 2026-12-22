const API_URL = "http://localhost:5000";

const registerPanel = document.getElementById("register-form");
const loginPanel = document.getElementById("login-form");
const userPanel = document.getElementById("user-form");

const registerForm = document.getElementById("register");
const loginForm = document.getElementById("login");
const registerError = document.getElementById("register-error");
const loginError = document.getElementById("login-error");
const greeting = document.getElementById("greeting");
const logoutButton = document.getElementById("logout");

const addForm = document.getElementById("add-form");
const titleInput = document.getElementById("title-input");
const taskList = document.getElementById("task-list");
const statusEl = document.getElementById("status");
const taskTemplate = document.getElementById("task-template");
const toLoginLink = document.getElementById("to-login");
const toRegisterLink = document.getElementById("to-register");

function showPanel(activePanel) {
  registerPanel.hidden = true;
  loginPanel.hidden = true;
  userPanel.hidden = true;
  activePanel.hidden = false;
}


toLoginLink.addEventListener("click", (e) => {
  e.preventDefault();
  registerError.hidden = true;
  showPanel(loginPanel);
});

toRegisterLink.addEventListener("click", (e) => {
  e.preventDefault();
  loginError.hidden = true;
  showPanel(registerPanel);
});


registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  registerError.hidden = true;

  const user = registerForm.user.value.trim();
  const password = registerForm.password.value;

  const res = await fetch(API_URL + "/user/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user, password })
  });

  const data = await res.json();

  if (!res.ok) {
    registerError.textContent = data.message || "Ошибка регистрации";
    registerError.hidden = false;
    return;
  }

  registerForm.reset();
  showPanel(loginPanel);
});


loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.hidden = true;

  const user = loginForm.user.value.trim();
  const password = loginForm.password.value;

  const res = await fetch(API_URL + "/user/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user, password })
  });

  const data = await res.json();

  if (!res.ok) {
    loginError.textContent = data.message || "Неверный логин или пароль";
    loginError.hidden = false;
    return;
  }

  localStorage.token = data.token;
  greeting.textContent = "Привет, " + data.user;
  loginForm.reset();
  showPanel(userPanel);
});


function getAuthHeaders(withJson = false) {
  const headers = {
    "Authentication": "Bearer: " + localStorage.token
  };
  if (withJson) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}


logoutButton.addEventListener("click", async () => {
  await fetch(API_URL + "/user/logout", {
    method: "POST",
    headers: getAuthHeaders(true),
    body: JSON.stringify({})
  });

  localStorage.removeItem("token"); 
  taskList.innerHTML = "";         
  showPanel(loginPanel);
});


async function checkAuth() {
  if (!localStorage.token) {
    showPanel(loginPanel);
    return;
  }

  const res = await fetch(API_URL + "/user/current", {
    headers: getAuthHeaders()
  });

  if (!res.ok) {
    localStorage.removeItem("token");
    showPanel(loginPanel);
    return;
  }

  const data = await res.json();
  greeting.textContent = "Привет, " + data.user;
  showPanel(userPanel);
}

async function loadTasks() {
  statusEl.hidden = true;

  const res = await fetch(API_URL + "/task", {
    headers: getAuthHeaders()
  });

  if (!res.ok) {
    statusEl.textContent = "Не удалось загрузить задачи";
    statusEl.hidden = false;
    return;
  }

  const tasks = await res.json();
  renderTasks(tasks);
}


function renderTasks(tasks) {
  taskList.innerHTML = "";

  for (const task of tasks) {
    const clone = taskTemplate.content.cloneNode(true);

    const li = clone.querySelector(".task");
    const checkbox = clone.querySelector(".task-check");
    const titleEl = clone.querySelector(".task-title");
    const deleteBtn = clone.querySelector(".task-delete");

    titleEl.textContent = task.title;
    checkbox.checked = task.done;

    if (task.done) {
      li.classList.add("done");
    }

   
    deleteBtn.addEventListener("click", async () => {
      await fetch(API_URL + "/task/" + task.id, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      loadTasks();
    });

    
    checkbox.addEventListener("change", async () => {
      await fetch(API_URL + "/task/" + task.id, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          title: task.title,
          done: checkbox.checked
        })
      });
      loadTasks();
    });

    taskList.append(clone);
  }
}

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.hidden = true;

  const title = titleInput.value.trim();
  if (!title) return;

  const res = await fetch(API_URL + "/task", {
    method: "POST",
    headers: getAuthHeaders(true),
    body: JSON.stringify({ title: title })
  });

  if (!res.ok) {
    statusEl.textContent = "Не удалось добавить задачу";
    statusEl.hidden = false;
    return;
  }

  titleInput.value = "";
  loadTasks();
});
checkAuth();





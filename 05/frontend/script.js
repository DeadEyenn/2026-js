const API_URL = "http://localhost:5000";
const registerPanel = document.getElementById("register-form");
const loginPanel = document.getElementById("login-form");
const userPanel = document.getElementById("user-form");

const toLoginLink = document.getElementById("to-login");
const toRegisterLink = document.getElementById("to-register");
const registerForm = document.getElementById("register");
const registerError = document.getElementById("register-error");
const loginForm = document.getElementById("login");
const loginError = document.getElementById("login-error");
const greeting = document.getElementById("greeting");


function showPanel(panel){
    registerPanel.hidden = true;
    loginPanel.hidden = true;
    userPanel.hidden = true;
    panel.hidden = false;
}

toLoginLink.addEventListener("click",(event)=>{
    event.preventDefault();
    showPanel(loginPanel);
});

toRegisterLink.addEventListener("click",(event)=> {
    event.preventDefault();
    showPanel(registerPanel);
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const user = registerForm.elements.user.value.trim();
  const password = registerForm.elements.password.value;
  registerError.hidden = true;

  try {
    const response = await fetch(`${API_URL}/user/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user, password }),
    });

    if (!response.ok) {
      throw new Error();
    }

    registerForm.reset();
    showPanel(loginPanel);
  } catch {
    registerError.textContent = "Регистрация не удалась";
    registerError.hidden = false;
  }
});


loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const user = loginForm.elements.user.value.trim();
  const password = loginForm.elements.password.value;
  loginError.hidden = true;

  try {
    const response = await fetch(`${API_URL}/user/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user, password }),
    });

    if (!response.ok) {
      throw new Error();
    }

    const data = await response.json();
    localStorage.token = data.token;
    greeting.textContent = `Привет ${data.user}`;
    loginForm.reset();
    showPanel(userPanel);
  } catch {
    loginError.textContent = "Авторизация не удалась";
    loginError.hidden = false;
  }
});

showPanel(registerPanel);








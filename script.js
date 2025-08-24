document.addEventListener("DOMContentLoaded", () => {
   
    const authContainer = document.getElementById("auth-container");
    const loginFormContainer = document.getElementById("login-form-container");
    const registerFormContainer = document.getElementById("register-form-container");
    const showRegisterLink = document.getElementById("show-register");
    const showLoginLink = document.getElementById("show-login");
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");

    
    const appContainer = document.getElementById("app-container");
    const welcomeUsername = document.getElementById("welcome-username");
    const logoutBtn = document.getElementById("logout-btn");
    const todoForm = document.getElementById("todo-form");
    const todoInput = document.getElementById("todo-input");
    const todoList = document.getElementById("todo-list");

    
    let currentUser = null;

   
    const getUsers = () => JSON.parse(localStorage.getItem("users")) || [];
    const saveUsers = (users) => localStorage.setItem("users", JSON.stringify(users));
    const getTodos = () => JSON.parse(localStorage.getItem("todos")) || {};
    const saveTodos = (todos) => localStorage.setItem("todos", JSON.stringify(todos));



    showRegisterLink.addEventListener("click", (e) => {
        e.preventDefault();
        loginFormContainer.classList.add("hidden");
        registerFormContainer.classList.remove("hidden");
    });

    showLoginLink.addEventListener("click", (e) => {
        e.preventDefault();
        registerFormContainer.classList.add("hidden");
        loginFormContainer.classList.remove("hidden");
    });

    registerForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const username = document.getElementById("register-username").value;
        const password = document.getElementById("register-password").value;
        const users = getUsers();

        if (users.find(user => user.username === username)) {
            alert("Username already exists!");
            return;
        }

        users.push({ username, password });
        saveUsers(users);
        alert("Registration successful! Please login.");
        showLoginLink.click();
    });

    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const username = document.getElementById("login-username").value;
        const password = document.getElementById("login-password").value;
        const users = getUsers();

        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            currentUser = user.username;
            localStorage.setItem("currentUser", currentUser);
            showAppView();
        } else {
            alert("Invalid username or password.");
        }
    });

    logoutBtn.addEventListener("click", () => {
        currentUser = null;
        localStorage.removeItem("currentUser");
        showAuthView();
    });

    // --- TODO CRUD LOGIC ---

    todoForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const todoText = todoInput.value.trim();
        if (todoText === "") return;

        const todos = getTodos();
        if (!todos[currentUser]) {
            todos[currentUser] = [];
        }

        const newTodo = {
            id: Date.now(),
            text: todoText,
            completed: false
        };

        todos[currentUser].push(newTodo);
        saveTodos(todos);
        renderTodos();
        todoInput.value = "";
    });

    const renderTodos = () => {
        todoList.innerHTML = "";
        const todos = getTodos();
        const userTodos = todos[currentUser] || [];

        userTodos.forEach(todo => {
            const li = document.createElement("li");
            li.dataset.id = todo.id;
            if (todo.completed) {
                li.classList.add("completed");
            }

            const span = document.createElement("span");
            span.textContent = todo.text;

            const actionsDiv = document.createElement("div");
            actionsDiv.classList.add("actions");

            const completeBtn = document.createElement("button");
            completeBtn.textContent = todo.completed ? "Undo" : "Complete";
            completeBtn.classList.add("complete-btn");
            completeBtn.addEventListener("click", () => toggleComplete(todo.id));

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.classList.add("delete-btn");
            deleteBtn.addEventListener("click", () => deleteTodo(todo.id));

            actionsDiv.appendChild(completeBtn);
            actionsDiv.appendChild(deleteBtn);
            li.appendChild(span);
            li.appendChild(actionsDiv);
            todoList.appendChild(li);
        });
    };

    const toggleComplete = (id) => {
        const todos = getTodos();
        const todo = todos[currentUser].find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveTodos(todos);
            renderTodos();
        }
    };

    const deleteTodo = (id) => {
        const todos = getTodos();
        todos[currentUser] = todos[currentUser].filter(t => t.id !== id);
        saveTodos(todos);
        renderTodos();
    };

    // --- VIEW MANAGEMENT ---

    const showAuthView = () => {
        authContainer.classList.remove("hidden");
        appContainer.classList.add("hidden");
    };

    const showAppView = () => {
        authContainer.classList.add("hidden");
        appContainer.classList.remove("hidden");
        welcomeUsername.textContent = currentUser;
        renderTodos();
    };

    

    const init = () => {
        currentUser = localStorage.getItem("currentUser");
        if (currentUser) {
            showAppView();
        } else {
            showAuthView();
        }
    };

    init();
});
// This function checks the login details against the demo accounts
function logIn(event) {
    // Stop the page reloading so messages stay visible
    event.preventDefault();
    let email = document.getElementById("email").value.trim().toLowerCase();
    let password = document.getElementById("password").value;
    let message = document.getElementById("loginMessage");

    if (email === "" || password.trim() === "") {
        message.textContent = "Please enter your email and password.";
        return;
    }
    let user = loadData().users.find(u => u.email === email && u.password === password);
    if (!user) {
        message.textContent = "Invalid email or password. Please try again.";
        return;
    }
    // Remember who is logged in, then open the dashboard for their role
    sessionStorage.setItem("gpUser", user.email);
    window.location.href = user.role === "supervisor" ? "supervisor.html" : "dashboard.html";
}

// Run the check when the user presses Log in
document.getElementById("loginForm").addEventListener("submit", logIn);

// This function checks the registration form and saves a demo student account
function createAccount(event) {
    // Stop the page reloading so the message stays visible
    event.preventDefault();

    let name = document.getElementById("fullName").value.trim();
    let email = document.getElementById("newEmail").value.trim().toLowerCase();
    let password = document.getElementById("newPassword").value;
    let confirmPassword = document.getElementById("confirmPassword").value;
    let message = document.getElementById("registerMessage");
    message.className = "message";

    if (name === "" || email === "" || password.trim() === "") {
        message.textContent = "Please fill in every field.";
    } else if (!/\p{L}/u.test(name) || name.length > 100) {
        message.textContent = "Enter a name with letters, up to 100 characters.";
    } else if (password.trim().length < 6) {
        message.textContent = "Use 6 or more characters for the password.";
    } else if (password !== confirmPassword) {
        message.textContent = "The passwords do not match.";
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
        message.textContent = "Please enter a valid email.";
    } else if (loadData().users.some(u => u.email === email)) {
        message.textContent = "This email already has an account.";
    } else {
        let data = loadData();
        data.users.push({ name: name, email: email, password: password, role: "student" });
        if (!saveData(data)) {
            return;
        }
        message.className = "message success";
        message.textContent = "Account created. Choose Login to continue.";
    }
}

// Run the check when the student presses Create Account
document.getElementById("registerForm").addEventListener("submit", createAccount);

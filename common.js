// Helpers shared by student and supervisor pages

// This function creates an element with text; textContent keeps typed text harmless
function make(tag, text, className) {
    let element = document.createElement(tag);
    element.textContent = text || "";
    element.className = className || "";
    return element;
}

// Demo page protection: send visitors without the right role elsewhere
(function () {
    let user = currentUser();
    let role = document.body.dataset.role;
    if (!user) {
        window.location.replace("login.html");
    } else if (user.role !== role) {
        window.location.replace(user.role === "supervisor" ? "supervisor.html" : "dashboard.html");
    }
})();

// This function shows a success or error message
function showMessage(element, text, isSuccess) {
    element.textContent = text;
    element.className = isSuccess ? "message success" : "message";
}

// This function shows the saved details of a chosen file
function fileInfo(file) {
    return make("p", "File: " + file.file_name + " (" + Math.ceil(file.size / 1024) + " KB)");
}

// This function shows each comment with the supervisor's name and date
function commentList(comments) {
    let list = make("div");
    for (let c of comments) {
        list.append(make("p", c.supervisor + " (" + c.created_at + "): " + c.comment));
    }
    if (comments.length === 0) {
        list.append(make("p", "No comments yet."));
    }
    return list;
}

// Log out and return to the Home page
document.getElementById("logoutButton").addEventListener("click", function () {
    sessionStorage.removeItem("gpUser");
    window.location.href = "index.html";
});

// Reload if Back restores an old page, so the login is checked again
window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        window.location.reload();
    }
});

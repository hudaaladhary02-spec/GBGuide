// Supervisor pages

// This function shows the totals and one row for each student
function showStudents() {
    let students = loadData().users.filter(u => u.role === "student").map(u => getDetails(u.email));
    let projects = students.filter(s => s.project);
    document.getElementById("totalStudents").textContent = students.length;
    document.getElementById("totalProjects").textContent = projects.length;
    document.getElementById("underReview").textContent = projects.filter(s => s.status === "Pending Review").length;
    document.getElementById("pendingReviews").textContent = students.reduce(
        (total, s) => total + s.requirements.filter(r => r.file && r.file.status === "Pending Review").length, 0);

    for (let s of students) {
        let row = make("tr");
        let project = s.project || {};
        for (let text of [s.student, project.name || "-", project.field || "-", project.type || "-", s.percent + "%", s.status]) {
            row.append(make("td", text));
        }
        let link = make("a", "View Project", "button");
        link.href = "project.html?student=" + encodeURIComponent(s.id);
        let cell = make("td");
        cell.append(link);
        row.append(cell);
        document.getElementById("studentRows").append(row);
    }
}

// This function builds the review form for one requirement
function reviewCard(requirement) {
    let card = make("section", "", "box");
    let file = requirement.file;
    card.append(make("h3", requirement.name), make("p", requirement.description),
        make("p", "Related skills: " + requirement.skills.join(", ")), commentList(requirement.comments));
    if (!file) {
        card.append(make("p", "Not Submitted"));
        return card;
    }
    let status = make("select");
    for (let choice of ["Pending Review", "Approved", "Needs Revision"]) {
        status.add(new Option(choice));
    }
    status.value = file.status;
    let comment = make("textarea");
    comment.maxLength = 1000;
    comment.rows = 3;
    let button = make("button", "Save Review", "button");

    // Labels for screen readers
    status.setAttribute("aria-label", "Review status for " + requirement.name);
    comment.setAttribute("aria-label", "New comment for " + requirement.name);

    button.addEventListener("click", function () {
        let data = loadData();
        let email = studentEmail();
        // The student may have replaced the file or project since this page opened
        let latest = (data.submissions[email] || {})[requirement.name];
        if (!latest || latest.version !== file.version || latest.submitted_at !== file.submitted_at) {
            showProject();
            showMessage(document.getElementById("message"), "The student changed this work. Check it and review again.");
            return;
        }
        latest.status = status.value;
        let text = comment.value.trim();
        if (text) {
            addComment(data, email, requirement.name, text);
        }
        if (!saveData(data)) {
            return;
        }
        showProject();
        showMessage(document.getElementById("message"), "Review saved for " + requirement.name + ".", true);
    });
    card.append(fileInfo(file), make("p", "Submitted: " + file.submitted_at), make("label", "Review status"), status,
        make("label", "New comment"), comment, button);
    return card;
}

// This function reads which student was chosen from the page address
function studentEmail() {
    return new URLSearchParams(window.location.search).get("student");
}

// This function shows one student's full project
function showProject() {
    let email = studentEmail();
    // Go back if the address names no real student
    if (!loadData().users.some(u => u.email === email && u.role === "student")) {
        window.location.replace("supervisor.html");
        return;
    }
    let data = getDetails(email);
    let project = data.project || { name: "No project yet", description: "", field: "-", type: "-" };
    let count = status => data.requirements.filter(r => (r.file ? r.file.status : "Not Submitted") === status).length;

    document.getElementById("projectTitle").textContent = project.name;
    document.getElementById("projectInfo").textContent = data.student + " | " + project.field + ", " + project.type;
    document.getElementById("projectText").textContent = project.description;
    document.getElementById("progressBar").value = data.percent;
    document.getElementById("progressText").textContent = data.percent + "% approved. Completed: " + count("Approved") +
        ", Pending: " + count("Pending Review") + ", Needs revision: " + count("Needs Revision") + ", Not submitted: " + count("Not Submitted");

    // Show each skill with its status, separate from deliverables
    document.getElementById("skillSummary").textContent = "Skills Progress: " + data.skillPercent + "%";
    let skills = document.getElementById("studentSkills");
    skills.textContent = "";
    skills.append(...data.skillList.map(s => make("li", s.name + ": " + s.status)));

    let history = document.getElementById("feedbackList");
    history.textContent = "";
    history.append(commentList(data.feedback));
    document.getElementById("sendFeedback").onclick = function () {
        let box = document.getElementById("feedbackText");
        let message = document.getElementById("message");
        let text = box.value.trim();
        if (!text || !data.project) {
            showMessage(message, "Write a comment for an existing project.");
            return;
        }
        let saved = loadData();
        // Do not attach old feedback to a project that has since been replaced
        if (saved.projects[email]?.version !== data.project.version) {
            showProject();
            showMessage(message, "The student created a new project. Check it and write again.");
            return;
        }
        addComment(saved, email, "", text);
        saveData(saved);
        box.value = "";
        showProject();
        showMessage(message, "Feedback saved.", true);
    };

    let list = document.getElementById("reviewList");
    list.textContent = "";
    list.append(...data.requirements.map(reviewCard));
}

if (document.getElementById("studentRows")) {
    showStudents();
} else {
    showProject();
}

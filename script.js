// Student pages

// This function shows only the project types for the chosen field
function showProjectTypes() {
    let field = document.getElementById("academicField").value;
    let typeList = document.getElementById("projectType");
    typeList.length = 1;
    typeList.options[0].text = "Choose a type";
    for (let type of projectTypes[field] || []) {
        typeList.add(new Option(type));
    }
}

// This function checks the Create Project form, then saves the project
function createProject(event, hasProject) {
    event.preventDefault();
    let message = document.getElementById("message");
    let project = {
        name: document.getElementById("projectName").value.trim(),
        description: document.getElementById("projectDescription").value.trim(),
        field: document.getElementById("academicField").value,
        type: document.getElementById("projectType").value
    };

    if (!project.name || !project.description || !project.field || !project.type) {
        showMessage(message, "Please fill in every field.");
        return;
    }
    // Ask first, because a new project deletes the old files and reviews
    if (hasProject && !confirm("Replace your current project and its progress?")) {
        return;
    }
    // A new project starts with no files and no comments
    let data = loadData();
    let email = currentUser().email;
    data.projects[email] = project;
    delete data.submissions[email];
    delete data.comments[email];
    if (data.skillStatus) {
        delete data.skillStatus[email];
    }
    saveData(data);
    window.location.href = "skills.html";
}

// This function saves the chosen file's details (the file itself is not uploaded)
function submitFile(requirement, input, message) {
    let file = input.files[0];
    if (!file) {
        showMessage(message, "Choose a file first.");
        return;
    }
    if (!ALLOWED_FILES.test(file.name) || file.size === 0 || file.size > MAX_SIZE) {
        showMessage(message, "Use a PDF, DOCX, PPTX, PNG, JPG or ZIP file up to 10 MB.");
        return;
    }
    let data = loadData();
    let email = currentUser().email;
    if (!data.submissions[email]) {
        data.submissions[email] = {};
    }
    // A new or replaced file always waits for review
    data.submissions[email][requirement] = {
        file_name: file.name, size: file.size, status: "Pending Review",
        submitted_at: new Date().toLocaleString()
    };
    saveData(data);
    showRequirements(true);
}

// This function builds one card for each requirement, with its review
function showRequirements(justUploaded) {
    let data = getDetails(currentUser().email);
    let list = document.getElementById("requirementList");
    let canUpload = list.dataset.upload === "yes";
    list.textContent = "";

    for (let requirement of data.requirements) {
        let card = make("section", "", "box");
        let file = requirement.file;
        card.append(make("h3", requirement.name), make("p", "Status: " + (file ? file.status : "Not Submitted")));

        if (file) {
            card.append(fileInfo(file), make("p", "Submitted: " + file.submitted_at));
        }
        card.append(commentList(requirement.comments));
        if (canUpload) {
            // The browser shows the chosen file name beside this input
            let input = make("input");
            input.type = "file";
            input.accept = ".pdf,.docx,.pptx,.png,.jpg,.jpeg,.zip";
            let button = make("button", file ? "Replace File" : "Upload File", "button");
            let message = make("p", "", "message");
            button.addEventListener("click", function () {
                submitFile(requirement.name, input, message);
            });
            card.append(input, button, message);
        }
        list.append(card);
    }
    if (justUploaded) {
        showMessage(document.getElementById("message"), "File details saved. It is waiting for review.", true);
    }
}

// This function fills the parts that exist on the open student page
function startPage() {
    let data = getDetails(currentUser().email);

    let form = document.getElementById("projectForm");
    if (form) {
        document.getElementById("academicField").addEventListener("change", showProjectTypes);
        form.addEventListener("submit", function (event) {
            createProject(event, data.project !== null);
        });
    }
    if (document.getElementById("welcomeTitle") && data.project) {
        document.getElementById("welcomeTitle").textContent = data.project.name;
        document.getElementById("welcomeText").textContent = data.project.field + ", " + data.project.type;
        let button = document.getElementById("welcomeButton");
        button.textContent = "View Recommendations";
        button.href = "skills.html";
        document.getElementById("completion").textContent = data.percent + "%";
        document.getElementById("skillCount").textContent = data.skills.length;
        document.getElementById("skillProgress").textContent = data.skillPercent + "%";
        document.getElementById("doneCount").textContent = data.requirements.filter(r => r.file && r.file.status === "Approved").length;
    }
    if (document.getElementById("skillList")) {
        document.getElementById("sourceNote").textContent = data.note || "Create a project first to get recommendations.";
        for (let skill of data.skills) {
            document.getElementById("skillList").append(make("li", skill));
        }
    }
    if (document.getElementById("progressBar")) {
        document.getElementById("progressBar").value = data.percent;
        document.getElementById("progressText").textContent = data.percent + "% approved";
        document.getElementById("skillBar").value = data.skillPercent;
        document.getElementById("skillText").textContent = data.skillPercent + "% of skills completed";
    }
    let feedback = document.getElementById("projectFeedback");
    if (feedback && data.project) {
        feedback.append(commentList(data.feedback));
    }
    if (document.getElementById("requirementList")) {
        showRequirements();
    }
}

startPage();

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
    // A name needs real letters, and long text is not accepted
    if (!/\p{L}/u.test(project.name) || project.name.length > 100 || project.description.length > 1000) {
        showMessage(message, "Use a name with letters (up to 100) and a description up to 1000 characters.");
        return;
    }
    // Ask first, because a new project deletes the old files and reviews
    if (hasProject && !confirm("Replace your current project and its progress?")) {
        return;
    }
    // A new project starts with no files and no comments
    let data = loadData();
    let email = currentUser().email;
    project.version = Date.now();
    data.projects[email] = project;
    delete data.submissions[email];
    delete data.comments[email];
    if (data.skillStatus) {
        delete data.skillStatus[email];
    }
    if (saveData(data)) {
        window.location.href = "skills-recommendations.html";
    }
}

// First bytes of each allowed file type, and the type names browsers report
const FILE_RULES = {
    pdf: ["25504446", "pdf"], png: ["89504e47", "png"], jpg: ["ffd8ff", "jpeg"], jpeg: ["ffd8ff", "jpeg"],
    zip: ["504b0304", "zip"], docx: ["504b0304", "wordprocessingml"], pptx: ["504b0304", "presentationml"]
};

// This function checks the file name, size, type and first bytes
async function checkFile(file) {
    if (!ALLOWED_FILES.test(file.name) || file.size === 0 || file.size > MAX_SIZE) {
        return false;
    }
    let rule = FILE_RULES[file.name.split(".").pop().toLowerCase()];
    // Some computers report no type, or a general one, for ZIP and Office files
    if (file.type && file.type !== "application/octet-stream" && !file.type.includes(rule[1])) {
        return false;
    }
    let bytes = new Uint8Array(await file.slice(0, 4).arrayBuffer());
    let start = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
    return start.startsWith(rule[0]);
}

// This function saves the chosen file's details (the file itself is not uploaded)
async function submitFile(requirement, input, message, projectVersion) {
    let file = input.files[0];
    if (!file) {
        showMessage(message, "Choose a file first.");
        return;
    }
    if (!await checkFile(file)) {
        showMessage(message, "Use a real PDF, DOCX, PPTX, PNG, JPG or ZIP file up to 10 MB.");
        return;
    }
    let data = loadData();
    let email = currentUser().email;
    // Stop if the project was replaced in another tab
    if (!data.projects[email] || data.projects[email].version !== projectVersion) {
        showMessage(message, "Your project changed. Refresh the page and try again.");
        return;
    }
    if (!data.submissions[email]) {
        data.submissions[email] = {};
    }
    // One record for each item: a new file replaces the old one and waits for review
    data.submissions[email][requirement] = {
        file_name: file.name, size: file.size, status: "Pending Review", version: Date.now(),
        submitted_at: new Date().toLocaleString()
    };
    if (saveData(data)) {
        showRequirements(true);
    }
}

// This function builds the evidence cards
function showRequirements(justUploaded) {
    let data = getDetails(currentUser().email);
    let list = document.getElementById("requirementList");
    let canUpload = list.dataset.upload === "yes";
    list.textContent = "";

    for (let requirement of data.requirements) {
        let file = requirement.file;
        // Supervisor Review only lists work that was submitted or commented on
        if (!canUpload && !file && requirement.comments.length === 0) {
            continue;
        }
        let card = make("section", "", "box");
        card.append(make("h3", requirement.name));
        if (canUpload) {
            card.append(make("p", requirement.description), make("p", "Related skills: " + requirement.skills.join(", ")));
        }
        card.append(make("p", "Status: " + (file ? file.status : "Not Submitted")));
        if (file) {
            card.append(fileInfo(file), make("p", "Submitted: " + file.submitted_at));
        }
        card.append(commentList(requirement.comments));
        if (canUpload) {
            let input = make("input");
            input.type = "file";
            input.accept = ".pdf,.docx,.pptx,.png,.jpg,.jpeg,.zip";
            input.setAttribute("aria-label", "File for " + requirement.name);
            let button = make("button", file ? "Replace File" : "Upload File", "button");
            let message = make("p", "", "message");
            button.addEventListener("click", function () {
                submitFile(requirement.name, input, message, data.project.version);
            });
            card.append(input, button, message);
        }
        list.append(card);
    }
    if (!list.children.length) {
        list.append(make("p", data.project ? "No work submitted yet." : "Create a project first."));
    }
    if (justUploaded) {
        showMessage(document.getElementById("message"), "File details saved. Status: Pending Review.", true);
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
        button.href = "skills-recommendations.html";
    }
    // The dashboard shows four summary numbers only
    if (document.getElementById("totalSkills")) {
        document.getElementById("totalSkills").textContent = data.skillList.length;
        document.getElementById("doneSkills").textContent = data.skillList.filter(s => s.status === "Completed").length;
        document.getElementById("totalEvidence").textContent = data.requirements.length;
        document.getElementById("approvedEvidence").textContent = data.requirements.filter(r => r.file && r.file.status === "Approved").length;
    }
    if (document.getElementById("sourceNote")) {
        document.getElementById("sourceNote").textContent = data.note || "Create a project first to get recommendations.";
    }
    // Progress page: two bars, then one status line for each evidence item
    if (document.getElementById("progressBar")) {
        let approved = data.requirements.filter(r => r.file && r.file.status === "Approved").length;
        document.getElementById("progressBar").value = data.percent;
        document.getElementById("progressText").textContent = approved + " of " + data.requirements.length + " approved (" + data.percent + "%)";
        document.getElementById("skillBar").value = data.skillPercent;
        document.getElementById("skillText").textContent = data.skillPercent + "% of skills completed";
        for (let r of data.requirements) {
            let row = make("tr");
            row.append(make("td", r.name), make("td", r.file ? r.file.status : "Not Submitted"));
            document.getElementById("statusRows").append(row);
        }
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

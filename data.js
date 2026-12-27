// Demo data kept in the browser's LocalStorage (a prototype, NOT a secure system)

// Allowed file types and the largest size a student can choose
const ALLOWED_FILES = /\.(pdf|docx|pptx|png|jpe?g|zip)$/i;
const MAX_SIZE = 10 * 1024 * 1024;

// This function creates the demo accounts and sample project
function demoData() {
    return {
        users: [
            { name: "Demo Student", email: "student@gpguide.com", password: "Student123", role: "student" },
            { name: "Demo Supervisor", email: "supervisor@gpguide.com", password: "Supervisor123", role: "supervisor" }
        ],
        projects: {
            "student@gpguide.com": { name: "Library System", description: "A demo project.", field: "Computing", type: "Software System" }
        },
        submissions: {}, comments: {}, skillStatus: {}
    };
}

// This function checks that a saved value is a normal object
function isObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

// This function loads the data and replaces it safely if it is damaged
function loadData() {
    try {
        let saved = localStorage.getItem("gpData");
        if (!saved) {
            return demoData();
        }
        try {
            let data = JSON.parse(saved);
            if (Array.isArray(data.users) && data.users.every(isObject) &&
                isObject(data.projects) && isObject(data.submissions) && isObject(data.comments)) {
                return data;
            }
        } catch (error) {
            // The text is not valid data; it is handled below
        }
        // Keep a copy of the damaged text, then start again with demo data
        localStorage.setItem("gpData_damaged", saved);
        localStorage.setItem("gpData", JSON.stringify(demoData()));
        sessionStorage.setItem("gpWarning", "Saved data was damaged, so demo data was restored.");
    } catch (error) {
        sessionStorage.setItem("gpWarning", "This browser cannot save data.");
    }
    return demoData();
}

// This function saves all data and reports whether it worked
function saveData(data) {
    try {
        localStorage.setItem("gpData", JSON.stringify(data));
        return true;
    } catch (error) {
        alert("Could not save. Browser storage may be full or blocked.");
        return false;
    }
}

// This function returns the logged-in user; each browser tab has its own login
function currentUser() {
    let email = sessionStorage.getItem("gpUser");
    return loadData().users.find(user => user.email === email);
}

// This function collects one student's project, requirements and progress
function getDetails(email) {
    let data = loadData();
    let student = data.users.find(user => user.email === email);
    let project = data.projects[email] || null;
    let files = data.submissions[email] || {};
    let comments = data.comments[email] || [];
    // Ignore a saved project whose field or type is not known
    if (project && !(projectTypes[project.field] || []).includes(project.type)) {
        project = null;
    }
    let advice = project ? getRecommendations(project.field, project.type) : { skills: [], deliverables: [] };

    let requirements = advice.deliverables.map(name => ({
        name: name,
        description: evidenceInfo[name],
        skills: advice.skills.filter(s => s.evidence.includes(name)).map(s => s.name),
        file: files[name] || null,
        comments: comments.filter(c => c.requirement === name)
    }));

    // Progress rule: only approved requirements count
    let approved = requirements.filter(r => r.file && r.file.status === "Approved").length;
    let has = status => requirements.some(r => r.file && r.file.status === status);
    let status = "In Progress";
    if (!project) status = "No Project";
    else if (has("Pending Review")) status = "Pending Review";
    else if (has("Needs Revision")) status = "Needs Revision";
    else if (requirements.length && approved === requirements.length) status = "Approved";

    // Skills have their own statuses and progress, apart from deliverables
    let saved = (data.skillStatus || {})[email] || {};
    let skillList = advice.skills.map(skill => ({ ...skill, status: saved[skill.name] || "Not Started" }));
    let completed = skillList.filter(s => s.status === "Completed").length;

    return {
        skillList: skillList,
        skillPercent: skillList.length ? Math.round(completed / skillList.length * 100) : 0,
        id: email, student: student.name, project: project, skills: advice.skills, note: advice.note,
        requirements: requirements, status: status,
        feedback: comments.filter(c => c.requirement === ""),
        percent: project ? Math.round(approved / requirements.length * 100) : 0
    };
}

// This function adds a comment with the supervisor's name and date
function addComment(data, email, requirement, text) {
    if (!data.comments[email]) {
        data.comments[email] = [];
    }
    data.comments[email].push({
        requirement: requirement, comment: text,
        supervisor: currentUser().name, created_at: new Date().toLocaleString()
    });
}

// Show a warning once if the saved data had a problem
window.addEventListener("load", function () {
    loadData(); // checks the saved data as soon as a page opens
    let warning = sessionStorage.getItem("gpWarning");
    if (warning) {
        let box = document.createElement("p");
        box.className = "notice";
        box.textContent = warning;
        (document.querySelector(".main") || document.body).prepend(box);
        sessionStorage.removeItem("gpWarning");
    }
});

// Tell the user when another tab changes the data
window.addEventListener("storage", function (event) {
    let message = document.getElementById("message");
    if (event.key === "gpData" && message) {
        message.textContent = "Data changed in another tab. Refresh to see the latest version.";
        message.className = "message";
    }
});

// Demo data kept in the browser's LocalStorage (a prototype, NOT a secure system)

// Allowed file types and the largest size a student can choose
const ALLOWED_FILES = /\.(pdf|docx|pptx|png|jpe?g|zip)$/i;
const MAX_SIZE = 10 * 1024 * 1024;

// This function loads the data, or creates the demo accounts on the first visit
function loadData() {
    let saved = localStorage.getItem("gpData");
    if (saved) {
        return JSON.parse(saved);
    }
    return {
        users: [
            { name: "Demo Student", email: "student@gpguide.com", password: "Student123", role: "student" },
            { name: "Demo Supervisor", email: "supervisor@gpguide.com", password: "Supervisor123", role: "supervisor" }
        ],
        // A sample project, so the supervisor has something to view
        projects: {
            "student@gpguide.com": { name: "Library System", description: "A demo project.", field: "Computing", type: "Software System" }
        },
        submissions: {},
        comments: {}
    };
}

// This function saves all demo data
function saveData(data) {
    localStorage.setItem("gpData", JSON.stringify(data));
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
    let advice = project ? getRecommendations(project.field, project.type) : { skills: [], deliverables: [] };

    let requirements = advice.deliverables.map(name => ({
        name: name,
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
    else if (approved === requirements.length) status = "Approved";

    // Skills have their own statuses and progress, apart from deliverables
    let saved = (data.skillStatus || {})[email] || {};
    let skillList = advice.skills.map(name => ({ name: name, status: saved[name] || "Not Started" }));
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

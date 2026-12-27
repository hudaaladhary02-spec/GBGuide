// Recommended Skills page

// Version of the project now on screen
let shownVersion;

// This function saves the new status of one skill for the logged-in student
function setSkillStatus(skill, status) {
    let data = loadData();
    let email = currentUser().email;
    // Stop if the project was replaced in another tab
    if (data.projects[email]?.version !== shownVersion) {
        showSkills();
        showMessage(document.getElementById("message"), "Your project changed. Check the new skills.");
        return;
    }
    // Older saved data may not have a place for skill statuses yet
    data.skillStatus = data.skillStatus || {};
    data.skillStatus[email] = data.skillStatus[email] || {};
    data.skillStatus[email][skill] = status;
    saveData(data);
    showSkills();
    showMessage(document.getElementById("message"), skill + " is now " + status + ".", true);
}

// This function shows the progress and one card for each recommended skill
function showSkills() {
    let details = getDetails(currentUser().email);
    shownVersion = details.project?.version;
    let done = details.skillList.filter(s => s.status === "Completed").length;
    document.getElementById("sourceNote").textContent = details.note || "Create a project first to get recommendations.";
    document.getElementById("skillBar").value = details.skillPercent;
    document.getElementById("skillText").textContent = details.project
        ? done + " completed, " + (details.skillList.length - done) + " remaining (" + details.skillPercent + "%)"
        : "Create a project first to get skills.";

    let list = document.getElementById("skillCards");
    list.textContent = "";
    for (let skill of details.skillList) {
        let related = skill.evidence.map(name => name + " (" + (details.requirements.find(r => r.name === name).file?.status || "Not Submitted") + ")");
        let card = make("section", "", "box");
        card.append(make("h3", skill.name), make("p", skill.description), make("p", "Why it matters: " + skill.why),
            make("p", "Importance: " + skill.level), make("p", "Related evidence: " + related.join(", ")), make("p", "Status: " + skill.status));

        // One button for each status; the current one cannot be pressed again
        for (let [label, status] of [["Mark In Progress", "In Progress"], ["Mark Completed", "Completed"], ["Reset", "Not Started"]]) {
            let button = make("button", label, "button skill-button");
            button.disabled = skill.status === status;
            button.addEventListener("click", function () {
                setSkillStatus(skill.name, status);
            });
            card.append(button);
        }
        list.append(card);
    }
}

showSkills();

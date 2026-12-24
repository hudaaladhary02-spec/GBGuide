// Recommended Skills page

// This function saves the new status of one skill for the logged-in student
function setSkillStatus(skill, status) {
    let data = loadData();
    let email = currentUser().email;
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
    let done = details.skillList.filter(s => s.status === "Completed").length;
    document.getElementById("skillBar").value = details.skillPercent;
    document.getElementById("skillText").textContent = details.project
        ? done + " completed, " + (details.skillList.length - done) + " remaining (" + details.skillPercent + "%)"
        : "Create a project first to get skills.";

    let list = document.getElementById("skillCards");
    list.textContent = "";
    for (let skill of details.skillList) {
        let info = skillInfo[skill.name];
        let card = make("section", "", "box");
        card.append(make("h3", skill.name), make("p", info[0]), make("p", "Why it matters: " + info[1]),
            make("p", "Importance: " + info[2]), make("p", "Status: " + skill.status));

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

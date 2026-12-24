// Project types for each field, kept here so they are easy to edit
const projectTypes = {
    Computing: ["Software System", "Research"],
    Business: ["Business Plan", "Research"],
    Logistics: ["Process Improvement", "Research"]
};

// This function applies the rules: the field and type decide the advice
function getRecommendations(field, type) {
    let skills = [];
    let deliverables = [];
    // Business and Logistics lists are advice only
    let note = "Suggested recommendations. These are not official requirements. Ask your supervisor.";

    // Computing is kept apart because it has official requirements
    if (field === "Computing") {
        // IMPORTANT: replace these samples with your college handbook list
        note = "Computing requirements (sample list). Check it against your official college handbook.";
        deliverables = ["Project proposal", "Final report", "Presentation"];

        if (type === "Software System") {
            skills = ["Programming", "Database design", "Software testing"];
            deliverables.push("Website Screenshots", "Database ERD", "Source Code", "Testing Report", "User Documentation");
        } else {
            skills = ["Research methods", "Data analysis", "Academic writing"];
            deliverables.push("Literature review", "Research findings");
        }
    } else if (type === "Research") {
        skills = ["Research methods", "Data analysis", "Academic writing"];
        deliverables = ["Research proposal", "Literature review", "Survey or interviews", "Final report"];
    } else if (field === "Business") {
        skills = ["Market research", "Financial planning", "Presentation skills"];
        deliverables = ["Market analysis", "Marketing plan", "Budget", "Final business plan"];
    } else if (field === "Logistics") {
        skills = ["Process mapping", "Inventory management", "Data analysis"];
        deliverables = ["Current process map", "Problem analysis", "Improvement plan", "Final report"];
    }

    return { skills: skills, deliverables: deliverables, note: note };
}


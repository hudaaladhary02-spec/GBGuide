// Rule-based recommendations (no AI). These are suggestions, not official requirements.

// Project types for each academic field
const projectTypes = {
    Computing: ["Software System", "Research"],
    Business: ["Business Plan", "Research"],
    Logistics: ["Process Improvement", "Research"]
};

// Each rule line: skill, description, why it is needed, importance, related evidence
const rules = {
    "Computing: Software System": [
        ["Requirements analysis", "Find out what users need.", "Your system must solve a real user problem.", "High", ["Project proposal"]],
        ["Database design", "Plan tables and how they connect.", "Your system needs organized, correct data.", "High", ["Database ERD"]],
        ["Programming", "Write code for each feature.", "It turns your design into a working system.", "High", ["Source Code", "Website Screenshots"]],
        ["Software testing", "Check that each feature works.", "It finds errors before you present.", "High", ["Testing Report"]],
        ["Technical writing", "Explain your system clearly.", "Users and examiners need to understand it.", "Medium", ["User Documentation", "Final report"]],
        ["Presentation skills", "Show and defend your system.", "You must demonstrate it to examiners.", "Medium", ["Presentation"]]
    ],
    "Computing: Research": [
        ["Computing research methods", "Choose how to study a technical question.", "A clear method makes your study reliable.", "High", ["Project proposal", "Research method plan"]],
        ["Literature searching", "Find and compare technical studies.", "It shows what is already known.", "High", ["Literature review"]],
        ["Experiment design", "Plan fair tests of a method or tool.", "Your claims need measured results.", "High", ["Experiment results"]],
        ["Technical data analysis", "Compare and explain your measurements.", "It turns results into findings.", "High", ["Research findings"]],
        ["Academic writing", "Write clearly and cite sources.", "Your report must explain your study.", "Medium", ["Final report"]],
        ["Presentation skills", "Explain and defend your findings.", "You must answer questions about your study.", "Medium", ["Presentation"]]
    ],
    "Business: Business Plan": [
        ["Market research", "Study customers and competitors.", "It shows if people need your idea.", "High", ["Market analysis"]],
        ["Marketing planning", "Decide how to reach customers.", "A good idea still needs buyers.", "Medium", ["Marketing plan"]],
        ["Financial planning", "Estimate costs and income.", "It shows if the business can survive.", "High", ["Budget"]],
        ["Business modelling", "Describe how the business earns money.", "It joins your research into one plan.", "High", ["Final business plan"]],
        ["Business pitching", "Present your idea briefly and clearly.", "You must convince people the plan works.", "Medium", ["Business presentation"]]
    ],
    "Business: Research": [
        ["Business research methods", "Choose how to study a business question.", "It keeps your study focused.", "High", ["Research proposal"]],
        ["Business literature review", "Compare studies about your topic.", "It gives your question a background.", "Medium", ["Literature review"]],
        ["Survey design", "Write fair questions for people.", "Poor questions give misleading answers.", "High", ["Survey or interviews"]],
        ["Business data analysis", "Find patterns in the answers.", "Your advice to a business needs evidence.", "High", ["Business findings"]],
        ["Academic writing", "Write clearly and cite sources.", "Your report must explain your study.", "Medium", ["Final report"]]
    ],
    "Logistics: Process Improvement": [
        ["Process mapping", "Draw each step of the current process.", "You must understand it before changing it.", "High", ["Current process map"]],
        ["Root cause analysis", "Find why delays or waste happen.", "It stops you fixing only symptoms.", "High", ["Problem analysis"]],
        ["Performance measurement", "Measure time, cost or errors.", "Numbers show if things get better.", "High", ["Performance data sheet"]],
        ["Improvement planning", "Plan practical changes to the process.", "Your solution must be possible to apply.", "High", ["Improvement plan"]],
        ["Report writing", "Explain the problem and the changes.", "Managers and examiners need a clear record.", "Medium", ["Final report"]]
    ],
    "Logistics: Research": [
        ["Logistics research methods", "Choose how to study a supply chain question.", "It keeps your study focused.", "High", ["Research proposal"]],
        ["Logistics literature review", "Compare studies about your topic.", "It gives your question a background.", "Medium", ["Literature review"]],
        ["Field data collection", "Observe and interview at work sites.", "Real operations give you real evidence.", "High", ["Site observations and interviews"]],
        ["Supply chain data analysis", "Study stock, delivery or cost data.", "It supports your conclusions.", "High", ["Logistics findings"]],
        ["Academic writing", "Write clearly and cite sources.", "Your report must explain your study.", "Medium", ["Final report"]]
    ]
};

// Short description of every evidence item
const evidenceInfo = {
    "Project proposal": "The problem, goals and plan.",
    "Database ERD": "A diagram of tables and relationships.",
    "Source Code": "Your program files, for example in a ZIP.",
    "Website Screenshots": "Pictures of the main screens working.",
    "Testing Report": "Test steps, expected and actual results.",
    "User Documentation": "Instructions for users.",
    "Final report": "The complete written report.",
    "Presentation": "Your presentation slides.",
    "Research method plan": "How you will collect and test data.",
    "Literature review": "A comparison of earlier studies.",
    "Experiment results": "Measurements from your tests.",
    "Research findings": "What your results show.",
    "Market analysis": "Customers, competitors and demand.",
    "Marketing plan": "How you will reach customers.",
    "Budget": "Expected costs and income.",
    "Final business plan": "The complete business plan.",
    "Business presentation": "Slides that present the idea.",
    "Research proposal": "Your question and study plan.",
    "Survey or interviews": "Questions and collected answers.",
    "Business findings": "Results and what they mean.",
    "Current process map": "A flowchart of the process today.",
    "Problem analysis": "The main problems and their causes.",
    "Performance data sheet": "Measured times, costs or errors.",
    "Improvement plan": "Proposed changes and expected effect.",
    "Site observations and interviews": "Notes from visits and interviews.",
    "Logistics findings": "Results from your supply chain data."
};

// This function returns the recommendations for one field and project type
function getRecommendations(field, type) {
    let skills = (rules[field + ": " + type] || []).map(function (line) {
        return { name: line[0], description: line[1], why: line[2], level: line[3], evidence: line[4] };
    });
    // Build the evidence list from the skills, without repeating an item
    let deliverables = [];
    for (let skill of skills) {
        for (let item of skill.evidence) {
            if (!deliverables.includes(item)) {
                deliverables.push(item);
            }
        }
    }
    let note = "These are suggestions to guide you, not official college requirements. Confirm them with your supervisor.";
    return { skills: skills, deliverables: deliverables, note: note };
}

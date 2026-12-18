const goalForm = document.getElementById("goal-form");
const goalAmountInput = document.getElementById("goal-amount");
const goalDeadlineInput = document.getElementById("goal-deadline");
const errorMessage = document.getElementById("error-message");
const goalAlertID = document.getElementById("goal-alert");
const submitButton = document.getElementById("goal-submit");
const cancelEditButton = document.getElementById("cancel-goal-edit");

let editingGoalId = null;

const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
goalDeadlineInput.min = formatDate(tomorrow);

goalForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const goalAmount = Number(goalAmountInput.value);
    const deadlineValue = goalDeadlineInput.value;
    const noOfDays = getDaysUntilDeadline(deadlineValue);

    if (!deadlineValue || !Number.isFinite(goalAmount) || goalAmount <= 0) {
        errorMessage.textContent = "Please enter a valid goal amount and deadline.";
        return;
    }

    if (noOfDays === null || noOfDays <= 0) {
        errorMessage.textContent = "Please select a deadline in the future.";
        return;
    }

    errorMessage.textContent = "";
    saveGoal(deadlineValue, goalAmount, editingGoalId);
    resetGoalForm();
    renderGoals();
});

cancelEditButton.addEventListener("click", resetGoalForm);

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getDaysUntilDeadline(deadlineValue, currentDate = new Date()) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(deadlineValue);
    if (!match) {
        return null;
    }

    const [, year, month, day] = match.map(Number);
    const deadlineUTC = Date.UTC(year, month - 1, day);
    const deadlineDate = new Date(deadlineUTC);
    if (
        deadlineDate.getUTCFullYear() !== year ||
        deadlineDate.getUTCMonth() !== month - 1 ||
        deadlineDate.getUTCDate() !== day
    ) {
        return null;
    }

    const currentUTC = Date.UTC(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate()
    );
    return Math.floor((deadlineUTC - currentUTC) / (1000 * 60 * 60 * 24));
}

function saveGoal(date, amount, id) {
    const goal = { date, amount };
    const goalId = id || `goal_${Date.now()}`;
    localStorage.setItem(goalId, JSON.stringify(goal));
}

function resetGoalForm() {
    editingGoalId = null;
    goalForm.reset();
    errorMessage.textContent = "";
    submitButton.textContent = "Submit";
    cancelEditButton.hidden = true;
}

function extractGoals() {
    const goals = [];

    for (const [id, value] of Object.entries(localStorage)) {
        if (!id.startsWith("goal_")) {
            continue;
        }

        try {
            goals.push({ id, ...JSON.parse(value) });
        } catch (error) {
            console.error(`Unable to read saved goal ${id}.`, error);
        }
    }

    return goals;
}

function renderGoals() {
    goalAlertID.replaceChildren();

    for (const goal of extractGoals()) {
        const noOfDays = getDaysUntilDeadline(goal.date);
        if (noOfDays === null) {
            console.error(`Saved goal ${goal.id} has an invalid deadline.`);
            continue;
        }

        if (noOfDays <= 0) {
            localStorage.removeItem(goal.id);
            continue;
        }

        const goalAmount = Number(goal.amount);
        if (!Number.isFinite(goalAmount) || goalAmount <= 0) {
            console.error(`Saved goal ${goal.id} has an invalid amount.`);
            continue;
        }

        const dailyTarget = (goalAmount / noOfDays).toFixed(2);
        const goalMessage = document.createElement("p");
        goalMessage.textContent = `Save ₹${dailyTarget} per day for ${noOfDays} days (₹${goalAmount} goal by ${goal.date}).`;

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            editingGoalId = goal.id;
            goalAmountInput.value = goal.amount;
            goalDeadlineInput.value = goal.date;
            errorMessage.textContent = "";
            submitButton.textContent = "Save changes";
            cancelEditButton.hidden = false;
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            localStorage.removeItem(goal.id);
            if (editingGoalId === goal.id) {
                resetGoalForm();
            }
            renderGoals();
        });

        goalMessage.append(editButton, deleteButton);
        goalAlertID.appendChild(goalMessage);
    }
}

renderGoals();

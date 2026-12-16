const goalForm = document.getElementById("goal-form");
const goalAmountInput = document.getElementById("goal-amount");
const goalDeadlineInput = document.getElementById("goal-deadline");
const errorMessage = document.getElementById("error-message");
const goalAlertID = document.getElementById("goal-alert")

const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
goalDeadlineInput.min = tomorrow.toISOString().split("T")[0];

goalForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const goalAmount = goalAmountInput.value;
    const deadlineValue = goalDeadlineInput.value;

    if (!deadlineValue || goalAmount <= 0) {
      errorMessage.textContent = "Please enter a valid goal amount and deadline.";
      return;
    }

    const currentDate = new Date();
    const currentUTC = Date.UTC(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate()
    );

});

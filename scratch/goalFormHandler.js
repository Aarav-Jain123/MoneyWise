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

    const [year, month, day] = deadlineValue.split("-").map(Number);
    const goalDeadlineUTC = Date.UTC(year, month - 1, day);

    const millisecondsPerDay = 1000 * 60 * 60 * 24;
    const noOfDays = Math.floor((goalDeadlineUTC - currentUTC) / millisecondsPerDay);

    if (noOfDays <= 0) {
      errorMessage.textContent = "Please select a deadline in the future.";
      return;
    }

    const dailyTarget = (goalAmount / noOfDays).toFixed(2);
    goalAlertID.textContent = `Save ₹${dailyTarget} per day for ${noOfDays} days.`;

    // localStorageSetItem(deadlineValue, goalAmount)
});

function localStorageSetItem(date, amount) {
    let accountDict = {
        "date": date,
        "amount": amount,
    }
    let localStoragVarName = new Date()
    let dmy = `goal_${localStoragVarName.getTime()}`
    console.log(dmy)
    localStorage.setItem(dmy, JSON.stringify(accountDict))

}
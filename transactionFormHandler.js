const pocketMoneyForm = document.getElementById("pocket-money-form");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const inInput = document.getElementById("in");
const outInput = document.getElementById("out");
const categoryInput = document.getElementById("category");
const noteInput = document.getElementById("note");
const submitButton = document.getElementById("transaction-submit");
const cancelEditButton = document.getElementById("cancel-transaction-edit");

let editingTransactionId = null;

document.addEventListener("transaction-edit", (event) => {
    const transaction = event.detail;
    editingTransactionId = transaction.id;
    amountInput.value = transaction.amount;
    dateInput.value = transaction.date;
    categoryInput.value = transaction.category;
    noteInput.value = transaction.note === "No description" ? "" : transaction.note ?? "";
    inInput.checked = transaction.money === "in";
    outInput.checked = transaction.money === "out";
    submitButton.textContent = "Save changes";
    cancelEditButton.hidden = false;
});

cancelEditButton.addEventListener("click", () => {
    editingTransactionId = null;
    pocketMoneyForm.reset();
    submitButton.textContent = "Submit";
    cancelEditButton.hidden = true;
});

pocketMoneyForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const amount = amountInput.value;
    const date = dateInput.value;
    const category = categoryInput.value;
    const note = noteInput.value.length === 0 ? "No description" : noteInput.value;
    const money = inInput.checked ? "in" : "out";

    saveTransaction(date, amount, category, money, note, editingTransactionId);
    window.location.reload();
});

function saveTransaction(date, amount, category, money, note, id) {
    const transaction = { date, amount, category, money, note };
    const transactionId = id || `transaction_${Date.now()}`;
    localStorage.setItem(transactionId, JSON.stringify(transaction));
}


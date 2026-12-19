const transactionsList = document.getElementById("transactions-list");
const transactionListHeading = document.querySelector(".transaction-list-heading");
const transactionSearch = document.getElementById("transaction-search");
const showMoreTransactionsButton = document.getElementById(
    "show-more-transactions"
);
const transactionBatchSize = 5;
let visibleTransactionCount = transactionBatchSize;

function extractTransactions() {
    const transactions = [];

    for (const [id, value] of Object.entries(localStorage)) {
        if (id.startsWith("transaction_")) {
            transactions.push({ id, ...JSON.parse(value) });
        }
    }

    return transactions.sort((a, b) => {
        const dateOrder = String(b.date ?? "").localeCompare(
            String(a.date ?? "")
        );
        if (dateOrder !== 0) return dateOrder;

        const aTimestamp = Number(a.id.slice("transaction_".length));
        const bTimestamp = Number(b.id.slice("transaction_".length));
        if (Number.isFinite(aTimestamp) && Number.isFinite(bTimestamp)) {
            return bTimestamp - aTimestamp;
        }

        return String(b.id).localeCompare(String(a.id));
    });
}

function listTransactions(transactions) {
    transactionsList.replaceChildren();
    transactionListHeading.hidden = transactions.length === 0;

    showMoreTransactionsButton.hidden =
        transactions.length <= visibleTransactionCount;

    if (transactions.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.textContent = transactionSearch.value.trim()
            ? "No matching transactions."
            : "No transactions yet.";
        transactionsList.appendChild(emptyMessage);
        return;
    }

    for (const transaction of transactions.slice(0, visibleTransactionCount)) {
        const item = document.createElement("li");
        item.id = transaction.id;
        item.setAttribute("name", "transactions-list-item");
        const details = document.createElement("span");
        details.className = "transaction-details";
        details.textContent = `${transaction.date}; Amount: ${transaction.amount}; Category: ${transaction.category}; Money in/out: ${transaction.money}; `;
        item.appendChild(details);

        const note = document.createElement("span");
        note.className = "transaction-note";
        note.textContent =
            !transaction.note || transaction.note === "No description"
                ? "—"
                : transaction.note;
        if (note.textContent !== "—") note.title = note.textContent;
        item.appendChild(note);

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            document.dispatchEvent(
                new CustomEvent("transaction-edit", { detail: transaction })
            );
        });
        actions.appendChild(editButton);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteTransaction(transaction.id));
        actions.appendChild(deleteButton);
        item.appendChild(actions);
        transactionsList.appendChild(item);
    }
}

function deleteTransaction(id) {
    localStorage.removeItem(id);
    filterTransactions();
}

function filterTransactions() {
    const query = transactionSearch.value.trim().toLowerCase();
    const matchingTransactions = extractTransactions().filter((transaction) =>
        [transaction.date, transaction.amount, transaction.category, transaction.money, transaction.note]
            .some((value) => String(value ?? "").toLowerCase().includes(query))
    );
    listTransactions(matchingTransactions);
}

transactionSearch.addEventListener("input", () => {
    visibleTransactionCount = transactionBatchSize;
    filterTransactions();
});
showMoreTransactionsButton.addEventListener("click", () => {
    visibleTransactionCount += transactionBatchSize;
    filterTransactions();
});
filterTransactions();

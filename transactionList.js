const transactionsList = document.getElementById("transactions-list");
const transactionSearch = document.getElementById("transaction-search");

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

    if (transactions.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.textContent = transactionSearch.value.trim()
            ? "No matching transactions."
            : "No transactions yet.";
        transactionsList.appendChild(emptyMessage);
        return;
    }

    for (const transaction of transactions) {
        const item = document.createElement("li");
        item.id = transaction.id;
        item.setAttribute("name", "transactions-list-item");
        item.append(
            document.createTextNode(
                `${transaction.date}; Amount: ${transaction.amount}; Category: ${transaction.category}; Money in/out: ${transaction.money}; `
            )
        );

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            document.dispatchEvent(
                new CustomEvent("transaction-edit", { detail: transaction })
            );
        });
        item.appendChild(editButton);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteTransaction(transaction.id));
        item.appendChild(deleteButton);
        transactionsList.appendChild(item);
    }
}

function deleteTransaction(id) {
    localStorage.removeItem(id);
    document.getElementById(id)?.remove();
}

function filterTransactions() {
    const query = transactionSearch.value.trim().toLowerCase();
    const matchingTransactions = extractTransactions().filter((transaction) =>
        [transaction.date, transaction.amount, transaction.category, transaction.money, transaction.note]
            .some((value) => String(value ?? "").toLowerCase().includes(query))
    );
    listTransactions(matchingTransactions);
}

transactionSearch.addEventListener("input", filterTransactions);
filterTransactions();

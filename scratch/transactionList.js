const transactionsListName = document.getElementsByName('transactions-list')[0]

function extractTransactions(){
    const transactions = [];

for (const [key, value] of Object.entries(localStorage)) {
  if (key.startsWith("transaction_")) {
      const parsed = JSON.parse(value);
      transactions.push({ id: key, ...parsed }); 
    } 
  }
  return transactions;
}

function listtransactions(transactions, noOfTransactions) {
    for (let transaction = 0; transaction < noOfTransactions; transaction++) {
        let htmlString = '';
        htmlString += `<li name="transactions-list-item" id="${transactions[transaction].id}">${transactions[transaction].date}; Amount: ${transactions[transaction].amount}; Category: ${transactions[transaction].category}; Money in/out: ${transactions[transaction].money};</li>`
        transactionsListName.innerHTML = htmlString
    }
}

listtransactions(extractTransactions(), 1)
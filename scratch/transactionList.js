const transactionsListName = document.getElementsByName('transactions-list')

function extractTransactions(){
    const transactions = [];

for (const [key, value] of Object.entries(localStorage)) {
  if (key.startsWith("transactions_")) {
      const parsed = JSON.parse(value);
      transactions.push({ id: key, ...parsed }); 
    } 
  }
  return transactions;
}

console.log(transactions); 
function listtransactions(transactions, noOfTransactions) {
    for (transaction = 0; transactions.length < noOfTransactions; transactions++) {
        let htmlString = '';
        htmlString += `<li class="transactions-list-item" id="${transactions[i].id}">${transactions[i].date}; Amount: ${transactions[i].amount}; Category: ${transactions[i].category}; Money in/out: ${transactions[i].money};</li>`
    }
}
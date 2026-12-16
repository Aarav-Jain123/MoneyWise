const transactionsListName = document.getElementsByName('transactions-list')
localStorage.getItem

const allKeys = Object.keys(localStorage);
const transactionKeys = allKeys.filter(key => key.startsWith('transaction_'));

const transactions = transactionKeys.map(key => {
    for (let transaction = 0; transaction < localStorage.length; transaction++) {
    const key = localStorage.key(transaction);
    const value = localStorage.getItem(key);
    transactionsListName.innerHTML += `<li id="${key}">${value.date}: ${value.amount} ${value.category} ${value.money} ${value.note}</li>`
}
});
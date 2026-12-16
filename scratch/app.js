// const inputIncome = 500;
// localStorage.setItem('monthly_income', inputIncome);
const pocketMoneyForm = document.getElementById('pocket-money-form')
const amountId = document.getElementById("amount")
const dateID = document.getElementById('date') 
const inID = document.getElementById('in')
const outID = document.getElementById('out')
const categoryID = document.getElementById('category')
const noteID = document.getElementById('note')
const transactionsListName = document.getElementsByName('transactions-list')

pocketMoneyForm.addEventListener('submit',  (e) => {
    e.preventDefault()
    let amount = amountId.value;
    let date = dateID.value // look how to convert it into string
    let category = categoryID.value;
    let note = noteID.value
    let money;
    if (inID.checked){
        money = "in"
    }
    else if (outID.checked){
        money = "out";
    }
    else {
        money = "error";
    }
    window.location.reload();
    // localStorageSetItem(date, amount, category, money, note)

});

function localStorageSetItem(date, amount, category, money, note) {
    let accountDict = {
        "date": date,
        "amount": amount,
        "category": category,
        "money": money,
        "note": note,
    }
    let localStoragVarName = new Date()
    let dmy = `${localStoragVarName.getTime()}`
    console.log(dmy)
    localStorage.setItem(dmy, JSON.stringify(accountDict))

}

// later link the local storage func, testin just for now
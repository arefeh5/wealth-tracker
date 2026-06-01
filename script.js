// array to hold all transaction objects
let allTransactions = []

// get references to all DOM elements we need to interact with
const balanceSpan = document.getElementById('balance')
const incomeSpan = document.getElementById('incomeTotal')
const expenseSpan = document.getElementById('expenseTotal')
const listContainer = document.getElementById('transactionList')
const form = document.getElementById('transactionForm')
const descInput = document.getElementById('desc')
const amountInput = document.getElementById('amt')
const clearAllBtn = document.getElementById('clearBtn')

// load saved data from localStorage when page loads
function getFromStorage() {
    // try to get existing data from browser storage
    const saved = localStorage.getItem('my_wealth_data')
    
    if(saved) {
        // if data exists, convert from JSON string back to array
        allTransactions = JSON.parse(saved)
    } else {
        // if no saved data, create example transactions so page is not empty
        allTransactions = [
            { id: 1, text: 'Starting balance', value: 500 },
            { id: 2, text: 'Rent', value: -1200 },
            { id: 3, text: 'Freelance work', value: 350 }
        ]
        // save these example transactions to storage
        saveToStorage()
    }
    
    // update the dashboard numbers and transaction list
    updateNumbers()
    showList()
}

// save the current transactions array to localStorage
function saveToStorage() {
    localStorage.setItem('my_wealth_data', JSON.stringify(allTransactions))
}

// calculate and update balance, total income, and total expenses
function updateNumbers() {
    let totalIncome = 0
    let totalExpense = 0
    
    // loop through every transaction to add up income and expenses
    allTransactions.forEach(function(transaction) {
        let amount = transaction.value
        if(amount > 0) {
            // positive numbers are income
            totalIncome = totalIncome + amount
        } else {
            // negative numbers are expenses, multiply by -1 to make positive
            totalExpense = totalExpense + (amount * -1)
        }
    })
    
    // balance is income minus expenses
    let currentBalance = totalIncome - totalExpense
    
    // update the HTML spans with formatted dollar amounts
    balanceSpan.innerHTML = '$' + currentBalance.toFixed(2)
    incomeSpan.innerHTML = '$' + totalIncome.toFixed(2)
    expenseSpan.innerHTML = '$' + totalExpense.toFixed(2)
}

// display all transactions in the transaction list container
function showList() {
    // clear the current list before redrawing
    listContainer.innerHTML = ''
    
    // show friendly message if there are no transactions
    if(allTransactions.length === 0) {
        listContainer.innerHTML = '<p>No transactions yet</p>'
        return
    }
    
    // loop through all transactions and create HTML for each one
    allTransactions.forEach(function(transaction) {
        // create a new div for this transaction
        let div = document.createElement('div')
        
        // add appropriate class based on whether it is income or expense
        if(transaction.value > 0) {
            div.className = 'transaction-item income'
        } else {
            div.className = 'transaction-item expense'
        }
        
        // format the amount with + or - sign and dollar symbol
        let amountDisplay = transaction.value
        let amountText = ''
        
        if(amountDisplay > 0) {
            amountText = '+$' + amountDisplay.toFixed(2)
        } else {
            amountText = '-$' + (amountDisplay * -1).toFixed(2)
        }
        
        // set the HTML content for this transaction div
        div.innerHTML = `
            <span><strong>${transaction.text}</strong></span>
            <span style="color: ${transaction.value > 0 ? '#48bb78' : '#f56565'}">${amountText}</span>
            <button class="delete-transaction" data-id="${transaction.id}">Delete</button>
        `
        
        // add the div to the transaction list container
        listContainer.appendChild(div)
    })
    
    // add click event listeners to all delete buttons
    let allDeleteButtons = document.querySelectorAll('.delete-transaction')
    allDeleteButtons.forEach(function(button) {
        button.addEventListener('click', function(e) {
            let buttonId = parseInt(this.getAttribute('data-id'))
            removeTransaction(buttonId)
        })
    })
}

// add a new transaction to the array and save everything
function addNewTransaction(description, amountValue) {
    // use current timestamp as unique id for this transaction
    let newId = Date.now()
    
    // create the new transaction object
    let newTransaction = {
        id: newId,
        text: description,
        value: parseFloat(amountValue)
    }
    
    // add to the transactions array
    allTransactions.push(newTransaction)
    // save to localStorage
    saveToStorage()
    // update the dashboard numbers
    updateNumbers()
    // redraw the transaction list
    showList()
}

// remove a transaction by its id
function removeTransaction(idToRemove) {
    // create a new array without the transaction to delete
    let remainingTransactions = []
    
    allTransactions.forEach(function(transaction) {
        if(transaction.id !== idToRemove) {
            remainingTransactions.push(transaction)
        }
    })
    
    // replace the old array with the filtered one
    allTransactions = remainingTransactions
    // save to localStorage
    saveToStorage()
    // update the dashboard numbers
    updateNumbers()
    // redraw the transaction list
    showList()
}

// delete all transactions after user confirmation
function eraseAll() {
    // ask user to confirm before deleting everything
    let userSaidYes = confirm('Delete everything? This cannot be undone.')
    
    if(userSaidYes) {
        // empty the transactions array
        allTransactions = []
        // save empty array to localStorage
        saveToStorage()
        // update dashboard (will show zeros)
        updateNumbers()
        // redraw empty transaction list
        showList()
    }
}

// handle form submission when user adds a new transaction
function onSubmitForm(event) {
    // prevent page from refreshing on form submit
    event.preventDefault()
    
    // get values from input fields and remove extra spaces
    let descriptionText = descInput.value.trim()
    let amountNumber = amountInput.value
    
    // validate that description is not empty
    if(descriptionText === '') {
        alert('Please enter a description')
        return
    }
    
    // validate that amount is a valid number
    if(amountNumber === '' || isNaN(amountNumber)) {
        alert('Please enter a valid amount')
        return
    }
    
    // add the new transaction
    addNewTransaction(descriptionText, parseFloat(amountNumber))
    
    // clear the form inputs for the next transaction
    descInput.value = ''
    amountInput.value = ''
    // put cursor back in description field for convenience
    descInput.focus()
}

// set up event listeners for form submission and clear button
form.addEventListener('submit', onSubmitForm)
clearAllBtn.addEventListener('click', eraseAll)

// initialize the app by loading saved data when page loads
getFromStorage()
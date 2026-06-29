// this array holds all my transactions
let allTransactions = []

// get all the html elements i need to work with
const balanceSpan = document.getElementById('balance')
const incomeSpan = document.getElementById('incomeTotal')
const expenseSpan = document.getElementById('expenseTotal')
const listContainer = document.getElementById('transactionList')
const form = document.getElementById('transactionForm')
const descInput = document.getElementById('desc')
const amountInput = document.getElementById('amt')
const clearAllBtn = document.getElementById('clearBtn')

// this loads the transactions from the server when the page first opens
async function loadFromServer() {
    try {
        // ask the server for all the transactions
        const response = await fetch('/api/transactions')
        // if something went wrong throw an error
        if (!response.ok) throw new Error('Failed to load')
        // turn the response into json and save it to my array
        allTransactions = await response.json()
        // update the numbers and the list on the page
        updateNumbers()
        showList()
    } catch (error) {
        // show an error message in the console and a popup
        console.error('Error loading:', error)
        alert('Could not load transactions. Is the server running?')
    }
}

// this adds a new transaction to the server
async function addNewTransaction(description, amountValue) {
    try {
        // send a post request to the server with the new transaction
        const response = await fetch('/api/transactions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: description, value: parseFloat(amountValue) })
        })
        
        // if something went wrong throw an error
        if (!response.ok) throw new Error('Failed to add')
        
        // get the saved transaction from the server
        const savedTransaction = await response.json()
        // add it to my local array
        allTransactions.push(savedTransaction)
        // update the page
        updateNumbers()
        showList()
    } catch (error) {
        // show an error message
        console.error('Error adding:', error)
        alert('Could not add transaction')
    }
}

// this removes a transaction from the server
async function removeTransaction(idToRemove) {
    try {
        // send a delete request to the server with the id
        const response = await fetch(`/api/transactions/${idToRemove}`, { method: 'DELETE' })
        // if something went wrong throw an error
        if (!response.ok) throw new Error('Failed to delete')
        
        // make a new array without the deleted transaction
        const remaining = []
        for (let i = 0; i < allTransactions.length; i++) {
            if (allTransactions[i].id !== idToRemove) {
                remaining.push(allTransactions[i])
            }
        }
        // replace my old array with the new one
        allTransactions = remaining
        // update the page
        updateNumbers()
        showList()
    } catch (error) {
        // show an error message
        console.error('Error deleting:', error)
        alert('Could not delete transaction')
    }
}

// this deletes all transactions
async function eraseAll() {
    // ask the user if they are sure
    if (confirm('Delete everything? This cannot be undone.')) {
        // loop through each transaction and delete it one by one
        for (let i = 0; i < allTransactions.length; i++) {
            await removeTransaction(allTransactions[i].id)
        }
    }
}

// this calculates the balance income and expenses
function updateNumbers() {
    let totalIncome = 0
    let totalExpense = 0
    
    // loop through all transactions
    for (let i = 0; i < allTransactions.length; i++) {
        let amount = allTransactions[i].value
        if (amount > 0) {
            // positive numbers are income
            totalIncome = totalIncome + amount
        } else {
            // negative numbers are expenses
            // multiply by -1 to make it positive for display
            totalExpense = totalExpense + (amount * -1)
        }
    }
    
    // balance is income minus expenses
    let currentBalance = totalIncome - totalExpense
    
    // update the numbers on the page
    balanceSpan.innerHTML = '$' + currentBalance.toFixed(2)
    incomeSpan.innerHTML = '$' + totalIncome.toFixed(2)
    expenseSpan.innerHTML = '$' + totalExpense.toFixed(2)
}

// this shows the list of transactions on the page
function showList() {
    // clear the current list
    listContainer.innerHTML = ''
    
    // show a message if there are no transactions
    if (allTransactions.length === 0) {
        listContainer.innerHTML = '<p>No transactions yet</p>'
        return
    }
    
    // loop through all transactions and create html for each one
    for (let i = 0; i < allTransactions.length; i++) {
        let t = allTransactions[i]
        
        // create a div for this transaction
        let div = document.createElement('div')
        
        // add the right class based on if its income or expense
        if (t.value > 0) {
            div.className = 'transaction-item income'
        } else {
            div.className = 'transaction-item expense'
        }
        
        // format the amount with a plus or minus sign
        let amountText
        if (t.value > 0) {
            amountText = '+$' + t.value.toFixed(2)
        } else {
            amountText = '-$' + (t.value * -1).toFixed(2)
        }
        
        // set the html inside the div
        div.innerHTML = `
            <span><strong>${t.text}</strong></span>
            <span style="color: ${t.value > 0 ? '#48bb78' : '#f56565'}">${amountText}</span>
            <button class="delete-transaction" data-id="${t.id}">Delete</button>
        `
        
        // add the div to the list on the page
        listContainer.appendChild(div)
    }
    
    // add click listeners to all the delete buttons
    const allDeleteButtons = document.querySelectorAll('.delete-transaction')
    for (let i = 0; i < allDeleteButtons.length; i++) {
        allDeleteButtons[i].addEventListener('click', function() {
            const buttonId = parseInt(this.getAttribute('data-id'))
            removeTransaction(buttonId)
        })
    }
}

// this handles when the user submits the form
function onSubmitForm(event) {
    // stop the page from refreshing
    event.preventDefault()
    
    // get the values from the form
    let descriptionText = descInput.value.trim()
    let amountNumber = amountInput.value
    
    // check if description is empty
    if (descriptionText === '') {
        alert('Please enter a description')
        return
    }
    
    // check if amount is empty or not a number
    if (amountNumber === '' || isNaN(amountNumber)) {
        alert('Please enter a valid amount')
        return
    }
    
    // add the new transaction
    addNewTransaction(descriptionText, parseFloat(amountNumber))
    
    // clear the form
    descInput.value = ''
    amountInput.value = ''
    // put the cursor back in the description field
    descInput.focus()
}

// set up the event listeners
form.addEventListener('submit', onSubmitForm)
clearAllBtn.addEventListener('click', eraseAll)

// load the data when the page loads
loadFromServer()
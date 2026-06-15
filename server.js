// bring in express
const express = require('express')
// create the app
const app = express()
// set the port number
const port = 3000

// this lets express read json from the frontend
app.use(express.json())
// this serves my html css and js files from the public folder
app.use(express.static('public'))

// this is where i store all the transactions
// it starts with some example data so the page isnt empty
let allTransactions = [
    { id: 1, text: 'Starting balance', value: 500 },
    { id: 2, text: 'Rent', value: -1200 },
    { id: 3, text: 'Freelance work', value: 350 }
]

// this keeps track of the next id number for new transactions
let nextId = 4

// this is the get endpoint
// it sends back all the transactions when the frontend asks
app.get('/api/transactions', (req, res) => {
    res.json(allTransactions)
})

// this is the post endpoint
// it adds a new transaction to the array
app.post('/api/transactions', (req, res) => {
    // get the text and value from the request body
    const { text, value } = req.body
    
    // make sure both fields exist
    if (!text || value === undefined) {
        return res.status(400).json({ error: 'Missing text or value' })
    }
    
    // create the new transaction object
    const newTransaction = {
        id: nextId,
        text: text,
        value: parseFloat(value)
    }
    
    // add it to the array
    allTransactions.push(newTransaction)
    // increment the id for next time
    nextId++
    
    // send back the saved transaction with a 201 status
    res.status(201).json(newTransaction)
})

// this is the delete endpoint
// it removes a transaction by its id
app.delete('/api/transactions/:id', (req, res) => {
    // get the id from the url and turn it into a number
    const id = parseInt(req.params.id)
    // find the index of the transaction with that id
    const transactionIndex = allTransactions.findIndex(t => t.id === id)
    
    // if not found send a 404 error
    if (transactionIndex === -1) {
        return res.status(404).json({ error: 'Transaction not found' })
    }
    
    // remove it from the array
    allTransactions.splice(transactionIndex, 1)
    // send back a success message
    res.status(200).json({ message: 'Transaction deleted' })
})

// this handles any route that doesnt exist
// sends back a 404 error for unknown routes
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' })
})

// start the server and log that its running
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`)
})
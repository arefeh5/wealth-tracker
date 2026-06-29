// load environment variables from .env file
require('dotenv').config()

// bring in express
const express = require('express')
// bring in prisma client with config
const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')

// create the app
const app = express()
const port = 3000

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
})
// initialize prisma client with the adapter
const prisma = new PrismaClient({ adapter })


// this lets express read json from the frontend
app.use(express.json())
// this serves my html css and js files from the public folder
app.use(express.static('public'))

// this is the get endpoint
// it sends back all the transactions when the frontend asks
app.get('/api/transactions', async (req, res) => {
    try {
        // get all transactions from the database
        const transactions = await prisma.transaction.findMany({
            orderBy: { id: 'asc' }
        })
        res.json(transactions)
    } catch (error) {
        console.error('Error fetching transactions:', error)
        res.status(500).json({ error: 'Failed to fetch transactions' })
    }
})

// this is the post endpoint
// it adds a new transaction to the array
app.post('/api/transactions', async (req, res) => {
    try {
        const { text, value } = req.body
        
        // make sure both fields exist
        if (!text || value === undefined) {
            return res.status(400).json({ error: 'Missing text or value' })
        }
        
        // create the new transaction in the database
        const newTransaction = await prisma.transaction.create({
            data: {
                text: text,
                value: parseFloat(value)
            }
        })
        
        res.status(201).json(newTransaction)
    } catch (error) {
        console.error('Error creating transaction:', error)
        res.status(500).json({ error: 'Failed to create transaction' })
    }
})

// this is the delete endpoint
// it removes a transaction by its id
app.delete('/api/transactions/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id)
        
        // check if the transaction exists
        const existing = await prisma.transaction.findUnique({
            where: { id: id }
        })
        
        if (!existing) {
            return res.status(404).json({ error: 'Transaction not found' })
        }
        
        // delete the transaction from the database
        await prisma.transaction.delete({
            where: { id: id }
        })
        
        res.status(200).json({ message: 'Transaction deleted' })
    } catch (error) {
        console.error('Error deleting transaction:', error)
        res.status(500).json({ error: 'Failed to delete transaction' })
    }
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
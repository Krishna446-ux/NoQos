import express from 'express'
import pool from '../config/db.js'
import router from './routes/api.js'
import cors from 'cors'
const app = express()
app.use(express.json())
const port = 3000

app.use(cors({
    origin: process.env.frontend_url, // Your frontend URL
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false // Set to true if using cookies/sessions
}));
app.use(("/api"), router)
app.get("/", (req, res) => {
    res.json({ "msg": "Send request to /api route" })
})
const server = app.listen(port, () => {
    console.log(`Server running at ${port}`)
})

//Gracefully shutting down the pool connections
const shutdown = () => {
    server.close(async () => {
        try {
            await pool.end()
            console.log("Closed the pool connection")
            process.exit(0)
        }
        catch (err) {
            console.log("Error closing the pool", err)
            process.exit(1)
        }
    })
}
//Someone else closed the OS or other program
process.on("SIGTERM", shutdown)
//Signal Interrupt This ctrl+c
process.on("SIGINT", shutdown)
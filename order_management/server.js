import express from 'express'
import router from './routes/api.js'
import { error_middleware } from './middlewares/order_middleware.js'
const app = express()
const port = 3000
app.use(express.json())

app.use("/api", router)
app.get("/", (req, res) => {
    res.json({ "msg": "Server is running" })
})
app.use(error_middleware)
app.listen(port, () => {
    console.log(`Server listening to ${port}`)
})


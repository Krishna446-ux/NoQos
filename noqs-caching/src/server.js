import express from 'express'
import dbPool from './database/db.js'

const app = express()
import { createClient } from 'redis';

const client = createClient();
client.on('error', (err) => console.error('Redis Client Error', err));
await client.connect();
app.use(express.json())
const port = 3000

app.get("/", (req, res) => {
    res.json({ msg: "Server is running" })
})

app.get("/api/menu", async (req, res) => {
    const requestStart = performance.now();
    res.on("finish", () => {
        console.log("Request latency:", performance.now() - requestStart);
    });
    const merchantId = parseInt(req.query.merchant_id)
    const cacheStart = performance.now();
    const menu = await client.get(`menu:${merchantId}`)
    const cacheEnd = performance.now();

    console.log("CACHE_PERFORMANCE", cacheEnd - cacheStart);
    if (menu != null) {
        res.json(JSON.parse(menu))
        console.log("Cache Hit")
    }
    else {
        console.log("Cache Miss")
        const dbStart = performance.now();
        const [results] = await dbPool.execute("Select * from menu where merchant_id=?", [merchantId])

        const dbEnd = performance.now();
        res.json(results)
        await client.set(`menu:${merchantId}`, JSON.stringify(results), { EX: 60 })
        console.log("DB_PERFORMANCE", dbEnd - dbStart)
    }

})

app.put("/api/menu", async (req, res) => {
    const id = req.query.item_id
    const merchant_id = req.query.merchant_id
    const updated_price = req.query.price

    const [results] = await dbPool.execute('update menu set price=? where id=?   AND merchant_id=?', [updated_price, id, merchant_id])
    //Why are we upating database before
    //. If the database update fails, we shouldn't invalidate a perfectly valid cache.
    const del = await client.del(`menu:${merchant_id}`)
    res.json({ msg: "Menu updated successfully" });
})
app.listen(port, () => {
    console.log(`Server listening at ${port}`)
})
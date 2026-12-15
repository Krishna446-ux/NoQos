import express from 'express'
import pool from '../../config/db.js'
const router = express.Router()

//pool.query -> Client Side parameter escaping
//pool.execute-> Server Side Prepared Statements
router.get("/orders", async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT * FROM orders ORDER BY order_id");
        res.status(200).json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
    }
});
router.get("/orders/:id", async (req, res) => {
    const rawId = req.params.id;
    if (!/^\d+$/.test(rawId)) {
        return res.status(400).json({ error: "Invalid order ID" });
    }
    const order_id = parseInt(rawId, 10);

    if (isNaN(order_id) || order_id <= 0) {
        return res.status(400).json({ error: "Invalid order ID" });
    }

    try {
        // 1. Add 'async' to the function and 'await' to pool.execute()
        // 2. Only grab [rows] (you don't need fields)
        const [rows] = await pool.execute(
            "SELECT * FROM orders WHERE order_id = ?",
            [order_id]
        );

        // 3. Check if the order actually exists
        if (rows.length === 0) {
            return res.status(404).json({ error: "Order not found" });
        }

        // 4. Send the single order object back to the client
        console.log(rows[0])
        res.status(200).json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
    }
});

// order_id int primary key,
//     branch_id int not null,
//     amount numeric(10,2) not null check (amount>=0),
//     order_status varchar(20) not null check(order_status in ('active','cancelled')),
//     created_at timestamp default current_timestamp,

router.post("/orders", async (req, res) => {
    const order_id = Number(req.body.order_id)
    //parse does not verify check as well 
    if (!Number.isInteger(order_id) || order_id <= 0) {
        res.status(400).json({ "msg": "order_id not found or is wrong" })
        return;
    }
    const branch_id = Number(req.body.branch_id)
    if (!Number.isInteger(branch_id) || branch_id <= 0) {
        res.status(400).json({ "msg": "branch_id not found or is wrong" })
        return;
    }
    const amount = Number(req.body.amount)
    if (!Number.isFinite(amount) || amount < 0) {
        res.status(400).json({ "msg": "amount is not valid" })
        return;
    }

    try {
        const [results] = await pool.execute('Insert into orders (order_id,branch_id,amount,order_status) values (?,?,?,?)', [order_id, branch_id, amount, "active"])
        res.status(201).json({ "msg": "Inserted into db sucessfully" })
    }
    catch (err) {
        // 5. Handle specific MySQL errors cleanly
        if (err.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({ error: "branch does not exist" });
        }
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ error: "Duplicate entry" });
        }
        if (err.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
            return res.status(422).json({ error: "Wrong value for status" })
        }

        console.error("Insert error:", err);
        res.status(500).json({ error: "Database error" });
    }
})

export default router
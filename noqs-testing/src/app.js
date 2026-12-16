import express from "express";
import database from "./database.js";
import {
    calculateTotal,
    applyDiscount,
    splitBill
} from "./calculator.js";
export function createApp(db = database) {
    const app = express();


    app.use(express.json());

    app.get("/health", (req, res) => {
        res.status(200).json({ status: "ok" });
    });

    app.post("/api/tax", (req, res) => {
        try {
            const { amount, taxRate } = req.body;
            const total = calculateTotal(amount, taxRate);

            res.status(200).json({ total });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    app.post("/api/discount", (req, res) => {
        try {
            const { amount, discountRate } = req.body;
            const total = applyDiscount(amount, discountRate);

            res.status(200).json({ total });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    app.post("/api/split", (req, res) => {
        try {
            const { amount, numberOfPeople } = req.body;
            const shares = splitBill(amount, numberOfPeople);

            res.status(200).json({ shares });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });
    app.get("/api/orders/:id", async (req, res) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isSafeInteger(id) || id <= 0) {
                return res.status(400).json({
                    error: "Invalid order ID"
                });
            }

            const order = await db.findOrder(id);

            if (!order) {
                return res.status(404).json({
                    error: "Order not found"
                });
            }

            return res.status(200).json(order);

        } catch (error) {
            return res.status(500).json({
                error: "Internal server error"
            });
        }
    });
    return app;
}

export default createApp();
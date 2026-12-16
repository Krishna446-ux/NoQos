import request from "supertest";
import { createApp } from "../src/app.js";
import {
    describe, test, expect, jest
} from "@jest/globals";

describe("Orders API", () => {
    test("Returns an existing order", async () => {
        const mockDatabase = {
            findOrder: jest.fn().mockResolvedValue({
                id: 1,
                amount: 1000
            })
        };

        const app = createApp(mockDatabase);

        await request(app).get("/api/orders/1").expect(200).expect({ id: 1, amount: 1000 });

        expect(mockDatabase.findOrder).toHaveBeenCalledWith(1);

        expect(mockDatabase.findOrder).toHaveBeenCalledTimes(1);
    });
    test("Order Not Found", async () => {
        const mockDatabase = {
            findOrder: jest.fn().mockResolvedValue(null)
        };

        const app = createApp(mockDatabase);

        await request(app).get("/api/orders/1").expect(404, { error: 'Order not found' })

        expect(mockDatabase.findOrder).toHaveBeenCalledWith(1);

        expect(mockDatabase.findOrder).toHaveBeenCalledTimes(1);
    });
    test("Database Faliure", async () => {
        const mockDatabase = {
            // We are creating the function of database which is mockingly throwing the error
            // so in express the database is throwing the error
            // because we created it
            findOrder: jest.fn().mockRejectedValue(new Error("Database Cannot Be Connected"))
        };
        // return res.status(500).json({
        //     error: "Internal server error"
        // });
        const app = createApp(mockDatabase);

        await request(app).get("/api/orders/1").expect(500, { error: 'Internal server error' })

        expect(mockDatabase.findOrder).toHaveBeenCalledWith(1);

        expect(mockDatabase.findOrder).toHaveBeenCalledTimes(1);
    });
});
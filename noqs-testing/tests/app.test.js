import request from "supertest";
import { createApp } from "../src/app.js";
import { describe, test, expect } from "@jest/globals";
import database from '../src/database.js'
const app = createApp()
describe("Health endpoint", () => {
    test("Returns server health status", async () => {
        const response = await request(app)
            .get("/health");

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ status: "ok" });
    });
});

describe("Tax API", () => {
    test("Valid Calculation", async () => {
        const response = await request(app)
            .post("/api/tax")
            .send({
                amount: 1000,
                taxRate: 18
            });

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ total: 1180 });
        expect(response.headers["content-type"]).toMatch(/application\/json/);
    });

    test("Invalid Amount", async () => {
        const response = await request(app)
            .post("/api/tax")
            .send({
                amount: -100,
                taxRate: 18
            });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty(
            "error", "Amount cannot be negative"
        );
    });

    test("Missing Tax Rate", async () => {
        const response = await request(app)
            .post("/api/tax")
            .send({
                amount: 1000
            });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty(
            "error", "Tax must be a finite number"
        );
    });
});

describe("Discount API", () => {
    test("Valid discount", async () => {
        await request(app)
            .post("/api/discount")
            .send({ amount: 100, discountRate: 20 })
            .expect(200)
            .expect("Content-Type", /application\/json/)
            .expect({ total: 80 });
    });

    test("Invalid discount", async () => {
        await request(app)
            .post("/api/discount")
            .send({ amount: 100, discountRate: 120 })
            .expect(400)
            .expect({ error: "Invalid discount rate" });
    });
});

describe("Split API", () => {
    test("Valid split", async () => {
        await request(app)
            .post("/api/split")
            .send({ amount: 100, numberOfPeople: 3 })
            .expect(200)
            .expect("Content-Type", /application\/json/)
            .expect({ shares: [33.34, 33.33, 33.33] });
    });

    test("Invalid number of people", async () => {
        await request(app)
            .post("/api/split")
            .send({ amount: 100, numberOfPeople: 0 })
            .expect(400)
            .expect({ error: "Invalid number of people" });
    });
});

test("Unknown endpoint returns 404", async () => {
    await request(app)
        .get("/unknown")
        .expect(404);
});
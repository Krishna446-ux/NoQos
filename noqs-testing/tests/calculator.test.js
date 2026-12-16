import {
    calculateTotal,
    applyDiscount,
    splitBill
} from '../src/calculator.js';
import { describe, expect, test } from '@jest/globals';

describe("calculateTotal", () => {

    test("Normal scenario", () => {
        expect(calculateTotal(1000, 18)).toBe(1180);
    });

    test("Zero amount", () => {
        expect(calculateTotal(0, 18)).toBe(0);
    });

    test("Zero tax", () => {
        expect(calculateTotal(100, 0)).toBe(100);
    });

    test("Maximum tax", () => {
        expect(calculateTotal(10, 100)).toBe(20);
    });

    test("Negative amount", () => {
        expect(() => calculateTotal(-100, 18))
            .toThrow("Amount cannot be negative");
    });

    test("Negative tax", () => {
        expect(() => calculateTotal(100, -18))
            .toThrow("Tax cannot be negative");
    });

    test("Excessive tax", () => {
        expect(() => calculateTotal(100, 118))
            .toThrow("Tax cannot exceed 100");
    });

    test("Invalid amount type", () => {
        expect(() => calculateTotal("100", 11))
            .toThrow("Amount must be a finite number");
    });

    test("Invalid tax type", () => {
        expect(() => calculateTotal(100, "18"))
            .toThrow("Tax must be a finite number");
    });

    test("Decimal precision", () => {
        expect(calculateTotal(99.99, 18)).toBe(117.99);
    });

    test("NaN amount", () => {
        expect(() => calculateTotal(NaN, 18)).toThrow();
    });

    test("Infinite tax", () => {
        expect(() => calculateTotal(100, Infinity)).toThrow();
    });
});

describe("applyDiscount", () => {
    test.each([
        [100, 20, 80],
        [100, 0, 100],
        [100, 100, 0],
        [0, 20, 0],
        [99.99, 10, 89.99]
    ])("Discount on %s at %s%% returns %s",
        (amount, rate, expected) => {
            expect(applyDiscount(amount, rate)).toBe(expected);
        }
    );

    test.each([
        [-100, 20],
        [100, -10],
        [100, 101],
        ["100", 20],
        [100, NaN]
    ])("Rejects invalid inputs: %s, %s", (amount, rate) => {
        expect(() => applyDiscount(amount, rate)).toThrow();
    });
});

describe("splitBill", () => {
    test.each([
        [100, 2, [50, 50]],
        [100, 3, [33.34, 33.33, 33.33]],
        [100, 1, [100]],
        [0, 2, [0, 0]],
        [0.01, 3, [0.01, 0, 0]]
    ])("Splits %s among %s people",
        (amount, people, expected) => {
            expect(splitBill(amount, people)).toEqual(expected);
        }
    );

    test.each([
        [-100, 2],
        [100, 0],
        [100, -2],
        [100, 2.5],
        ["100", 2]
    ])("Rejects invalid inputs: %s, %s", (amount, people) => {
        expect(() => splitBill(amount, people)).toThrow();
    });

    test("Split amounts must sum to the original bill", () => {
        const shares = splitBill(100, 3);
        const total = shares.reduce((sum, share) => sum + share, 0);

        expect(total).toBeCloseTo(100, 2);
    });
});
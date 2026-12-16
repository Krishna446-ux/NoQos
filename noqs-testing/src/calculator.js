export function calculateTotal(amount, taxRate) {
    if (!Number.isFinite(amount)) {
        throw new Error("Amount must be a finite number");
    }

    if (!Number.isFinite(taxRate)) {
        throw new Error("Tax must be a finite number");
    }

    if (amount < 0) {
        throw new Error("Amount cannot be negative");
    }

    if (taxRate < 0) {
        throw new Error("Tax cannot be negative");
    }

    if (taxRate > 100) {
        throw new Error("Tax cannot exceed 100");
    }

    const total = amount + (amount * taxRate / 100);

    return Math.round(total * 100) / 100;
}


export function applyDiscount(amount, discountRate) {
    if (!Number.isFinite(amount) || amount < 0) {
        throw new Error("Invalid amount");
    }

    if (!Number.isFinite(discountRate) ||
        discountRate < 0 || discountRate > 100) {
        throw new Error("Invalid discount rate");
    }

    const total = amount - (amount * discountRate / 100);

    return Math.round(total * 100) / 100;
}

export function splitBill(amount, numberOfPeople) {
    if (!Number.isFinite(amount) || amount < 0) {
        throw new Error("Invalid amount");
    }

    if (!Number.isSafeInteger(numberOfPeople) ||
        numberOfPeople <= 0) {
        throw new Error("Invalid number of people");
    }
    //For the case of 100/3 -> 33.3 how do you divide the remainder of the money
    //like 99.9, we need our 0.1
    const paise = Math.round(amount * 100);
    const base = Math.floor(paise / numberOfPeople);
    const remainder = paise % numberOfPeople;

    const shares = [];

    for (let i = 0; i < numberOfPeople; i++) {
        let cents = base;

        // Give 1 extra cent to the first few people to use up the remainder
        if (i < remainder) {
            cents += 1;
        }

        // Convert cents back to dollars/rupees and add to the list
        shares.push(cents / 100);
    }

    return shares;

}
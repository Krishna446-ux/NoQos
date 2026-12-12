export function error_middleware(err, req, res, next) {
    if (err.status) {
        return res.status(err.status).json({ "msg": err.message })
    }
    res.status(500).json({ "msg": err.message })
}


export const validate_request = (req, res, next) => {
    const customerId = req.body?.customerId;
    const branchId = req.body?.branchId;
    const products = req.body?.products;

    if ((!Number.isInteger(branchId) || branchId <= 0) || (!Number.isInteger(customerId) || customerId <= 0) || (!Array.isArray(products) || products.length === 0)) {
        const error = new Error("Bad Request No Customer Id or products found")
        error.status = 400
        next(error)
        return;
    }

    // checking for each products in products
    const isValidProducts = products.every(item => {
        const productId = item?.productId
        const quantity = item?.quantity
        return ((Number.isInteger(productId)) && (productId > 0) && (Number.isInteger(quantity)) && (quantity > 0))
    })
    if (!isValidProducts) {
        const error = new Error("Invalid products: each needs productId and quantity");
        error.status = 400;
        next(error);
        return;
    }
    next();
}
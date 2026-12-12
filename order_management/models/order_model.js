let orders = []
let nextOrderId = 1;
export const updateOrder = (id, body) => {
    orders = orders.map(item => {
        if (item.orderId !== id) return item;
        else {
            return { ...body, "orderId": id };
        }
    })
}
export const pushOrder = (body) => {
    const order = { ...body, "orderId": nextOrderId }
    nextOrderId += 1
    orders.push(order)
    return order
}

export const orderFound = (id) => orders.some(item => item.orderId === id)
import menu from '../models/menu_model.js'
import { pushOrder, updateOrder, orderFound } from '../models/order_model.js'

export const postOrder = (req, res, next) => {

    const order = pushOrder(req.body)

    res.status(201).json({ "msg": "Succesfully added the order", "orderID": order.orderId })
}

export const fetchMenu = (req, res, next) => {
    if (!menu) {
        const error = new Error("Menu Not Found")
        error.status(404)
        next(error)
        return;
    }
    res.json(menu)
}
export const putOrder = (req, res, next) => {
    const id = Number(req.params.id);
    const found = orderFound(id)
    if (!found) {
        const error = new Error("orderId not found")
        error.status = 404
        next(error)
        return
    }
    updateOrder(id, req.body)
    res.status(200).json({ "msg": "Successfully updated the order" })
}
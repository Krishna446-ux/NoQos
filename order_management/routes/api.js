import express from 'express';
import { postOrder, fetchMenu, putOrder } from '../controller/order_controller.js'
import { validate_request } from '../middlewares/order_middleware.js';
const router = express.Router();

//Thi is the api contract
// {    
//     "orderId": 1,
//     "customerId": 101,
//     "products": [
//         {
//             "productId": 1,
//             "quantity": 2
//         },
//         {
//             "productId": 6,
//             "quantity": 3
//         }
//     ]
// }





router.get("/menu", fetchMenu)

router.post("/orders", validate_request, postOrder)
// But before implementing the POST handler, we need to define its API contract.

// An API contract specifies what data the client must send and what response the server will return.
router.put("/orders/:id", validate_request, putOrder)

export default router
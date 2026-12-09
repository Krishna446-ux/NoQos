function CartSummary({ totalPrice, totalQuantity }) {
    return (
        <div className="mt-6 flex flex-col gap-3">
            <h2 className="text-lg font-bold">Order Summary</h2>

            <div className="flex justify-between text-gray-600">
                <p>Total Quantity</p>
                <p>{totalQuantity}</p>
            </div>

            <div className="flex justify-between border-t pt-3 font-bold">
                <p>Total Price</p>
                <p>₹{totalPrice}</p>
            </div>
        </div>
    )
}

export default CartSummary
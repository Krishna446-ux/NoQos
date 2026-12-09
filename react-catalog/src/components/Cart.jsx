import CartItem from "./CartItem"
import CartSummary from "./CartSummary"

function Cart({ cart, totalPrice, totalQuantity, handleAdd, handleSubtract }) {
    return (
        <div className="border border-gray-200 rounded-xl p-5 bg-white">
            <h2 className="text-xl font-bold mb-4">Your Cart</h2>

            {cart.length === 0 && (
                <p className="text-gray-500">Your cart is empty.</p>
            )}

            <div className="flex flex-col gap-4">
                {cart.map(item => (
                    <CartItem
                        key={item.id}
                        item={item}
                        handleAdd={handleAdd}
                        handleSubtract={handleSubtract}
                    />
                ))}
            </div>

            <CartSummary
                totalPrice={totalPrice}
                totalQuantity={totalQuantity}
            />
        </div>
    )
}

export default Cart
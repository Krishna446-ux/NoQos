function CartItem({ item, handleAdd, handleSubtract }) {
    return (
        <div className="flex items-center gap-3 border-b border-gray-200 pb-4">
            <img
                src={item.image}
                alt={item.name}
                className="w-16 h-16 object-cover rounded-lg"
            />

            <div className="flex-1">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-gray-500">₹{item.price}</p>

                <div className="flex items-center gap-3 mt-2">
                    <button
                        className="border rounded px-3 py-1 cursor-pointer"
                        onClick={() => handleSubtract(item)}
                    >
                        -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                        className="border rounded px-3 py-1 cursor-pointer"
                        onClick={() => handleAdd(item)}
                    >
                        +
                    </button>
                </div>
            </div>

            <p className="font-semibold">
                ₹{item.price * item.quantity}
            </p>
        </div>
    )
}

export default CartItem
function ProductCard({ item, handleAdd }) {
    return (
        <div className="border border-gray-200 rounded-xl p-4 
                        flex flex-col gap-3 bg-white shadow-sm">

            <img
                src={item.image}
                alt={item.name}
                className="w-full h-48 object-cover rounded-lg"
            />

            <p className="text-xs uppercase text-gray-500">
                {item.category}
            </p>

            <h2 className="text-lg font-semibold text-gray-900">
                {item.name}
            </h2>

            <p className="text-sm text-gray-500">
                {item.description}
            </p>

            <div className="flex justify-between items-center mt-auto pt-3">
                <p className="text-xl font-bold">
                    ₹{item.price}
                </p>
                <button className="bg-gray-900 text-white px-4 py-2
                                   rounded-lg hover:bg-gray-700 cursor-pointer"
                    onClick={() => handleAdd(item)}
                >
                    Add to Cart
                </button>
            </div>

        </div>
    )
}

export default ProductCard
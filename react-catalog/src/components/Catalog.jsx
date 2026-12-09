import ProductCard from "./ProductCard"

function Catalog({ products, handleAdd }) {
    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">
                Product Catalog
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 
                            lg:grid-cols-3 gap-6">
                {products?.map(item => {
                    return <ProductCard key={item.id} item={item} handleAdd={handleAdd} />
                })}
            </div>
        </div>
    )
}

export default Catalog
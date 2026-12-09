import { products } from './data/product'
import Cart from './components/Cart'
import Catalog from './components/Catalog'
import { useCart } from './hooks/useCart'

function App() {
  const { cart, totalPrice, totalQuantity, handleAdd, handleSubtract } = useCart()

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-6xl p-4 md:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
          <Catalog products={products} handleAdd={handleAdd} />
          <div className="lg:sticky lg:top-6">
            <Cart
              cart={cart}
              totalPrice={totalPrice}
              handleAdd={handleAdd}
              handleSubtract={handleSubtract}
              totalQuantity={totalQuantity}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App

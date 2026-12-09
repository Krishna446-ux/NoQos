import { useMemo, useState } from 'react'

export function useCart() {
  const [cart, setCart] = useState([])

  const totalPrice = useMemo(() => {
    return cart.reduce((total, item) => {
      return total + item.price * item.quantity
    }, 0)
  }, [cart])

  const totalQuantity = useMemo(() => {
    return cart.reduce((total, item) => {
      return total + item.quantity
    }, 0)
  }, [cart])

  function handleAdd(item) {
    setCart(prevCart => {
      const exists = prevCart.some(element => element.id === item.id)

      if (exists) {
        return prevCart.map(element =>
          element.id === item.id
            ? { ...element, quantity: element.quantity + 1 }
            : element
        )
      }

      return [...prevCart, { ...item, quantity: 1 }]
    })
  }

  function handleSubtract(item) {
    setCart(prevCart =>
      prevCart.flatMap(element => {
        if (element.id !== item.id) return [element]

        if (element.quantity > 1) {
          return [{ ...element, quantity: element.quantity - 1 }]
        }

        return [] // Removes the item from the cart
      })
    )
  }

  return { cart, totalPrice, totalQuantity, handleAdd, handleSubtract }
}

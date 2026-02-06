import { renderHook, act } from '@testing-library/react-hooks'
import { CartProvider, useCart } from './CartContext'

describe('CartContext', () => {
  test('adds item to empty cart', () => {
    const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>
    const { result } = renderHook(() => useCart(), { wrapper })

    act(() => {
      result.current.addToCart({ id: 1, name: 'T-Shirt', price: 24.99 })
    })

    expect(result.current.cart.length).toBe(1)
    expect(result.current.cartCount).toBe(1)
  })

  test('increments quantity for existing items', () => {
    const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>
    const { result } = renderHook(() => useCart(), { wrapper })

    act(() => {
      result.current.addToCart({ id: 1, name: 'T-Shirt', price: 24.99 })
      result.current.addToCart({ id: 1, name: 'T-Shirt', price: 24.99 })
    })

    expect(result.current.cart[0].quantity).toBe(2)
    expect(result.current.cartCount).toBe(2)
  })
})
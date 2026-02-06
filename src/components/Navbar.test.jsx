import { render, screen } from '@testing-library/react'
import Navbar from './NavBar' // Make sure this matches your file name case
import { CartProvider } from '../context/CartContext'

describe('Navbar', () => {
  test('renders shop logo and navigation links', () => {
    render(
      <CartProvider>
        <Navbar />
      </CartProvider>
    )

    // Updated assertions for generic e-commerce
    expect(screen.getByText('ShopEase')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /home/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /products/i })).toBeInTheDocument()
    expect(screen.getByTestId('cart-icon')).toBeInTheDocument()
  })

  test('displays cart item count', () => {
    const cartValue = {
      cart: [{ id: 1, quantity: 3 }], // Changed to 3 items for variety
      cartCount: 3
    }

    render(
      <CartProvider value={cartValue}>
        <Navbar />
      </CartProvider>
    )

    expect(screen.getByText('3')).toBeInTheDocument()
  })

  test('renders user account link', () => {
    render(
      <CartProvider>
        <Navbar />
      </CartProvider>
    )

    expect(screen.getByRole('link', { name: /account/i })).toBeInTheDocument()
  })
})
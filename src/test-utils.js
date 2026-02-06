import { render } from '@testing-library/react'
import { CartProvider } from './context/CartContext'
import { BrowserRouter } from 'react-router-dom'

const AllProviders = ({ children }) => {
  return (
    <BrowserRouter>
      <CartProvider>
        {children}
      </CartProvider>
    </BrowserRouter>
  )
}

const customRender = (ui, options) => 
  render(ui, { wrapper: AllProviders, ...options })

export * from '@testing-library/react'
export { customRender as render }
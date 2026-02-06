import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import ProductPage from './ProductPage'

describe('ProductPage', () => {
  test('renders loading state initially', () => {
    render(
      <BrowserRouter>
        <ProductPage />
      </BrowserRouter>
    )
    expect(screen.getByText('Loading product...')).toBeInTheDocument()
  })

  test('displays product details after load', async () => {
    render(
      <BrowserRouter>
        <ProductPage />
      </BrowserRouter>
    )
    
    // Wait for mock data to load
    await screen.findByText('Classic Cotton T-Shirt')
    expect(screen.getByText('$24.99')).toBeInTheDocument()
    expect(screen.getByText('Size:')).toBeInTheDocument()
    expect(screen.getByText('Color:')).toBeInTheDocument()
  })
})
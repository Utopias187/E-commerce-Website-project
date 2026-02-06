import { render, screen } from '@testing-library/react'
import HomePage from './HomePage'

describe('HomePage', () => {
  test('renders featured products heading', () => {
    render(<HomePage />)
    expect(screen.getByText('Featured Products')).toBeInTheDocument()
  })

  test('displays product cards', () => {
    render(<HomePage />)
    expect(screen.getAllByTestId('product-card')).toHaveLength(3)
  })

  test('shows product ratings', () => {
    render(<HomePage />)
    expect(screen.getAllByTestId('star-icon').length).toBeGreaterThan(0)
  })
})
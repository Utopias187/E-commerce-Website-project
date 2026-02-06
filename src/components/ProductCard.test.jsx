import { render, screen, fireEvent } from '@testing-library/react';
import { CartProvider } from '../../../context/CartContext';
import ProductCard from '../ProductCard';
import '@testing-library/jest-dom';

const mockProduct = {
  id: 1,
  name: 'Premium Headphones',
  price: 199.99,
  images: ['/headphones.jpg'],
  rating: 4.5,
  reviewCount: 128,
  category: 'electronics',
  isNew: true,
  description: 'High-quality noise-cancelling headphones'
};

describe('ProductCard', () => {
  test('renders product information correctly', () => {
    render(
      <CartProvider>
        <ProductCard product={mockProduct} />
      </CartProvider>
    );

    expect(screen.getByText(mockProduct.name)).toBeInTheDocument();
    expect(screen.getByText(`$${mockProduct.price.toFixed(2)}`)).toBeInTheDocument();
    expect(screen.getByText('New')).toBeInTheDocument();
    expect(screen.getByText(`(${mockProduct.reviewCount})`)).toBeInTheDocument();
  });

  test('shows add to cart button on hover', async () => {
    render(
      <CartProvider>
        <ProductCard product={mockProduct} />
      </CartProvider>
    );

    const card = screen.getByRole('link');
    fireEvent.mouseEnter(card);
    expect(await screen.findByText('Add to Cart')).toBeInTheDocument();
  });

  test('navigates to product page when clicked', () => {
    render(
      <CartProvider>
        <ProductCard product={mockProduct} />
      </CartProvider>
    );

    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      `/product/${mockProduct.id}`
    );
  });
});
// cartContext.js
import { createContext, useContext, useState, useMemo } from 'react';

// Create context
const CartContext = createContext();

// Context provider component
export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  // Add to cart function
  const addToCart = (product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  // Remove from cart function
  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  // Update quantity function
  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  // Calculate totals
  const cartTotal = useMemo(() => 
    cart.reduce((total, item) => total + (item.price * item.quantity), 0), 
    [cart]
  );

  const cartCount = useMemo(() => 
    cart.reduce((count, item) => count + item.quantity, 0), 
    [cart]
  );

  // Checkout function
  const proceedToCheckout = () => {
    // Here you would typically:
    // 1. Validate the cart
    // 2. Process payment
    // 3. Clear the cart
    console.log('Checkout initiated with:', cart);
    return cart;
  };

  // Context value
  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    cartTotal,
    cartCount,
    proceedToCheckout
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook for consuming context
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

// CheckoutButton component
export const CheckoutButton = ({ onClick, ...props }) => {
  const { cartCount, cartTotal, proceedToCheckout } = useCart();

  const handleClick = () => {
    proceedToCheckout();
    if (onClick) onClick();
  };

  return (
    <button
      onClick={handleClick}
      disabled={cartCount === 0}
      style={{
        padding: '12px 24px',
        backgroundColor: cartCount === 0 ? '#cccccc' : '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        fontSize: '16px',
        fontWeight: 'bold',
        cursor: cartCount === 0 ? 'not-allowed' : 'pointer',
        transition: 'background-color 0.3s',
        marginTop: '20px',
      }}
      onMouseOver={(e) => {
        if (cartCount > 0) {
          e.target.style.backgroundColor = '#0056b3';
        }
      }}
      onMouseOut={(e) => {
        if (cartCount > 0) {
          e.target.style.backgroundColor = '#007bff';
        }
      }}
      {...props}
    >
      {cartCount === 0 ? 'Your Cart is Empty' : `Proceed to Checkout ($${cartTotal.toFixed(2)})`}
    </button>
  );
};
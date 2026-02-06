import { useState } from 'react';
import { useCart } from '../context/CartContext';

const CheckoutPage = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    shipping: {
      firstName: '',
      lastName: '',
      email: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United States'
    },
    payment: {
      method: 'credit',
      cardName: '',
      cardNumber: '',
      expiry: '',
      cvv: '',
      paypalEmail: ''
    }
  });
  const [errors, setErrors] = useState({});
  const [orderPlaced, setOrderPlaced] = useState(false);

  const handleChange = (e, section) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [name]: value
      }
    }));
  };

  const validateStep = () => {
    const newErrors = {};
    
    if (step === 1) {
      if (!formData.shipping.firstName) newErrors.firstName = 'First name is required';
      if (!formData.shipping.lastName) newErrors.lastName = 'Last name is required';
      if (!formData.shipping.email) newErrors.email = 'Email is required';
      else if (!/^\S+@\S+\.\S+$/.test(formData.shipping.email)) newErrors.email = 'Invalid email format';
      if (!formData.shipping.address) newErrors.address = 'Address is required';
      if (!formData.shipping.city) newErrors.city = 'City is required';
      if (!formData.shipping.zipCode) newErrors.zipCode = 'ZIP code is required';
    } else if (step === 2) {
      if (formData.payment.method === 'credit') {
        if (!formData.payment.cardName) newErrors.cardName = 'Name on card is required';
        if (!formData.payment.cardNumber) newErrors.cardNumber = 'Card number is required';
        else if (!/^\d{16}$/.test(formData.payment.cardNumber)) newErrors.cardNumber = 'Invalid card number';
        if (!formData.payment.expiry) newErrors.expiry = 'Expiry date is required';
        if (!formData.payment.cvv) newErrors.cvv = 'CVV is required';
        else if (!/^\d{3,4}$/.test(formData.payment.cvv)) newErrors.cvv = 'Invalid CVV';
      } else if (formData.payment.method === 'paypal' && !formData.payment.paypalEmail) {
        newErrors.paypalEmail = 'PayPal email is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep()) setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateStep()) {
      // In a real app, you would process payment here
      console.log('Order submitted:', { ...formData, cart, total: cartTotal });
      setOrderPlaced(true);
      clearCart();
    }
  };

  if (orderPlaced) {
    return (
      <div className="order-confirmation">
        <h2>Thank you for your order!</h2>
        <div className="confirmation-details">
          <p>Your order has been placed successfully.</p>
          <p>A confirmation email has been sent to <strong>{formData.shipping.email}</strong></p>
          <p>Order total: <strong>${cartTotal.toFixed(2)}</strong></p>
        </div>
        <button 
          onClick={() => window.location.href = '/'}
          className="continue-shopping-btn"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>
      
      <div className="checkout-progress">
        <div className={`step ${step >= 1 ? 'active' : ''}`}>
          <span>1</span>
          <p>Shipping</p>
        </div>
        <div className={`step ${step >= 2 ? 'active' : ''}`}>
          <span>2</span>
          <p>Payment</p>
        </div>
        <div className={`step ${step >= 3 ? 'active' : ''}`}>
          <span>3</span>
          <p>Review</p>
        </div>
      </div>
      
      <div className="checkout-container">
        <form onSubmit={handleSubmit} className="checkout-form">
          {step === 1 && (
            <div className="form-step">
              <h2>Shipping Information</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label>First Name*</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.shipping.firstName}
                    onChange={(e) => handleChange(e, 'shipping')}
                    className={errors.firstName ? 'error' : ''}
                  />
                  {errors.firstName && <span className="error-message">{errors.firstName}</span>}
                </div>
                
                <div className="form-group">
                  <label>Last Name*</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.shipping.lastName}
                    onChange={(e) => handleChange(e, 'shipping')}
                    className={errors.lastName ? 'error' : ''}
                  />
                  {errors.lastName && <span className="error-message">{errors.lastName}</span>}
                </div>
              </div>
              
              <div className="form-group">
                <label>Email*</label>
                <input
                  type="email"
                  name="email"
                  value={formData.shipping.email}
                  onChange={(e) => handleChange(e, 'shipping')}
                  className={errors.email ? 'error' : ''}
                />
                {errors.email && <span className="error-message">{errors.email}</span>}
              </div>
              
              <div className="form-group">
                <label>Address*</label>
                <input
                  type="text"
                  name="address"
                  value={formData.shipping.address}
                  onChange={(e) => handleChange(e, 'shipping')}
                  className={errors.address ? 'error' : ''}
                />
                {errors.address && <span className="error-message">{errors.address}</span>}
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>City*</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.shipping.city}
                    onChange={(e) => handleChange(e, 'shipping')}
                    className={errors.city ? 'error' : ''}
                  />
                  {errors.city && <span className="error-message">{errors.city}</span>}
                </div>
                
                <div className="form-group">
                  <label>State*</label>
                  <select
                    name="state"
                    value={formData.shipping.state}
                    onChange={(e) => handleChange(e, 'shipping')}
                    className={errors.state ? 'error' : ''}
                  >
                    <option value="">Select State</option>
                    <option value="AL">Alabama</option>
                    {/* Add all other states */}
                  </select>
                  {errors.state && <span className="error-message">{errors.state}</span>}
                </div>
                
                <div className="form-group">
                  <label>ZIP Code*</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.shipping.zipCode}
                    onChange={(e) => handleChange(e, 'shipping')}
                    className={errors.zipCode ? 'error' : ''}
                  />
                  {errors.zipCode && <span className="error-message">{errors.zipCode}</span>}
                </div>
              </div>
              
              <div className="form-actions">
                <button
                  type="button"
                  onClick={nextStep}
                  className="next-step-btn"
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}
          
          {step === 2 && (
            <div className="form-step">
              <h2>Payment Method</h2>
              
              <div className="payment-methods">
                <label className={`payment-option ${formData.payment.method === 'credit' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="method"
                    value="credit"
                    checked={formData.payment.method === 'credit'}
                    onChange={(e) => handleChange(e, 'payment')}
                  />
                  Credit Card
                </label>
                
                <label className={`payment-option ${formData.payment.method === 'paypal' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="method"
                    value="paypal"
                    checked={formData.payment.method === 'paypal'}
                    onChange={(e) => handleChange(e, 'payment')}
                  />
                  PayPal
                </label>
              </div>
              
              {formData.payment.method === 'credit' ? (
                <div className="credit-card-form">
                  <div className="form-group">
                    <label>Name on Card*</label>
                    <input
                      type="text"
                      name="cardName"
                      value={formData.payment.cardName}
                      onChange={(e) => handleChange(e, 'payment')}
                      className={errors.cardName ? 'error' : ''}
                    />
                    {errors.cardName && <span className="error-message">{errors.cardName}</span>}
                  </div>
                  
                  <div className="form-group">
                    <label>Card Number*</label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.payment.cardNumber}
                      onChange={(e) => handleChange(e, 'payment')}
                      placeholder="1234 5678 9012 3456"
                      className={errors.cardNumber ? 'error' : ''}
                    />
                    {errors.cardNumber && <span className="error-message">{errors.cardNumber}</span>}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry Date*</label>
                      <input
                        type="text"
                        name="expiry"
                        value={formData.payment.expiry}
                        onChange={(e) => handleChange(e, 'payment')}
                        placeholder="MM/YY"
                        className={errors.expiry ? 'error' : ''}
                      />
                      {errors.expiry && <span className="error-message">{errors.expiry}</span>}
                    </div>
                    
                    <div className="form-group">
                      <label>CVV*</label>
                      <input
                        type="text"
                        name="cvv"
                        value={formData.payment.cvv}
                        onChange={(e) => handleChange(e, 'payment')}
                        placeholder="123"
                        className={errors.cvv ? 'error' : ''}
                      />
                      {errors.cvv && <span className="error-message">{errors.cvv}</span>}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="paypal-form">
                  <div className="form-group">
                    <label>PayPal Email*</label>
                    <input
                      type="email"
                      name="paypalEmail"
                      value={formData.payment.paypalEmail}
                      onChange={(e) => handleChange(e, 'payment')}
                      className={errors.paypalEmail ? 'error' : ''}
                    />
                    {errors.paypalEmail && <span className="error-message">{errors.paypalEmail}</span>}
                  </div>
                </div>
              )}
              
              <div className="form-actions">
                <button
                  type="button"
                  onClick={prevStep}
                  className="back-btn"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="next-step-btn"
                >
                  Review Order
                </button>
              </div>
            </div>
          )}
          
          {step === 3 && (
            <div className="form-step">
              <h2>Review Your Order</h2>
              
              <div className="order-review-section">
                <h3>Shipping Information</h3>
                <p>{formData.shipping.firstName} {formData.shipping.lastName}</p>
                <p>{formData.shipping.address}</p>
                <p>{formData.shipping.city}, {formData.shipping.state} {formData.shipping.zipCode}</p>
                <p>{formData.shipping.email}</p>
              </div>
              
              <div className="order-review-section">
                <h3>Payment Method</h3>
                {formData.payment.method === 'credit' ? (
                  <>
                    <p>Credit Card ending in {formData.payment.cardNumber.slice(-4)}</p>
                    <p>Expires {formData.payment.expiry}</p>
                  </>
                ) : (
                  <p>PayPal: {formData.payment.paypalEmail}</p>
                )}
              </div>
              
              <div className="order-review-section">
                <h3>Order Summary</h3>
                <div className="order-items">
                  {cart.map(item => (
                    <div key={item.id} className="order-item">
                      <div className="item-info">
                        <span className="item-name">{item.name}</span>
                        <span className="item-quantity">× {item.quantity}</span>
                      </div>
                      <span className="item-price">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="order-total">
                  <span>Total:</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="form-actions">
                <button
                  type="button"
                  onClick={prevStep}
                  className="back-btn"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="place-order-btn"
                >
                  Place Order
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default CheckoutPage;
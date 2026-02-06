import { useState } from 'react';
import { useCart } from '../context/CartContext';

const CheckoutForm = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    shipping: {
      firstName: '',
      lastName: '',
      address: '',
      city: '',
      state: '',
      zip: '',
      country: ''
    },
    payment: {
      cardName: '',
      cardNumber: '',
      expiry: '',
      cvv: ''
    }
  });
  const [errors, setErrors] = useState({});
  const [orderComplete, setOrderComplete] = useState(false);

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
      if (!formData.shipping.address) newErrors.address = 'Address is required';
      if (!formData.shipping.city) newErrors.city = 'City is required';
      if (!formData.shipping.zip) newErrors.zip = 'ZIP code is required';
    } else if (step === 2) {
      if (!formData.payment.cardName) newErrors.cardName = 'Name on card is required';
      if (!formData.payment.cardNumber) newErrors.cardNumber = 'Card number is required';
      else if (!/^\d{16}$/.test(formData.payment.cardNumber)) newErrors.cardNumber = 'Invalid card number';
      if (!formData.payment.expiry) newErrors.expiry = 'Expiry date is required';
      if (!formData.payment.cvv) newErrors.cvv = 'CVV is required';
      else if (!/^\d{3,4}$/.test(formData.payment.cvv)) newErrors.cvv = 'Invalid CVV';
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
      console.log('Order submitted:', { ...formData, items: cart, total: cartTotal });
      setOrderComplete(true);
      clearCart();
    }
  };

  if (orderComplete) {
    return (
      <div className="checkout-complete">
        <h2>Order Confirmed!</h2>
        <p>Thank you for your purchase.</p>
        <p>A confirmation email has been sent to your email address.</p>
        <button 
          onClick={() => window.location.href = '/'}
          className="btn-primary"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="checkout-form">
      <div className="checkout-steps">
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

      <form onSubmit={handleSubmit}>
        {step === 1 && (
          <div className="form-step">
            <h3>Shipping Information</h3>
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.shipping.firstName}
                onChange={(e) => handleChange(e, 'shipping')}
                className={errors.firstName ? 'error' : ''}
              />
              {errors.firstName && <span className="error-message">{errors.firstName}</span>}
            </div>
            
            {/* Add similar fields for lastName, address, city, state, zip, country */}
            
            <div className="form-actions">
              <button type="button" onClick={nextStep} className="btn-primary">
                Next: Payment
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="form-step">
            <h3>Payment Details</h3>
            <div className="form-group">
              <label>Name on Card</label>
              <input
                type="text"
                name="cardName"
                value={formData.payment.cardName}
                onChange={(e) => handleChange(e, 'payment')}
                className={errors.cardName ? 'error' : ''}
              />
              {errors.cardName && <span className="error-message">{errors.cardName}</span>}
            </div>
            
            {/* Add similar fields for cardNumber, expiry, cvv */}
            
            <div className="form-actions">
              <button type="button" onClick={prevStep} className="btn-secondary">
                Back
              </button>
              <button type="button" onClick={nextStep} className="btn-primary">
                Next: Review Order
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="form-step">
            <h3>Order Summary</h3>
            <div className="order-summary">
              <h4>Shipping Information</h4>
              <p>{formData.shipping.firstName} {formData.shipping.lastName}</p>
              <p>{formData.shipping.address}</p>
              <p>{formData.shipping.city}, {formData.shipping.state} {formData.shipping.zip}</p>
              
              <h4>Payment Method</h4>
              <p>{formData.payment.cardName}</p>
              <p>**** **** **** {formData.payment.cardNumber.slice(-4)}</p>
              
              <h4>Order Items</h4>
              {cart.map(item => (
                <div key={item.id} className="order-item">
                  <p>{item.title} x {item.quantity}</p>
                  <p>${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
              
              <div className="order-total">
                <h4>Total: ${cartTotal.toFixed(2)}</h4>
              </div>
            </div>
            
            <div className="form-actions">
              <button type="button" onClick={prevStep} className="btn-secondary">
                Back
              </button>
              <button type="submit" className="btn-primary">
                Place Order
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default CheckoutForm;
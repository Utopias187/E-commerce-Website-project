// ForgotPasswordForm.js
import { useState } from 'react';
import { useAuth } from './AuthContext';

function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setMessage('');
    
    if (!email) {
      setError('Please enter your email');
      setIsSubmitting(false);
      return;
    }

    const { success, error } = await resetPassword(email);
    if (success) {
      setMessage('Password reset link sent to your email');
    } else {
      setError(error || 'Failed to send reset link');
    }
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Reset Password</h2>
      {message && <div className="success-message">{message}</div>}
      {error && <div className="error-message">{error}</div>}
      
      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending...' : 'Send Reset Link'}
      </button>
      
      <div className="form-footer">
        <a href="/login">Back to Login</a>
      </div>
    </form>
  );
}

export default ForgotPasswordForm;
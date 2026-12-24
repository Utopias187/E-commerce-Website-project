import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import api from '../api'
import { PaymentForm } from './Checkout'

const { confirmCardPayment } = vi.hoisted(() => ({ confirmCardPayment: vi.fn() }))

vi.mock('@stripe/react-stripe-js', () => ({
  CardElement: () => <div>card box</div>,
  Elements: ({ children }) => children,
  useStripe: () => ({ confirmCardPayment }),
  useElements: () => ({ getElement: () => 'card' }),
}))
vi.mock('../api', async importOriginal => ({ ...(await importOriginal()), default: { post: vi.fn() } }))

const order = { _id: 'o1', total: 30.99 }

beforeEach(() => vi.resetAllMocks())

const pay = async () => {
  render(
    <MemoryRouter initialEntries={['/checkout/o1']}>
      <Routes>
        <Route path="/checkout/:orderId" element={<PaymentForm order={order} />} />
        <Route path="/orders" element={<p>orders page</p>} />
      </Routes>
    </MemoryRouter>
  )
  await userEvent.click(screen.getByRole('button', { name: 'Pay $30.99' }))
}

test('pays, then asks the server to check the payment', async () => {
  api.post.mockResolvedValueOnce({ data: { clientSecret: 'secret' } }).mockResolvedValueOnce({ data: {} })
  confirmCardPayment.mockResolvedValue({ paymentIntent: { status: 'succeeded' } })
  await pay()
  expect(await screen.findByText('orders page')).toBeInTheDocument()
  expect(api.post.mock.calls).toEqual([
    ['/api/payments/intent', { orderId: 'o1' }], // no amount is sent
    ['/api/payments/confirm', { orderId: 'o1' }],
  ])
})

test('shows why a card was refused and allows another try', async () => {
  api.post.mockResolvedValue({ data: { clientSecret: 'secret' } })
  confirmCardPayment.mockResolvedValue({ error: { message: 'Your card was declined.' } })
  await pay()
  expect(await screen.findByRole('alert')).toHaveTextContent('Your card was declined.')
  expect(screen.getByRole('button', { name: 'Pay $30.99' })).toBeEnabled()
  expect(api.post).toHaveBeenCalledTimes(1)
})

test('does not charge the card again when the order is already paid', async () => {
  api.post.mockResolvedValue({ data: { order: { status: 'paid' } } })
  await pay()
  expect(await screen.findByText('orders page')).toBeInTheDocument()
  expect(confirmCardPayment).not.toHaveBeenCalled()
})

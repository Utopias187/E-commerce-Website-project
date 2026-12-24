import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import App from './App'
import api from './api'
import { fakeToken, gone, mouse, mug, saveCart } from './testHelpers'

vi.mock('./api', async importOriginal => ({
  ...(await importOriginal()),
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}))

const order = {
  _id: 'o1', status: 'pending', subtotal: 25, shippingCost: 5.99, total: 30.99,
  createdAt: '2026-01-05T12:00:00Z', items: [{ product: 'p1', name: 'Coffee Mug', price: 12.5, qty: 2 }],
}

const responses = {
  '/api/products?limit=100': [mug, mouse, gone],
  '/api/products/p1': mug,
  '/api/orders': [order],
  '/api/orders/o1': order,
  '/api/orders/admin/all': [{ ...order, user: { email: 'buyer@example.com' } }],
}

beforeEach(() => {
  vi.resetAllMocks()
  api.get.mockImplementation(async url => ({ data: responses[url] }))
})

const open = path => {
  window.history.pushState({}, '', path)
  render(<App />)
  return userEvent.setup()
}

const names = () => screen.getAllByRole('heading', { level: 3 }).map(h => h.textContent)

test('lists products and sorts them by price', async () => {
  const user = open('/')
  await screen.findByText('Coffee Mug')
  await user.selectOptions(screen.getByLabelText(/sort by/i), 'price-desc')
  expect(names()).toEqual(['Wireless Mouse', 'Coffee Mug', 'Old Lamp'])
})

test('adds a product to the cart, but not one that is out of stock', async () => {
  const user = open('/')
  await user.click(await screen.findByRole('button', { name: 'Add Coffee Mug to cart' }))
  expect(screen.getByRole('link', { name: 'Cart (1)' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Out of stock' })).toBeDisabled()
})

test('searches from the navigation bar', async () => {
  const user = open('/')
  await screen.findByText('Coffee Mug')
  await user.type(screen.getByLabelText('Search products'), 'mouse{Enter}')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Results for “mouse”')
  expect(names()).toEqual(['Wireless Mouse'])
})

test('says so when products cannot be loaded', async () => {
  api.get.mockRejectedValue(new Error('offline'))
  open('/')
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load products')
})

test('opens a product page', async () => {
  const user = open('/product/p1')
  await user.click(await screen.findByRole('button', { name: 'Add to cart' }))
  expect(screen.getByRole('link', { name: 'Cart (1)' })).toBeInTheDocument()
})

test('says so when a product does not exist', async () => {
  api.get.mockImplementation(async url => {
    if (url.startsWith('/api/products?')) return { data: [] }
    throw { response: { status: 404, data: { message: 'Product not found' } } }
  })
  open('/product/missing')
  expect(screen.getByText('Loading…')).toBeInTheDocument()
  expect(await screen.findByText('Product not found')).toBeInTheDocument()
})

test('changes quantities in the cart, up to the stock, and removes items', async () => {
  saveCart([{ product: mug, qty: 2 }])
  const user = open('/cart')
  const summary = within(screen.getByRole('region', { name: 'Order summary' }))
  expect(summary.getByText('$30.99')).toBeInTheDocument()
  const more = screen.getByRole('button', { name: 'One more Coffee Mug' })
  await user.click(more)
  expect(summary.getByText('$43.49')).toBeInTheDocument()
  expect(more).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Remove Coffee Mug' }))
  expect(screen.getByText('Your cart is empty')).toBeInTheDocument()
})

test('ignores a damaged saved cart', async () => {
  localStorage.setItem('cart', '{broken')
  open('/cart')
  expect(await screen.findByText('Your cart is empty')).toBeInTheDocument()
})

test('registers from checkout, then returns to it', async () => {
  saveCart([{ product: mug, qty: 1 }])
  api.post.mockResolvedValue({ data: { token: fakeToken() } })
  const user = open('/checkout')
  await user.click(screen.getByRole('link', { name: 'Create an account' }))
  await user.type(screen.getByLabelText('Full name'), 'Ana')
  await user.type(screen.getByLabelText('Email'), 'ana@example.com')
  await user.type(screen.getByLabelText('Password'), 'test-password-1')
  await user.type(screen.getByLabelText('Confirm password'), 'different')
  await user.click(screen.getByRole('button', { name: 'Register' }))
  expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
  expect(api.post).not.toHaveBeenCalled()

  await user.clear(screen.getByLabelText('Confirm password'))
  await user.type(screen.getByLabelText('Confirm password'), 'test-password-1')
  await user.click(screen.getByRole('button', { name: 'Register' }))
  expect(await screen.findByRole('heading', { name: 'Shipping address' })).toBeInTheDocument()
  expect(api.post).toHaveBeenCalledWith('/api/auth/register',
    { name: 'Ana', email: 'ana@example.com', password: 'test-password-1' })
})

test('shows a wrong password message', async () => {
  api.post.mockRejectedValue({ response: { status: 401, data: { message: 'Invalid credentials' } } })
  const user = open('/login')
  await user.type(screen.getByLabelText('Email'), 'ana@example.com')
  await user.type(screen.getByLabelText('Password'), 'nope')
  await user.click(screen.getByRole('button', { name: 'Log in' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password')
})

test('sends only product ids and quantities when ordering, never prices', async () => {
  localStorage.setItem('jwt', fakeToken())
  saveCart([{ product: mug, qty: 2 }])
  api.post.mockResolvedValue({ data: order })
  const user = open('/checkout')
  const address = { 'Full name': 'Ana', 'Street address': '1 Test St', City: 'Houston', State: 'TX', 'ZIP code': '77002' }
  for (const [label, value] of Object.entries(address)) await user.type(screen.getByLabelText(label), value)
  await user.click(screen.getByRole('button', { name: 'Place order' }))

  expect(await screen.findByRole('heading', { name: 'Payment' })).toBeInTheDocument()
  expect(api.post).toHaveBeenCalledWith('/api/orders', {
    items: [{ product: 'p1', qty: 2 }],
    shipping: { name: 'Ana', address: '1 Test St', city: 'Houston', state: 'TX', zip: '77002' },
  })
  expect(screen.getByRole('link', { name: 'Cart' })).toBeInTheDocument() // emptied
})

test('keeps the cart when an order is refused', async () => {
  localStorage.setItem('jwt', fakeToken())
  saveCart([{ product: mug, qty: 1 }])
  api.post.mockRejectedValue({ response: { status: 400, data: { message: 'Coffee Mug is out of stock' } } })
  const user = open('/checkout')
  for (const box of screen.getAllByRole('textbox')) await user.type(box, 'x')
  await user.click(screen.getByRole('button', { name: 'Place order' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Coffee Mug is out of stock')
  expect(screen.getByRole('link', { name: 'Cart (1)' })).toBeInTheDocument()
})

test('lists orders and offers to pay an unpaid one', async () => {
  localStorage.setItem('jwt', fakeToken())
  open('/orders')
  expect(await screen.findByText(/Coffee Mug × 2/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Pay for this order' })).toHaveAttribute('href', '/checkout/o1')
})

test('asks for a login again once the saved one has expired', async () => {
  localStorage.setItem('jwt', fakeToken({ expiresIn: -10 }))
  open('/orders')
  expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
})

test('keeps customers out of the admin dashboard', async () => {
  localStorage.setItem('jwt', fakeToken())
  open('/admin')
  expect(await screen.findByRole('heading', { name: 'Products' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument()
})

test('lets an admin change an order status and delete a product', async () => {
  localStorage.setItem('jwt', fakeToken({ role: 'admin' }))
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  api.delete.mockResolvedValue({})
  api.put.mockResolvedValue({ data: { ...order, status: 'shipped', user: { email: 'buyer@example.com' } } })
  const user = open('/admin')
  await user.click(await screen.findByRole('button', { name: 'Delete Old Lamp' }))
  expect(api.delete).toHaveBeenCalledWith('/api/products/p3')
  expect(screen.queryByText('Old Lamp')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'orders' }))
  const status = screen.getByLabelText('Status of order for buyer@example.com')
  await user.selectOptions(status, 'shipped')
  expect(api.put).toHaveBeenCalledWith('/api/orders/o1/status', { status: 'shipped' })
  expect(status).toHaveValue('shipped')
})

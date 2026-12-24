import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import api from '../api'
import { AuthProvider } from '../context/AuthContext'
import Register from './Register'

vi.mock('../api', async importOriginal => ({ ...(await importOriginal()), default: { post: vi.fn() } }))

test('explains each mistake, then shows the message from the server', async () => {
  const user = userEvent.setup()
  render(<MemoryRouter><AuthProvider><Register /></AuthProvider></MemoryRouter>)
  const submit = () => user.click(screen.getByRole('button', { name: 'Register' }))

  await submit()
  expect(screen.getByLabelText('Full name')).toHaveAccessibleDescription('Name is required')
  expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Enter a valid email')
  expect(screen.getByLabelText('Password')).toHaveAccessibleDescription('Use at least 8 characters')
  expect(api.post).not.toHaveBeenCalled()

  api.post.mockRejectedValue({ response: { data: { message: 'That email is already registered' } } })
  await user.type(screen.getByLabelText('Full name'), 'Ana')
  await user.type(screen.getByLabelText('Email'), 'ana@example.com')
  await user.type(screen.getByLabelText('Password'), 'test-password-1')
  await user.type(screen.getByLabelText('Confirm password'), 'test-password-1')
  await submit()
  expect(await screen.findByRole('alert')).toHaveTextContent('That email is already registered')
})

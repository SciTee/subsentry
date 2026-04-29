import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SubscriptionForm } from '../components/SubscriptionForm'

describe('SubscriptionForm', () => {
  it('reports validation errors and does not submit when empty', async () => {
    const onSubmit = vi.fn()
    render(<SubscriptionForm onSubmit={onSubmit} />)

    await userEvent.click(
      screen.getByRole('button', { name: /add subscription/i }),
    )

    expect(screen.getByText('Name is required')).toBeInTheDocument()
    expect(
      screen.getByText('Enter an amount greater than 0'),
    ).toBeInTheDocument()
    expect(screen.getByText('Start date is required')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('rejects an end date before the start date', async () => {
    const onSubmit = vi.fn()
    render(<SubscriptionForm onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Name'), 'Gym')
    await userEvent.type(screen.getByLabelText('Amount'), '20')
    fireEvent.change(screen.getByLabelText('Start date'), {
      target: { value: '2026-06-01' },
    })
    fireEvent.change(screen.getByLabelText(/contract end/i), {
      target: { value: '2026-01-01' },
    })

    await userEvent.click(
      screen.getByRole('button', { name: /add subscription/i }),
    )

    expect(
      screen.getByText('Contract end cannot be before the start date'),
    ).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits a parsed subscription when valid', async () => {
    const onSubmit = vi.fn()
    render(<SubscriptionForm onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Name'), 'Netflix')
    await userEvent.type(screen.getByLabelText('Amount'), '17.99')
    fireEvent.change(screen.getByLabelText('Start date'), {
      target: { value: '2026-03-01' },
    })

    await userEvent.click(
      screen.getByRole('button', { name: /add subscription/i }),
    )

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Netflix',
      amount: 17.99,
      currency: 'EUR',
      interval: 'monthly',
      category: 'other',
      startDate: '2026-03-01',
      endDate: null,
      cancellationPeriodDays: 0,
      notes: undefined,
    })
  })
})

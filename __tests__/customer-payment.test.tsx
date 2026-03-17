import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { CustomerForm } from '@/src/features/customers/CustomerForm';
import { PaymentForm } from '@/src/features/payments/PaymentForm';

describe('CustomerForm', () => {
  it('submits valid customer details', async () => {
    const onSubmit = jest.fn();
    const screen = render(<CustomerForm onSubmit={onSubmit} />);

    fireEvent.changeText(screen.getByLabelText('Customer name'), 'Northwind');
    fireEvent.changeText(screen.getByLabelText('Phone'), '9876543210');
    fireEvent.changeText(screen.getByLabelText('Email'), 'accounts@northwind.test');
    fireEvent.changeText(screen.getByLabelText('Billing address'), '42 MG Road');
    fireEvent.changeText(screen.getByLabelText('State'), 'Karnataka');
    fireEvent.press(screen.getByLabelText('Save customer'));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Northwind',
          state: 'Karnataka',
        }),
      );
    });
  });
});

describe('PaymentForm', () => {
  it('submits manual payment entries', async () => {
    const onSubmit = jest.fn();
    const screen = render(<PaymentForm onSubmit={onSubmit} />);

    fireEvent.changeText(screen.getByLabelText('Payment date'), '2026-03-18');
    fireEvent.changeText(screen.getByLabelText('Amount'), '1200');
    fireEvent.changeText(screen.getByLabelText('Mode'), 'UPI');
    fireEvent.changeText(screen.getByLabelText('Reference note'), 'UPI-REF-01');
    fireEvent.press(screen.getByLabelText('Add payment'));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 1200,
          mode: 'UPI',
        }),
      );
    });
  });
});

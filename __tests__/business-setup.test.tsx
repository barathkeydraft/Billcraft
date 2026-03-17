import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { BusinessSetupWizard } from '@/src/features/onboarding/BusinessSetupWizard';

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(async () => ({ granted: true })),
  launchImageLibraryAsync: jest.fn(async () => ({ canceled: true })),
}));

describe('BusinessSetupWizard', () => {
  it('submits the three-step onboarding flow', async () => {
    const onSubmit = jest.fn();
    const screen = render(<BusinessSetupWizard onSubmit={onSubmit} />);

    fireEvent.changeText(screen.getByLabelText('Legal name'), 'Acme Studio');
    fireEvent.changeText(screen.getByLabelText('GSTIN'), '29ABCDE1234F2Z5');
    fireEvent.changeText(screen.getByLabelText('Phone'), '9876543210');
    fireEvent.changeText(screen.getByLabelText('Email'), 'owner@example.com');
    fireEvent.press(screen.getByLabelText('Next'));

    await waitFor(() => expect(screen.getByLabelText('Business address')).toBeTruthy());
    fireEvent.changeText(screen.getByLabelText('Business address'), '12 Residency Road');
    fireEvent.changeText(screen.getByLabelText('Pincode'), '560001');
    fireEvent.changeText(screen.getByLabelText('Invoice prefix'), 'INV');
    fireEvent.changeText(screen.getByLabelText('Default payment terms (days)'), '7');
    fireEvent.press(screen.getByLabelText('Next'));

    await waitFor(() => expect(screen.getByLabelText('Bank account name')).toBeTruthy());
    fireEvent.changeText(screen.getByLabelText('Bank account name'), 'Acme Studio');
    fireEvent.changeText(screen.getByLabelText('Bank name'), 'ICICI Bank');
    fireEvent.changeText(screen.getByLabelText('Account number'), '1234567890');
    fireEvent.changeText(screen.getByLabelText('IFSC'), 'ICIC0001234');
    fireEvent.press(screen.getByLabelText('Finish setup'));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          legalName: 'Acme Studio',
          gstin: '29ABCDE1234F2Z5',
          invoicePrefix: 'INV',
          bankName: 'ICICI Bank',
        }),
      );
    });
  });
});

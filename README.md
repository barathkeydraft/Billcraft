# Billcraft

Billcraft is a standalone Expo Router mobile app for Indian solo businesses and very small teams to create GST tax invoices, track payments locally, and share PDFs quickly from iPhone or Android.

## What It Does
- Creates GST tax invoices with intra-state and inter-state tax handling
- Stores business profile, customers, invoices, and payments locally on device
- Generates invoice PDFs and shares them with native share sheets
- Tracks `draft`, `issued`, `partial`, `paid`, and `overdue` states
- Uses a phone-first UI with a fintech-inspired warm-modern visual system

## Current App Mode
Auth is currently deferred to keep the product flow easy to test.

Right now the app runs in local mode:
- no sign-in required
- one local device profile
- invoice and customer data stay on device
- offline flows work after the app is installed

The codebase still includes the structure needed to layer auth back in later.

## Stack
- Expo Router
- TypeScript
- Expo SQLite with Drizzle ORM
- Zustand
- React Hook Form
- Zod
- Expo Print
- Expo Sharing
- React Native Reanimated

## Project Structure
```text
app/                     Expo Router screens
src/components/          Shared UI primitives
src/features/            Feature flows like onboarding, invoices, payments
src/db/                  SQLite + Drizzle schema and repository layer
src/lib/                 Invoice math, PDF helpers, utilities, schemas
src/store/               App and auth state
src/theme/               Tokens and motion presets
__tests__/               Unit and component-oriented test files
```

## Requirements
- Node 20 recommended
- Xcode Simulator, Android Emulator, or Expo Go

## Install
```bash
cd "/Users/barathkumar/Documents/New project/gst-invoice-app"
fnm use 20
npm install
```

## Run
```bash
npx expo start -c
```

Open with:
- `npm run ios`
- `npm run android`
- Expo Go by scanning the QR code

## Manual Test Flow
1. Open the app.
2. Complete the 3-step business setup.
3. Go to `Home` or `Invoices`.
4. Tap `New Invoice`.
5. Create or pick a customer.
6. Add items and review GST totals.
7. Generate and share the PDF.
8. Open the invoice detail screen and record a payment.
9. Review changes in `Home`, `Invoices`, and `Customers`.

## Offline Test Flow
1. Launch the app once.
2. Turn network off.
3. Create or edit customers and invoices.
4. Record payments.
5. Regenerate and share saved invoice PDFs.

## Validation
Type check:
```bash
npx tsc --noEmit
```

Current test commands:
```bash
npm run test:unit
npm run test:components
```

If Expo or Jest tooling behaves differently across machines, TypeScript validation plus manual simulator testing is the most reliable baseline.

## Design System
- Visual system reference: [`DESIGN.md`](./DESIGN.md)
- Preview artifact: [`design-preview.html`](./design-preview.html)

## Notes
- English only in v1
- INR only
- GST tax invoice only
- No cloud sync in the current build
- No payment gateway integration

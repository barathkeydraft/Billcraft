import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

export const sqlite = openDatabaseSync('saffron-invoice.db');
export const db = drizzle(sqlite);

let initialized = false;

export function initializeDatabase() {
  if (initialized) {
    return;
  }

  sqlite.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS business_profiles (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL UNIQUE,
      legal_name TEXT NOT NULL,
      trade_name TEXT,
      gstin TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      address TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      invoice_prefix TEXT NOT NULL,
      default_payment_terms_days INTEGER NOT NULL,
      bank_account_name TEXT NOT NULL,
      bank_name TEXT NOT NULL,
      bank_account_number TEXT NOT NULL,
      bank_ifsc TEXT NOT NULL,
      upi_id TEXT,
      logo_uri TEXT,
      signature_uri TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      billing_address TEXT NOT NULL,
      state TEXT NOT NULL,
      gstin TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS catalog_items (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      description TEXT NOT NULL,
      hsn_sac TEXT NOT NULL,
      unit TEXT NOT NULL,
      rate REAL NOT NULL,
      gst_rate INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      customer_id TEXT NOT NULL,
      invoice_number TEXT NOT NULL,
      sequence_number INTEGER NOT NULL,
      financial_year_label TEXT NOT NULL,
      issue_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      place_of_supply TEXT NOT NULL,
      notes TEXT,
      status TEXT NOT NULL,
      subtotal REAL NOT NULL,
      discount_total REAL NOT NULL,
      taxable_amount REAL NOT NULL,
      cgst_total REAL NOT NULL,
      sgst_total REAL NOT NULL,
      igst_total REAL NOT NULL,
      gst_total REAL NOT NULL,
      total REAL NOT NULL,
      total_paid REAL NOT NULL,
      balance_due REAL NOT NULL,
      is_inter_state INTEGER NOT NULL,
      payment_terms_days INTEGER NOT NULL,
      business_legal_name TEXT NOT NULL,
      business_trade_name TEXT,
      business_gstin TEXT NOT NULL,
      business_phone TEXT NOT NULL,
      business_email TEXT NOT NULL,
      business_address TEXT NOT NULL,
      business_state TEXT NOT NULL,
      business_pincode TEXT NOT NULL,
      bank_account_name TEXT NOT NULL,
      bank_name TEXT NOT NULL,
      bank_account_number TEXT NOT NULL,
      bank_ifsc TEXT NOT NULL,
      upi_id TEXT,
      logo_uri TEXT,
      signature_uri TEXT,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT,
      customer_address TEXT NOT NULL,
      customer_state TEXT NOT NULL,
      customer_gstin TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS invoice_items (
      id TEXT PRIMARY KEY NOT NULL,
      invoice_id TEXT NOT NULL,
      description TEXT NOT NULL,
      hsn_sac TEXT NOT NULL,
      quantity REAL NOT NULL,
      unit TEXT NOT NULL,
      rate REAL NOT NULL,
      discount REAL NOT NULL,
      gst_rate INTEGER NOT NULL,
      taxable_amount REAL NOT NULL,
      tax_amount REAL NOT NULL,
      total_amount REAL NOT NULL
    );
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY NOT NULL,
      invoice_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      date TEXT NOT NULL,
      amount REAL NOT NULL,
      mode TEXT NOT NULL,
      reference_note TEXT,
      created_at TEXT NOT NULL
    );
  `);

  initialized = true;
}

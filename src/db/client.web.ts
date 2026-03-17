function notSupported() {
  throw new Error('Saffron Invoice currently supports iOS and Android only. Please open it in an emulator or on a device.');
}

export const sqlite = null;

export const db = new Proxy(
  {},
  {
    get() {
      return notSupported;
    },
  },
) as never;

export function initializeDatabase() {
  return;
}

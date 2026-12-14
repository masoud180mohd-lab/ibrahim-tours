import { defineConfig } from '@playwright/test';

const host = 'http://127.0.0.1';
function productionServer(port: number, env: Record<string, string>) {
  return {
    command: 'node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port ' + port,
    url: host + ':' + port,
    reuseExistingServer: false,
    env: { ...env, RESEND_API_URL: host + ':4319/emails', NEXT_TELEMETRY_DISABLED: '1' },
  };
}

export default defineConfig({
  testDir: './tests',
  use: { baseURL: host + ':4317' },
  webServer: [
    productionServer(4317, { RESEND_API_KEY: '', BOOKING_FROM_EMAIL: '', BOOKING_TO_EMAIL: '' }),
    productionServer(4318, {
      RESEND_API_KEY: 'local-test', BOOKING_FROM_EMAIL: 'sender@example.invalid',
      BOOKING_TO_EMAIL: 'operator@example.invalid', BOOKING_PROVIDER_TIMEOUT_MS: '900',
    }),
  ],
});

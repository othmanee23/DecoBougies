import type { PayloadEmailAdapter } from 'payload'

/** Prevent Payload's development console adapter from logging password-reset links in production. */
export const blockedProductionEmailAdapter: PayloadEmailAdapter = () => ({
  name: 'production-email-not-configured',
  defaultFromAddress: 'noreply@example.invalid',
  defaultFromName: 'Déco Bougies',
  sendEmail: async () => {
    throw new Error('Email delivery is not configured for this environment.')
  },
})

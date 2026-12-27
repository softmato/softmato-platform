import type { PaymentError } from '@softmato/payment-core';

/**
 * Why a payment step failed, for the log. The customer only ever sees
 * `publicMessage`, so without this line the reason is gone: a checkout that
 * could not reach Fonepay said "unavailable" and left nothing to look up
 * (2026-12-27).
 */
export function logPaymentError(step: string, error: PaymentError): void {
  console.error(
    JSON.stringify({
      level: 'error',
      step,
      code: error.code,
      message: error.message,
      context: error.context ?? null,
    }),
  );
}

import type { PaymentMethod, PaymentStatus } from '@/types';

export interface PaymentRequest {
  orderId: string;
  orderNumber: number;
  amount: number;
  method: PaymentMethod;
}

export interface PaymentResult {
  status: PaymentStatus;
  transactionId?: string;
  error?: string;
}

/**
 * Placeholder payment service — no real payment is processed.
 * Architecture is prepared for future integration with Mercado Pago,
 * Asaas, Pagar.me, or Stripe. The current implementation simply marks
 * the payment as "pending" (cash/Pix) or "processing" (card) so the
 * order flow can proceed.
 */
export async function processPayment(request: PaymentRequest): Promise<PaymentResult> {
  await new Promise((resolve) => setTimeout(resolve, 800));

  switch (request.method) {
    case 'pix':
      return { status: 'pending', transactionId: `PIX-${request.orderNumber}` };
    case 'cash':
      return { status: 'pending', transactionId: `CASH-${request.orderNumber}` };
    case 'credit':
    case 'debit':
      return { status: 'processing', transactionId: `CARD-${request.orderNumber}` };
    default:
      return { status: 'failed', error: 'Método de pagamento inválido' };
  }
}

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  pix: 'PIX',
  credit: 'Cartão de Crédito',
  debit: 'Cartão de Débito',
  cash: 'Dinheiro',
};

export const PAYMENT_ICONS: Record<PaymentMethod, string> = {
  pix: 'qr-code',
  credit: 'credit-card',
  debit: 'credit-card',
  cash: 'banknote',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Pendente',
  processing: 'Processando',
  paid: 'Pago',
  failed: 'Falhou',
  cancelled: 'Cancelado',
  refunded: 'Reembolsado',
};

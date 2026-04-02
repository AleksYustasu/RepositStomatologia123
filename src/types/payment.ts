export interface Payment {
  id: string;
  userId: string;
  appointmentId: string | null;
  amount: number;
  currency: string;
  type: PaymentType;
  method: PaymentMethod;
  status: PaymentStatus;
  description: string;
  receiptUrl: string | null;
  transactionId: string | null;
  createdAt: string;
}

export type PaymentType = 'deposit_topup' | 'appointment_payment' | 'refund';

export type PaymentMethod = 'card' | 'apple_pay' | 'google_pay' | 'deposit' | 'cash';

export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';

export interface DepositBalance {
  amount: number;
  currency: string;
  lastUpdated: string;
}

export interface TopUpData {
  amount: number;
  method: PaymentMethod;
  cardToken?: string;
}

export interface PaymentHistoryFilter {
  type?: PaymentType;
  fromDate?: string;
  toDate?: string;
  status?: PaymentStatus;
}

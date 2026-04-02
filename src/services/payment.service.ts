import api from './api';
import type {
  DepositBalance,
  TopUpData,
  Payment,
  PaymentHistoryFilter,
} from '@/types/payment';

export interface TopUpResponse {
  payment: Payment;
  newBalance: DepositBalance;
}

export interface PaginatedPayments {
  data: Payment[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export const PaymentService = {
  async getBalance(): Promise<DepositBalance> {
    const response = await api.get<DepositBalance>('/deposit/balance');
    return response.data;
  },

  async topUp(amount: number, method: TopUpData['method'], cardToken?: string): Promise<TopUpResponse> {
    const payload: TopUpData = { amount, method };
    if (cardToken) {
      payload.cardToken = cardToken;
    }
    const response = await api.post<TopUpResponse>('/deposit/topup', payload);
    return response.data;
  },

  async getTransactions(filters?: PaymentHistoryFilter): Promise<PaginatedPayments> {
    const response = await api.get<PaginatedPayments>('/deposit/transactions', {
      params: filters,
    });
    return response.data;
  },

  async getReceipt(transactionId: string): Promise<Blob> {
    const response = await api.get<Blob>(`/deposit/receipt/${transactionId}`, {
      responseType: 'blob',
    });
    return response.data;
  },

  async sendReceiptEmail(transactionId: string): Promise<{ success: boolean }> {
    const response = await api.post<{ success: boolean }>(
      `/deposit/receipt/${transactionId}/email`,
    );
    return response.data;
  },
};

export default PaymentService;

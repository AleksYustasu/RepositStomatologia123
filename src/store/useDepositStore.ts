import { create } from 'zustand';
import type { DepositBalance, Payment, PaymentMethod } from '@/types/payment';
import PaymentService from '@/services/payment.service';

interface DepositState {
  balance: DepositBalance | null;
  transactions: Payment[];
  isLoading: boolean;
  error: string | null;
}

interface DepositActions {
  fetchBalance: () => Promise<void>;
  topUp: (amount: number, method: PaymentMethod, cardToken?: string) => Promise<void>;
  fetchTransactions: () => Promise<void>;
}

type DepositStore = DepositState & DepositActions;

export const useDepositStore = create<DepositStore>((set) => ({
  balance: null,
  transactions: [],
  isLoading: false,
  error: null,

  fetchBalance: async () => {
    set({ isLoading: true, error: null });

    try {
      const balance = await PaymentService.getBalance();
      set({ balance, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch balance';
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  topUp: async (amount: number, method: PaymentMethod, cardToken?: string) => {
    set({ isLoading: true, error: null });

    try {
      const result = await PaymentService.topUp(amount, method, cardToken);

      set((state) => ({
        balance: result.newBalance,
        transactions: [result.payment, ...state.transactions],
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Top-up failed';
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  fetchTransactions: async () => {
    set({ isLoading: true, error: null });

    try {
      const result = await PaymentService.getTransactions();
      set({ transactions: result.data, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch transactions';
      set({ isLoading: false, error: message });
      throw error;
    }
  },
}));

export default useDepositStore;

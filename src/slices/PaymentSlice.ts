import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { insertPayment, deletePayment, getAllPayments, clearAllPayments as clearPaymentsDB } from '../services/database';

export interface Payment {
    id: string;
    groupId: string;
    amount: number;
    fromMemberId: string;
    toMemberId: string;
    createdAt: string;
}

interface PaymentState {
    Payments: Payment[];
    loading: boolean;
}

const initialState: PaymentState = {
    Payments: [],
    loading: false
};

// Async thunk to load payments from database
export const loadPaymentsFromDB = createAsyncThunk(
    'payments/loadFromDB',
    async () => {
        const payments = await getAllPayments();
        return payments;
    }
);

const PaymentSlice = createSlice({
    name: 'payment',
    initialState,
    reducers: {
        addPayment: (state, action) => {
            state.Payments.push(action.payload);
            // Persist to SQLite
            insertPayment(action.payload).catch(error =>
                console.error('Error inserting payment to DB:', error)
            );
        },
        removePayment: (state, action) => {
            state.Payments = state.Payments.filter((payment) => payment.id !== action.payload.id);
            // Persist to SQLite
            deletePayment(action.payload.id).catch(error =>
                console.error('Error deleting payment from DB:', error)
            );
        },
        clearAllPayments: (state) => {
            state.Payments = [];
            // Persist to SQLite
            clearPaymentsDB().catch(error =>
                console.error('Error clearing payments from DB:', error)
            );
        },
        setPayments: (state, action) => {
            state.Payments = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loadPaymentsFromDB.pending, (state) => {
                state.loading = true;
            })
            .addCase(loadPaymentsFromDB.fulfilled, (state, action) => {
                state.Payments = action.payload;
                state.loading = false;
            })
            .addCase(loadPaymentsFromDB.rejected, (state) => {
                state.loading = false;
            });
    }
});

export const { addPayment, removePayment, clearAllPayments, setPayments } = PaymentSlice.actions;
export default PaymentSlice.reducer;

export const selectPayments = (state: any) => state.payment?.Payments ?? [];
export const selectPaymentsByGroupId = (groupId: string) => (state: any) => {
    if (!groupId) return [];
    const payments = state.payment?.Payments ?? [];
    return payments.filter((p: Payment) => p.groupId === groupId);
};
export const selectPaymentsLoading = (state: any) => state.payment?.loading ?? false;

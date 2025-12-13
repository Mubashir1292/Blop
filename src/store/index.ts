import { configureStore } from "@reduxjs/toolkit";
import currencyReducer from '../slices/CurrencySlice'
import groupReducer from '../slices/GroupSlice';
import MemberReducer from '../slices/MemberSlice';
import ExpenseReducer from '../slices/ExpenseSlice';
import PaymentReducer from '../slices/PaymentSlice';
import themeReducer from '../slices/ThemeSlice';

const store = configureStore({
    reducer: {
        currency: currencyReducer,
        group: groupReducer,
        Member: MemberReducer,
        Expense: ExpenseReducer,
        payment: PaymentReducer,
        theme: themeReducer,
    }
});
export default store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
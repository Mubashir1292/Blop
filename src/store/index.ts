import { configureStore } from "@reduxjs/toolkit";
import currencyReducer from '../slices/CurrencySlice'
import groupReducer from '../slices/GroupSlice';
import MemberReducer from '../slices/MemberSlice';
import ExpenseReducer from '../slices/ExpenseSlice';
import themeReducer from '../slices/ThemeSlice';

const store = configureStore({
    reducer: {
        currency: currencyReducer,
        group: groupReducer,
        Member: MemberReducer,
        Expense: ExpenseReducer,
        theme: themeReducer,
    }
});
export default store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
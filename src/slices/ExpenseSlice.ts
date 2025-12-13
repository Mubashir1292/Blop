import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { insertExpense, updateExpense, deleteExpense, getAllExpenses, clearAllExpenses as clearExpensesDB } from '../services/database';

export interface Expense {
    id: string;
    groupId: string;
    title: string;
    amount: number;
    category: string;
    paidBy: string[]; // array of member ids
    paidAmounts: { [key: string]: number };
    splitAmong: string[]; // array of member ids
    splitAmounts: { [key: string]: number };
    splitEqually: boolean;
    createdAt: string;
}

interface ExpenseState {
    Expenses: Expense[];
    loading: boolean;
}

const initialState: ExpenseState = {
    Expenses: [],
    loading: false
};

// Async thunk to load expenses from database
export const loadExpensesFromDB = createAsyncThunk(
    'expenses/loadFromDB',
    async () => {
        const expenses = await getAllExpenses();
        return expenses;
    }
);

const ExpenseSlice = createSlice({
    name: 'Expense',
    initialState,
    reducers: {
        addExpense: (state, action) => {
            state.Expenses.push(action.payload);
            console.log("Adding expense", action.payload);
            // Persist to SQLite
            insertExpense(action.payload).catch(error =>
                console.error('Error inserting expense to DB:', error)
            );
            // Mark for sync
            const { markForSync } = require('../services/database');
            markForSync('expense', action.payload.id, 'CREATE').catch((error: any) =>
                console.error('Error marking expense for sync:', error)
            );
        },
        updateExpenseAction: (state, action) => {
            const expenseIndex = state.Expenses.findIndex(e => e.id === action.payload.id);
            if (expenseIndex !== -1) {
                state.Expenses[expenseIndex] = action.payload;
                // Persist to SQLite
                updateExpense(action.payload).catch(error =>
                    console.error('Error updating expense in DB:', error)
                );
                // Mark for sync
                const { markForSync } = require('../services/database');
                markForSync('expense', action.payload.id, 'UPDATE').catch((error: any) =>
                    console.error('Error marking expense for sync:', error)
                );
            }
        },
        removeExpense: (state, action) => {
            const expenses = state.Expenses.filter((expense) => expense.id !== action.payload.id);
            state.Expenses = expenses;
            // Persist to SQLite
            deleteExpense(action.payload.id).catch(error =>
                console.error('Error deleting expense from DB:', error)
            );
            // Mark for sync
            const { markForSync } = require('../services/database');
            markForSync('expense', action.payload.id, 'DELETE').catch((error: any) =>
                console.error('Error marking expense for sync:', error)
            );
        },
        clearAllExpenses: (state) => {
            state.Expenses = [];
            // Persist to SQLite
            clearExpensesDB().catch(error =>
                console.error('Error clearing expenses from DB:', error)
            );
        },
        setExpenses: (state, action) => {
            state.Expenses = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loadExpensesFromDB.pending, (state) => {
                state.loading = true;
            })
            .addCase(loadExpensesFromDB.fulfilled, (state, action) => {
                state.Expenses = action.payload;
                state.loading = false;
            })
            .addCase(loadExpensesFromDB.rejected, (state) => {
                state.loading = false;
            });
    }
});

export const { addExpense, updateExpenseAction, removeExpense, clearAllExpenses, setExpenses } = ExpenseSlice.actions;
export default ExpenseSlice.reducer;

export const selectExpenses = (state: any) => state.Expense?.Expenses ?? [];

// Selector: return expenses for a specific group
export const selectExpensesByGroupId = (groupId: any) => (state: any) => {
    if (!groupId) return [];
    const expenses = state.Expense?.Expenses ?? [];
    return expenses.filter((e: any) => {
        return String(e.groupId) === String(groupId);
    });
};
export const selectExpensesLoading = (state: any) => state.Expense?.loading ?? false;

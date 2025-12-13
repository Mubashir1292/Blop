import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import { insertMember, updateMember, deleteMember, getAllMembers, clearAllMembers as clearMembersDB } from '../services/database';

export interface Member {
    id: string;
    name: string;
    groupId: string;
}

interface MemberState {
    Members: Member[];
    loading: boolean;
}

const initialState: MemberState = {
    Members: [],
    loading: false
};

// Async thunk to load members from database
export const loadMembersFromDB = createAsyncThunk(
    'members/loadFromDB',
    async () => {
        const members = await getAllMembers();
        return members;
    }
);

const MemberSlice = createSlice({
    name: 'Member',
    initialState,
    reducers: {
        addMember: (state, action: PayloadAction<Member>) => {
            state.Members.push(action.payload);
            console.log("Adding member", action.payload);
            // Persist to SQLite
            insertMember(action.payload).catch(error =>
                console.error('Error inserting member to DB:', error)
            );
            // Mark for sync
            const { markForSync } = require('../services/database');
            markForSync('member', action.payload.id, 'CREATE').catch((error: any) =>
                console.error('Error marking member for sync:', error)
            );
        },
        updateMemberAction: (state, action: PayloadAction<Member>) => {
            const memberIndex = state.Members.findIndex(m => m.id === action.payload.id);
            if (memberIndex !== -1) {
                state.Members[memberIndex] = action.payload;
                // Persist to SQLite
                updateMember(action.payload).catch(error =>
                    console.error('Error updating member in DB:', error)
                );
                // Mark for sync
                const { markForSync } = require('../services/database');
                markForSync('member', action.payload.id, 'UPDATE').catch((error: any) =>
                    console.error('Error marking member for sync:', error)
                );
            }
        },
        removeMember: (state, action: PayloadAction<{ id: string }>) => {
            state.Members = state.Members.filter((member) => member.id !== action.payload.id);
            // Persist to SQLite
            deleteMember(action.payload.id).catch(error =>
                console.error('Error deleting member from DB:', error)
            );
            // Mark for sync
            const { markForSync } = require('../services/database');
            markForSync('member', action.payload.id, 'DELETE').catch((error: any) =>
                console.error('Error marking member for sync:', error)
            );
        },
        clearAllMembers: (state) => {
            state.Members = [];
            // Persist to SQLite
            clearMembersDB().catch(error =>
                console.error('Error clearing members from DB:', error)
            );
        },
        setMembers: (state, action) => {
            state.Members = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loadMembersFromDB.pending, (state) => {
                state.loading = true;
            })
            .addCase(loadMembersFromDB.fulfilled, (state, action) => {
                state.Members = action.payload;
                state.loading = false;
            })
            .addCase(loadMembersFromDB.rejected, (state) => {
                state.loading = false;
            });
    }
});

export const { addMember, updateMemberAction, removeMember, clearAllMembers, setMembers } = MemberSlice.actions;
export default MemberSlice.reducer;

export const selectMembers = (state: any) => state.Member?.Members ?? [];

// Selector: return members for a specific group
export const selectMembersByGroupId = (groupId: string) => (state: any) => {
    if (!groupId) return [];
    const members = state.Member?.Members ?? [];
    return members.filter((m: Member) => m.groupId === groupId);
};
export const selectMembersLoading = (state: any) => state.Member?.loading ?? false;

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { insertGroup, updateGroup as updateGroupDB, deleteGroup, getAllGroups, clearAllGroups as clearGroupsDB } from '../services/database';

export interface group {
    id: String,
    name: String,
    description?: String,
    currencyCode: String,
    shareOnline: Boolean
}

interface groupState {
    Groups: group[],
    activeGroupId: String | Number | null,
    loading: boolean
}

const initialState: groupState = {
    Groups: [],
    activeGroupId: null,
    loading: false
};

// Async thunk to load groups from database
export const loadGroupsFromDB = createAsyncThunk(
    'groups/loadFromDB',
    async () => {
        const groups = await getAllGroups();
        return groups;
    }
);

const GroupSlice = createSlice({
    name: 'groups',
    initialState,
    reducers: {
        addGroup: (state, action) => {
            state.Groups = [...state.Groups, action.payload];
            // Persist to SQLite
            insertGroup(action.payload).catch(error =>
                console.error('Error inserting group to DB:', error)
            );
            // Mark for sync to Supabase
            const { markForSync } = require('../services/database');
            markForSync('group', action.payload.id, 'CREATE').catch((error: any) =>
                console.error('Error marking group for sync:', error)
            );
        },
        updateGroup: (state, action) => {
            const { id, name, description, currencyCode } = action.payload;
            const groupIndex = state.Groups.findIndex((group) => group.id === id);
            if (groupIndex !== -1) {
                state.Groups[groupIndex] = {
                    ...state.Groups[groupIndex],
                    name,
                    description,
                    currencyCode
                };
                // Persist to SQLite
                updateGroupDB(action.payload).catch((error: any) =>
                    console.error('Error updating group in DB:', error)
                );
                // Mark for sync to Supabase
                const { markForSync } = require('../services/database');
                markForSync('group', id, 'UPDATE').catch((error: any) =>
                    console.error('Error marking group for sync:', error)
                );
            }
        },
        editGroupTitle: (state, action) => {
            const findGroup = state.Groups.find((group) => group.id === action.payload.groupId);
            if (!findGroup) return;
            findGroup.name = action.payload.title;
            // Persist to SQLite
            updateGroupDB({ id: action.payload.groupId, name: action.payload.title }).catch((error: any) =>
                console.error('Error updating group title in DB:', error)
            );
        },
        setActiveGroup: (state, action) => {
            state.activeGroupId = action.payload;
        },
        removeGroup: (state, action) => {
            const findGroup = state.Groups.find((group: any) => group.id === action.payload);
            if (!findGroup) return;
            state.Groups = state.Groups.filter((group: any) => group.id != action.payload);
            // Persist to SQLite (cascade deletes members and expenses)
            deleteGroup(action.payload).catch(error =>
                console.error('Error deleting group from DB:', error)
            );
            // Mark for sync to Supabase
            const { markForSync } = require('../services/database');
            markForSync('group', action.payload, 'DELETE').catch((error: any) =>
                console.error('Error marking group for sync:', error)
            );
        },
        clearAllGroups: (state) => {
            state.Groups = [];
            state.activeGroupId = null;
            // Persist to SQLite
            clearGroupsDB().catch(error =>
                console.error('Error clearing groups from DB:', error)
            );
        },
        setGroups: (state, action) => {
            state.Groups = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loadGroupsFromDB.pending, (state) => {
                state.loading = true;
            })
            .addCase(loadGroupsFromDB.fulfilled, (state, action) => {
                state.Groups = action.payload;
                state.loading = false;
            })
            .addCase(loadGroupsFromDB.rejected, (state) => {
                state.loading = false;
            });
    }
});

export const { addGroup, updateGroup, editGroupTitle, setActiveGroup, removeGroup, clearAllGroups, setGroups } = GroupSlice.actions;
export default GroupSlice.reducer;

// Selectors
export const selectAllGroups = (state: any) => state.group?.Groups ?? [];
export const selectActiveGroupId = (state: any) => state.group?.activeGroupId ?? null;
export const selectActiveGroup = (state: any) => {
    const groups = state.group?.Groups ?? [];
    const activeId = state.groups?.activeGroupId;
    console.log("active id in redux...", activeId);
    return groups.find((g: any) => g.id === activeId) ?? null;
};
export const selectGroupsLoading = (state: any) => state.group?.loading ?? false;

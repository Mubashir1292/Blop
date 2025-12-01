import { createSlice } from "@reduxjs/toolkit";
export interface group {
    id: String,
    title: String,
    currencyCode: String,
    shareOnline:Boolean
}
interface groupState {
    Groups: group[],
    activeGroupId: String | Number | null
}
const initialState: groupState = {
    Groups: [],
    activeGroupId: null
};
const GroupSlice = createSlice({
    name: 'groups',
    initialState,
    reducers: {
        addGroup: (state, action) => {
            state.Groups = [...state.Groups, action.payload];
        },
        editGroupTitle: (state, action) => {
            const findGroup = state.Groups.find((group) => group.id === action.payload.groupId);
            if (!findGroup) return;
            findGroup.title = action.payload.title;
        },
        setActiveGroup: (state, action) => {
            state.activeGroupId = action.payload;
        }
    }
});
export const { addGroup, editGroupTitle, setActiveGroup } = GroupSlice.actions;
export default GroupSlice.reducer;

// Selectors
export const selectAllGroups = (state: any) => state.group?.Groups ?? [];
export const selectActiveGroupId = (state: any) => state.group?.activeGroupId ?? null;
export const selectActiveGroup = (state: any) => {
    const groups = state.group?.Groups ?? [];
    console.log("active group id in redux slice ",selectActiveGroupId)
    const activeId = state.group?.activeGroupId;
    return groups.find((g: any) => g.id === activeId) ?? null;
};
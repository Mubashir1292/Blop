import { createSlice } from "@reduxjs/toolkit";
export interface Member {
    id: Number,
    name: String,
    groupId: Number
}
interface MemberState {
    Members: Member[]
}
const initialState: MemberState = {
    Members: []
}

const MemberSlice = createSlice({
    name: 'Member',
    initialState,
    reducers: {
        addMember: (state, action) => {
            state.Members.push(action.payload);
            console.log("Adding member", action.payload);
        },
        removeMember: (state, action) => {
            const members = state.Members.filter((member) => member.id !== action.payload.id);
            state.Members = members;
        }
    }
});
export const { addMember, removeMember } = MemberSlice.actions;
export default MemberSlice.reducer;
export const selectMembers = (state: any) => state.Member?.Members ?? [];
// Selector: return members for a specific group (handles type coercion for groupId comparison)
export const selectMembersByGroupId = (groupId: any) => (state: any) => {
    if (!groupId) return [];
    const members = state.Member?.Members ?? [];
    return members.filter((m: any) => {
        // Compare as strings to handle String vs Number mismatch
        return String(m.groupId) === String(groupId);
    });
};


import { createSlice } from '@reduxjs/toolkit';

interface ThemeState {
    isDarkMode: boolean;
}

const initialState: ThemeState = {
    isDarkMode: false,
};

const themeSlice = createSlice({
    name: 'theme',
    initialState,
    reducers: {
        toggleTheme: (state) => {
            state.isDarkMode = !state.isDarkMode;
        },
        setTheme: (state, action) => {
            state.isDarkMode = action.payload;
        },
    },
});

export const { toggleTheme, setTheme } = themeSlice.actions;
export const selectIsDarkMode = (state: any) => state.theme.isDarkMode;
export default themeSlice.reducer;

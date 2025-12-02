import { createSlice } from "@reduxjs/toolkit";
interface currencyFace {
    country: String,
    currency: String,
    code: String,
    symbol: String,
}
const initialState: currencyFace = {
    country: "Iceland",
    currency: "Icelandic Króna",
    code: "ISK",
    symbol: "kr"
};
const currencySlice = createSlice({
    name: 'currency',
    initialState,
    reducers: {
        setCurrency: (state, action) => {
            // console.log("currency selected ", action.payload);
            return { ...state.currency, ...action.payload };
        }
    }
});
export const { setCurrency } = currencySlice.actions;
export default currencySlice.reducer;
export const selectedCurrency = (state: any) => state.currency;
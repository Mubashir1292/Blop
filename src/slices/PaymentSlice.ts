import { createSlice } from "@reduxjs/toolkit";
interface payment{
    id:String,
    amount:Number,
    currencyId:String,
    byId:String,
    forId:String,
    Date:String
}
const initialState:payment={
    id:'',
    amount:0,
    currencyId:'',
    byId:'',
    forId:'',
    Date:''
}
const paymentSlice=createSlice({
    name:'payment',
    initialState,
    reducers:{
        addPayment:(state,action)=>{
            
        }
    }

})
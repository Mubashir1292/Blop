import { Member } from "./MemberSlice"
interface expense{
    id:String,
    title:String,
    Amount:Number,
    currencyId:String,
    by:Member[],
    for:Member[],
    
}
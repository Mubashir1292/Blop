import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { useNavigation } from '@react-navigation/native'
import Input from '../components/Input';
const JoinGroup = () => {
    const navigation=useNavigation<any>();
    return (
        <View style={styles.container}>
            <Text style={styles.joinGroupHeading}>Join Group</Text>
            {/* <TextXXCInput placeholder='Enter Group Code' style={styles.groupCodeInput} placeholderTextColor={"white"} /> */}
            <Input />
            <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.proceedButton}>
                    <Text style={styles.proceedBtnText}>Proceed</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={()=>navigation.navigate("SplashScreen")} style={styles.previousBtn}>
                    <Text style={styles.proceedBtnText}>Previous</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}
export default JoinGroup

const styles = StyleSheet.create({
    container:{
        backgroundColor:'#2f60aaff',
        width:'100%',
        height:'100%',
    },
    joinGroupHeading:{
        textAlign:'center',
        fontSize:24,
        marginVertical:10,
        color:'white'
    },
    groupCodeInput: {
        borderWidth: 1,
        borderColor: 'white',
        padding: 8,
        margin: 8,
        color: "black",
        borderRadius: 4,
    },
    proceedButton: {
        backgroundColor: '#27b40bff',
        padding: 6,
        marginVertical:10,
        width:'40%',
        borderRadius:4
    },
    proceedBtnText: {
        color: '#fff',
        textAlign: 'center'
    },
    previousBtn: {
        backgroundColor: '#000',
        padding: 6,
        width:'40%',
        borderRadius:4

    },
    actionButtons:{
        flexDirection:'row',
        justifyContent:'space-around',
        alignItems:'center'
    }
})
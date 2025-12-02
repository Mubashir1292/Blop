import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import Expense from '../assets/icons/Expense'

const Expenses = () => {
    return (
        <View style={styles.container}>
            <View style={styles.miniContainer}>
                <View style={styles.iconContainer}>
                    <Expense />
                </View>
                <Text style={{ fontWeight: 600, marginVertical: 10 }}>No expenses</Text>
                <Text style={{ lineHeight: 20 }}>{`Add an expense by pressing the button 
                                below`}</Text>
            </View>
        </View>
    )
}

export default Expenses

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    miniContainer: {
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
    },
    iconContainer: {
        width: 60,
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '100%',
        backgroundColor: '#fff'
    }
})
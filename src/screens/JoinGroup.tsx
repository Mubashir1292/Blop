import { StyleSheet, Text, TextInput, TouchableOpacity, View, Alert } from 'react-native'
import React, { useState, useEffect } from 'react'
import { useNavigation } from '@react-navigation/native'
import Input from '../components/Input';
import { useSelector } from 'react-redux';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';
import NetInfo from '@react-native-community/netinfo';

const JoinGroup = () => {
    const navigation = useNavigation<any>();
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);
    const [isOnline, setIsOnline] = useState(true);

    // Monitor network connectivity
    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            setIsOnline(state.isConnected ?? false);
        });

        return () => unsubscribe();
    }, []);

    const handleProceed = () => {
        if (!isOnline) {
            Alert.alert(
                'No Internet Connection',
                'You must be online to join a group. Please check your internet connection and try again.',
                [{ text: 'OK', style: 'default' }]
            );
            return;
        }
        // TODO: Implement join group logic here
        console.log('Proceeding to join group...');
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <Text style={[styles.joinGroupHeading, { color: theme.text }]}>Join Group</Text>

            {!isOnline && (
                <View style={[styles.offlineWarning, { backgroundColor: theme.danger + '20', borderColor: theme.danger }]}>
                    <Text style={[styles.offlineText, { color: theme.danger }]}>
                        ⚠️ You are offline. Internet connection required to join a group.
                    </Text>
                </View>
            )}

            {/* <TextXXCInput placeholder='Enter Group Code' style={styles.groupCodeInput} placeholderTextColor={"white"} /> */}
            <Input />
            <View style={styles.actionButtons}>
                <TouchableOpacity
                    style={[
                        styles.proceedButton,
                        { backgroundColor: isOnline ? theme.primary : theme.textSecondary }
                    ]}
                    onPress={handleProceed}
                    disabled={!isOnline}
                >
                    <Text style={[styles.proceedBtnText, { color: theme.surface }]}>Proceed</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate("SplashScreen")} style={[styles.previousBtn, { backgroundColor: theme.cardShadow }]}>
                    <Text style={[styles.proceedBtnText, { color: theme.surface }]}>Previous</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}
export default JoinGroup

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#2f60aaff',
        width: '100%',
        height: '100%',
    },
    joinGroupHeading: {
        textAlign: 'center',
        fontSize: 24,
        marginVertical: 10,
        color: 'white'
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
        marginVertical: 10,
        width: '40%',
        borderRadius: 4
    },
    proceedBtnText: {
        color: '#fff',
        textAlign: 'center'
    },
    previousBtn: {
        backgroundColor: '#000',
        padding: 6,
        width: '40%',
        borderRadius: 4

    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center'
    },
    offlineWarning: {
        margin: 16,
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
    },
    offlineText: {
        fontSize: 14,
        textAlign: 'center',
        fontWeight: '500',
    }
})
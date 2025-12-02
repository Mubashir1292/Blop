import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';

const SplashScreen = () => {
    const navigation = useNavigation<any>();
    const groups = useSelector((state: any) => state.groups?.Groups ?? []);
    // console.log("groups at splash screen", groups);
    // React.useEffect(() => {
    //     if (groups.length > 0) {
    //         navigation.replace("RootDrawer")
    //     } else {
    //         navigation.replace("CreateGroup")
    //     }
    // }, [groups]);

    return (
        <View style={styles.container}>
            <View style={styles.heading}>
                <Text style={styles.welcomeText}>Welcome to Blop.</Text>
                <Text style={styles.messageText}>
                    {`Do you want to create a new group
or join an existing one?`}
                </Text>
            </View>
            <TouchableOpacity style={styles.actionButton}>
                <Text style={styles.btnText} onPress={() => navigation.navigate("JoinGroup")}>Join group</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('CreateGroup')} style={styles.actionButton}>
                <Text style={styles.btnText}>New group</Text>
            </TouchableOpacity>
        </View>
    )
}


export default SplashScreen

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        flexDirection: 'column',
        backgroundColor: '#2f60aaff',
        justifyContent: 'center',
        marginTop: '-30%'
    },
    heading: {
        width: '100%',
        height: 'auto',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 30,
    },
    welcomeText: {
        fontSize: 28,
        fontFamily: 'serif',
        marginBottom: 13,
        color: 'white'

    },
    messageText: {
        fontSize: 13,
        textAlign: 'center',
        color: 'white'

    },
    actionButton: {
        backgroundColor: 'white',
        padding: 4,
        marginTop: 10,
        width: 100,
        height: 40,
        borderRadius: 17,
        display: 'flex',
        justifyContent: 'center',
    },
    btnText: {
        color: '#2f60aaff',
        textAlign: 'center',
        fontWeight: 'bold',

    }
})
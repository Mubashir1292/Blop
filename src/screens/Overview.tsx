import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import InviteLink from '../Modals/InviteLink';

const Overview = () => {
    const [modalVisible, setModalVisible] = React.useState(false);
    const [participants, setParticipants] = React.useState<any[]>([
        {
            name: 'Mubashir',
            payment: 45
        }
    ]);
    const handleToggleModal = () => {
        setModalVisible(prev => !prev);
    }
    const participantTSX = () => {
        return (
            <View style={styles.participantsView}>
                {participants?.map((parti, index) => {
                    return (
                        <View key={`${parti.name.toString()}-${index}`} style={styles.participant}>
                            <Text style={styles.participantText}>{parti.name}</Text>
                            <Text style={styles.participantText}>{parti.payment}</Text>
                        </View>
                    )
                })}
            </View>
        )
    }
    return (
        <View>
            {participantTSX()}
            <View style={styles.otherOptions}>
                <TouchableOpacity style={styles.optionButton}>
                    <Text style={styles.optionText}>Settle up</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.optionButton} onPress={handleToggleModal}>
                    <Text style={styles.optionText}>Invite</Text>
                </TouchableOpacity>
            </View>
            <InviteLink visible={modalVisible} onClose={handleToggleModal}/>
        </View>
    )
}

export default Overview

const styles = StyleSheet.create({
    participantsView: {
        width: '100%',
        height: 'auto',
        padding: 15,
        backgroundColor: '#fff',
        flexDirection: 'column',
        marginVertical: 15
    },
    participant: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderColor: '#e3e3e3',
        paddingBottom: 12
    },
    participantText: {
        color: '#000',
        fontWeight: 700,
        fontSize: 15,
    },
    otherOptions: {
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
    },
    optionButton: {
        width: 100,
        padding: 14,
        borderRadius: 20,
        backgroundColor: '#fff',
        marginVertical: 5,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    optionText: {
        color: '#2f60aaff',
        fontWeight: 700,
        textAlign: 'center',
        fontSize: 16
    },

})
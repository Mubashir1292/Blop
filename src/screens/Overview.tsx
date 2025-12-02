import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useLayoutEffect } from 'react'
import InviteLink from '../Modals/InviteLink';
import { useSelector } from 'react-redux';
import { selectActiveGroup } from '../slices/GroupSlice';
import { selectMembersByGroupId } from '../slices/MemberSlice';

const Overview = ({ navigation }: any) => {
    const [modalVisible, setModalVisible] = React.useState(false);
    const activeGroup = useSelector(selectActiveGroup);
    const groupMembers = useSelector(selectMembersByGroupId(activeGroup?.id));

    // console.log("Overview - activeGroup:", activeGroup);
    // console.log("Overview - activeGroup.id type:", typeof activeGroup?.id, activeGroup?.id);
    // console.log("Overview - groupMembers:", groupMembers);

    useLayoutEffect(() => {
        const title = activeGroup ? String(activeGroup.title) : "Select Group";
        navigation.setOptions({
            headerTitle: title,
            headerTitleAlign: 'center'
        });
    }, [activeGroup, navigation]);

    const handleToggleModal = () => {
        setModalVisible(prev => !prev);
        console.log("Modal toggled");
    }
    const participantTSX = () => {
        return (
            <View style={styles.participantsView}>
                {groupMembers && groupMembers.length > 0 ? (
                    groupMembers.map((member: any, index: number) => {
                        return (
                            <TouchableOpacity key={`${member.id}-${index}`} style={styles.participant}>
                                <Text style={styles.participantText}>{member.name}</Text>
                                <Text style={styles.participantText}>0</Text>
                            </TouchableOpacity>
                        )
                    })
                ) : (
                    <Text style={styles.noMembersText}>No members in this group</Text>
                )}
            </View>
        )
    }
    return (
        <>
            <ScrollView style={{ flex: 1, backgroundColor: '#f5f5f5', paddingVertical: 10 }}>
                {activeGroup ? (
                    <>
                        {/* <Text style={styles.groupTitle}>{activeGroup.title}</Text> */}
                        {participantTSX()}
                        <View style={styles.otherOptions}>
                            <TouchableOpacity style={styles.optionButton}>
                                <Text style={styles.optionText}>Settle up</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.optionButton} onPress={handleToggleModal}>
                                <Text style={styles.optionText}>Invite</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                ) : (
                    <View style={styles.noGroupContainer}>
                        <Text style={styles.noGroupText}>Select a group from the drawer to get started</Text>
                    </View>
                )}
            </ScrollView>
            <InviteLink visible={modalVisible} onClose={handleToggleModal} />
        </>
    )
}

export default Overview

const styles = StyleSheet.create({
    groupTitle: {
        color: '#000',
        fontWeight: '700',
        fontSize: 20,
        padding: 15,
        backgroundColor: '#f5f5f5'
    },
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
        paddingVertical: 10,
        paddingHorizontal: 10
    },
    participantText: {
        color: '#000',
        fontWeight: 700,
        fontSize: 15,
        textTransform: 'capitalize',
        padding: 5,
    },
    noMembersText: {
        color: '#999',
        fontSize: 14,
        textAlign: 'center',
        marginVertical: 20
    },
    noGroupContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },
    noGroupText: {
        color: '#666',
        fontSize: 16,
        textAlign: 'center'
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
import { Animated, Dimensions, FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import ExpenseDesignModal from './ExpenseDesignModal'
import { useSelector } from 'react-redux';
import { selectMembersByGroupId } from '../slices/MemberSlice';
import { selectActiveGroupId } from '../slices/GroupSlice';

const { height } = Dimensions.get("window");

const NewPaymentParticipant = ({
    visible,
    onClose,
    members,
    selectedBy,
    selectedFor,
    isSelectingFor,
    onSelect
}: any) => {

    const filteredMembers = members.filter(m => {
        if (isSelectingFor && selectedBy?.id === m.id) return false;
        if (!isSelectingFor && selectedFor?.id === m.id) return false;
        return true;
    });

    return (
        <ExpenseDesignModal visible={visible} onClose={onClose}>
            <View style={styles.modalContent}>
                <FlatList
                    data={filteredMembers}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.participantsNameList}
                            onPress={() => onSelect(item)}
                        >
                            <Text style={styles.participantName}>{item.name}</Text>
                        </TouchableOpacity>
                    )}
                />
            </View>
        </ExpenseDesignModal>
    );
};

export default NewPaymentParticipant

const styles = StyleSheet.create({
    modalContent: {
        width: "100%",
        maxHeight: height * 0.55,
        justifyContent: "space-between",
    },
    list: {
        width: "100%",
        flexGrow: 0,
    },

    participantsNameList: {
        width: "100%",
        paddingVertical: 14,
        borderBottomColor: "#eee",
        borderBottomWidth: 1,
    },

    participantName: {
        fontSize: 16,
        color: "#000",
        textTransform: "capitalize",
        marginLeft: 6,
    },
})
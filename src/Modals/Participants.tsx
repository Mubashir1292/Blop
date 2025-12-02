import { Animated, Dimensions, KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, View, TouchableWithoutFeedback, TouchableOpacity, FlatList, Alert, TextInput } from 'react-native'
import React from 'react'
import { useSelector } from 'react-redux';
import { selectMembersByGroupId } from '../slices/MemberSlice';
import { selectActiveGroupId } from '../slices/GroupSlice';
import ExpenseDesignModal from './ExpenseDesignModal';
import BouncyCheckbox from 'react-native-bouncy-checkbox';

const { height } = Dimensions.get("window");

const Participants = ({ visible, onClose, onSelect }: any) => {
    const slideAnim = React.useRef(new Animated.Value(height)).current;
    const activeGroupId = useSelector(selectActiveGroupId);
    const members = useSelector(selectMembersByGroupId(activeGroupId));
    const [isMultipleClicked, setIsMultipleClicked] = React.useState(false);
    const [selectedParticipants, setSelectedPariticipants] = React.useState<any>([]);
    React.useEffect(() => {
        Animated.timing(slideAnim, {
            toValue: visible ? 0 : height,
            duration: 280,
            useNativeDriver: true,
        }).start();
    }, [visible]);
    const handleMultipleClick = () => {
        setIsMultipleClicked(prev => !prev);
    }

    const [selectedList, setSelectedList] = React.useState([] as any[]);

    const toggleSelect = (member: any) => {
        const isSelected = selectedList.includes(member.id);

        if (!isSelected && selectedList.length >= members.length) {
            return Alert.alert(`You can only select ${members.length} participants.`);
        }

        setSelectedList(prev =>
            isSelected ? prev.filter(id => id !== member.id) : [...prev, member.id]
        );
    };
    const handleDone = () => {
        const uniqueIds = [...new Set(selectedList)];
        onSelect(uniqueIds);  // 👉 Send selected member IDs back
        setIsMultipleClicked(false);
        onClose();
    };
    const handleSelectParticipant = (participant: any) => {
        onSelect([participant.id]); // send ID only
        setSelectedPariticipants([participant.id]);
        onClose();
    };
    return (
        <ExpenseDesignModal visible={visible} onClose={onClose}>
            <View style={styles.modalContent}>

                {!isMultipleClicked ? (
                    <>
                        <FlatList
                            data={members}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity style={styles.participantsNameList} onPress={() => handleSelectParticipant(item)}>
                                    <Text style={styles.participantName}>{item.name}</Text>
                                </TouchableOpacity>
                            )}
                            style={styles.list}
                        />

                        <TouchableOpacity style={styles.multipleButton} onPress={handleMultipleClick}>
                            <Text style={styles.multipleBtnText}>Multiple</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <FlatList
                            data={members}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => {
                                const isSelected = selectedList.includes(item.id);
                                return (
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <TouchableOpacity
                                            style={styles.row}
                                            onPress={() => toggleSelect(item)}
                                            activeOpacity={0.7}
                                        >
                                            <BouncyCheckbox
                                                size={20}
                                                fillColor="#2f60aa"
                                                unfillColor="#fff"
                                                iconStyle={{ borderColor: "#2f60aa" }}
                                                isChecked={isSelected}
                                                disableBuiltInState={true}
                                                onPress={() => toggleSelect(item)}
                                            />
                                            <Text style={{ textTransform: 'capitalize', marginLeft: 10 }}>
                                                {item.name}
                                            </Text>
                                        </TouchableOpacity>
                                        <TextInput style={{ borderBottomWidth: 1, borderBottomColor: '#000' }} placeholder='Remainder' />
                                    </View>
                                );
                            }}
                            style={styles.list}
                        />


                        <View style={styles.footerContainer}>
                            <Text style={styles.selectedCount}>
                                {selectedList.length} selected
                            </Text>

                            <TouchableOpacity
                                onPress={handleDone}
                                disabled={selectedList.length === 0}
                                style={[
                                    styles.doneButton,
                                    selectedList.length === 0 && { opacity: 0.4 }
                                ]}
                            >
                                <Text style={styles.doneBtnText}>Done</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                )}

            </View>
        </ExpenseDesignModal>
    );
}
export default Participants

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

    multipleButton: {
        width: "100%",
        paddingVertical: 14,
        marginTop: 10,
    },

    multipleBtnText: {
        fontSize: 16,
        fontWeight: "700",
        textAlign: "center",
        color: "#ff9500",
    },

    row: {
        flexDirection: "row",
        justifyContent: 'space-between',
        alignItems: "center",
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },

    label: {
        fontSize: 16,
        color: "#000",
        marginLeft: 10,
    },

    footerContainer: {
        width: "100%",
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderTopWidth: 1,
        borderTopColor: "#eee",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#fff",
        marginTop: 6,
    },

    selectedCount: {
        fontSize: 15,
        color: "#444",
        fontWeight: "500",
    },

    doneButton: {
        backgroundColor: "#ff9500",
        paddingVertical: 10,
        paddingHorizontal: 26,
        borderRadius: 6,
    },

    doneBtnText: {
        fontSize: 16,
        fontWeight: "700",
        color: "#fff",
    }
});



import { Animated, Dimensions, StyleSheet, Text, View, TouchableOpacity, FlatList, Alert, TextInput } from 'react-native';
import React, { useEffect } from 'react';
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
    const [amounts, setAmounts] = React.useState<{ [key: string]: string }>({});
    const [isEditable, setIsEditable] = React.useState<string | null>(null);
    const [selectingForInputTyping, setSelectingForInputTyping] = React.useState<any>([]);
    const handleAmountChange = (id: string, value: string) => {
        setAmounts(prev => ({
            ...prev,
            [id]: value,
        }));
        setIsEditable(id); // Mark the current input as editable
    };

    // Calculate the remainder for each participant
    const calculateRemainingAmount = () => {
        const totalAmount = 100; // Example total amount to be split
        const numSelected = selectedList.length;
        if (numSelected <= 1) return 0;
        return totalAmount / numSelected;
    };

    React.useEffect(() => {
        Animated.timing(slideAnim, {
            toValue: visible ? 0 : height,
            duration: 280,
            useNativeDriver: true,
        }).start();
    }, [visible]);

    const handleMultipleClick = () => {
        setIsMultipleClicked(prev => !prev);
    };

    const [selectedList, setSelectedList] = React.useState([] as any[]);

    const toggleSelect = (member: any) => {
        const isSelected = selectedList.includes(member.id);

        // Ensure the number of selected participants doesn't exceed the group size
        if (!isSelected && selectedList.length >= members.length) {
            return Alert.alert(`You can only select ${members.length} participants.`);
        }

        // Update the active input
        setSelectingForInputTyping((prev: any[]) => {
            const updatedList = [...prev];

            // If this member is already active, we remove them from the list (deactivate)
            if (updatedList.includes(member.id)) {
                updatedList.splice(updatedList.indexOf(member.id), 1);
            } else {
                updatedList.push(member.id); // Make this member the active one
            }

            // Ensure only one participant is active at a time
            if (updatedList.length > 1) {
                updatedList.shift(); // Remove the oldest active input
            }
            return updatedList;
        });

        setSelectedList(prev =>
            isSelected ? prev.filter(id => id !== member.id) : [...prev, member.id]
        );
    };
    useEffect(() => {
        console.log("now editing this ..", isEditable);
    }, [isEditable]);

    const handleDone = () => {
        const uniqueIds = [...new Set(selectedList)];
        onSelect(uniqueIds);  // Send selected member IDs back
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
                {/* Show only after clicking "Multiple" */}
                {isMultipleClicked ? (
                    <>
                        <FlatList
                            data={members}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => {
                                const isSelected = selectedList.includes(item.id);
                                const isCurrentlyEditing = selectingForInputTyping.includes(item.id);
                                const shouldShowInput = selectedList.length > 1 && isSelected;

                                const remainderText = selectingForInputTyping.includes(item.id)
                                    ? `Remainder: ${calculateRemainingAmount()}`
                                    : ''; // Show "Remainder" text for inactive inputs

                                return (
                                    <View style={styles.row}>
                                        {/* Left side: Checkbox and Name */}
                                        <View style={styles.leftSection}>
                                            <BouncyCheckbox
                                                size={15}
                                                fillColor="#2f60aa"
                                                unfillColor="#fff"
                                                iconStyle={{ borderColor: "#2f60aa" }}
                                                isChecked={isSelected}
                                                disableBuiltInState={true}
                                                onPress={() => toggleSelect(item)}
                                            />
                                            <Text style={styles.participantName}>
                                                {item.name}
                                            </Text>
                                        </View>

                                        {/* Right side: Input Field */}
                                        {shouldShowInput ? (
                                            <TextInput
                                                style={styles.input}
                                                placeholder={isCurrentlyEditing ? "Enter amount" : remainderText}
                                                placeholderTextColor="#918f8fff"
                                                keyboardType="numeric"
                                                editable={isCurrentlyEditing}
                                                value={isCurrentlyEditing ? (amounts[item.id] || "") : ""}
                                                
                                                onFocus={() => {
                                                    setIsEditable(item.id);
                                                    setAmounts(prev => ({ ...prev, [item.id]: prev[item.id] || "" }));
                                                }}
                                                onChangeText={(value) => handleAmountChange(item.id, value)}
                                            />
                                        ) : null}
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
                                style={[styles.doneButton, selectedList.length === 0 && { opacity: 0.4 }]}
                            >
                                <Text style={styles.doneBtnText}>Done</Text>
                            </TouchableOpacity>
                        </View>
                    </>

                ) : (
                    <>
                        <FlatList
                            data={members}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.participantsNameList}
                                    onPress={() => handleSelectParticipant(item)}
                                >
                                    <Text style={styles.participantName}>{item.name}</Text>
                                </TouchableOpacity>
                            )}
                            style={styles.list}
                        />

                        <TouchableOpacity
                            style={styles.multipleButton}
                            onPress={handleMultipleClick}
                        >
                            <Text style={styles.multipleBtnText}>Multiple</Text>
                        </TouchableOpacity>
                    </>
                )}
            </View>
        </ExpenseDesignModal>
    );
};
export default Participants;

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
        fontSize: 14,
        color: "#000",
        textTransform: "capitalize",
        marginLeft: 6,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between", // space between checkbox/name and input field
        alignItems: "center",
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    leftSection: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    input: {
        // flex: 1, // Makes the input field take available space
        textAlign: "right", // Aligns the text in the input field to the right
        marginLeft: 10,
        paddingVertical: 5,
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
        fontSize: 12,
        width: 70,
        color: '#000'
    },
    remainderText: {
        marginLeft: 10,
        fontSize: 12,
        color: '#918f8fff',
        textAlign: 'right',
        width: 70,
    },
    footerContainer: {
        width: "100%",
        paddingVertical: 12,
        paddingHorizontal: 16,
        // borderTopWidth: 1,
        // borderTopColor: "#eee",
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
    },
    multipleButton: { width: "100%", paddingVertical: 14, marginTop: 10, },
    multipleBtnText: { fontSize: 16, fontWeight: "700", textAlign: "center", color: "#ff9500", },
});


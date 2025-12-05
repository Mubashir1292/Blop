import React from "react";
import { Alert, Animated, Dimensions, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import { selectActiveGroupId } from "../slices/GroupSlice";
import { selectMembersByGroupId } from "../slices/MemberSlice";
import ExpenseDesignModal from "./ExpenseDesignModal";
import BouncyCheckbox from "react-native-bouncy-checkbox";

const { height } = Dimensions.get("window");

const ParticipantsModal = ({ visible, onClose, onSelect }: any) => {
    const slideAnim = React.useRef(new Animated.Value(height)).current;
    const activeGroupId = useSelector(selectActiveGroupId);
    const members = useSelector(selectMembersByGroupId(activeGroupId));
    const [isMultipleParticipants, setIsMultipleParticipants] = React.useState<boolean>(false);
    const [selectedParticipants, setSelectedParticipants] = React.useState<any>([]);
    const [amounts, setAmounts] = React.useState<{ [key: string]: string }>({});
    const [isEditable, setIsEditable] = React.useState<string[] | null>([]); // Tracks editable participants
    const [stack, setStack] = React.useState<number[]>([]); // To track the stack of active inputs

    // Handle amount changes for a participant
    const handleAmountChange = (id: string, value: string) => {
        setAmounts((prev) => ({
            ...prev,
            [id]: value,
        }));
    };

    // Logic to toggle the input fields for a participant
    const toggleInputs = (memberId: string, index: number) => {
        const updatedEditable = [...(isEditable || [])];

        // If the member is already editable, reset their value and remove them from the stack
        if (updatedEditable.includes(memberId)) {
            // Set the member's amount to "Remainder" and remove them from the stack
            setAmounts((prev) => ({
                ...prev,
                [memberId]: "Remainder",
            }));

            // Remove the oldest (first) element from the stack if needed
            if (stack.length === members.length) {
                const oldestIndex = stack[0]; // The first input in the stack
                setAmounts((prev) => ({
                    ...prev,
                    [members[oldestIndex].id]: "Remainder", // Set to "Remainder"
                }));
                setStack(stack.slice(1)); // Remove the oldest from the stack
            }

            // Remove member from editable state
            setIsEditable(updatedEditable.filter((id) => id !== memberId));
        } else {
            // Add the current member to the editable state and the stack
            updatedEditable.push(memberId);
            setIsEditable(updatedEditable);

            setAmounts((prev) => ({
                ...prev,
                [memberId]: "", // Reset amount for the current member
            }));

            // If the stack has reached the number of inputs, remove the oldest one
            if (stack.length === members.length-1) {
                const oldestIndex = stack[0];
                setAmounts((prev) => ({
                    ...prev,
                    [members[oldestIndex].id]: "Remainder", // Set the oldest input to "Remainder"
                }));
                setStack(stack.slice(1)); // Remove the oldest from the stack
            }

            setStack((prevStack) => [...prevStack, index]); // Add current index to the stack
        }
    };

    // Logic to handle participant selection for multiple selection mode
    const toggleSelect = (memberId: any) => {
        const isSelected = selectedParticipants.includes(memberId);

        if (!isSelected && selectedParticipants.length >= members.length) {
            return Alert.alert(`You can only select ${members.length} participants.`);
        }

        setSelectedParticipants((prev) =>
            isSelected ? prev.filter((id) => id !== memberId) : [...prev, memberId]
        );
    };

    // Slide the modal in/out based on visibility
    React.useEffect(() => {
        Animated.timing(slideAnim, {
            toValue: visible ? 0 : height,
            duration: 280,
            useNativeDriver: true,
        }).start();
    }, [visible]);

    return (
        <ExpenseDesignModal visible={visible} onClose={onClose}>
            <React.Fragment>
                {!isMultipleParticipants ? (
                    <View style={{ flexDirection: "column", justifyContent: "space-between", alignItems: "flex-start" }}>
                        {members?.map((member: any, index: Number) => (
                            <TouchableOpacity key={`${member.name}-${index}`} style={{ marginVertical: 10 }}>
                                <Text>{member.name}</Text>
                            </TouchableOpacity>
                        ))}
                        <TouchableOpacity style={{ backgroundColor: "#2f60aaff" }} onPress={() => setIsMultipleParticipants(true)}>
                            <Text style={{ textAlign: "left", color: "#fff", padding: 10 }}>Multiple</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={{ width: "100%", flexDirection: "column", justifyContent: "space-between", padding: 10 }}>
                        <Text style={{ textAlign: "center", marginVertical: 20 }}>Select multiple...</Text>
                        {members?.map((member: any, index: Number) => {
                            const isSelected = selectedParticipants.includes(member.id);
                            const displayInputs = selectedParticipants.length > 1 && isSelected;
                            const isCurrentlyEditing = isEditable?.includes(member.id);

                            return (
                                <View key={`${member.name}-${index}`} style={{ width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                                    <TouchableOpacity onPress={() => toggleSelect(member.id)} style={{ flexDirection: "row", marginVertical: 5 }}>
                                        <BouncyCheckbox
                                            size={20}
                                            fillColor="#2f60aa"
                                            unfillColor="#fff"
                                            iconStyle={{ borderColor: "#2f60aa" }}
                                            isChecked={isSelected}
                                            disableBuiltInState={true}
                                        />
                                        <Text>{member.name}</Text>
                                    </TouchableOpacity>
                                    {displayInputs ? (
                                        <TouchableOpacity onPress={() => toggleInputs(member.id, index)}>
                                            <TextInput
                                                style={{
                                                    width: 100,
                                                    borderBottomWidth: 1,
                                                    borderBottomColor: "#ddd",
                                                    paddingVertical: 5,
                                                    textAlign: "right",
                                                    color: "#000",
                                                }}
                                                focusable={isCurrentlyEditing}
                                                autoFocus={isCurrentlyEditing}
                                                editable={isCurrentlyEditing}
                                                placeholder={isCurrentlyEditing ? "" : "Remainder"}
                                                keyboardType="numeric"
                                                keyboardAppearance="default"
                                                placeholderTextColor="#000"
                                                value={amounts[member.id] || ""}
                                                onChangeText={(value) => handleAmountChange(member.id, value)}
                                            />
                                        </TouchableOpacity>
                                    ) : null}
                                </View>
                            );
                        })}
                    </View>
                )}
            </React.Fragment>
        </ExpenseDesignModal>
    );
};

export default ParticipantsModal;

const styles = StyleSheet.create({});

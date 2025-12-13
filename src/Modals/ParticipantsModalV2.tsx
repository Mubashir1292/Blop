import { Animated, Dimensions, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import ExpenseDesignModal from './ExpenseDesignModal'
import BouncyCheckbox from 'react-native-bouncy-checkbox';
import { useSelector } from 'react-redux';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';

const { height } = Dimensions.get("window");

const ParticipantsModalV2 = ({ visible, onClose, members, onSelect }: any) => {
    const slideAnim = React.useRef(new Animated.Value(height)).current;
    const [isMultipleParticipants, setIsMultipleParticipants] = React.useState(false);
    const [checkedParticipants, setCheckParticipants] = React.useState<string[]>([]);
    const [disabledParticipantId, setDisabledParticipantId] = React.useState<string | null>(null);
    const [amounts, setAmounts] = React.useState<{ [key: string]: string }>({});
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);

    React.useEffect(() => {
        Animated.timing(slideAnim, {
            toValue: visible ? 0 : height,
            duration: 280,
            useNativeDriver: true,
        }).start();
    }, [visible]);

    const handleToggleCheckParticipant = (memberId: string) => {
        setCheckParticipants(prev => {
            let updated: string[];
            if (prev.includes(memberId)) {
                updated = prev.filter(id => id !== memberId);
            } else {
                updated = [...prev, memberId];
            }
            return updated;
        });
    };

    React.useEffect(() => {
        if (checkedParticipants.length > 1) {
            if (!disabledParticipantId || !checkedParticipants.includes(disabledParticipantId)) {
                setDisabledParticipantId(checkedParticipants[0]);
            }
        } else {
            setDisabledParticipantId(null);
        }
    }, [checkedParticipants, disabledParticipantId]);

    const handleInputRowPress = (memberId: string) => {
        if (checkedParticipants.length <= 1) return;

        if (disabledParticipantId === memberId) {

            const other = checkedParticipants.find(id => id !== memberId);
            if (other) {
                setDisabledParticipantId(other);
            }
        }
    };
    const handleAmountChange = (id: string, value: string) => {
        setAmounts((prev) => ({
            ...prev,
            [id]: value,
        }));
    };

    const handleDone = () => {
        const result = checkedParticipants.map(id => ({
            id,
            amount: id === disabledParticipantId ? null : amounts[id] || "0"
        }));

        onSelect({
            participants: result,
            disabledParticipantId: disabledParticipantId
        });

        onClose();
    };

    return (
        <ExpenseDesignModal visible={visible} onClose={onClose}>
            <React.Fragment>
                {!isMultipleParticipants ? (
                    <View style={{ flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center' }}>
                        {members && members.map((item: any, index: number) => (
                            <TouchableOpacity key={`${item.name}-${index}`} onPress={() => onSelect(item)} style={{ marginVertical: 5 }} >
                                <Text style={{ fontSize: 15, fontWeight: '500', color: theme.text }}>{item.name}</Text>
                            </TouchableOpacity>
                        ))}
                        <TouchableOpacity
                            onPress={() => setIsMultipleParticipants(prev => !prev)}
                            style={{ backgroundColor: theme.primary, padding: 10, borderRadius: 10, width: 100 }}
                        >
                            <Text style={{ color: theme.surface, textAlign: 'center', fontWeight: '500' }}>Multiple</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View>
                        {members && members.map((member: any, index: number) => {
                            const isSelected = checkedParticipants.includes(member.id);
                            const isWriterDisabled =
                                checkedParticipants.length > 1 &&
                                disabledParticipantId === member.id;

                            return (
                                <View
                                    key={`${member.name}-${index}`}
                                    style={{
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginVertical: 1,
                                        borderBottomWidth: 1,
                                        borderBottomColor: theme.border
                                    }}
                                >
                                    <TouchableOpacity
                                        onPress={() => handleToggleCheckParticipant(member.id)}
                                        style={{
                                            flexDirection: 'row',
                                            justifyContent: 'flex-start',
                                            alignItems: 'center',
                                            marginVertical: 5
                                        }}
                                    >
                                        <BouncyCheckbox
                                            isChecked={isSelected}
                                            size={18}
                                            disableBuiltInState={true}
                                            onPress={() => handleToggleCheckParticipant(member.id)}
                                            fillColor={theme.primary}
                                        />
                                        <Text style={{ marginLeft: 8, color: theme.text }}>
                                            {member.name}
                                        </Text>
                                    </TouchableOpacity>

                                    {isSelected && checkedParticipants.length > 1 ? (
                                        <TouchableOpacity
                                            onPress={() => handleInputRowPress(member.id)}
                                            activeOpacity={0.7}
                                        >
                                            <TextInput
                                                placeholder={
                                                    isWriterDisabled
                                                        ? "Remainder"
                                                        : "0.00"
                                                }
                                                placeholderTextColor={
                                                    isWriterDisabled ? theme.textSecondary : theme.textSecondary
                                                }
                                                style={{
                                                    borderBottomWidth: 1,
                                                    color: isWriterDisabled ? theme.textSecondary : theme.text,
                                                    borderBottomColor: isWriterDisabled ? theme.textSecondary : theme.text,
                                                    width: 100,
                                                    fontSize: 10
                                                }}
                                                keyboardType="numeric"
                                                editable={!isWriterDisabled}
                                                onChangeText={(value) => handleAmountChange(member.id, value)}
                                            />
                                        </TouchableOpacity>
                                    ) : null}
                                </View>
                            );
                        })}
                        <View style={{ justifyContent: 'center', alignItems: 'center', marginTop: 10 }}>
                            <TouchableOpacity onPress={handleDone} style={{ backgroundColor: theme.primary, padding: 10, borderRadius: 10 }}>
                                <Text style={{ color: theme.surface, fontWeight: '600' }}>Done</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            </React.Fragment>
        </ExpenseDesignModal>
    );
};

export default ParticipantsModalV2;

const styles = StyleSheet.create({});

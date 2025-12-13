import { StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView, Switch } from 'react-native'
import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { selectedCurrency } from '../slices/CurrencySlice';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import ExpenseDesignModal from './ExpenseDesignModal';
import { addExpense } from '../slices/ExpenseSlice';
import { v4 as uuidv4 } from 'uuid';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { ChevronDown, ArrowRight } from 'lucide-react-native';

interface NewPaymentModalProps {
    visible: boolean;
    onClose: () => void;
    groupId: string;
    members: any[];
    preselectedPayerId?: string;
    preselectedPayeeId?: string;
}

const NewPaymentModal = ({ visible, onClose, groupId, members, preselectedPayerId, preselectedPayeeId }: NewPaymentModalProps) => {
    const dispatch = useDispatch();
    const navigation = useNavigation<any>();
    const currency = useSelector(selectedCurrency);

    // Form State
    const [amount, setAmount] = useState('');
    const [moreClicked, setMoreClicked] = useState(false);
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    // Toggle for payment direction (false = A paid B, true = B paid A)
    const [isReversed, setIsReversed] = useState(false);

    // Member Selection
    const [personA, setPersonA] = useState<any>(null); // First person
    const [personB, setPersonB] = useState<any>(null); // Second person

    // Dropdown states
    const [showPersonADropdown, setShowPersonADropdown] = useState(false);
    const [showPersonBDropdown, setShowPersonBDropdown] = useState(false);

    // Initialize/Reset when opening
    React.useEffect(() => {
        if (visible) {
            setAmount('');
            setMoreClicked(false);
            setDate(new Date());
            setIsReversed(false);
            setShowPersonADropdown(false);
            setShowPersonBDropdown(false);

            // Set defaults if provided or first member
            const initialPersonA = members.find(m => m.id === preselectedPayerId) || members[0];
            setPersonA(initialPersonA);

            // Default person B (someone else or second member)
            const initialPersonB = members.find(m => m.id === preselectedPayeeId) || members.find(m => m.id !== initialPersonA?.id);
            setPersonB(initialPersonB);
        }
    }, [visible, members, preselectedPayerId, preselectedPayeeId]);

    const handleToggleMoreClick = () => {
        setMoreClicked(prev => !prev);
    }

    const handleSelectDate = (_event: any, selectedDate: any) => {
        setShowDatePicker(false);
        if (selectedDate) {
            setDate(selectedDate);
        }
    };

    const handleSave = () => {
        if (!amount || parseFloat(amount) <= 0 || !personA || !personB) return;

        // Determine payer and payee based on toggle
        const payer = isReversed ? personB : personA;
        const payee = isReversed ? personA : personB;

        const newPayment = {
            id: uuidv4(),
            groupId: groupId,
            title: "Payment",
            amount: parseFloat(amount),
            category: 'Payment',
            paidBy: [payer.id], // Array of payer IDs
            paidAmounts: { [payer.id]: parseFloat(amount) }, // Amount paid by each payer
            splitAmong: [payee.id], // Array of payee IDs
            splitAmounts: { [payee.id]: parseFloat(amount) }, // Amount owed by each payee
            splitEqually: false,
            memberAmounts: {
                [payee.id]: parseFloat(amount)
            },
            createdAt: date.toISOString(),
            isPayment: true,
        };

        dispatch(addExpense(newPayment));
        onClose();
    };

    // Get payer and payee based on current toggle state
    const payer = isReversed ? personB : personA;
    const payee = isReversed ? personA : personB;

    return (
        <ExpenseDesignModal visible={visible} onClose={onClose}>
            <ScrollView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Record Payment</Text>
                </View>

                {/* Amount Section */}
                <View style={styles.amountSection}>
                    <Text style={styles.currencySymbol}>{currency.code ?? "$"}</Text>
                    <TextInput
                        keyboardType='numeric'
                        style={styles.amountInput}
                        value={amount}
                        onChangeText={setAmount}
                        placeholder="0.00"
                        placeholderTextColor="#ccc"
                        autoFocus
                    />
                </View>

                {/* People Selection with Dropdowns */}
                <View style={styles.peopleSection}>
                    {/* Person A Dropdown */}
                    <View style={styles.dropdownContainer}>
                        <Text style={styles.dropdownLabel}>
                            {isReversed ? 'Receiver' : 'Payer'}
                        </Text>
                        <TouchableOpacity
                            style={styles.dropdown}
                            onPress={() => {
                                setShowPersonADropdown(!showPersonADropdown);
                                setShowPersonBDropdown(false);
                            }}
                        >
                            <Text style={styles.dropdownText}>{personA?.name || 'Select'}</Text>
                            <ChevronDown size={20} color="#666" />
                        </TouchableOpacity>

                        {showPersonADropdown && (
                            <View style={styles.dropdownMenu}>
                                <ScrollView style={{ maxHeight: 200 }}>
                                    {members.map((member) => (
                                        <TouchableOpacity
                                            key={member.id}
                                            style={[
                                                styles.dropdownItem,
                                                member.id === personA?.id && styles.dropdownItemSelected
                                            ]}
                                            onPress={() => {
                                                setPersonA(member);
                                                setShowPersonADropdown(false);
                                            }}
                                        >
                                            <Text style={[
                                                styles.dropdownItemText,
                                                member.id === personA?.id && styles.dropdownItemTextSelected
                                            ]}>
                                                {member.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        )}
                    </View>

                    {/* Toggle Switch */}
                    <View style={styles.toggleContainer}>
                        <View style={styles.toggleRow}>
                            <ArrowRight size={20} color={isReversed ? '#9CA3AF' : '#8B5CF6'} />
                            <Switch
                                value={isReversed}
                                onValueChange={setIsReversed}
                                trackColor={{ false: '#8B5CF6', true: '#EC4899' }}
                                thumbColor="#fff"
                            />
                            <ArrowRight size={20} color={isReversed ? '#EC4899' : '#9CA3AF'} />
                        </View>
                        <Text style={styles.toggleHint}>
                            {payer?.name} paid {payee?.name}
                        </Text>
                    </View>

                    {/* Person B Dropdown */}
                    <View style={styles.dropdownContainer}>
                        <Text style={styles.dropdownLabel}>
                            {isReversed ? 'Payer' : 'Receiver'}
                        </Text>
                        <TouchableOpacity
                            style={styles.dropdown}
                            onPress={() => {
                                setShowPersonBDropdown(!showPersonBDropdown);
                                setShowPersonADropdown(false);
                            }}
                        >
                            <Text style={styles.dropdownText}>{personB?.name || 'Select'}</Text>
                            <ChevronDown size={20} color="#666" />
                        </TouchableOpacity>

                        {showPersonBDropdown && (
                            <View style={styles.dropdownMenu}>
                                <ScrollView style={{ maxHeight: 200 }}>
                                    {members.map((member) => (
                                        <TouchableOpacity
                                            key={member.id}
                                            style={[
                                                styles.dropdownItem,
                                                member.id === personB?.id && styles.dropdownItemSelected
                                            ]}
                                            onPress={() => {
                                                setPersonB(member);
                                                setShowPersonBDropdown(false);
                                            }}
                                        >
                                            <Text style={[
                                                styles.dropdownItemText,
                                                member.id === personB?.id && styles.dropdownItemTextSelected
                                            ]}>
                                                {member.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        )}
                    </View>
                </View>

                {/* Date Selection (More) */}
                {moreClicked && (
                    <View style={styles.dateSection}>
                        <TouchableOpacity
                            style={styles.dateButton}
                            onPress={() => setShowDatePicker(true)}
                        >
                            <Text style={styles.dateLabel}>Date</Text>
                            <Text style={styles.dateValue}>{dayjs(date).format("DD/MM/YYYY")}</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {showDatePicker && (
                    <DateTimePicker
                        value={date}
                        mode="date"
                        display="calendar"
                        onChange={handleSelectDate}
                    />
                )}

                {/* More Button */}
                {!moreClicked && (
                    <TouchableOpacity onPress={handleToggleMoreClick} style={styles.moreButton}>
                        <Text style={styles.moreButtonText}>Add Date</Text>
                    </TouchableOpacity>
                )}

                {/* Save Button */}
                <TouchableOpacity
                    onPress={handleSave}
                    style={[
                        styles.saveButton,
                        (!amount || !personA || !personB) && styles.saveButtonDisabled
                    ]}
                    disabled={!amount || !personA || !personB}
                >
                    <LinearGradient
                        colors={(!amount || !personA || !personB) ? ['#ccc', '#aaa'] : ['#8B5CF6', '#EC4899']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.gradientButton}
                    >
                        <Text style={styles.saveButtonText}>Save Payment</Text>
                    </LinearGradient>
                </TouchableOpacity>

            </ScrollView>
        </ExpenseDesignModal>
    )
}

export default NewPaymentModal

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    header: {
        marginBottom: 20,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    amountSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
    },
    currencySymbol: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#333',
        marginRight: 8,
    },
    amountInput: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#333',
        minWidth: 100,
        textAlign: 'center',
    },
    peopleSection: {
        backgroundColor: '#F3F4F6',
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
    },
    dropdownContainer: {
        marginBottom: 12,
    },
    dropdownLabel: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
        marginBottom: 6,
    },
    dropdown: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'white',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    dropdownText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    dropdownMenu: {
        backgroundColor: 'white',
        borderRadius: 12,
        marginTop: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    dropdownItem: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    dropdownItemSelected: {
        backgroundColor: '#F3F4F6',
    },
    dropdownItemText: {
        fontSize: 16,
        color: '#333',
    },
    dropdownItemTextSelected: {
        fontWeight: '600',
        color: '#8B5CF6',
    },
    toggleContainer: {
        alignItems: 'center',
        paddingVertical: 16,
    },
    toggleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    toggleHint: {
        fontSize: 14,
        color: '#666',
        marginTop: 8,
        fontWeight: '500',
    },
    personRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
    },
    label: {
        fontSize: 16,
        color: '#666',
        fontWeight: '500',
    },
    personChip: {
        backgroundColor: 'white',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    personName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    arrowContainer: {
        alignItems: 'center',
        marginVertical: -8,
        zIndex: 1,
    },
    arrow: {
        fontSize: 20,
        color: '#9CA3AF',
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 10,
    },
    moreButton: {
        alignSelf: 'center',
        marginBottom: 20,
        padding: 10,
    },
    moreButtonText: {
        color: '#8B5CF6',
        fontWeight: '600',
        fontSize: 14,
    },
    dateSection: {
        marginBottom: 20,
    },
    dateButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: '#F3F4F6',
        borderRadius: 12,
    },
    dateLabel: {
        fontSize: 16,
        color: '#666',
    },
    dateValue: {
        fontSize: 16,
        color: '#333',
        fontWeight: '600',
    },
    saveButton: {
        borderRadius: 28,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    saveButtonDisabled: {
        elevation: 0,
        opacity: 0.7,
    },
    gradientButton: {
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
})

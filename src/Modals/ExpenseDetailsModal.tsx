import React from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { useSelector } from 'react-redux';
import { X } from 'lucide-react-native';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';
import { getCurrencyByCode } from '../constants/currencies';

interface ExpenseDetailsModalProps {
    visible: boolean;
    onClose: () => void;
    expense: any;
    currencyCode: string;
    members: any[];
}

const ExpenseDetailsModal: React.FC<ExpenseDetailsModalProps> = ({ visible, onClose, expense, currencyCode, members }) => {
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);
    const currency = getCurrencyByCode(currencyCode);

    if (!expense) return null;

    // Helper to get member name by ID
    const getMemberName = (id: string) => {
        const member = members.find(m => m.id === id);
        return member ? member.name : 'Unknown';
    };

    return (
        <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
            <View style={styles.container}>
                <View style={[styles.content, { backgroundColor: theme.surface }]}>
                    {/* Header */}
                    <View style={[styles.header, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.title, { color: theme.text }]}>Expense Details</Text>
                        <TouchableOpacity onPress={onClose} style={[styles.closeButton, { backgroundColor: theme.background }]}>
                            <X size={20} color={theme.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
                        {/* Main Info */}
                        <View style={styles.mainInfo}>
                            <View style={[styles.categoryBadge, { backgroundColor: theme.background }]}>
                                <Text style={[styles.categoryText, { color: theme.textSecondary }]}>{expense.category}</Text>
                            </View>
                            <Text style={[styles.expenseTitle, { color: theme.text }]}>{expense.title}</Text>
                            <Text style={[styles.expenseAmount, { color: theme.primary }]}>
                                {currency.symbol}{expense.amount.toFixed(2)}
                            </Text>
                            <Text style={[styles.dateText, { color: theme.textSecondary }]}>
                                {new Date(expense.createdAt).toLocaleDateString(undefined, {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </Text>
                        </View>

                        {/* Paid By Section */}
                        <View style={[styles.section, { backgroundColor: theme.background }]}>
                            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>PAID BY</Text>
                            {expense.paidBy.map((payerId: string) => {
                                const amount = expense.paidAmounts?.[payerId] || 0;
                                const percentage = expense.amount > 0 ? (amount / expense.amount) * 100 : 0;

                                return (
                                    <View key={payerId} style={styles.row}>
                                        <View style={styles.userRow}>
                                            <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
                                                <Text style={styles.avatarText}>{getMemberName(payerId).charAt(0).toUpperCase()}</Text>
                                            </View>
                                            <Text style={[styles.userName, { color: theme.text }]}>{getMemberName(payerId)}</Text>
                                        </View>
                                        <View style={styles.amountCol}>
                                            <Text style={[styles.amountText, { color: theme.text }]}>
                                                {currency.symbol}{Number(amount).toFixed(2)}
                                            </Text>
                                            <Text style={[styles.percentageText, { color: theme.textSecondary }]}>
                                                {percentage.toFixed(1)}%
                                            </Text>
                                        </View>
                                    </View>
                                );
                            })}
                        </View>

                        {/* Split Among Section */}
                        <View style={[styles.section, { backgroundColor: theme.background }]}>
                            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>SPLIT AMONG</Text>
                            {expense.splitAmong.map((memberId: string) => {
                                // Calculate split amount based on method
                                let amount = 0;
                                if (expense.splitEqually) {
                                    amount = expense.amount / expense.splitAmong.length;
                                } else {
                                    amount = expense.splitAmounts?.[memberId] || expense.memberAmounts?.[memberId] || 0;
                                }

                                return (
                                    <View key={memberId} style={styles.row}>
                                        <View style={styles.userRow}>
                                            <View style={[styles.avatar, { backgroundColor: '#EC4899' }]}>
                                                <Text style={styles.avatarText}>{getMemberName(memberId).charAt(0).toUpperCase()}</Text>
                                            </View>
                                            <Text style={[styles.userName, { color: theme.text }]}>{getMemberName(memberId)}</Text>
                                        </View>
                                        <Text style={[styles.amountText, { color: theme.text }]}>
                                            {currency.symbol}{Number(amount).toFixed(2)}
                                        </Text>
                                    </View>
                                );
                            })}
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    content: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '85%',
        minHeight: '50%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    closeButton: {
        padding: 8,
        borderRadius: 20,
    },
    body: {
        padding: 16,
    },
    mainInfo: {
        alignItems: 'center',
        marginBottom: 24,
    },
    categoryBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        marginBottom: 12,
    },
    categoryText: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    expenseTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
        textAlign: 'center',
    },
    expenseAmount: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    dateText: {
        fontSize: 14,
    },
    section: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 16,
        letterSpacing: 1,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    avatarText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    userName: {
        fontSize: 16,
        fontWeight: '500',
    },
    amountCol: {
        alignItems: 'flex-end',
    },
    amountText: {
        fontSize: 16,
        fontWeight: '600',
    },
    percentageText: {
        fontSize: 12,
    },
});

export default ExpenseDetailsModal;

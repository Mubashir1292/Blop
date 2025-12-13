import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    ScrollView,
    Modal,
    TextInput,
    Switch,
    Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import { getCurrencyByCode } from '../constants/currencies';
import { addMember, removeMember, selectMembersByGroupId } from '../slices/MemberSlice';
import { addExpense, removeExpense, selectExpensesByGroupId } from '../slices/ExpenseSlice';
import { v4 as uuidv4 } from 'uuid';
import { ArrowLeft, ArrowRight, Trash2, Pencil } from 'lucide-react-native';
import ConfirmationModal from '../Modals/ConfirmationModal';
import NewPaymentModal from '../Modals/NewPaymentModal';
import EditGroupModal from '../Modals/EditGroupModal';
import ExpenseDetailsModal from '../Modals/ExpenseDetailsModal';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';

const GroupDetails = ({ route, navigation }: any) => {
    const dispatch = useDispatch();
    const groupId = useSelector((state: any) => state.group.activeGroupId);
    const [activeTab, setActiveTab] = useState<'expenses' | 'balances' | 'members'>('expenses');
    const [showMemberModal, setShowMemberModal] = useState(false);
    const [showExpenseModal, setShowExpenseModal] = useState(false);
    const [memberName, setMemberName] = useState('');

    // Member Deletion Modal State
    const [deleteMemberModalVisible, setDeleteMemberModalVisible] = useState(false);
    const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

    // Expense Deletion Modal State
    const [deleteExpenseModalVisible, setDeleteExpenseModalVisible] = useState(false);
    const [expenseToDeleteId, setExpenseToDeleteId] = useState<string | null>(null);

    // Expense Details Modal State
    const [showExpenseDetailsModal, setShowExpenseDetailsModal] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState<any>(null);

    // Payment Modal State
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showEditGroupModal, setShowEditGroupModal] = useState(false);
    const [paymentPayerId, setPaymentPayerId] = useState<string | undefined>(undefined);
    const [paymentPayeeId, setPaymentPayeeId] = useState<string | undefined>(undefined);

    // Expense form state
    const [expenseTitle, setExpenseTitle] = useState('');
    const [expenseAmount, setExpenseAmount] = useState('');
    const [expenseCategory, setExpenseCategory] = useState('Food & Drinks');
    const [expensePaidBy, setExpensePaidBy] = useState<string[]>([]);
    const [paidAmounts, setPaidAmounts] = useState<{ [key: string]: string }>({});
    const [expenseSplitAmong, setExpenseSplitAmong] = useState<string[]>([]);
    const [splitEqually, setSplitEqually] = useState(true);
    const [memberAmounts, setMemberAmounts] = useState<{ [key: string]: string }>({});

    const group = useSelector((state: any) =>
        state.group?.Groups?.find((g: any) => g.id === groupId)
    );
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);

    if (!group) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background }]}>
                <View style={[styles.notFoundContainer, { backgroundColor: theme.surface }]}>
                    <Text style={[styles.notFoundText, { color: theme.text }]}>Group not found</Text>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Text style={styles.notFoundLink}>Go back to groups</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    const currency = getCurrencyByCode(group.currencyCode);
    const members = useSelector(selectMembersByGroupId(groupId));
    const expenses = useSelector(selectExpensesByGroupId(groupId));
    const totalExpenses = expenses.reduce((sum: number, exp: any) => sum + exp.amount, 0);

    const handleAddMember = () => {
        if (memberName.trim()) {
            dispatch(addMember({ id: uuidv4(), name: memberName, groupId: groupId }));
            setMemberName('');
            setShowMemberModal(false);
        }
    };

    const handleRemoveMember = (memberId: string) => {
        setSelectedMemberId(memberId);
        setDeleteMemberModalVisible(true);
    };

    const confirmDeleteMember = () => {
        if (selectedMemberId) {
            dispatch(removeMember({ id: selectedMemberId }));
            setDeleteMemberModalVisible(false);
            setSelectedMemberId(null);
        }
    };

    const confirmDeleteExpense = () => {
        if (expenseToDeleteId) {
            dispatch(removeExpense({ id: expenseToDeleteId }));
            setDeleteExpenseModalVisible(false);
            setExpenseToDeleteId(null);
        }
    };

    const handleAddExpense = () => {
        const amount = parseFloat(expenseAmount);
        if (!expenseTitle.trim() || isNaN(amount) || amount <= 0 || expensePaidBy.length === 0 || expenseSplitAmong.length === 0) {
            Alert.alert("Error", "Please fill all required fields correctly.");
            return;
        }

        // --- Paid Validation ---
        let finalPaidAmounts: { [key: string]: number } = {};
        if (expensePaidBy.length === 1) {
            finalPaidAmounts[expensePaidBy[0]] = amount;
        } else {
            const totalPaid = Object.values(paidAmounts)
                .reduce((sum, val) => sum + parseFloat(val || "0"), 0);

            if (Math.abs(totalPaid - amount) > 0.01) {
                Alert.alert("Error", `Paid amounts (${totalPaid}) must equal total amount (${amount})!`);
                return;
            }
            expensePaidBy.forEach(id => {
                finalPaidAmounts[id] = parseFloat(paidAmounts[id] || "0");
            });
        }

        // --- Split Validation ---
        let splitAmounts: { [key: string]: number } = {};

        if (splitEqually) {
            const perMember = amount / expenseSplitAmong.length;
            expenseSplitAmong.forEach(id => splitAmounts[id] = perMember);
        } else {
            const totalSplit = Object.values(memberAmounts)
                .reduce((sum, val) => sum + parseFloat(val || "0"), 0);

            if (Math.abs(totalSplit - amount) > 0.01) {
                Alert.alert("Error", `Split amounts (${totalSplit}) must equal total amount (${amount})!`);
                return;
            }

            expenseSplitAmong.forEach(id => {
                splitAmounts[id] = parseFloat(memberAmounts[id] || "0");
            });
        }

        const newExpense = {
            id: uuidv4(),
            groupId: groupId,
            title: expenseTitle.trim(),
            amount: amount,
            category: expenseCategory,
            paidBy: expensePaidBy,
            paidAmounts: finalPaidAmounts,
            splitAmong: expenseSplitAmong,
            splitAmounts: splitAmounts,
            splitEqually: splitEqually,
            // memberAmounts included for legacy/compatibility if needed, but splitAmounts is the source of truth now
            memberAmounts: splitEqually ? {} : memberAmounts,
            createdAt: new Date().toISOString(),
        };

        dispatch(addExpense(newExpense));

        // Reset Form
        setExpenseTitle('');
        setExpenseAmount('');
        setExpenseCategory('Food & Drinks');
        setExpensePaidBy([]);
        setPaidAmounts({});
        setExpenseSplitAmong([]);
        setSplitEqually(true);
        setMemberAmounts({});
        setShowExpenseModal(false);
    };

    const toggleMemberInSplit = (memberId: string) => {
        if (expenseSplitAmong.includes(memberId)) {
            setExpenseSplitAmong(expenseSplitAmong.filter(id => id !== memberId));
            const newAmounts = { ...memberAmounts };
            delete newAmounts[memberId];
            setMemberAmounts(newAmounts);
        } else {
            setExpenseSplitAmong([...expenseSplitAmong, memberId]);
            if (!splitEqually) {
                setMemberAmounts({ ...memberAmounts, [memberId]: '' });
            }
        }
    };

    const updateMemberAmount = (memberId: string, amount: string) => {
        setMemberAmounts({ ...memberAmounts, [memberId]: amount });
    };

    const calculateBalances = () => {
        if (expenses.length === 0 || members.length === 0) return [];
        const balances: { [key: string]: number } = {};
        members.forEach((member: any) => { balances[member.id] = 0; });

        expenses.forEach((expense: any) => {
            const totalAmount = expense.amount;
            const paidBy = expense.paidBy;
            const splitAmong = expense.splitAmong || [];
            if (splitAmong.length === 0) return;

            // In this simplified version, we assume paidBy is a single user for balance calculation simplicity
            // or handle split appropriately. If paidBy is array (multiple payers), we need to split the payment credit.
            // Assuming simplified single-payer for now based on previous code or just taking the first one if multiple.
            paidBy.forEach((payerId: string) => {
                // Even split of payment responsibility if multiple payers?
                // Or simple case: Just add key.
                // Code suggests expense.paidBy is array.
                // Let's assume equal contribution from payers for now or just first one.
                // Previous code used: balances[paidBy] = ... which implies single string?
                // Type definition says string[].
                // Let's iterate.
                balances[payerId] = (balances[payerId] || 0) + (totalAmount / paidBy.length);
            });

            if (expense.splitEqually) {
                const sharePerPerson = totalAmount / splitAmong.length;
                splitAmong.forEach((memberId: string) => {
                    balances[memberId] = (balances[memberId] || 0) - sharePerPerson;
                });
            } else {
                splitAmong.forEach((memberId: string) => {
                    const memberAmount = parseFloat(expense.memberAmounts?.[memberId] || '0');
                    balances[memberId] = (balances[memberId] || 0) - memberAmount;
                });
            }
        });

        const creditors: Array<{ id: string; amount: number }> = [];
        const debtors: Array<{ id: string; amount: number }> = [];
        Object.entries(balances).forEach(([memberId, balance]) => {
            if (balance > 0.01) creditors.push({ id: memberId, amount: balance });
            else if (balance < -0.01) debtors.push({ id: memberId, amount: -balance });
        });

        const debts: Array<{ from: string; to: string; amount: number }> = [];
        let i = 0, j = 0;
        while (i < debtors.length && j < creditors.length) {
            const debtor = debtors[i];
            const creditor = creditors[j];
            const amount = Math.min(debtor.amount, creditor.amount);
            debts.push({ from: debtor.id, to: creditor.id, amount });
            debtor.amount -= amount;
            creditor.amount -= amount;
            if (debtor.amount < 0.01) i++;
            if (creditor.amount < 0.01) j++;
        }
        return debts;
    };

    const balances = calculateBalances();

    const handleTogglePaidBy = (memberId: string) => {
        if (expensePaidBy.includes(memberId)) {
            const newPaidBy = expensePaidBy.filter(id => id !== memberId);
            setExpensePaidBy(newPaidBy);

            // Clean up paidAmount for removed member
            const newPaidAmounts = { ...paidAmounts };
            delete newPaidAmounts[memberId];
            setPaidAmounts(newPaidAmounts);
        } else {
            const newPaidBy = [...expensePaidBy, memberId];
            setExpensePaidBy(newPaidBy);

            // Auto-distribute if adding 2nd+ person?
            // For now, let's just add them. The user will type values.
            // Maybe initialize with 0 or empty.
        }
    };

    const handlePaidAmountChange = (memberId: string, text: string) => {
        // 1. Update the changed amount
        const updatedPaidAmounts = { ...paidAmounts, [memberId]: text };

        // 2. Identify the last payer (the "remainder bucket")
        if (expensePaidBy.length > 1) {
            const lastPayerId = expensePaidBy[expensePaidBy.length - 1];

            // Only auto-calc if we are NOT editing the last payer
            if (memberId !== lastPayerId) {
                const totalExpense = parseFloat(expenseAmount) || 0;

                // Sum of all payers EXCEPT the last one
                let sumOthers = 0;
                expensePaidBy.forEach(id => {
                    if (id !== lastPayerId) {
                        sumOthers += parseFloat(updatedPaidAmounts[id] || '0');
                    }
                });

                // 3. Calculate remaining
                const remaining = totalExpense - sumOthers;

                // 4. Update last payer's amount
                // Allow negative if overpaid? Or clamp to 0? 
                // Standard splitter behavior usually allows negative implying "you need to increase total" or "decrease others"
                // But specifically user asked for "remaining".
                updatedPaidAmounts[lastPayerId] = remaining > 0 ? remaining.toFixed(2) : '0';
                // Remove trailing .00 for cleaner UI if integer? 
                // let's keep toFixed(2) for currency consistency or just string.
                // Better: parseFloat(remaining.toFixed(2)).toString() to avoid "10.00" if user prefers "10"
                updatedPaidAmounts[lastPayerId] = parseFloat(remaining.toFixed(2)).toString();
            }
        }

        setPaidAmounts(updatedPaidAmounts);
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={20} color={theme.primary} style={{ marginRight: 10 }} />
                    <Text style={[styles.backText, { color: theme.primary }]}>Back to groups</Text>
                </TouchableOpacity>
                <View style={[styles.headerInfo, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }]}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.groupTitle, { color: theme.text }]}>{group.name}</Text>
                        {group.description && <Text style={[styles.groupDescription, { color: theme.textSecondary }]}>{group.description}</Text>}
                    </View>
                    <TouchableOpacity onPress={() => setShowEditGroupModal(true)} style={{ padding: 8 }}>
                        <Pencil size={20} color={theme.textSecondary} />
                    </TouchableOpacity>
                </View>
                <View style={styles.statsContainer}>
                    <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.cardShadow }]}>
                        <Text style={styles.statIcon}>👥</Text>
                        <Text style={[styles.statValue, { color: theme.text }]}>{members.length}</Text>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Members</Text>
                    </View>
                    <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.cardShadow }]}>
                        <Text style={styles.statIcon}>🧾</Text>
                        <Text style={[styles.statValue, { color: theme.text }]}>{expenses.length}</Text>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Expenses</Text>
                    </View>
                    <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.cardShadow }]}>
                        <Text style={styles.statIcon}>💰</Text>
                        <Text style={[styles.statValue, { color: theme.text }]}>
                            {totalExpenses.toFixed(0)}
                        </Text>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total</Text>
                    </View>
                </View>
                <View style={styles.tabsContainer}>
                    {(['expenses', 'balances', 'members'] as const).map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            onPress={() => setActiveTab(tab)}
                            style={[styles.tab, activeTab === tab && styles.tabActive]}
                        >
                            <Text style={[styles.tabText, { color: theme.textSecondary }, activeTab === tab && [styles.tabTextActive, { color: theme.primary }]]}>
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
                {activeTab === 'expenses' && (
                    <View style={styles.tabContent}>
                        <View style={styles.tabHeader}>
                            <Text style={styles.tabTitle}>Expenses</Text>
                            <View style={{ flexDirection: 'row', gap: 8 }}>
                                <TouchableOpacity onPress={() => { setPaymentPayerId(undefined); setPaymentPayeeId(undefined); setShowPaymentModal(true); }} disabled={members.length < 2}>
                                    <LinearGradient colors={members.length < 1 ? ['#ccc', '#aaa'] : ['#8B5CF6', '#EC4899']} style={[styles.addButton, { paddingHorizontal: 16 }]}>
                                        <Text style={styles.addButtonText}>+ Payment</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setShowExpenseModal(true)} disabled={members.length === 0}>
                                    <LinearGradient colors={members.length === 0 ? ['#ccc', '#aaa'] : ['#8B5CF6', '#EC4899']} style={styles.addButton}>
                                        <Text style={styles.addButtonText}>+ Add Expense</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        </View>
                        {members.length === 0 ? (
                            <View style={[styles.emptyState, { backgroundColor: theme.surface }]}>
                                <Text style={styles.emptyIcon}>👥</Text>
                                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Add members first to track expenses</Text>
                                <TouchableOpacity onPress={() => setActiveTab('members')}><Text style={styles.emptyLink}>Go to Members</Text></TouchableOpacity>
                            </View>
                        ) : expenses.length === 0 ? (
                            <View style={[styles.emptyState, { backgroundColor: theme.surface }]}>
                                <Text style={styles.emptyIcon}>🧾</Text>
                                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No expenses yet</Text>
                            </View>
                        ) : (
                            <View style={styles.listContainer}>
                                {expenses.map((expense: any) => {
                                    const paidByMember = members.find((m: any) => expense.paidBy.includes(m.id));
                                    return (
                                        <TouchableOpacity
                                            key={expense.id}
                                            activeOpacity={0.7}
                                            onPress={() => {
                                                setSelectedExpense(expense);
                                                setShowExpenseDetailsModal(true);
                                            }}
                                        >
                                            <View style={[styles.expenseCard, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.cardShadow }]}>
                                                <View style={[styles.dateBox, { backgroundColor: theme.background }]}>
                                                    <Text style={[styles.dateDay, { color: theme.text }]}>{new Date(expense.createdAt).getDate()}</Text>
                                                    <Text style={[styles.dateMonth, { color: theme.textSecondary }]}>{new Date(expense.createdAt).toLocaleString('default', { month: 'short' }).toUpperCase()}</Text>
                                                </View>
                                                <View style={styles.expenseContent}>
                                                    <View style={styles.expenseHeaderRow}>
                                                        <Text style={[styles.expenseTitle, { color: theme.text }]} numberOfLines={1}>{expense.title}</Text>
                                                        <Text style={[styles.expenseAmount, { color: theme.primary }]}>{currency.symbol}{expense.amount.toFixed(2)}</Text>
                                                    </View>
                                                    <View style={styles.expenseFooterRow}>
                                                        <View style={styles.payerInfo}>
                                                            <View style={[styles.miniAvatar, { backgroundColor: theme.primary }]}>
                                                                <Text style={styles.miniAvatarText}>{paidByMember?.name?.charAt(0).toUpperCase() || '?'}</Text>
                                                            </View>
                                                            <Text style={[styles.payerName, { color: theme.textSecondary }]} numberOfLines={1}>
                                                                {paidByMember?.name === 'You' ? 'You paid' : `${paidByMember?.name || 'Unknown'} paid`}
                                                            </Text>
                                                        </View>
                                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                                            <View style={[styles.categoryBadge, { backgroundColor: theme.background }]}>
                                                                <Text style={[styles.categoryBadgeText, { color: theme.textSecondary }]}>{expense.category}</Text>
                                                            </View>
                                                            <TouchableOpacity
                                                                onPress={() => {
                                                                    setExpenseToDeleteId(expense.id);
                                                                    setDeleteExpenseModalVisible(true);
                                                                }}
                                                                style={{ padding: 4 }}
                                                            >
                                                                <Trash2 size={14} color={theme.textSecondary} />
                                                            </TouchableOpacity>
                                                        </View>
                                                    </View>
                                                </View>
                                            </View>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        )}
                    </View>
                )}

                {activeTab === 'balances' && (
                    <View style={styles.tabContent}>
                        <View style={styles.tabHeader}><Text style={styles.tabTitle}>Who Owes Who</Text></View>
                        {balances.length === 0 ? (
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyIcon}>🎉</Text>
                                <Text style={styles.emptyText}>All settled up!</Text>
                            </View>
                        ) : (
                            <View style={styles.listContainer}>
                                {balances.map((balance, index) => {
                                    const fromMember = members.find((m: any) => m.id === balance.from);
                                    const toMember = members.find((m: any) => m.id === balance.to);
                                    const colors = ['#8B5CF6', '#EC4899', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];
                                    const fromColor = colors[members.findIndex((m: any) => m.id === balance.from) % colors.length] || '#ccc';
                                    const toColor = colors[members.findIndex((m: any) => m.id === balance.to) % colors.length] || '#ccc';
                                    return (
                                        <View key={index} style={[styles.balanceCard, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.cardShadow }]}>
                                            <View style={styles.balanceRow}>
                                                <View style={styles.balanceMember}>
                                                    <View style={[styles.balanceAvatar, { backgroundColor: fromColor }]}>
                                                        <Text style={styles.balanceAvatarText}>{String(fromMember?.name || '?').charAt(0).toUpperCase()}</Text>
                                                    </View>
                                                    <Text style={[styles.balanceMemberName, { color: theme.text }]}>{fromMember?.name || 'Unknown'}</Text>
                                                </View>
                                                <View style={styles.balanceCenter}>
                                                    <Text style={[styles.balanceAmount, { color: theme.danger }]}>{currency.symbol}{balance.amount.toFixed(2)}</Text>
                                                    <ArrowRight size={16} color={theme.textSecondary} />
                                                </View>
                                                <View style={styles.balanceMember}>
                                                    <View style={[styles.balanceAvatar, { backgroundColor: toColor }]}>
                                                        <Text style={styles.balanceAvatarText}>{String(toMember?.name || '?').charAt(0).toUpperCase()}</Text>
                                                    </View>
                                                    <Text style={[styles.balanceMemberName, { color: theme.text }]}>{toMember?.name || 'Unknown'}</Text>
                                                </View>
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>
                        )}
                    </View>
                )}

                {activeTab === 'members' && (
                    <View style={styles.tabContent}>
                        <View style={styles.tabHeader}>
                            <Text style={styles.tabTitle}>Members</Text>
                            <TouchableOpacity onPress={() => setShowMemberModal(true)}>
                                <LinearGradient colors={['#8B5CF6', '#EC4899']} style={styles.addButton}>
                                    <Text style={styles.addButtonText}>+ Add Member</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                        {members.length === 0 ? (
                            <View style={[styles.emptyState, { backgroundColor: theme.surface }]}>
                                <Text style={styles.emptyIcon}>👥</Text>
                                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No members yet</Text>
                            </View>
                        ) : (
                            <View style={styles.listContainer}>
                                {members.map((member: any, index: number) => {
                                    const colors = ['#8B5CF6', '#EC4899', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];
                                    const avatarColor = colors[index % colors.length];
                                    return (
                                        <View key={member.id} style={[styles.memberCard, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.cardShadow }]}>
                                            <View style={styles.memberLeft}>
                                                <View style={[styles.memberAvatar, { backgroundColor: avatarColor }]}>
                                                    <Text style={styles.memberAvatarText}>{String(member.name).charAt(0).toUpperCase()}</Text>
                                                </View>
                                                <Text style={[styles.memberName, { color: theme.text }]}>{member.name}</Text>
                                            </View>
                                            <TouchableOpacity onPress={() => handleRemoveMember(member.id)}>
                                                <Trash2 size={17} color={theme.danger} />
                                            </TouchableOpacity>
                                        </View>
                                    );
                                })}
                            </View>
                        )}
                    </View>
                )}
            </ScrollView>

            <Modal visible={showMemberModal} transparent animationType="slide" onRequestClose={() => setShowMemberModal(false)}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
                        <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.modalTitle, { color: theme.text }]}>Add Member</Text>
                            <TouchableOpacity onPress={() => setShowMemberModal(false)} style={[styles.closeButton, { backgroundColor: theme.background }]}>
                                <Text style={[styles.closeIcon, { color: theme.textSecondary }]}>✕</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={styles.modalBody}>
                            <View style={styles.inputContainer}>
                                <Text style={[styles.inputLabel, { color: theme.text }]}>Member Name *</Text>
                                <TextInput
                                    style={[styles.input, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder, color: theme.text }]}
                                    value={memberName} onChangeText={setMemberName} placeholder="e.g., Alice" placeholderTextColor={theme.textSecondary} autoFocus
                                />
                            </View>
                            <TouchableOpacity onPress={handleAddMember} disabled={!memberName.trim()}>
                                <LinearGradient colors={memberName.trim() ? ['#8B5CF6', '#EC4899'] : ['#ccc', '#aaa']} style={styles.submitButton}>
                                    <Text style={styles.submitButtonText}>Add Member</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <Modal visible={showExpenseModal} transparent animationType="slide" onRequestClose={() => setShowExpenseModal(false)}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
                        <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.modalTitle, { color: theme.text }]}>Add Expense</Text>
                            <TouchableOpacity onPress={() => setShowExpenseModal(false)} style={[styles.closeButton, { backgroundColor: theme.background }]}>
                                <Text style={[styles.closeIcon, { color: theme.textSecondary }]}>✕</Text>
                            </TouchableOpacity>
                        </View>
                        <ScrollView style={styles.modalBody} contentContainerStyle={styles.modalBodyContent}>
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Expense Title *</Text>
                                <TextInput style={styles.input} value={expenseTitle} onChangeText={setExpenseTitle} placeholder="e.g., Dinner" placeholderTextColor="#999" />
                            </View>
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Amount *</Text>
                                <TextInput style={styles.input} value={expenseAmount} onChangeText={setExpenseAmount} placeholder="0.00" keyboardType="decimal-pad" placeholderTextColor="#999" />
                            </View>
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Category</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                                    {['Food & Drinks', 'Transport', 'Entertainment', 'Shopping', 'Utilities', 'Accommodation', 'Other'].map(cat => (
                                        <TouchableOpacity key={cat} onPress={() => setExpenseCategory(cat)} style={[styles.categoryChip, expenseCategory === cat && styles.categoryChipActive]}>
                                            <Text style={[styles.categoryChipText, expenseCategory === cat && styles.categoryChipTextActive]}>{cat}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Paid By *</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.memberScroll}>
                                    {members.map((member: any, index: number) => {
                                        const colors = ['#8B5CF6', '#EC4899', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];
                                        const avatarColor = colors[index % colors.length];
                                        const isSelected = expensePaidBy.includes(member.id);

                                        return (
                                            <View key={member.id} style={{ marginRight: 10, alignItems: 'center' }}>
                                                <TouchableOpacity onPress={() => handleTogglePaidBy(member.id)} style={[styles.memberChip, isSelected && styles.memberChipActive]}>
                                                    <View style={[styles.memberChipAvatar, { backgroundColor: avatarColor }]}>
                                                        <Text style={styles.memberChipAvatarText}>{String(member.name).charAt(0).toUpperCase()}</Text>
                                                    </View>
                                                    <Text style={[styles.memberChipText, isSelected && styles.memberChipTextActive]}>{member.name}</Text>
                                                </TouchableOpacity>

                                                {expensePaidBy.length > 1 && isSelected && (
                                                    <TextInput
                                                        style={[styles.memberAmountInput, { marginTop: 4, width: 80, textAlign: 'center' }]}
                                                        value={paidAmounts[member.id] || ''}
                                                        onChangeText={text => handlePaidAmountChange(member.id, text)}
                                                        placeholder="Paid"
                                                        keyboardType="decimal-pad"
                                                        placeholderTextColor="#999"
                                                    />
                                                )}
                                            </View>
                                        );
                                    })}
                                </ScrollView>
                            </View>
                            <View style={styles.inputContainer}>
                                <View style={styles.splitHeader}>
                                    <Text style={styles.inputLabel}>Split Among *</Text>
                                    <View style={styles.switchContainer}>
                                        <Text style={styles.switchLabel}>Split Equally</Text>
                                        <Switch trackColor={{ false: "#767577", true: "#8B5CF6" }} thumbColor={splitEqually ? "#f4f3f4" : "#f4f3f4"} onValueChange={() => setSplitEqually(!splitEqually)} value={splitEqually} />
                                    </View>
                                </View>
                                <View style={styles.memberCheckboxList}>
                                    {members.map((member: any, index: number) => {
                                        const colors = ['#8B5CF6', '#EC4899', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];
                                        const avatarColor = colors[index % colors.length];
                                        const isSelected = expenseSplitAmong.includes(member.id);
                                        return (
                                            <View key={member.id} style={styles.memberCheckboxItem}>
                                                <TouchableOpacity onPress={() => toggleMemberInSplit(member.id)} style={styles.memberCheckboxLeft}>
                                                    <View style={[styles.memberCheckboxAvatar, { backgroundColor: avatarColor }]}>
                                                        <Text style={styles.memberCheckboxAvatarText}>{String(member.name).charAt(0).toUpperCase()}</Text>
                                                    </View>
                                                    <Text style={styles.memberCheckboxName}>{member.name}</Text>
                                                </TouchableOpacity>
                                                {isSelected && !splitEqually && (
                                                    <TextInput style={styles.memberAmountInput} value={memberAmounts[member.id] || ''} onChangeText={text => updateMemberAmount(member.id, text)} placeholder="0.00" keyboardType="decimal-pad" />
                                                )}
                                                <TouchableOpacity onPress={() => toggleMemberInSplit(member.id)}>
                                                    <View style={[styles.checkbox, isSelected && styles.checkboxActive]}>
                                                        {isSelected && <Text style={styles.checkboxCheck}>✓</Text>}
                                                    </View>
                                                </TouchableOpacity>
                                            </View>
                                        );
                                    })}
                                </View>
                            </View>
                            <TouchableOpacity onPress={handleAddExpense} disabled={!expenseTitle.trim() || !expenseAmount || !expensePaidBy || expenseSplitAmong.length === 0}>
                                <LinearGradient colors={(expenseTitle.trim() && expenseAmount && expensePaidBy.length > 0 && expenseSplitAmong.length > 0) ? ['#8B5CF6', '#EC4899'] : ['#ccc', '#aaa']} style={styles.submitButton}>
                                    <Text style={styles.submitButtonText}>Add Expense</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            <NewPaymentModal
                visible={showPaymentModal}
                onClose={() => setShowPaymentModal(false)}
                groupId={groupId}
                members={members}
                preselectedPayerId={paymentPayerId}
                preselectedPayeeId={paymentPayeeId}
            />

            <EditGroupModal
                visible={showEditGroupModal}
                onClose={() => setShowEditGroupModal(false)}
                groupId={groupId}
            />

            <ExpenseDetailsModal
                visible={showExpenseDetailsModal}
                onClose={() => setShowExpenseDetailsModal(false)}
                expense={selectedExpense}
                currencyCode={group.currencyCode}
                members={members}
            />

            <ConfirmationModal
                visible={deleteMemberModalVisible}
                title="Remove Member"
                message="Are you sure you want to remove this member? All their expenses will remain but they will be removed from the group."
                onConfirm={confirmDeleteMember}
                onCancel={() => setDeleteMemberModalVisible(false)}
            />


            <ConfirmationModal
                visible={deleteExpenseModalVisible}
                title="Delete Expense"
                message="Are you sure you want to delete this expense? This action cannot be undone."
                onConfirm={confirmDeleteExpense}
                onCancel={() => setDeleteExpenseModalVisible(false)}
            />
        </View>
    );
};

export default GroupDetails;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    header: {
        backgroundColor: '#fff',
        paddingTop: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginVertical: 16,

    },
    backArrow: {
        fontSize: 24,
        color: '#8B5CF6',
        marginRight: 8,
    },
    backText: {
        fontSize: 14,
        color: '#8B5CF6',
        fontWeight: '500',
    },
    headerInfo: {
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    groupTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 4,
    },
    groupDescription: {
        fontSize: 14,
        color: '#6B7280',
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginBottom: 16,
        gap: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F3F4F6',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    statCardMiddle: {
        // borderColor: '#EC4899',
        // borderWidth: 1.5,
    },
    statIcon: {
        fontSize: 20,
        marginBottom: 4,
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 2,
    },
    statLabel: {
        fontSize: 10,
        color: '#6B7280',
    },
    tabsContainer: {
        flexDirection: 'row',
        backgroundColor: '#F3F4F6',
        marginHorizontal: 20,
        borderRadius: 12,
        padding: 4,
    },
    tab: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    tabActive: {
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    tabText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#6B7280',
    },
    tabTextActive: {
        color: '#8B5CF6',
        fontWeight: '600',
    },
    content: {
        flex: 1,
    },
    contentContainer: {
        padding: 16,
        paddingBottom: 32,
    },
    tabContent: {
        gap: 16,
    },
    tabHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    tabTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1F2937',
    },
    addButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
    },
    addButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    emptyState: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 32,
        alignItems: 'center',
    },
    emptyIcon: {
        fontSize: 48,
        marginBottom: 12,
    },
    emptyText: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 12,
    },
    emptyLink: {
        fontSize: 14,
        color: '#8B5CF6',
        fontWeight: '500',
        textDecorationLine: 'underline',
    },
    emptySubtext: {
        fontSize: 12,
        color: '#9CA3AF',
    },
    // Balance card styles
    balanceCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    balanceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    balanceMember: {
        alignItems: 'center',
        flex: 1,
    },
    balanceAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 6,
    },
    balanceAvatarText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    balanceMemberName: {
        fontSize: 13,
        color: '#1F2937',
        fontWeight: '600',
        textAlign: 'center',
    },
    balanceCenter: {
        alignItems: 'center',
        paddingHorizontal: 12,
    },
    balanceAmount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#8B5CF6',
        marginBottom: 4,
    },
    balanceArrow: {
        fontSize: 20,
        color: '#EC4899',
    },
    balanceDescription: {
        backgroundColor: '#F9FAFB',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    balanceDescriptionText: {
        fontSize: 12,
        color: '#6B7280',
        fontWeight: '500',
    },
    listContainer: {
        gap: 12,
    },
    expenseCard: {
        borderRadius: 16,
        padding: 0, // Content handles padding
        flexDirection: 'row',
        alignItems: 'stretch',
        marginBottom: 12,
        overflow: 'hidden',
        borderWidth: 1,
    },
    dateBox: {
        width: 60,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 8,
        borderRightWidth: 1,
        borderRightColor: 'rgba(0,0,0,0.05)',
    },
    dateDay: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    dateMonth: {
        fontSize: 10,
        fontWeight: '600',
        letterSpacing: 1,
    },
    expenseContent: {
        flex: 1,
        padding: 12,
        justifyContent: 'space-between',
        gap: 8,
    },
    expenseHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    expenseFooterRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    payerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    miniAvatar: {
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    miniAvatarText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#fff',
    },
    payerName: {
        fontSize: 12,
        maxWidth: 100,
    },
    expenseTitle: {
        fontSize: 15,
        fontWeight: '600',
        flex: 1,
        marginRight: 8,
    },
    expenseAmount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    categoryBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    categoryBadgeText: {
        fontSize: 10,
        fontWeight: '600',
    },
    memberCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    memberLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    memberAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    memberAvatarText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    memberName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },
    notFoundContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    notFoundText: {
        fontSize: 16,
        color: '#6B7280',
        marginBottom: 16,
    },
    notFoundLink: {
        fontSize: 14,
        color: '#8B5CF6',
        fontWeight: '500',
        textDecorationLine: 'underline',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '70%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    closeButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeIcon: {
        fontSize: 18,
        color: '#6B7280',
    },
    modalBody: {
        padding: 20,
    },
    modalBodyContent: {
        paddingBottom: 40,
    },
    inputContainer: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
        color: '#1F2937',
    },
    submitButton: {
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    // Category styles
    categoryScroll: {
        marginTop: 8,
    },
    categoryChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        marginRight: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    categoryChipActive: {
        backgroundColor: '#8B5CF6',
        borderColor: '#8B5CF6',
    },
    categoryChipText: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    categoryChipTextActive: {
        color: '#fff',
    },
    // Member chip styles
    memberScroll: {
        marginTop: 8,
    },
    memberChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        marginRight: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        gap: 8,
    },
    memberChipActive: {
        backgroundColor: '#EDE9FE',
        borderColor: '#8B5CF6',
    },
    memberChipAvatar: {
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    memberChipAvatarText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#fff',
    },
    memberChipText: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    memberChipTextActive: {
        color: '#8B5CF6',
        fontWeight: '600',
    },
    // Split controls
    splitHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    switchLabel: {
        fontSize: 12,
        color: '#6B7280',
    },
    switch: {
        width: 44,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#D1D5DB',
        padding: 2,
        justifyContent: 'center',
    },
    switchActive: {
        backgroundColor: '#8B5CF6',
    },
    switchThumb: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#fff',
        alignSelf: 'flex-start',
    },
    switchThumbActive: {
        alignSelf: 'flex-end',
    },
    // Member checkbox list
    memberCheckboxList: {
        gap: 8,
    },
    memberCheckboxItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
    },
    memberCheckboxLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    memberCheckboxAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    memberCheckboxAvatarText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#fff',
    },
    memberCheckboxName: {
        fontSize: 14,
        color: '#1F2937',
        fontWeight: '500',
    },
    memberAmountInput: {
        flex: 1,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 8,
        padding: 8,
        fontSize: 14,
        color: '#1F2937',
        marginHorizontal: 8,
        textAlign: 'center',
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#D1D5DB',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    checkboxActive: {
        backgroundColor: '#8B5CF6',
        borderColor: '#8B5CF6',
    },
    checkboxCheck: {
        fontSize: 14,
        color: '#fff',
        fontWeight: 'bold',
    },
});

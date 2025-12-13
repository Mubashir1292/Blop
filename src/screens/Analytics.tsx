import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    ScrollView,
    Modal,
    FlatList,
    Animated,
    Easing,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { ChevronDown, Check } from 'lucide-react-native';
import { getCurrencyByCode } from '../constants/currencies';
import { selectExpensesByGroupId } from '../slices/ExpenseSlice';
import { selectMembersByGroupId } from '../slices/MemberSlice';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';
import BottomNavigation from '../components/BottomNavigation';
import { selectAllGroups } from '../slices/GroupSlice';

const Analytics = ({ route, navigation }: any) => {
    const [selectedGroupId, setSelectedGroupId] = useState<string | 'all'>('all'); // Default to 'all'
    const [showGroupSelector, setShowGroupSelector] = useState(false);

    const allGroups = useSelector(selectAllGroups);
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);

    // Get data based on selection
    const isAllGroups = selectedGroupId === 'all';

    // Get members and expenses based on selection
    const allMembers = isAllGroups
        ? allGroups.flatMap((g: any) => {
            const groupMembers = useSelector(selectMembersByGroupId(g.id));
            return groupMembers.map((m: any) => ({ ...m, groupId: g.id, groupName: g.name }));
        })
        : useSelector(selectMembersByGroupId(selectedGroupId || ''));

    const allExpenses = isAllGroups
        ? allGroups.flatMap((g: any) => {
            const groupExpenses = useSelector(selectExpensesByGroupId(g.id));
            return groupExpenses.map((e: any) => ({ ...e, groupId: g.id, groupName: g.name }));
        })
        : useSelector(selectExpensesByGroupId(selectedGroupId || ''));

    const group = allGroups.find((g: any) => g.id === selectedGroupId);
    const members = allMembers;
    const expenses = allExpenses;
    const currency = isAllGroups ? { symbol: '$', code: 'USD' } : (group ? getCurrencyByCode(group.currencyCode) : { symbol: '$', code: 'USD' });

    // Calculate analytics
    const totalExpense = expenses.reduce((sum: number, exp: any) => sum + exp.amount, 0);
    const expenseCount = expenses.length;
    const avgExpense = expenseCount > 0 ? totalExpense / expenseCount : 0;

    // Calculate spending by person (who paid)
    const spendingByPerson: { [key: string]: number } = {};
    expenses.forEach((expense: any) => {
        // paidBy is an array of member IDs, paidAmounts has the amounts each person paid
        const paidBy = expense.paidBy || [];
        const paidAmounts = expense.paidAmounts || {};

        // If paidBy is an array, iterate through it
        if (Array.isArray(paidBy)) {
            paidBy.forEach((memberId: string) => {
                const amountPaid = paidAmounts[memberId] || 0;
                spendingByPerson[memberId] = (spendingByPerson[memberId] || 0) + amountPaid;
            });
        } else {
            // Fallback: if paidBy is a single string (old data format)
            spendingByPerson[paidBy] = (spendingByPerson[paidBy] || 0) + expense.amount;
        }
    });

    // Convert to array and sort by amount
    const spendingData = Object.entries(spendingByPerson)
        .map(([memberId, amount]) => ({
            memberId,
            member: members.find((m: any) => m.id === memberId),
            amount: amount as number,
        }))
        .sort((a, b) => b.amount - a.amount);

    // Calculate Balances (Simplified: Paid - SplitShare)
    // Assuming equal split for all logic for estimation, or just Paid - (Total / Members)
    // Real logic depends on how split is stored, but for "Member Balances" visualization:
    // Net Balance = Paid Amount - (Total Group Expense / Number of Members)
    // *Note*: This assumes everyone splits everything equally.
    const splitShare = members.length > 0 ? totalExpense / members.length : 0;
    const balances = members.map((m: any) => {
        const paid = spendingByPerson[m.id] || 0;
        const net = paid - splitShare;
        return {
            member: m,
            paid,
            net,
        };
    }).sort((a: any, b: any) => b.net - a.net); // Most owed first


    // Find max spending for bar chart scaling
    const maxSpending = spendingData.length > 0 ? spendingData[0].amount : 1;

    // Member colors
    const colors = ['#8B5CF6', '#EC4899', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];
    const limitText = (text: string, limit = 12) => {
        if (!text) return '';
        return text.length > limit ? text.substring(0, limit) + "..." : text;
    };


    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>Analytics</Text>

                    {/* Group Selector Trigger */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => setShowGroupSelector(true)}
                    >
                        <LinearGradient
                            colors={['#8B5CF6', '#EC4899']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.groupSelectorGradient}
                        >
                            <Text style={[styles.groupSelectorText, { color: '#fff' }]} numberOfLines={1}>
                                {isAllGroups ? 'All Groups' : limitText(group?.name || 'Select Group', 15)}
                            </Text>
                            <ChevronDown size={16} color="#fff" />
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.contentContainer}
                showsVerticalScrollIndicator={false}
            >
                {/* Statistics Boxes */}
                <View style={styles.statsContainer}>
                    <LinearGradient
                        colors={['#8B5CF6', '#7C3AED']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.statBox}
                    >
                        {/* <Text style={styles.statIcon}>💰</Text> */}
                        <Text style={styles.statValue}>
                            {totalExpense.toFixed(2)}
                        </Text>
                        <Text style={styles.statLabel}>Total Expense</Text>
                    </LinearGradient>
                    <LinearGradient
                        colors={['#EC4899', '#DB2777']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.statBox}
                    >
                        {/* <Text style={styles.statIcon}>🧾</Text> */}
                        <Text style={styles.statValue}>{expenseCount}</Text>
                        <Text style={styles.statLabel}>Expense Count</Text>
                    </LinearGradient>
                    <LinearGradient
                        colors={['#06B6D4', '#0891B2']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.statBox}
                    >
                        {/* <Text style={styles.statIcon}>📊</Text> */}
                        <Text style={styles.statValue}>
                            {avgExpense.toFixed(2)}
                        </Text>
                        <Text style={styles.statLabel}>Avg/Expense</Text>
                    </LinearGradient>
                </View>



                {/* Spending by Person */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>Spending by Person</Text>
                    {spendingData.length === 0 ? (
                        <View style={[styles.emptyState, { backgroundColor: theme.surface }]}>
                            <Text style={styles.emptyIcon}>📊</Text>
                            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No spending data yet</Text>
                        </View>
                    ) : (
                        <View style={[styles.chartCard, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.cardShadow }]}>
                            <View style={styles.chartContainer}>
                                {spendingData.map((data, index) => {
                                    const barHeight = (data.amount / maxSpending) * 100;
                                    const barColor = colors[index % colors.length];

                                    return (
                                        <View key={data.memberId} style={styles.chartColumn}>
                                            <AnimatedBar
                                                height={barHeight}
                                                color={barColor}
                                                amount={data.amount}
                                                currencySymbol={currency.symbol}
                                            />
                                            <Text
                                                style={[styles.chartXLabel, { color: theme.textSecondary }]}
                                                numberOfLines={1}
                                            >
                                                {data.member?.name || 'Unknown'}
                                            </Text>
                                        </View>
                                    );
                                })}
                            </View>
                            {/* <Text style={styles.chartHint}>
                                Spending by member
                            </Text> */}
                        </View>
                    )}
                </View>


                {/* Top Expenses */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>Top Expenses</Text>

                    {
                        expenses.length === 0 ? (
                            <View style={[styles.emptyState, { backgroundColor: theme.surface }]}>
                                <Text style={styles.emptyIcon}>💸</Text>
                                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No expenses yet</Text>
                            </View>
                        ) : (
                            <View style={{ gap: 12 }}>
                                {[...expenses]
                                    .sort((a: any, b: any) => b.amount - a.amount)
                                    .slice(0, 5)
                                    .map((expense: any, index: number) => {
                                        // paidBy is an array, get the first payer for display
                                        const firstPayerId = Array.isArray(expense.paidBy) && expense.paidBy.length > 0
                                            ? expense.paidBy[0]
                                            : expense.paidBy;
                                        const payer = members.find((m: any) => m.id === firstPayerId);
                                        const payerColor = colors[members.findIndex((m: any) => m.id === firstPayerId) % colors.length] || '#6B7280';

                                        // Rank colors
                                        const rankColors = ['#FFD700', '#C0C0C0', '#CD7F32', '#8B5CF6', '#EC4899'];
                                        const rankColor = rankColors[index] || '#06B6D4';

                                        return (
                                            <View
                                                key={expense.id}
                                                style={[
                                                    styles.topExpenseCard,
                                                    {
                                                        backgroundColor: theme.surface,
                                                        borderColor: theme.border,
                                                        shadowColor: theme.cardShadow
                                                    }
                                                ]}
                                            >
                                                {/* Rank Badge */}
                                                {/* <View style={[styles.rankBadge, { backgroundColor: rankColor }]}>
                                                    <Text style={styles.rankText}>#{index + 1}</Text>
                                                </View> */}

                                                <View style={styles.topExpenseContent}>
                                                    <View style={styles.topExpenseLeft}>
                                                        <LinearGradient
                                                            colors={[payerColor, `${payerColor}CC`]}
                                                            start={{ x: 0, y: 0 }}
                                                            end={{ x: 1, y: 1 }}
                                                            style={styles.topExpenseAvatar}
                                                        >
                                                            <Text style={styles.topExpenseAvatarText}>
                                                                {String(payer?.name || '?').charAt(0).toUpperCase()}
                                                            </Text>
                                                        </LinearGradient>
                                                        <View style={{ flex: 1 }}>
                                                            <Text style={[styles.topExpenseDescription, { color: theme.text }]} numberOfLines={1}>
                                                                {expense.title || expense.category}
                                                            </Text>
                                                            <Text style={[styles.topExpensePayer, { color: theme.textSecondary }]}>
                                                                {payer?.name || 'Unknown'}
                                                            </Text>
                                                            {isAllGroups && expense.groupName && (
                                                                <Text style={[styles.topExpenseGroup, { color: theme.textSecondary }]}>
                                                                    📁 {expense.groupName}
                                                                </Text>
                                                            )}
                                                        </View>
                                                    </View>
                                                    <View style={styles.topExpenseRight}>
                                                        <Text style={[styles.topExpenseAmount, { color: payerColor }]}>
                                                            {currency.symbol}{expense.amount.toFixed(2)}
                                                        </Text>
                                                    </View>
                                                </View>
                                            </View>
                                        );
                                    })}
                            </View>
                        )
                    }
                </View>
            </ScrollView >

            {/* Group Selector Modal */}
            <Modal
                visible={showGroupSelector}
                transparent
                animationType="fade"
                onRequestClose={() => setShowGroupSelector(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowGroupSelector(false)}
                >
                    <View style={[styles.modalContent, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}>
                        <Text style={[styles.modalTitle, { color: theme.text }]}>Switch Group</Text>
                        <FlatList
                            data={[{ id: 'all', name: 'All Groups', description: 'View combined analytics' }, ...allGroups]}
                            keyExtractor={item => item.id}
                            style={{ maxHeight: 300 }}
                            renderItem={({ item }) => {
                                const isSelected = item.id === selectedGroupId;
                                const colors = ['#8B5CF6', '#EC4899', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];
                                // Use a deterministic color based on name length or something simple
                                const groupColor = item.id === 'all' ? '#10B981' : colors[item.name.length % colors.length];

                                return (
                                    <TouchableOpacity
                                        style={[
                                            styles.groupOption,
                                            {
                                                backgroundColor: isSelected ? (isDarkMode ? '#374151' : '#F3F4F6') : 'transparent',
                                                borderRadius: 12,
                                            }
                                        ]}
                                        onPress={() => {
                                            setSelectedGroupId(item.id);
                                            setShowGroupSelector(false);
                                        }}
                                    >
                                        <View style={styles.groupOptionLeft}>
                                            <View style={[styles.groupAvatar, { backgroundColor: groupColor }]}>
                                                <Text style={styles.groupAvatarText}>{item.name.charAt(0).toUpperCase()}</Text>
                                            </View>
                                            <View>
                                                <Text style={[{ color: theme.text, fontWeight: isSelected ? '700' : '500' }]}>
                                                    {limitText(item.name)}
                                                </Text>
                                                {item.description ? (
                                                    <Text style={[styles.groupOptionSub, { color: theme.textSecondary }]} numberOfLines={1}>
                                                        {item.description}
                                                    </Text>
                                                ) : null}
                                            </View>
                                        </View>
                                        {isSelected && (
                                            <View style={styles.selectedBadge}>
                                                <Check size={14} color="#fff" />
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                );
                            }}
                        />
                    </View>
                </TouchableOpacity>
            </Modal>


        </View >
    );
};

export default Analytics;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    header: {
        backgroundColor: '#fff',
        paddingTop: 20,
        paddingBottom: 12,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    content: {
        flex: 1,
    },
    contentContainer: {
        padding: 16,
        paddingBottom: 100, // Added extra padding for bottom navigation
    },
    // Statistics
    statsContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    statBox: {
        flex: 1,
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    statIcon: {
        fontSize: 28,
        marginBottom: 8,
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 11,
        color: 'rgba(255, 255, 255, 0.9)',
        textAlign: 'center',
    },
    // Sections
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 16,
    },
    // Chart
    chartCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    chartContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        height: 200, // Fixed height for chart area
        paddingBottom: 8,
        paddingTop: 20,
    },
    chartColumn: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-end',
        height: '100%',
        marginHorizontal: 4,
    },
    chartBarTrack: {
        flex: 1,
        width: '100%',
        justifyContent: 'flex-end',
        alignItems: 'center',
        marginBottom: 8,
        // borderRadius: 100 // Removed to allow flat bottom bars
    },
    chartBar: {
        // width: 30, // Fixed width bars for cleaner look
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        // borderRadius: 100, // Removed full border radius
        width: '80%', // Responsive width relative to column
        maxWidth: 40,
        position: 'relative',
        overflow: 'hidden', // Ensure gradient is clipped
    },
    chartBarLabelContainer: {
        position: 'absolute',
        top: -20,
        width: '200%',
        alignItems: 'center',
        left: '-50%',
    },
    chartBarValue: {
        fontSize: 10,
        fontWeight: '600',
        color: '#6B7280',
    },
    chartXLabel: {
        fontSize: 11,
        fontWeight: '500',
        color: '#6B7280',
        textAlign: 'center',
    },
    chartHint: {
        fontSize: 12,
        color: '#9CA3AF',
        textAlign: 'center',
        marginTop: 8,
        fontStyle: 'italic',
    },
    // Top Expenses
    topExpenseCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#F3F4F6',
        position: 'relative',
    },
    rankBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    rankText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#fff',
    },
    topExpenseContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    topExpensesList: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    topExpenseItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        // borderBottomColor: '#F3F4F6', // Removed hardcoded color, applied via theme in View
    },
    topExpenseLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1, // Allow text to take available space
        marginRight: 12,
    },
    topExpenseAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3,
    },
    topExpenseAvatarText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    topExpenseDescription: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 4,
    },
    topExpensePayer: {
        fontSize: 13,
        color: '#6B7280',
        marginBottom: 2,
    },
    topExpenseGroup: {
        fontSize: 11,
        color: '#9CA3AF',
        fontStyle: 'italic',
    },
    topExpenseRight: {
        alignItems: 'flex-end',
    },
    topExpenseAmount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#8B5CF6',
    },
    // Empty State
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
    },
    // Group Selector
    groupSelectorGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 8,
        maxWidth: 200,
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    groupSelectorText: {
        fontSize: 14,
        fontWeight: '700',
    },
    // Modal Styles
    groupOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 12,
        marginBottom: 8,
    },
    groupOptionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    groupAvatar: {
        width: 36,
        height: 36,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    groupAvatarText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    groupOptionSub: {
        fontSize: 12,
        marginTop: 2,
    },
    selectedBadge: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#10B981',
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Balance Card
    card: {
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        elevation: 2,
    },
    balanceItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
    },
    borderBottom: {
        borderBottomWidth: 1,
    },
    balanceInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarPlaceholder: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    avatarText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    memberName: {
        fontSize: 15,
        fontWeight: '500',
    },
    balanceAmount: {
        fontSize: 15,
        fontWeight: 'bold',
    },
    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalContent: {
        width: '100%',
        maxWidth: 340,
        borderRadius: 20,
        padding: 20,
        elevation: 10,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
        textAlign: 'center',
    },
});

const AnimatedBar = ({ height, color, amount, currencySymbol }: { height: number; color: string; amount: number; currencySymbol: string }) => {
    const animatedHeight = React.useRef(new Animated.Value(0)).current;
    const opacity = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        Animated.parallel([
            Animated.timing(animatedHeight, {
                toValue: Math.max(height, 5),
                duration: 2000,
                useNativeDriver: false, // Height is layout property
                easing: Easing.out(Easing.exp),
            }),
            Animated.timing(opacity, {
                toValue: 1,
                duration: 500,
                delay: 600,
                useNativeDriver: true,
            })
        ]).start();
    }, [height]);

    return (
        <View style={styles.chartBarTrack}>
            <Animated.View
                style={[
                    styles.chartBar,
                    {
                        height: animatedHeight.interpolate({
                            inputRange: [0, 100],
                            outputRange: ['0%', '100%']
                        }),
                        // backgroundColor: color, // Fallback
                    }
                ]}
            >
                {/* Use LinearGradient inside Animated View if possible or wrapper. 
                   Since LinearGradient is native, wrapping it with Animated.View for height is better.
                   Actually, we can just apply gradient to the view if supported, or put gradient inside.
                   Let's put Gradient inside absolute fill.
               */}
                <LinearGradient
                    colors={[color, `${color}90`]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />

                <Animated.View style={[styles.chartBarLabelContainer, { opacity }]}>
                    <Text style={styles.chartBarValue}>
                        {Math.round(amount)}
                    </Text>
                </Animated.View>
            </Animated.View>
        </View>
    );
};

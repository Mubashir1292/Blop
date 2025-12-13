import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    Modal,
    TextInput,
    ScrollView,
    StatusBar,
    FlatList,
    InteractionManager,
    ActivityIndicator,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { Plus, Users, Wallet, Trash2, X, ChevronRight, Pencil } from 'lucide-react-native';
import { v4 as uuidv4 } from 'uuid';
import { Merge } from 'lucide-react-native';
import BottomNavigation from '../components/BottomNavigation';
import ConfirmationModal from '../Modals/ConfirmationModal';
import JoinGroupModal from '../Modals/JoinGroupModal';
import EditGroupModal from '../Modals/EditGroupModal';
import { selectAllGroups, addGroup, removeGroup, setActiveGroup, updateGroup } from '../slices/GroupSlice';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';
import { CURRENCIES as currencies } from '../constants/currencies'; // Assuming this exists, based on GroupDetails usage
import { selectExpensesByGroupId } from '../slices/ExpenseSlice'; // To count expenses if needed

export default function Home() {
    const navigation = useNavigation<any>();
    const dispatch = useDispatch();

    // Theme
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);

    // Data
    const groups = useSelector(selectAllGroups);
    // State
    const [createModalVisible, setCreateModalVisible] = useState(false);
    const [joinModalVisible, setJoinModalVisible] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState<string | null>(null);

    // Edit State
    const [isEditing, setIsEditing] = useState(false);
    const [editGroupId, setEditGroupId] = useState<string | null>(null);
    const [showEditGroupModal, setShowEditGroupModal] = useState(false);

    // Form State
    const [groupName, setGroupName] = useState('');
    const [groupDescription, setGroupDescription] = useState('');
    const [showCurrencySelector, setShowCurrencySelector] = useState(false);
    const [selectedCurrency, setSelectedCurrency] = useState(currencies[0] || { code: 'USD', symbol: '$', currency: 'US Dollar' });
    const [currencySearch, setCurrencySearch] = useState('');
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        const task = InteractionManager.runAfterInteractions(() => {
            setIsReady(true);
        });

        return () => task.cancel();
    }, []);

    const filteredCurrencies = currencies.filter(c =>
        c.currency.toLowerCase().includes(currencySearch.toLowerCase()) ||
        c.code.toLowerCase().includes(currencySearch.toLowerCase())
    );

    const handleSaveGroup = () => {
        if (!groupName.trim()) return;

        // Note: Update logic is now handled in EditGroupModal for editing.
        // This function is mainly for creating new groups now.

        const newGroup = {
            id: uuidv4(),
            name: groupName.trim(),
            description: groupDescription.trim(),
            currencyCode: selectedCurrency.code,
            shareOnline: false, // Default
            createdAt: new Date().toISOString(),
        };
        dispatch(addGroup(newGroup));


        // Reset and Close
        setGroupName('');
        setGroupDescription('');
        setCreateModalVisible(false);
        setIsEditing(false); // Legacy cleanup
        setEditGroupId(null);
    };

    const handleEditPress = (group: any) => {
        setEditGroupId(group.id);
        setShowEditGroupModal(true);
    };

    const handleCreateModalOpen = () => {
        setGroupName('');
        setGroupDescription('');
        setIsEditing(false);
        setEditGroupId(null);
        setCreateModalVisible(true);
    };

    const confirmDeleteGroup = () => {
        if (groupToDelete) {
            dispatch(removeGroup(groupToDelete));
            setDeleteModalVisible(false);
            setGroupToDelete(null);
        }
    };

    const handleDeletePress = (groupId: string) => {
        setGroupToDelete(groupId);
        setDeleteModalVisible(true);
    };

    const handleNavigateToGroup = (groupId: string) => {
        dispatch(setActiveGroup(groupId));
        navigation.navigate('GroupDetails');
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

            {/* Gradient Header */}
            <LinearGradient
                colors={['#8B5CF6', '#EC4899']} // Same gradient as GroupDetails 'primary' vibe
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <View style={styles.headerContent}>
                    <View>
                        <Text style={styles.greeting}>Welcome Back 👋</Text>
                        <Text style={styles.headerTitle}>My Groups</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <TouchableOpacity
                            style={styles.addButtonHeader}
                            onPress={handleCreateModalOpen}
                        >
                            <Plus color="#8B5CF6" size={24} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.addButtonHeader}
                            onPress={() => setJoinModalVisible(true)}
                        >
                            <Merge color="#8B5CF6" size={24} />
                        </TouchableOpacity>
                    </View>

                </View>
            </LinearGradient>

            {/* Content */}
            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.contentContainer}
                showsVerticalScrollIndicator={false}
            >
                {!isReady || groups.length === 0 ? (
                    <View style={styles.emptyState}>
                        {!isReady ? (
                            <ActivityIndicator size="large" color={theme.primary} />
                        ) : (
                            <>
                                <View style={[styles.emptyIconContainer, { backgroundColor: theme.surface }]}>
                                    <Users size={48} color={theme.primary} />
                                </View>
                                <Text style={[styles.emptyTitle, { color: theme.text }]}>No groups yet</Text>
                                <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                                    Create a group to start splitting bills with friends!
                                </Text>
                                <TouchableOpacity
                                    onPress={handleCreateModalOpen}
                                    activeOpacity={0.8}
                                >
                                    <LinearGradient
                                        colors={['#8B5CF6', '#EC4899']}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 1 }}
                                        style={styles.createButtonHero}
                                    >
                                        <Text style={styles.createButtonText}>Create First Group</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                ) : (
                    <View style={styles.grid}>
                        {groups.map((group: any) => (
                            <TouchableOpacity
                                key={group.id}
                                activeOpacity={0.9}
                                onPress={() => handleNavigateToGroup(group.id)}
                            >
                                <View style={[styles.groupCard, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}>
                                    <View style={styles.groupCardHeader}>
                                        <View style={[styles.iconPlaceholder, { backgroundColor: '#F3E8FF' }]}>
                                            <Users size={20} color="#8B5CF6" />
                                        </View>
                                        <View style={{ flexDirection: 'row', gap: 8 }}>
                                            <TouchableOpacity
                                                onPress={() => handleEditPress(group)}
                                                style={styles.deleteButton}
                                            >
                                                <Pencil size={18} color={theme.primary} />
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                onPress={() => handleDeletePress(group.id)}
                                                style={styles.deleteButton}
                                            >
                                                <Trash2 size={18} color="#EF4444" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    <View style={styles.groupInfo}>
                                        <Text style={[styles.groupName, { color: theme.text }]} numberOfLines={1}>
                                            {group.name}
                                        </Text>
                                        <Text style={[styles.groupDesc, { color: theme.textSecondary }]} numberOfLines={2}>
                                            {group.description || 'No description'}
                                        </Text>
                                    </View>

                                    <View style={styles.groupFooter}>
                                        <View style={styles.currencyBadge}>
                                            <Text style={styles.currencyText}>{group.currencyCode}{group.currency}</Text>
                                        </View>
                                        <ChevronRight size={16} color={theme.textSecondary} />
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </ScrollView>

            {/* Create Group Modal */}
            <Modal
                visible={createModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setCreateModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: theme.text }]}>
                                {isEditing ? 'Edit Group' : 'Create New Group'}
                            </Text>
                            <TouchableOpacity
                                onPress={() => setCreateModalVisible(false)}
                                style={[styles.closeButton, { backgroundColor: theme.background }]}
                            >
                                <X size={20} color={theme.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalBody}>
                            <View style={styles.inputContainer}>
                                <Text style={[styles.inputLabel, { color: theme.text }]}>Group Name</Text>
                                <TextInput
                                    style={[styles.input, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder, color: theme.text }]}
                                    value={groupName}
                                    onChangeText={setGroupName}
                                    placeholder="e.g. Summer Trip"
                                    placeholderTextColor={theme.textSecondary}
                                    autoFocus
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={[styles.inputLabel, { color: theme.text }]}>Description (Optional)</Text>
                                <TextInput
                                    style={[styles.input, styles.textArea, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder, color: theme.text }]}
                                    value={groupDescription}
                                    onChangeText={setGroupDescription}
                                    placeholder="What's this group for?"
                                    placeholderTextColor={theme.textSecondary}
                                    multiline
                                    numberOfLines={3}
                                    textAlignVertical="top"
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={[styles.inputLabel, { color: theme.text }]}>Currency</Text>
                                <TouchableOpacity
                                    style={[styles.currencySelect, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder }]}
                                    onPress={() => setShowCurrencySelector(true)}
                                >
                                    <Text style={[styles.currencySelectText, { color: theme.text }]}>
                                        {selectedCurrency.symbol}  {selectedCurrency.code} - {selectedCurrency.currency}
                                    </Text>
                                    <ChevronRight size={20} color={theme.textSecondary} />
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity
                                onPress={handleSaveGroup}
                                activeOpacity={0.8}
                                disabled={!groupName.trim()}
                                style={{ marginTop: 20 }}
                            >
                                <LinearGradient
                                    colors={groupName.trim() ? ['#8B5CF6', '#EC4899'] : ['#ccc', '#aaa']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                    style={styles.submitButton}
                                >
                                    <Text style={styles.submitButtonText}>
                                        {isEditing ? 'Save Changes' : 'Create Group'}
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>



            {/* Currency Selector Modal */}
            <Modal
                visible={showCurrencySelector}
                transparent
                animationType="slide"
                onRequestClose={() => setShowCurrencySelector(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: theme.surface, height: '80%' }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: theme.text }]}>Select Currency</Text>
                            <TouchableOpacity
                                onPress={() => setShowCurrencySelector(false)}
                                style={[styles.closeButton, { backgroundColor: theme.background }]}
                            >
                                <X size={20} color={theme.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        <View style={{ padding: 16, paddingBottom: 0 }}>
                            <TextInput
                                style={[styles.input, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder, color: theme.text }]}
                                value={currencySearch}
                                onChangeText={setCurrencySearch}
                                placeholder="Search currency..."
                                placeholderTextColor={theme.textSecondary}
                            />
                        </View>

                        <FlatList
                            data={filteredCurrencies}
                            keyExtractor={item => item.code}
                            contentContainerStyle={{ padding: 10 }}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[styles.currencyItem, { backgroundColor: selectedCurrency.code === item.code ? "#e3e3e3" : "", }]}
                                    onPress={() => {
                                        setSelectedCurrency(item);
                                        setShowCurrencySelector(false);
                                    }}
                                >
                                    <Text style={[styles.currencyItemSymbol, { color: theme.primary }]}>{item.symbol}</Text>
                                    <View style={{ flex: 1, justifyContent: 'space-around', flexDirection: 'row' }}>
                                        <View style={{ flexDirection: 'column', justifyContent: 'space-between' }}>
                                            <Text style={[styles.currencyItemName, { color: theme.textSecondary }]}>{item.currency}</Text>
                                            <Text style={[styles.currencyItemName, { color: theme.textSecondary }]}>{item.country}</Text>
                                        </View>
                                        <Text style={[styles.currencyItemCode, { color: theme.text }]}>{item.code}</Text>
                                    </View>
                                    {/* {selectedCurrency.code === item.code && (
                                        <Text style={{ color: theme.primary, fontWeight: 'bold' }}>✓</Text>
                                    )} */}
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </View>
            </Modal>

            {/* Join Group Modal */}
            <JoinGroupModal
                visible={joinModalVisible}
                onClose={() => setJoinModalVisible(false)}
            />

            <ConfirmationModal
                visible={deleteModalVisible}
                title="Delete Group"
                message="Are you sure you want to delete this group? All expenses and members will be lost."
                onConfirm={confirmDeleteGroup}
                onCancel={() => setDeleteModalVisible(false)}
            />

            {editGroupId && (
                <EditGroupModal
                    visible={showEditGroupModal}
                    onClose={() => {
                        setShowEditGroupModal(false);
                        setEditGroupId(null);
                    }}
                    groupId={editGroupId}
                />
            )}


        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingTop: 60,
        paddingBottom: 30,
        paddingHorizontal: 24,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
    },
    greeting: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 32,
        fontWeight: 'bold',
    },
    addButtonHeader: {
        backgroundColor: '#fff',
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
        marginLeft: 10
    },
    content: {
        flex: 1,
    },
    contentContainer: {
        padding: 24,
        paddingBottom: 100,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyIconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 32,
        paddingHorizontal: 20,
        lineHeight: 24,
    },
    createButtonHero: {
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 30,
    },
    createButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    grid: {
        gap: 16,
    },
    groupCard: {
        borderRadius: 20,
        padding: 20,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    groupCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    iconPlaceholder: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteButton: {
        padding: 8,
    },
    groupInfo: {
        marginBottom: 16,
    },
    groupName: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    groupDesc: {
        fontSize: 14,
    },
    groupFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
        paddingTop: 12,
    },
    currencyBadge: {
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    currencyText: {
        color: '#8B5CF6',
        fontSize: 12,
        fontWeight: '700',
    },

    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 24,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    closeButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalBody: {
        padding: 24,
    },
    inputContainer: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
    },
    textArea: {
        height: 100,
        paddingTop: 16,
    },
    currencySelect: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    currencySelectText: {
        fontSize: 16,
    },
    submitButton: {
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    currencyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        gap: 12,
        justifyContent: 'space-around'
    },
    currencyItemSymbol: {
        fontSize: 20,
        fontWeight: 'bold',
        width: 40,
        textAlign: 'center',
    },
    currencyItemCode: {
        fontSize: 16,
        fontWeight: '700',
    },
    currencyItemName: {
        fontSize: 14,
    },
});

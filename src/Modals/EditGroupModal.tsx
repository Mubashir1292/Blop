
import React, { useState, useEffect } from 'react';
import {
    Modal,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { updateGroup } from '../slices/GroupSlice';
import { addMember, removeMember, selectMembersByGroupId } from '../slices/MemberSlice';
import { v4 as uuidv4 } from 'uuid';
import { X, Trash2, Plus, ChevronRight, ChevronDown } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';
import { CURRENCIES, getCurrencyByCode } from '../constants/currencies';

interface EditGroupModalProps {
    visible: boolean;
    onClose: () => void;
    groupId: string;
}

const EditGroupModal: React.FC<EditGroupModalProps> = ({ visible, onClose, groupId }) => {
    const dispatch = useDispatch();
    const group = useSelector((state: any) =>
        state.group?.Groups?.find((g: any) => g.id === groupId)
    );
    const initialMembers = useSelector(selectMembersByGroupId(groupId));
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);

    const [groupName, setGroupName] = useState('');
    const [groupDescription, setGroupDescription] = useState('');
    const [currencyCode, setCurrencyCode] = useState('USD');
    const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);

    const [membersList, setMembersList] = useState<any[]>([]);
    const [pendingAdds, setPendingAdds] = useState<any[]>([]);
    const [pendingRemovals, setPendingRemovals] = useState<string[]>([]);
    const [newMemberName, setNewMemberName] = useState('');

    // Initialize modal state when it opens
    useEffect(() => {
        if (visible && group) {
            setGroupName(group.name || '');
            setGroupDescription(group.description || '');
            setCurrencyCode(group.currencyCode || 'USD');
            setMembersList([...initialMembers]);
            setPendingAdds([]);
            setPendingRemovals([]);
            setNewMemberName('');
            setShowCurrencyPicker(false);
        }
    }, [visible]); // Only run when modal opens/closes

    // Sync member list when initialMembers changes (but don't reset input field)
    useEffect(() => {
        if (visible && group) {
            setMembersList([...initialMembers]);
        }
    }, [initialMembers]); // Update members list when it changes externally

    const handleAddPendingMember = () => {
        if (newMemberName.trim()) {
            const newMember = {
                id: uuidv4(),
                name: newMemberName.trim(),
                groupId: groupId,
                isPending: true // Marker for UI
            };
            setPendingAdds([...pendingAdds, newMember]);
            setNewMemberName('');
        }
    };

    const handleRemoveMember = (id: string, isPending: boolean) => {
        if (isPending) {
            setPendingAdds(pendingAdds.filter(m => m.id !== id));
        } else {
            setPendingRemovals([...pendingRemovals, id]);
        }
    };

    const handleUndoRemove = (id: string) => {
        setPendingRemovals(pendingRemovals.filter(remId => remId !== id));
    };

    const handleSave = () => {
        if (groupName.trim().length === 0) {
            Alert.alert('Error', 'Group name is required');
            return;
        }

        dispatch(updateGroup({
            id: groupId,
            name: groupName,
            description: groupDescription,
            currencyCode: currencyCode,
        }));

        // Process new members
        pendingAdds.forEach(member => {
            dispatch(addMember({
                id: member.id,
                name: member.name,
                groupId: groupId,
            }));
        });

        // Process removed members
        pendingRemovals.forEach(id => {
            dispatch(removeMember({ id }));
        });

        onClose();
    };





    // Combine current members (excluding pending removals) and pending adds for display
    const visibleMembers = [
        ...membersList.map(m => ({ ...m, isPending: false, isRemoved: pendingRemovals.includes(m.id) })),
        ...pendingAdds
    ];

    if (!group) return null;

    return (
        <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
            <View style={styles.container}>
                <View style={[styles.content, { backgroundColor: theme.surface }]}>
                    <View style={[styles.header, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.title, { color: theme.text }]}>Edit Group</Text>
                        <TouchableOpacity onPress={onClose} style={[styles.closeButton, { backgroundColor: theme.background }]}>
                            <X size={20} color={theme.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.body}>
                        {/* Group Name Section */}
                        <View style={styles.section}>
                            <Text style={[styles.label, { color: theme.text }]}>Group Name</Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder, color: theme.text }]}
                                value={groupName}
                                onChangeText={setGroupName}
                                placeholder="Group Name"
                                placeholderTextColor={theme.textSecondary}
                            />
                        </View>

                        {/* Group Description Section */}
                        <View style={styles.section}>
                            <Text style={[styles.label, { color: theme.text }]}>Description</Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder, color: theme.text, height: 80, textAlignVertical: 'top', paddingTop: 12 }]}
                                value={groupDescription}
                                onChangeText={setGroupDescription}
                                placeholder="Group Description (Optional)"
                                placeholderTextColor={theme.textSecondary}
                                multiline
                            />
                        </View>

                        {/* Currency Section */}
                        <View style={styles.section}>
                            <Text style={[styles.label, { color: theme.text }]}>Currency</Text>
                            <TouchableOpacity
                                onPress={() => setShowCurrencyPicker(!showCurrencyPicker)}
                                style={[styles.currencySelector, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder }]}
                            >
                                <Text style={{ color: theme.text }}>
                                    {getCurrencyByCode(currencyCode)?.code} ({getCurrencyByCode(currencyCode)?.symbol}) - {getCurrencyByCode(currencyCode)?.currency}
                                </Text>
                                <ChevronDown size={20} color={theme.textSecondary} />
                            </TouchableOpacity>

                            {showCurrencyPicker && (
                                <View style={[styles.currencyList, { backgroundColor: theme.background, borderColor: theme.border }]}>
                                    <ScrollView nestedScrollEnabled style={{ maxHeight: 200 }}>
                                        {CURRENCIES.map((c) => (
                                            <TouchableOpacity
                                                key={c.code}
                                                style={[styles.currencyItem, { borderBottomColor: theme.border }]}
                                                onPress={() => {
                                                    setCurrencyCode(c.code);
                                                    setShowCurrencyPicker(false);
                                                }}
                                            >
                                                <Text style={{ color: theme.text }}>{c.code} ({c.symbol}) - {c.country}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}
                        </View>

                        {/* Members Section */}
                        <View style={styles.section}>
                            <Text style={[styles.label, { color: theme.text }]}>Manage Members</Text>

                            {/* Add Member Input */}
                            <View style={styles.addMemberRow}>
                                <TextInput
                                    style={[styles.input, { flex: 1, marginBottom: 0, backgroundColor: theme.inputBackground, borderColor: theme.inputBorder, color: theme.text }]}
                                    value={newMemberName}
                                    onChangeText={(text) => setNewMemberName(text)}
                                    placeholder="Add new member..."
                                    placeholderTextColor={theme.textSecondary}
                                />
                                <TouchableOpacity onPress={handleAddPendingMember} disabled={!newMemberName.trim()} style={{ marginLeft: 8 }}>
                                    <View style={[styles.addButton, { backgroundColor: newMemberName.trim() ? theme.primary : theme.border }]}>
                                        <Plus size={20} color="#fff" />
                                    </View>
                                </TouchableOpacity>
                            </View>

                            {/* Members List */}
                            <View style={styles.membersList}>
                                {visibleMembers.sort((a, b) => {
                                    // Put removed items at bottom
                                    if (a.isRemoved && !b.isRemoved) return 1;
                                    if (!a.isRemoved && b.isRemoved) return -1;
                                    return 0;
                                }).map((member) => (
                                    <View key={member.id} style={[styles.memberItem, { backgroundColor: theme.background, opacity: member.isRemoved ? 0.5 : 1 }]}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={[styles.memberName, { color: theme.text, textDecorationLine: member.isRemoved ? 'line-through' : 'none' }]}>
                                                {member.name} {member.isPending && "(New)"}
                                            </Text>
                                        </View>

                                        {member.isRemoved ? (
                                            <TouchableOpacity onPress={() => handleUndoRemove(member.id)}>
                                                <Text style={{ color: theme.primary, fontWeight: '600' }}>Undo</Text>
                                            </TouchableOpacity>
                                        ) : (
                                            <TouchableOpacity onPress={() => handleRemoveMember(member.id, member.isPending)}>
                                                <Trash2 size={18} color={theme.danger} />
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                ))}
                            </View>
                        </View>
                    </ScrollView>

                    <View style={[styles.footer, { borderTopColor: theme.border }]}>
                        <TouchableOpacity onPress={onClose} style={[styles.footerButton, { backgroundColor: theme.background, marginRight: 10 }]}>
                            <Text style={{ color: theme.textSecondary }}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleSave} style={{ flex: 1 }}>
                            <LinearGradient colors={['#8B5CF6', '#EC4899']} style={styles.saveButton}>
                                <Text style={styles.saveButtonText}>Save Changes</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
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
        maxHeight: '90%',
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
    section: {
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        height: 48,
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        marginBottom: 16,
    },
    addMemberRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    addButton: {
        width: 48,
        height: 48,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    membersList: {
        gap: 8,
    },
    memberItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 8,
    },
    memberName: {
        fontSize: 16,
    },
    footer: {
        flexDirection: 'row',
        padding: 16,
        paddingBottom: 32, // SafeArea handling
        borderTopWidth: 1,
    },
    footerButton: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    saveButton: {
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    currencySelector: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        borderWidth: 1,
        borderRadius: 8,
    },
    currencyList: {
        marginTop: 8,
        borderWidth: 1,
        borderRadius: 8,
        maxHeight: 200,
    },
    currencyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    }
});

export default EditGroupModal;

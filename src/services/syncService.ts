import NetInfo from '@react-native-community/netinfo';
import { Alert } from 'react-native';
import { supabase } from '../config/supabase';
import { getOrCreateUserId, getDeviceId, updateLastSyncTime, getLastSyncTime } from './deviceIdentifier';
import {
    getPendingSyncItems,
    markSyncCompleted,
    markSyncFailed,
    getAllGroups,
    getAllMembers,
    getAllExpenses,
    getAllPayments,
    insertGroup,
    insertMember,
    insertExpense,
    insertPayment,
    clearSyncedItems
} from './database';

// Sync status type
export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

// Sync result interface
export interface SyncResult {
    success: boolean;
    uploaded: number;
    downloaded: number;
    errors: string[];
}

let isOnline = false;
let isSyncing = false;
let syncListeners: Array<(status: SyncStatus) => void> = [];

/**
 * Initialize sync service
 * Sets up network listener and attempts initial sync
 */
export const initializeSync = async (): Promise<void> => {
    try {
        console.log('🔄 Initializing sync service...');

        // Ensure user is authenticated
        const userId = await getOrCreateUserId();
        if (!userId) {
            console.warn('⚠️ No user ID available, sync disabled');
            return;
        }

        // Check initial network status
        const netInfo = await NetInfo.fetch();
        isOnline = netInfo.isConnected ?? false;
        console.log(`📡 Network status: ${isOnline ? 'Online' : 'Offline'}`);

        // Set up network listener
        const unsubscribe = NetInfo.addEventListener(state => {
            const wasOnline = isOnline;
            isOnline = state.isConnected ?? false;

            console.log(`📡 Network changed: ${isOnline ? 'Online' : 'Offline'}`);

            // If we just came online, trigger sync
            if (!wasOnline && isOnline) {
                console.log('✅ Connection restored, triggering sync...');
                setTimeout(() => {
                    performSync().catch(error => {
                        console.error('Auto-sync failed:', error);
                    });
                }, 1000); // Small delay to ensure connection is stable
            }
        });

        // Attempt initial sync if online
        if (isOnline) {
            console.log('🌐 Online, attempting initial sync...');
            await performSync();
        } else {
            console.log('📴 Offline, sync will occur when connection is restored');
        }

        console.log('✅ Sync service initialized');
    } catch (error) {
        console.error('Error initializing sync:', error);
    }
};

/**
 * Main sync function - orchestrates upload and download
 */
export const performSync = async (): Promise<SyncResult> => {
    if (isSyncing) {
        console.log('⏳ Sync already in progress, skipping...');
        return { success: false, uploaded: 0, downloaded: 0, errors: ['Sync already in progress'] };
    }

    if (!isOnline) {
        console.log('📴 Offline, cannot sync');
        return { success: false, uploaded: 0, downloaded: 0, errors: ['Device is offline'] };
    }

    isSyncing = true;
    notifyListeners('syncing');

    const result: SyncResult = {
        success: true,
        uploaded: 0,
        downloaded: 0,
        errors: []
    };

    try {
        console.log('🔄 Starting sync...');

        // Get user ID
        const userId = await getOrCreateUserId();
        if (!userId) {
            throw new Error('No user ID available');
        }

        // Step 1: Upload local changes to Supabase
        console.log('⬆️ Uploading local changes...');
        const uploadResult = await uploadToSupabase(userId);
        result.uploaded = uploadResult.count;
        result.errors.push(...uploadResult.errors);

        // Step 2: Download data from Supabase (for recovery/multi-device)
        console.log('⬇️ Downloading from Supabase...');
        const downloadResult = await downloadFromSupabase(userId);
        result.downloaded = downloadResult.count;
        result.errors.push(...downloadResult.errors);

        // Update last sync time
        await updateLastSyncTime();

        // Clean up old synced items
        await clearSyncedItems();

        console.log(`✅ Sync completed: ${result.uploaded} uploaded, ${result.downloaded} downloaded`);

        if (result.errors.length === 0) {
            notifyListeners('success');
        } else {
            notifyListeners('error');
            result.success = false;
        }

        return result;
    } catch (error: any) {
        console.error('Sync error:', error);
        result.success = false;
        result.errors.push(error.message || 'Unknown sync error');
        notifyListeners('error');
        return result;
    } finally {
        isSyncing = false;
    }
};

/**
 * Upload local changes to Supabase
 */
const uploadToSupabase = async (userId: string): Promise<{ count: number; errors: string[] }> => {
    const errors: string[] = [];
    let count = 0;

    try {
        // Get all pending sync items
        const pendingItems = await getPendingSyncItems();
        console.log(`📤 Found ${pendingItems.length} items to upload`);

        if (pendingItems.length === 0) {
            return { count: 0, errors: [] };
        }

        // Get device ID for tracking
        const deviceId = await getDeviceId();

        // Process each pending item
        for (const item of pendingItems) {
            try {
                await uploadSingleItem(item, userId, deviceId);
                await markSyncCompleted(item.id);
                count++;
            } catch (error: any) {
                console.error(`Failed to upload ${item.entityType} ${item.entityId}:`, error);
                errors.push(`${item.entityType}: ${error.message}`);
                await markSyncFailed(item.id, error.message);
            }
        }

        return { count, errors };
    } catch (error: any) {
        console.error('Upload error:', error);
        errors.push(error.message);
        return { count, errors };
    }
};

/**
 * Upload a single item to Supabase
 */
const uploadSingleItem = async (item: any, userId: string, deviceId: string): Promise<void> => {
    const { entityType, entityId, action } = item;

    // Get the actual data from local database
    let data: any = null;

    switch (entityType) {
        case 'group':
            const groups = await getAllGroups();
            data = groups.find(g => g.id === entityId);
            break;
        case 'member':
            const members = await getAllMembers();
            data = members.find(m => m.id === entityId);
            break;
        case 'expense':
            const expenses = await getAllExpenses();
            data = expenses.find(e => e.id === entityId);
            break;
        case 'payment':
            const payments = await getAllPayments();
            data = payments.find(p => p.id === entityId);
            break;
    }

    if (action === 'DELETE') {
        // Delete from Supabase
        const { error } = await supabase
            .from(entityType === 'group' ? 'groups' : entityType === 'member' ? 'members' : entityType === 'expense' ? 'expenses' : 'payments')
            .delete()
            .eq('id', entityId)
            .eq('user_id', userId);

        if (error) throw error;
        console.log(`🗑️ Deleted ${entityType} ${entityId} from Supabase`);
        return;
    }

    if (!data) {
        console.warn(`⚠️ Data not found for ${entityType} ${entityId}, skipping upload`);
        return;
    }

    // Prepare data for Supabase (add user_id and device_id)
    const supabaseData = {
        ...data,
        user_id: userId,
        device_id: deviceId,
        updated_at: new Date().toISOString()
    };

    // Convert field names to snake_case for Supabase
    const formattedData = formatForSupabase(supabaseData, entityType);

    if (action === 'CREATE' || action === 'UPDATE') {
        // Upsert to Supabase (insert or update)
        const tableName = entityType === 'group' ? 'groups' :
            entityType === 'member' ? 'members' :
                entityType === 'expense' ? 'expenses' : 'payments';

        const { error } = await supabase
            .from(tableName)
            .upsert(formattedData, { onConflict: 'id' });

        if (error) throw error;
        console.log(`✅ Uploaded ${entityType} ${entityId} to Supabase`);
    }
};

/**
 * Format data for Supabase (convert to snake_case)
 */
const formatForSupabase = (data: any, entityType: string): any => {
    const formatted: any = {};

    Object.keys(data).forEach(key => {
        // Convert camelCase to snake_case
        const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        formatted[snakeKey] = data[key];
    });

    return formatted;
};

/**
 * Download data from Supabase to local database
 */
const downloadFromSupabase = async (userId: string): Promise<{ count: number; errors: string[] }> => {
    const errors: string[] = [];
    let count = 0;

    try {
        // This is primarily for data recovery after app reinstall
        // Check if local database is empty
        const localGroups = await getAllGroups();

        if (localGroups.length > 0) {
            console.log('📦 Local data exists, skipping download');
            return { count: 0, errors: [] };
        }

        console.log('📥 Local database empty, downloading from Supabase...');

        // Download groups
        const { data: groups, error: groupsError } = await supabase
            .from('groups')
            .select('*')
            .eq('user_id', userId);

        if (groupsError) {
            errors.push(`Groups: ${groupsError.message}`);
        } else if (groups && groups.length > 0) {
            for (const group of groups) {
                try {
                    await insertGroup(formatFromSupabase(group));
                    count++;
                } catch (error: any) {
                    errors.push(`Group ${group.id}: ${error.message}`);
                }
            }
            console.log(`✅ Downloaded ${groups.length} groups`);
        }

        // Download members
        const { data: members, error: membersError } = await supabase
            .from('members')
            .select('*')
            .eq('user_id', userId);

        if (membersError) {
            errors.push(`Members: ${membersError.message}`);
        } else if (members && members.length > 0) {
            for (const member of members) {
                try {
                    await insertMember(formatFromSupabase(member));
                    count++;
                } catch (error: any) {
                    errors.push(`Member ${member.id}: ${error.message}`);
                }
            }
            console.log(`✅ Downloaded ${members.length} members`);
        }

        // Download expenses
        const { data: expenses, error: expensesError } = await supabase
            .from('expenses')
            .select('*')
            .eq('user_id', userId);

        if (expensesError) {
            errors.push(`Expenses: ${expensesError.message}`);
        } else if (expenses && expenses.length > 0) {
            for (const expense of expenses) {
                try {
                    await insertExpense(formatFromSupabase(expense));
                    count++;
                } catch (error: any) {
                    errors.push(`Expense ${expense.id}: ${error.message}`);
                }
            }
            console.log(`✅ Downloaded ${expenses.length} expenses`);
        }

        return { count, errors };
    } catch (error: any) {
        console.error('Download error:', error);
        errors.push(error.message);
        return { count, errors };
    }
};

/**
 * Format data from Supabase (convert from snake_case)
 */
const formatFromSupabase = (data: any): any => {
    const formatted: any = {};

    Object.keys(data).forEach(key => {
        // Convert snake_case to camelCase
        const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
        formatted[camelKey] = data[key];
    });

    // Remove Supabase-specific fields
    delete formatted.userId;
    delete formatted.deviceId;
    delete formatted.updatedAt;

    return formatted;
};

/**
 * Check if sync is currently running
 */
export const getIsSyncing = (): boolean => {
    return isSyncing;
};

/**
 * Check if device is online
 */
export const getIsOnline = (): boolean => {
    return isOnline;
};

/**
 * Add sync status listener
 */
export const addSyncListener = (listener: (status: SyncStatus) => void): void => {
    syncListeners.push(listener);
};

/**
 * Remove sync status listener
 */
export const removeSyncListener = (listener: (status: SyncStatus) => void): void => {
    syncListeners = syncListeners.filter(l => l !== listener);
};

/**
 * Notify all listeners of status change
 */
const notifyListeners = (status: SyncStatus): void => {
    syncListeners.forEach(listener => listener(status));
};

/**
 * Manual sync trigger (for UI button)
 */
export const triggerManualSync = async (): Promise<SyncResult> => {
    if (!isOnline) {
        Alert.alert('Offline', 'Cannot sync while offline. Please check your internet connection.');
        return { success: false, uploaded: 0, downloaded: 0, errors: ['Device is offline'] };
    }

    const result = await performSync();

    if (result.success) {
        Alert.alert('Sync Complete', `Uploaded ${result.uploaded} items${result.downloaded > 0 ? `, downloaded ${result.downloaded} items` : ''}`);
    } else {
        Alert.alert('Sync Error', `Some items failed to sync:\n${result.errors.join('\n')}`);
    }

    return result;
};

/**
 * Get sync information for UI display
 */
export const getSyncInfo = async (): Promise<{
    isOnline: boolean;
    isSyncing: boolean;
    lastSync: Date | null;
}> => {
    const lastSync = await getLastSyncTime();
    return {
        isOnline,
        isSyncing,
        lastSync
    };
};

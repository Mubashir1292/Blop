import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { supabase } from '../config/supabase';

// Storage keys
const DEVICE_ID_KEY = 'blop_device_id';
const USER_ID_KEY = 'blop_user_id';
const LAST_SYNC_KEY = 'blop_last_sync';

/**
 * Generate a unique device identifier
 * This creates a UUID that persists across app launches but not reinstalls
 */
const generateDeviceId = (): string => {
    return `device_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
};

/**
 * Get or create a persistent device identifier
 * Stored in AsyncStorage (cleared on app uninstall)
 */
export const getDeviceId = async (): Promise<string> => {
    try {
        let deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);

        if (!deviceId) {
            deviceId = generateDeviceId();
            await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
            console.log('📱 Generated new device ID:', deviceId);
        }

        return deviceId;
    } catch (error) {
        console.error('Error getting device ID:', error);
        // Fallback to session-only ID
        return generateDeviceId();
    }
};

/**
 * Get or create Supabase anonymous user
 * User ID is stored in secure storage to persist across app launches
 */
export const getOrCreateUserId = async (): Promise<string | null> => {
    try {
        // First, check if we have an active session
        const { data: { session } } = await supabase.auth.getSession();

        if (session?.user) {
            console.log('✅ Found existing Supabase session');
            // Store user ID securely
            await storeUserId(session.user.id);
            return session.user.id;
        }

        // Try to get stored user ID
        const storedUserId = await getStoredUserId();
        if (storedUserId) {
            console.log('📦 Found stored user ID:', storedUserId.substring(0, 8) + '...');
            // Verify session is still valid
            const { data: { session: verifySession } } = await supabase.auth.getSession();
            if (verifySession?.user?.id === storedUserId) {
                return storedUserId;
            }
        }

        // No valid session, create new anonymous user
        console.log('🔐 Creating new anonymous user...');
        const { data, error } = await supabase.auth.signInAnonymously();

        if (error) {
            console.error('Error creating anonymous user:', error);
            return null;
        }

        if (data.user) {
            await storeUserId(data.user.id);
            console.log('✅ Created new anonymous user:', data.user.id.substring(0, 8) + '...');
            return data.user.id;
        }

        return null;
    } catch (error) {
        console.error('Error in getOrCreateUserId:', error);
        return null;
    }
};

/**
 * Store user ID in secure storage
 */
const storeUserId = async (userId: string): Promise<void> => {
    try {
        if (Platform.OS === 'web') {
            await AsyncStorage.setItem(USER_ID_KEY, userId);
        } else {
            await SecureStore.setItemAsync(USER_ID_KEY, userId);
        }
    } catch (error) {
        console.error('Error storing user ID:', error);
        // Fallback to AsyncStorage
        await AsyncStorage.setItem(USER_ID_KEY, userId);
    }
};

/**
 * Get stored user ID from secure storage
 */
const getStoredUserId = async (): Promise<string | null> => {
    try {
        if (Platform.OS === 'web') {
            return await AsyncStorage.getItem(USER_ID_KEY);
        } else {
            return await SecureStore.getItemAsync(USER_ID_KEY);
        }
    } catch (error) {
        console.error('Error getting stored user ID:', error);
        // Fallback to AsyncStorage
        return await AsyncStorage.getItem(USER_ID_KEY);
    }
};

/**
 * Clear all stored identifiers (for testing/logout)
 */
export const clearStoredIdentifiers = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(DEVICE_ID_KEY);
        await AsyncStorage.removeItem(LAST_SYNC_KEY);

        if (Platform.OS !== 'web') {
            await SecureStore.deleteItemAsync(USER_ID_KEY);
        } else {
            await AsyncStorage.removeItem(USER_ID_KEY);
        }

        console.log('🗑️ Cleared all stored identifiers');
    } catch (error) {
        console.error('Error clearing identifiers:', error);
    }
};

/**
 * Get last sync timestamp
 */
export const getLastSyncTime = async (): Promise<Date | null> => {
    try {
        const timestamp = await AsyncStorage.getItem(LAST_SYNC_KEY);
        return timestamp ? new Date(timestamp) : null;
    } catch (error) {
        console.error('Error getting last sync time:', error);
        return null;
    }
};

/**
 * Update last sync timestamp
 */
export const updateLastSyncTime = async (): Promise<void> => {
    try {
        await AsyncStorage.setItem(LAST_SYNC_KEY, new Date().toISOString());
    } catch (error) {
        console.error('Error updating last sync time:', error);
    }
};

/**
 * Get device info for debugging
 */
export const getDeviceInfo = async (): Promise<{
    deviceId: string;
    userId: string | null;
    lastSync: Date | null;
}> => {
    const deviceId = await getDeviceId();
    const userId = await getStoredUserId();
    const lastSync = await getLastSyncTime();

    return { deviceId, userId, lastSync };
};

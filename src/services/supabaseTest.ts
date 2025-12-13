import { supabase } from '../config/supabase';
import { Alert } from 'react-native';

/**
 * Test Supabase Connection
 * This will verify:
 * 1. Client is configured correctly
 * 2. Can connect to Supabase
 * 3. Anonymous auth works
 * 4. Can query database (once schema is set up)
 */
export const testSupabaseConnection = async (): Promise<boolean> => {
    try {
        console.log('🔍 Testing Supabase connection...');

        // Test 1: Check if client is initialized
        if (!supabase) {
            Alert.alert('Error', 'Supabase client not initialized');
            return false;
        }
        console.log('✅ Supabase client initialized');

        // Test 2: Try to sign in anonymously
        const { data: authData, error: authError } = await supabase.auth.signInAnonymously();

        if (authError) {
            console.error('Auth error:', authError);
            Alert.alert('Auth Error', authError.message);
            return false;
        }

        console.log('✅ Anonymous auth successful');
        console.log('User ID:', authData.user?.id);

        // Test 3: Try to query a table (will fail if schema not set up, but tests connection)
        const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .limit(1);

        if (profileError) {
            console.log('⚠️ Database query failed (expected if schema not set up):', profileError.message);
            Alert.alert(
                'Connection Success!',
                `✅ Connected to Supabase\n✅ Anonymous auth works\n⚠️ Database tables not set up yet\n\nUser ID: ${authData.user?.id.substring(0, 8)}...`
            );
            return true;
        }

        console.log('✅ Database query successful');
        Alert.alert(
            'Full Success!',
            `✅ Connected to Supabase\n✅ Anonymous auth works\n✅ Database is set up\n\nUser ID: ${authData.user?.id.substring(0, 8)}...`
        );
        return true;

    } catch (error: any) {
        console.error('Connection test failed:', error);
        Alert.alert('Connection Failed', error.message || 'Unknown error');
        return false;
    }
};

/**
 * Get current auth status
 */
export const getAuthStatus = async () => {
    try {
        const { data: { session } } = await supabase.auth.getSession();

        if (session) {
            return {
                isAuthenticated: true,
                userId: session.user.id,
                isAnonymous: session.user.is_anonymous,
            };
        }

        return {
            isAuthenticated: false,
            userId: null,
            isAnonymous: false,
        };
    } catch (error) {
        console.error('Error getting auth status:', error);
        return {
            isAuthenticated: false,
            userId: null,
            isAnonymous: false,
        };
    }
};

/**
 * Sign out
 */
export const signOut = async () => {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        Alert.alert('Success', 'Signed out successfully');
        return true;
    } catch (error: any) {
        Alert.alert('Error', error.message);
        return false;
    }
};

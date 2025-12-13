import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const SUPABASE_URL = 'https://yaxrwlsebqebunzdlyvh.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlheHJ3bHNlYnFlYnVuemRseXZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0Nzc2NTYsImV4cCI6MjA4MTA1MzY1Nn0.Yrj4dfWK82vOC2w_HX9RUc5c9WAUqMNNbvhRJ3XjRlc';

// Dummy client fallback
const createDummyClient = () => ({
  auth: {
    signInAnonymously: async () => ({ data: { user: { id: 'offline-user' } }, error: null }),
    getUser: async () => ({ data: { user: null }, error: null }),
    signOut: async () => ({ error: null }),
  },
  from: (table: string) => ({
    select: () => Promise.resolve({ data: [], error: null }),
    insert: () => Promise.resolve({ data: null, error: null }),
    update: () => Promise.resolve({ data: null, error: null }),
    delete: () => Promise.resolve({ data: null, error: null }),
  }),
});

// Try to create Supabase client, fallback to dummy if it fails
let supabase;
try {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
    realtime: {
      enabled: false,
    },
    global: {
      headers: {
        'X-Client-Info': 'supabase-js-react-native/2.0.0',
      },
    },
  });
  console.log('✅ Supabase client initialized');
} catch (error) {
  console.warn('⚠️ Failed to initialize Supabase, using offline mode:', error);
  supabase = createDummyClient() as any;
}

export { supabase };

// Database types
export interface Profile {
    id: string;
    username: string | null;
    created_at: string;
}

export interface Group {
    id: string;
    name: string;
    currency: string;
    invite_code: string;
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface GroupMember {
    id: string;
    group_id: string;
    user_id: string;
    display_name: string;
    joined_at: string;
}

export interface Expense {
    id: string;
    group_id: string;
    description: string;
    amount: number;
    currency: string;
    paid_by: string;
    expense_date: string;
    created_at: string;
    updated_at: string;
}

export interface ExpenseSplit {
    id: string;
    expense_id: string;
    member_id: string;
    amount: number;
}

import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    ScrollView,
    Alert,
    Switch,
    Image,
    ActivityIndicator,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import BottomNavigation from '../components/BottomNavigation';
import { selectExpenses, clearAllExpenses } from '../slices/ExpenseSlice';
import { toggleTheme, selectIsDarkMode } from '../slices/ThemeSlice';
import { clearAllGroups } from '../slices/GroupSlice';
import { clearAllMembers } from '../slices/MemberSlice';
import { Moon, Sun, FileText, Cloud, CloudOff, RefreshCw } from 'lucide-react-native';
import { getTheme } from '../constants/theme';
import { generateExpenseReportPDF } from '../utils/pdfGenerator';
import { triggerManualSync, getSyncInfo, addSyncListener, removeSyncListener, type SyncStatus } from '../services/syncService';
import { getSyncStats } from '../services/database';
import { getDeviceInfo } from '../services/deviceIdentifier';



const Settings = () => {
    const navigation = useNavigation<any>();
    const dispatch = useDispatch();

    // Data selectors
    const groups = useSelector((state: any) => state.group?.Groups ?? []);
    const members = useSelector((state: any) => state.member?.Members ?? []);
    const allExpenses = useSelector(selectExpenses);
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);

    // PDF state
    const [pdfFilePath, setPdfFilePath] = useState<string | undefined>();
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

    // Sync state
    const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
    const [isOnline, setIsOnline] = useState(false);
    const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
    const [pendingItems, setPendingItems] = useState(0);
    const [deviceInfo, setDeviceInfo] = useState<any>(null);



    // Calculations
    const totalExpenses = allExpenses.reduce((sum: number, exp: any) => sum + exp.amount, 0);


    // Handlers


    const handleClearData = () => {
        Alert.alert(
            "Clear All Data",
            "Are you sure you want to delete ALL groups, members, and expenses? This cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete Everything",
                    style: "destructive",
                    onPress: () => {
                        dispatch(clearAllGroups());
                        dispatch(clearAllMembers());
                        dispatch(clearAllExpenses());
                        Alert.alert("Data Cleared", "All application data has been reset.");
                    }
                }
            ]
        );
    };

    const handleExportPDF = async () => {
        try {
            setIsGeneratingPDF(true);

            // Prepare data for PDF generation
            const pdfData = {
                groups,
                members,
                expenses: allExpenses,
            };

            // Generate PDF using the utility function
            const filePath = await generateExpenseReportPDF(pdfData);

            // Store the file path
            setPdfFilePath(filePath);

            // Display success alert with file path
            Alert.alert(
                'PDF Generated',
                `Your expense report has been saved!\n\nPath: ${filePath}`,
                [{ text: 'OK', style: 'default' }]
            );

        } catch (err: any) {
            console.error('PDF Error:', err);
            const errorMsg = err?.message || 'Failed to generate PDF';
            Alert.alert('Error', errorMsg);
        } finally {
            setIsGeneratingPDF(false);
        }
    };

    const toggleThemeHandler = () => {
        dispatch(toggleTheme());
    };

    // Load sync info on mount
    useEffect(() => {
        const loadSyncInfo = async () => {
            try {
                const info = await getSyncInfo();
                setIsOnline(info.isOnline);
                setLastSyncTime(info.lastSync);

                const stats = await getSyncStats();
                setPendingItems(stats.pending);

                const devInfo = await getDeviceInfo();
                setDeviceInfo(devInfo);
            } catch (error) {
                console.error('Error loading sync info:', error);
            }
        };

        loadSyncInfo();

        // Set up sync status listener
        const handleSyncStatus = (status: SyncStatus) => {
            setSyncStatus(status);
            if (status === 'success' || status === 'error') {
                // Reload sync info after sync completes
                loadSyncInfo();
            }
        };

        addSyncListener(handleSyncStatus);

        // Cleanup
        return () => {
            removeSyncListener(handleSyncStatus);
        };
    }, []);

    // Manual sync handler
    const handleManualSync = async () => {
        setSyncStatus('syncing');
        await triggerManualSync();
    };

    // Format last sync time
    const formatLastSync = (date: Date | null): string => {
        if (!date) return 'Never';
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };



    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
                <Text style={[styles.headerTitle, { color: theme.text }]}>Settings</Text>
            </View>

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.contentContainer}
                showsVerticalScrollIndicator={true}
                persistentScrollbar={true}
            >
                {/* App Stats Card */}
                <LinearGradient
                    colors={['#8B5CF6', '#EC4899']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.statsCard}
                >
                    <View style={styles.statsHeader}>
                        <View style={styles.appIconContainer}>
                            <Image
                                source={require('../assets/icons/logoV2.png')}
                                style={{ width: 60, height: 60 }}
                                resizeMode="contain"
                            />
                        </View>
                        <View>
                            <Text style={styles.appName}>Blop</Text>
                            <Text style={styles.appTagline}>Split bills with friends</Text>
                        </View>
                    </View>

                    <View style={styles.statsGrid}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{groups.length}</Text>
                            <Text style={styles.statLabel}>Groups</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{members.length}</Text>
                            <Text style={styles.statLabel}>Members</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{totalExpenses.toFixed(0)}</Text>
                            <Text style={styles.statLabel}>Total</Text>
                        </View>
                    </View>
                </LinearGradient>

                {/* Settings Section */}
                <View style={styles.section}>
                    {/* Theme Toggle */}
                    <View style={[styles.optionRow, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}>
                        <View style={[styles.optionLeft]}>
                            {isDarkMode ?
                                <Moon size={20} style={{ marginRight: 10 }} color={theme.text} /> :
                                <Sun size={20} style={{ marginRight: 10 }} color={theme.text} />
                            }
                            <View>
                                <Text style={[styles.optionTitle, { color: theme.text }]}>{isDarkMode ? 'Dark Mode' : 'Light Mode'}</Text>
                                <Text style={[styles.optionDescription, { color: theme.textSecondary }]}>
                                    {isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={isDarkMode}
                            onValueChange={toggleThemeHandler}
                            trackColor={{ false: '#D1D5DB', true: '#8B5CF6' }}
                            thumbColor={'#fff'}
                        />
                    </View>

                    {/* Cloud Sync Status */}
                    <View style={[styles.optionRow, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}>
                        <View style={styles.optionLeft}>
                            {isOnline ?
                                <Cloud size={24} color="#10B981" style={{ marginRight: 16 }} /> :
                                <CloudOff size={24} color="#6B7280" style={{ marginRight: 16 }} />
                            }
                            <View style={{ flex: 1 }}>
                                <Text style={[styles.optionTitle, { color: theme.text }]}>
                                    {isOnline ? 'Online' : 'Offline'}
                                </Text>
                                <Text style={[styles.optionDescription, { color: theme.textSecondary }]}>
                                    {lastSyncTime ? `Last sync: ${formatLastSync(lastSyncTime)}` : 'Never synced'}
                                    {pendingItems > 0 && ` • ${pendingItems} pending`}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Manual Sync Button */}
                    <TouchableOpacity
                        style={[styles.optionRow, {
                            backgroundColor: isOnline ? '#ECFDF5' : '#F3F4F6',
                            borderColor: isOnline ? '#10B981' : '#D1D5DB',
                            borderWidth: 1
                        }]}
                        onPress={handleManualSync}
                        activeOpacity={0.7}
                        disabled={!isOnline || syncStatus === 'syncing'}
                    >
                        <View style={styles.optionLeft}>
                            {syncStatus === 'syncing' ? (
                                <ActivityIndicator size="small" color="#10B981" style={{ marginRight: 16 }} />
                            ) : (
                                <RefreshCw size={24} color={isOnline ? '#10B981' : '#9CA3AF'} style={{ marginRight: 16 }} />
                            )}
                            <View>
                                <Text style={[styles.optionTitle, { color: isOnline ? '#059669' : '#6B7280' }]}>
                                    {syncStatus === 'syncing' ? 'Syncing...' : 'Sync Now'}
                                </Text>
                                <Text style={[styles.optionDescription, { color: isOnline ? '#10B981' : '#9CA3AF' }]}>
                                    {isOnline ? 'Upload local changes to cloud' : 'Connect to internet to sync'}
                                </Text>
                            </View>
                        </View>
                    </TouchableOpacity>

                    {/* Export to PDF */}
                    <TouchableOpacity
                        style={[styles.optionRow, { backgroundColor: '#EEF2FF', borderColor: '#8B5CF6', borderWidth: 1 }]}
                        onPress={handleExportPDF}
                        activeOpacity={0.7}
                        disabled={isGeneratingPDF}
                    >
                        <View style={styles.optionLeft}>
                            <FileText size={24} color="#8B5CF6" style={{ marginRight: 16 }} />
                            <View>
                                <Text style={[styles.optionTitle, { color: '#7C3AED' }]}>
                                    {isGeneratingPDF ? 'Generating PDF...' : 'Export to PDF'}
                                </Text>
                                <Text style={[styles.optionDescription, { color: '#8B5CF6' }]}>Generate and share expense report</Text>
                            </View>
                        </View>
                    </TouchableOpacity>


                    {/* Clear Data */}
                    <TouchableOpacity
                        style={[styles.optionRow, styles.dangerRow, { backgroundColor: theme.dangerSurface, borderColor: theme.dangerBorder }]}
                        onPress={handleClearData}
                        activeOpacity={0.7}
                    >
                        <View style={styles.optionLeft}>
                            <Text style={styles.optionIcon}>🗑️</Text>
                            <View>
                                <Text style={[styles.optionTitle, styles.dangerText, { color: theme.danger }]}>Clear All Data</Text>
                                <Text style={[styles.optionDescription, { color: theme.danger }]}>Delete all groups, members, and expenses</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* About Section */}
                <View style={[styles.aboutCard, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}>
                    <View style={styles.aboutHeader}>
                        <Text style={styles.aboutIcon}>ℹ️</Text>
                        <Text style={[styles.aboutTitle, { color: theme.text }]}>About Blop</Text>
                    </View>
                    <Text style={[styles.aboutText, { color: theme.textSecondary }]}>
                        Blop is a modern, offline-first bill-splitting app.
                    </Text>
                    <View style={[styles.divider, { backgroundColor: theme.border }]} />
                    <Text style={[styles.versionText, { color: theme.textSecondary }]}>
                        Version 1.0.0 • Built with ❤️ From CorAxys
                    </Text>
                </View>

            </ScrollView>




        </View>
    );
};

export default Settings;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    header: {
        backgroundColor: '#fff',
        paddingTop: 24,
        paddingBottom: 16,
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
        paddingBottom: 120, // Extended padding for better scroll precision
    },
    // Stats Card
    statsCard: {
        borderRadius: 24,
        padding: 24,
        marginBottom: 24,
        elevation: 4,
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    statsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    appIconContainer: {
        width: 80,
        height: 80,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 10,
    },
    appIcon: {
        fontSize: 28,
    },
    appName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    appTagline: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.9)',
    },
    statsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(0, 0, 0, 0.1)',
        borderRadius: 16,
        padding: 16,
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.8)',
    },
    // Section
    section: {
        marginBottom: 24,
        gap: 16,
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    optionLeft: {
        flexDirection: 'row',
        // justifyContent: 'flex-start',
        alignItems: 'center',
        flex: 1,
    },
    optionIcon: {
        fontSize: 24,
        marginRight: 16,
    },
    optionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 2,
    },
    optionDescription: {
        fontSize: 13,
        color: '#6B7280',
    },
    dangerRow: {
        borderWidth: 1,
        borderColor: '#FECACA',
        backgroundColor: '#FEF2F2',
    },
    dangerText: {
        color: '#EF4444',
    },
    // About Card
    aboutCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 24,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    aboutHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    aboutIcon: {
        fontSize: 20,
        marginRight: 8,
    },
    aboutTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },
    aboutText: {
        fontSize: 14,
        color: '#4B5563',
        lineHeight: 20,
    },
    divider: {
        height: 1,
        backgroundColor: '#F3F4F6',
        marginVertical: 16,
    },
    versionText: {
        fontSize: 12,
        color: '#9CA3AF',
        textAlign: 'center',
    },
});

import React, { useState, useRef, useEffect } from 'react';
import {
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    TouchableWithoutFeedback,
    Animated,
    Dimensions,
    TextInput,
    ScrollView,
    Alert,
    PermissionsAndroid,
    Platform,
    Share
} from 'react-native';
import { useSelector } from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import { X, ChevronDown, ChevronUp, Link as LinkIcon, LogIn, Camera, Share2 } from 'lucide-react-native';
import { Camera as CameraKitCamera } from 'react-native-camera-kit';
import QRCode from 'react-native-qrcode-svg';
import { selectAllGroups } from '../slices/GroupSlice';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';

const { height } = Dimensions.get('window');

// Helper to generate 9-digit alphanumeric code
const generateInviteCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 9; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

interface JoinGroupModalProps {
    visible: boolean;
    onClose: () => void;
}

const JoinGroupModal: React.FC<JoinGroupModalProps> = ({ visible, onClose }) => {
    // Theme
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);

    // Data
    const groups = useSelector(selectAllGroups);

    // State
    const [inviteCode, setInviteCode] = useState('');
    const [selectedGroup, setSelectedGroup] = useState<any>(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [generatedLink, setGeneratedLink] = useState('');
    const [isScanning, setIsScanning] = useState(false);

    // Animation
    const slideAnim = useRef(new Animated.Value(height)).current;

    useEffect(() => {
        if (visible) {
            // Reset state on open
            setInviteCode('');
            setGeneratedLink('');
            setIsDropdownOpen(false);
            if (groups.length > 0) {
                setSelectedGroup(groups[0]);
            } else {
                setSelectedGroup(null);
            }

            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: height,
                duration: 500,
                useNativeDriver: true,
            }).start();
        }
    }, [visible, groups]);

    const handleJoinGroup = () => {
        if (!inviteCode.trim()) {
            Alert.alert('Error', 'Please enter a valid invite code');
            return;
        }
        // Mock join logic
        console.log('Joining group with code:', inviteCode);
        Alert.alert('Success', `Joined group with code: ${inviteCode}`);
        onClose();
    };

    const handleGenerateLink = () => {
        if (!selectedGroup) return;
        // Generate 9-digit alphanumeric code
        const code = generateInviteCode();
        setGeneratedLink(code);
    };

    const onReadCode = (event: any) => {
        const code = event.nativeEvent.codeStringValue;
        if (code) {
            setInviteCode(code);
            setIsScanning(false);
            Alert.alert('Code Scanned', `Invite code: ${code}`);
        }
    };

    const requestCameraPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CAMERA,
                    {
                        title: 'Camera Permission',
                        message: 'Blop needs access to your camera to scan invite codes.',
                        buttonNeutral: 'Ask Me Later',
                        buttonNegative: 'Cancel',
                        buttonPositive: 'OK',
                    },
                );
                if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                    setIsScanning(true);
                } else {
                    Alert.alert('Permission Denied', 'Camera permission is required to scan QR codes.');
                }
            } catch (err) {
                console.warn(err);
                Alert.alert('Error', 'Failed to request camera permission.');
            }
        } else {
            // For iOS, permission is handled by the OS automatically or library
            setIsScanning(true);
        }
    };

    const handleShare = async () => {
        try {
            const result = await Share.share({
                message: `Join my group on Blop! Use this invite code: ${generatedLink}`,
                title: 'Blop Group Invite',
            });
            if (result.action === Share.sharedAction) {
                if (result.activityType) {
                    // shared with activity type of result.activityType
                } else {
                    // shared
                }
            } else if (result.action === Share.dismissedAction) {
                // dismissed
            }
        } catch (error: any) {
            Alert.alert(error.message);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay} />
            </TouchableWithoutFeedback>

            <Animated.View
                style={[
                    styles.container,
                    {
                        backgroundColor: theme.surface,
                        transform: [{ translateY: slideAnim }]
                    },
                ]}
            >
                <View style={styles.header}>
                    <Text style={[styles.title, { color: theme.text }]}>Join or Invite</Text>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <X size={24} color={theme.textSecondary} />
                    </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    {/* Section 1: Join via Code */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <LogIn size={20} color="#8B5CF6" />
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>Join a Group</Text>
                        </View>
                        <Text style={[styles.sectionDesc, { color: theme.textSecondary }]}>
                            Enter the invite code shared by your friend to join their group.
                        </Text>

                        <View style={{ flexDirection: 'row', gap: 10 }}>
                            <TextInput
                                style={[
                                    styles.input,
                                    {
                                        backgroundColor: theme.inputBackground,
                                        borderColor: theme.inputBorder,
                                        color: theme.text,
                                        flex: 1
                                    }
                                ]}
                                placeholder="Enter Invite Code"
                                placeholderTextColor={theme.textSecondary}
                                value={inviteCode}
                                onChangeText={setInviteCode}
                            />
                            <TouchableOpacity
                                style={[styles.scanButton, { borderColor: theme.inputBorder, backgroundColor: theme.inputBackground }]}
                                onPress={requestCameraPermission}
                            >
                                <Camera size={24} color={theme.text} />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            onPress={handleJoinGroup}
                            activeOpacity={0.8}
                            style={styles.actionButtonContainer}
                        >
                            <LinearGradient
                                colors={['#8B5CF6', '#EC4899']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.actionButton}
                            >
                                <Text style={styles.actionButtonText}>Join Group</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>

                    <View style={[styles.divider, { backgroundColor: theme.border }]} />

                    {/* Section 2: Generate Invite Link */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <LinkIcon size={20} color="#EC4899" />
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>Invite Others</Text>
                        </View>
                        <Text style={[styles.sectionDesc, { color: theme.textSecondary }]}>
                            Select a group to generate an invite link for your friends.
                        </Text>

                        {groups.length > 0 ? (
                            <>
                                <TouchableOpacity
                                    activeOpacity={0.7}
                                    style={[
                                        styles.dropdownTrigger,
                                        { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder }
                                    ]}
                                    onPress={() => setIsDropdownOpen(!isDropdownOpen)}
                                >
                                    <Text style={[styles.dropdownText, { color: theme.text }]}>
                                        {selectedGroup ? selectedGroup.name : 'Select a group'}
                                    </Text>
                                    {isDropdownOpen ? (
                                        <ChevronUp size={20} color={theme.textSecondary} />
                                    ) : (
                                        <ChevronDown size={20} color={theme.textSecondary} />
                                    )}
                                </TouchableOpacity>

                                {isDropdownOpen && (
                                    <View style={[styles.dropdownList, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder }]}>
                                        {groups.map((group: any) => (
                                            <TouchableOpacity
                                                key={group.id}
                                                style={[styles.dropdownItem, { borderBottomColor: theme.border }]}
                                                onPress={() => {
                                                    setSelectedGroup(group);
                                                    setIsDropdownOpen(false);
                                                    setGeneratedLink(''); // Reset generated link on change
                                                }}
                                            >
                                                <Text style={[styles.dropdownItemText, { color: theme.text }]}>
                                                    {group.name}
                                                </Text>
                                                {selectedGroup?.id === group.id && (
                                                    <Text style={{ color: '#8B5CF6' }}>✓</Text>
                                                )}
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}

                                {generatedLink ? (
                                    <View style={[styles.generatedLinkContainer, { backgroundColor: 'rgba(139, 92, 246, 0.1)' }]}>
                                        <View style={styles.qrContainer}>
                                            <QRCode
                                                value={generatedLink}
                                                size={150}
                                                color="#000"
                                                backgroundColor="white"
                                            />
                                        </View>
                                        <Text style={styles.generatedLinkText}>{generatedLink}</Text>

                                        <View style={styles.shareRow}>
                                            <Text style={styles.copyHint}>Scan or share this code</Text>
                                            <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
                                                <Share2 size={16} color="#8B5CF6" />
                                                <Text style={styles.shareText}>Share</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                ) : (
                                    <TouchableOpacity
                                        onPress={handleGenerateLink}
                                        activeOpacity={0.8}
                                        style={styles.actionButtonContainer}
                                    >
                                        <View style={[styles.actionButton, styles.secondaryButton, { borderColor: '#8B5CF6' }]}>
                                            <Text style={[styles.actionButtonText, { color: '#8B5CF6' }]}>Generate Invite Link</Text>
                                        </View>
                                    </TouchableOpacity>
                                )}
                            </>
                        ) : (
                            <Text style={{ color: theme.textSecondary, fontStyle: 'italic', marginTop: 10 }}>
                                Create a group first to invite others.
                            </Text>
                        )}
                    </View>
                </ScrollView>
            </Animated.View>

            <Modal
                visible={isScanning}
                animationType="slide"
                presentationStyle="fullScreen"
                onRequestClose={() => setIsScanning(false)}
            >
                <View style={{ flex: 1, backgroundColor: 'black' }}>
                    <CameraKitCamera
                        scanBarcode={true}
                        onReadCode={onReadCode}
                        style={{ flex: 1 }}
                    />
                    <TouchableOpacity
                        style={styles.closeScannerButton}
                        onPress={() => setIsScanning(false)}
                    >
                        <X size={30} color="white" />
                    </TouchableOpacity>
                </View>
            </Modal>
        </Modal>
    );
};

export default JoinGroupModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '85%',
        paddingBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 24,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    closeButton: {
        padding: 4,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingBottom: 40,
    },
    section: {
        marginTop: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 8,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    sectionDesc: {
        fontSize: 14,
        marginBottom: 16,
        lineHeight: 20,
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        marginBottom: 16,
    },
    actionButtonContainer: {
        marginTop: 4,
    },
    actionButton: {
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    secondaryButton: {
        borderWidth: 1,
        backgroundColor: 'transparent',
    },
    actionButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        marginTop: 24,
        opacity: 0.5,
    },
    dropdownTrigger: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    dropdownText: {
        fontSize: 16,
    },
    dropdownList: {
        borderWidth: 1,
        borderRadius: 12,
        marginTop: 8,
        marginBottom: 16,
        maxHeight: 200,
        overflow: 'hidden',
    },
    dropdownItem: {
        padding: 16,
        borderBottomWidth: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dropdownItemText: {
        fontSize: 16,
    },
    generatedLinkContainer: {
        padding: 24,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
        borderWidth: 1,
        borderColor: '#8B5CF6',
    },
    qrContainer: {
        padding: 10,
        backgroundColor: 'white',
        borderRadius: 10,
        marginBottom: 16,
    },
    shareRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 12,
        paddingHorizontal: 10,
    },
    shareButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        gap: 6,
    },
    shareText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#8B5CF6',
    },
    generatedLinkText: {
        color: '#8B5CF6',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
        textAlign: 'center',
    },
    copyHint: {
        color: '#8B5CF6',
        fontSize: 12,
        opacity: 0.8,
    },
    scanButton: {
        width: 56,
        height: 56, // Matches input height roughly
        borderRadius: 12,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeScannerButton: {
        position: 'absolute',
        top: 50,
        right: 20,
        padding: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 20,
    }
});

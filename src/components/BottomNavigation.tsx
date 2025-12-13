import React from 'react';
import { View, StyleSheet, TouchableWithoutFeedback, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { Home, PieChart, Settings } from 'lucide-react-native';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';

interface BottomNavigationProps {
    activeTab: 'Home' | 'Analytics' | 'Settings';
}

const BottomNavigation: React.FC<BottomNavigationProps> = ({ activeTab }) => {
    const navigation = useNavigation<any>();
    const groups = useSelector((state: any) => state.group.Groups || []);
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);

    const tabs = [
        { name: 'Home', icon: Home, label: 'Groups' },
        { name: 'Analytics', icon: PieChart, label: 'Analytics' },
        { name: 'Settings', icon: Settings, label: 'Settings' }
    ];

    return (
        <View style={styles.container}>
            <View
                style={[
                    styles.bottomNav,
                    {
                        backgroundColor: isDarkMode ? 'rgba(31, 41, 55, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                        borderColor: isDarkMode ? 'rgba(75, 85, 99, 0.4)' : 'rgba(255, 255, 255, 0.8)',
                    }
                ]}
            >
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = tab.name === activeTab;

                    return (
                        <TabItem
                            key={tab.name}
                            isActive={isActive}
                            label={tab.label}
                            Icon={Icon}
                            onPress={() => {
                                if (tab.name === 'Analytics') {
                                    const groupId = groups.length > 0 ? groups[0].id : undefined;
                                    navigation.navigate('Analytics', { groupId });
                                } else {
                                    navigation.navigate(tab.name as any);
                                }
                            }}
                            theme={theme}
                            isDarkMode={isDarkMode}
                        />
                    );
                })}
            </View>
        </View>
    );
};

// Sub-component for individual tab
const TabItem = ({ isActive, label, Icon, onPress, theme, isDarkMode }: any) => {
    return (
        <TouchableWithoutFeedback onPress={onPress}>
            <View style={styles.navItem}>
                <View style={[
                    styles.iconContainer,
                    isActive && {
                        backgroundColor: isDarkMode
                            ? 'rgba(139, 92, 246, 0.25)'
                            : 'rgba(139, 92, 246, 0.15)',
                        borderRadius: 16,
                    }
                ]}>
                    <Icon size={24} color={isActive ? theme.primary : "#9CA3AF"} />
                    <Text style={[
                        styles.navLabel,
                        {
                            color: isActive ? theme.primary : '#9CA3AF',
                            fontWeight: isActive ? '700' : '500'
                        }
                    ]}>
                        {label}
                    </Text>
                </View>
            </View>
        </TouchableWithoutFeedback>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 24,
        alignSelf: 'center',
        width: '90%', // Responsible width
        maxWidth: 400,
        alignItems: 'center',
    },
    bottomNav: {
        flexDirection: 'row',
        borderRadius: 24,
        paddingVertical: 12,
        paddingHorizontal: 8, // Increased padding for better spacing around pills
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 10, // Android shadow
        width: '100%',
        borderWidth: 1,
    },
    navItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: 60, // Fixed height for container
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        paddingVertical: 8,
    },
    navLabel: {
        fontSize: 11,
        marginTop: 4,
    },
});

export default BottomNavigation;

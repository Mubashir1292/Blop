import { StyleSheet, Text, View, Pressable as PlatformPressable, Animated } from 'react-native'
import React from 'react'
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import Overview from './Overview';
import Expenses from './Expenses';
import { useLinkBuilder, useTheme } from '@react-navigation/native';
const Tab = createMaterialTopTabNavigator();
function MyTabBar({ state, descriptors, navigation, position }) {
    const { colors } = useTheme();
    const { buildHref } = useLinkBuilder();

    return (
        <View style={{ flexDirection: 'row' }}>
            {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const label =
                    options.tabBarLabel !== undefined
                        ? options.tabBarLabel
                        : options.title !== undefined
                            ? options.title
                            : route.name;

                const isFocused = state.index === index;

                const onPress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate(route.name, route.params);
                    }
                };

                const onLongPress = () => {
                    navigation.emit({
                        type: 'tabLongPress',
                        target: route.key,
                    });
                };

                const inputRange = state.routes.map((_, i) => i);
                const opacity = position.interpolate({
                    inputRange,
                    outputRange: inputRange.map((i) => (i === index ? 1 : 0.5)),
                });

                return (
                    <PlatformPressable
                        key={route.key}
                        href={buildHref(route.name, route.params)}
                        aria-label={options.tabBarAccessibilityLabel}
                        aria-selected={isFocused}
                        testID={options.tabBarButtonTestID}
                        onPress={onPress}
                        onLongPress={onLongPress}
                        style={{ flex: 1, padding: 16, alignItems: 'center',backgroundColor: '#2f60aa' }}
                    >
                        <Animated.Text
                            style={{
                                opacity:1,
                                borderBottomWidth: isFocused ? 3 : 0, // Bottom border for active tab
                                borderBottomColor: isFocused ? '#fff' : 'transparent', // Active tab border color
                                fontWeight: isFocused ? 700 : 500,
                                color: isFocused ? "#fff" : "#fff",
                                width: '100%', // Increase width of active tab's bottom border
                                paddingBottom: 5, // Space between text and the bottom border
                                alignSelf: 'center', // Ensure it stays centered
                                textAlign: 'center'
                            }}
                        >
                            {label}
                        </Animated.Text>
                    </PlatformPressable>
                );
            })}
        </View >
    );
}
const TestingTopMenu = () => {
    return (
        <Tab.Navigator screenOptions={{
            tabBarActiveTintColor: "#fff",
            tabBarInactiveTintColor: "#fff",
            tabBarIndicatorStyle: { backgroundColor: "#fff", height: 19, borderRadius: 20 },
            tabBarStyle: { backgroundColor: "#2f60aa", height: 200 },

        }} tabBar={(props) => <MyTabBar {...props} />}>
            <Tab.Screen name='Overview' component={Overview} />
            <Tab.Screen name='Expenses' component={Expenses} />
        </Tab.Navigator>
    )
}

export default TestingTopMenu

const styles = StyleSheet.create({})
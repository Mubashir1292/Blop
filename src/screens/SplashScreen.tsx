import { StyleSheet, Text, TouchableOpacity, View, Animated, Image } from 'react-native'
import React, { useEffect, useRef } from 'react'
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';

const SplashScreen = () => {
    const navigation = useNavigation<any>();
    const groups = useSelector((state: any) => state.groups?.Groups ?? []);

    // Animation values
    const logoScale = useRef(new Animated.Value(0.5)).current;
    const logoOpacity = useRef(new Animated.Value(0)).current;
    const titleY = useRef(new Animated.Value(20)).current;
    const titleOpacity = useRef(new Animated.Value(0)).current;
    const subtitleY = useRef(new Animated.Value(20)).current;
    const subtitleOpacity = useRef(new Animated.Value(0)).current;
    const buttonsOpacity = useRef(new Animated.Value(0)).current;
    const dot1Scale = useRef(new Animated.Value(1)).current;
    const dot2Scale = useRef(new Animated.Value(1)).current;
    const dot3Scale = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Logo animation
        Animated.parallel([
            Animated.timing(logoScale, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(logoOpacity, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
        ]).start();

        // Title animation (delayed)
        Animated.parallel([
            Animated.timing(titleY, {
                toValue: 0,
                duration: 500,
                delay: 300,
                useNativeDriver: true,
            }),
            Animated.timing(titleOpacity, {
                toValue: 1,
                duration: 500,
                delay: 300,
                useNativeDriver: true,
            }),
        ]).start();

        // Subtitle animation (delayed)
        Animated.parallel([
            Animated.timing(subtitleY, {
                toValue: 0,
                duration: 500,
                delay: 500,
                useNativeDriver: true,
            }),
            Animated.timing(subtitleOpacity, {
                toValue: 1,
                duration: 500,
                delay: 500,
                useNativeDriver: true,
            }),
        ]).start();

        // Buttons animation (delayed)
        Animated.timing(buttonsOpacity, {
            toValue: 1,
            duration: 500,
            delay: 700,
            useNativeDriver: true,
        }).start();

        // Pulsing dots animation
        const createPulseAnimation = (dotScale: Animated.Value, delay: number) => {
            return Animated.loop(
                Animated.sequence([
                    Animated.timing(dotScale, {
                        toValue: 1.2,
                        duration: 1000,
                        delay,
                        useNativeDriver: true,
                    }),
                    Animated.timing(dotScale, {
                        toValue: 1,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                ])
            );
        };

        createPulseAnimation(dot1Scale, 700).start();
        createPulseAnimation(dot2Scale, 900).start();
        createPulseAnimation(dot3Scale, 1100).start();
    }, []);

    return (
        <LinearGradient
            colors={['#8B5CF6', '#EC4899', '#06B6D4']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.container}
        >
            {/* Animated Logo */}
            <Animated.View
                style={[
                    styles.logoContainer,
                    {
                        transform: [{ scale: logoScale }],
                        opacity: logoOpacity,
                    },
                ]}
            >
                <View style={styles.logoBox}>
                    <Image
                        source={require('../assets/icons/logoV2.png')}
                        style={{ width: 78, height: 78 }}
                        resizeMode="contain"
                    />
                </View>
            </Animated.View>

            {/* App Name */}
            <Animated.Text
                style={[
                    styles.appName,
                    {
                        transform: [{ translateY: titleY }],
                        opacity: titleOpacity,
                    },
                ]}
            >
                Blop
            </Animated.Text>

            {/* Tagline */}
            <Animated.Text
                style={[
                    styles.tagline,
                    {
                        transform: [{ translateY: subtitleY }],
                        opacity: subtitleOpacity,
                    },
                ]}
            >
                Split bills with friends
            </Animated.Text>

            {/* Loading Dots */}
            <View style={styles.dotsContainer}>
                <Animated.View
                    style={[
                        styles.dot,
                        { transform: [{ scale: dot1Scale }] },
                    ]}
                />
                <Animated.View
                    style={[
                        styles.dot,
                        { transform: [{ scale: dot2Scale }] },
                    ]}
                />
                <Animated.View
                    style={[
                        styles.dot,
                        { transform: [{ scale: dot3Scale }] },
                    ]}
                />
            </View>

            {/* Action Buttons */}
            <Animated.View style={[styles.buttonsContainer, { opacity: buttonsOpacity }]}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.replace("Home")}
                    activeOpacity={0.8}
                >
                    <Text style={styles.btnText}>Get Started</Text>
                </TouchableOpacity>
            </Animated.View>
        </LinearGradient>
    )
}

export default SplashScreen

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    logoContainer: {
        marginBottom: 24,
    },
    logoBox: {
        width: 133,
        height: 133,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: 48,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 12,
        },
        shadowOpacity: 0.4,
        shadowRadius: 24,
        elevation: 15,
    },
    logoEmoji: {
        fontSize: 72,
    },
    appName: {
        fontSize: 48,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 8,
        letterSpacing: 1,
    },
    tagline: {
        fontSize: 18,
        color: 'rgba(255, 255, 255, 0.9)',
        marginBottom: 32,
    },
    dotsContainer: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 48,
    },
    dot: {
        width: 12,
        height: 12,
        backgroundColor: 'white',
        borderRadius: 6,
        opacity: 0.7,
    },
    buttonsContainer: {
        width: '100%',
        alignItems: 'center',
    },
    actionButton: {
        backgroundColor: 'white',
        paddingVertical: 16,
        paddingHorizontal: 48,
        width: '70%',
        maxWidth: 280,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    btnText: {
        color: '#8B5CF6',
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: 16,
        letterSpacing: 0.5,
    }
})
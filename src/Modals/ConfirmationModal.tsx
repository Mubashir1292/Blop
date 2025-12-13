import React, { useEffect, useRef } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View, TouchableWithoutFeedback, Animated, Dimensions } from 'react-native';
import { useSelector } from 'react-redux';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';

const { height } = Dimensions.get('window');

interface ConfirmationModalProps {
    visible: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    confirmText?: string;
    cancelText?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    visible,
    title,
    message,
    onConfirm,
    onCancel,
    confirmText = 'Delete',
    cancelText = 'Cancel'
}) => {
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);

    // Animation value
    const slideAnim = useRef(new Animated.Value(height)).current;

    useEffect(() => {
        if (visible) {
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: height,
                duration: 300,
                useNativeDriver: true,
            }).start();
        }
    }, [visible]);

    return (
        <Modal
            transparent
            visible={visible}
            animationType="none"
            onRequestClose={onCancel}
        >
            <TouchableWithoutFeedback onPress={onCancel}>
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
                <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
                <Text style={[styles.message, { color: theme.textSecondary }]}>{message}</Text>

                <TouchableOpacity
                    style={[
                        styles.confirmButton,
                        {
                            backgroundColor: confirmText.toLowerCase().includes('delete') ? theme.danger : '#27b40b'
                        }
                    ]}
                    onPress={onConfirm}
                    activeOpacity={0.8}
                >
                    <Text style={styles.confirmButtonText}>{confirmText}</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
                    <Text style={[styles.cancelButtonText, { color: theme.textSecondary }]}>{cancelText}</Text>
                </TouchableOpacity>
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
    },
    container: {
        position: 'absolute',
        bottom: height / 2.7,
        left: 25,
        right: 25,
        paddingVertical: 25,
        paddingHorizontal: 20,
        borderRadius: 20,

        // Shadow
        elevation: 12,
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },

        alignItems: 'center',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
        width: '100%',
    },
    message: {
        fontSize: 15,
        textAlign: 'center',
        marginBottom: 20,
        width: '100%',
        lineHeight: 22,
    },
    confirmButton: {
        width: '70%',
        paddingVertical: 12,
        borderRadius: 30,
        marginVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    confirmButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    cancelButton: {
        paddingVertical: 8,
        alignItems: 'center',
    },
    cancelButtonText: {
        fontSize: 16,
        marginTop: 4,
    },
});

export default ConfirmationModal;

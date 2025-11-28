import { Modal, StyleSheet, Text, TouchableOpacity, View, TouchableWithoutFeedback, Animated, Dimensions } from 'react-native';
import React, { useEffect, useRef } from 'react';

const { height } = Dimensions.get('window');

const InviteLink = ({ visible = false, onClose }: { visible: boolean, onClose: () => void }) => {

    // Animation value
    const slideAnim = useRef(new Animated.Value(height)).current;

    useEffect(() => {
        if (visible) {
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 900,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: height,
                duration: 900,
                useNativeDriver: true,
            }).start();
        }
    }, [visible]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType='none'
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay} />
            </TouchableWithoutFeedback>

            <Animated.View
                style={[
                    styles.container,
                    {
                        transform: [{ translateY: slideAnim }]
                    },
                ]}
            >
                <Text style={styles.inviteCode}>ELJ CED L39</Text>

                <Text style={styles.descriptionText}>
                    Others can access your group using this code
                </Text>

                <TouchableOpacity style={styles.buttonActive}>
                    <Text style={styles.buttonActiveText}>Invite</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={onClose}>
                    <Text style={styles.buttonCancelText}>Later</Text>
                </TouchableOpacity>

            </Animated.View>
        </Modal>
    );
};

export default InviteLink;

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
        backgroundColor: '#fff',
        borderRadius: 20,

        // Shadow
        elevation: 12,
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },

        alignItems: 'center',
    },
    inviteCode: {
        color: '#2f60aa',
        fontSize: 26,
        fontWeight: 'bold',
        textAlign: 'center',
        letterSpacing: 2,
        userSelect:'all'
    },
    descriptionText: {
        fontSize: 14,
        color: '#555',
        marginVertical: 10,
        textAlign: 'center',
    },
    buttonActive: {
        backgroundColor: '#27b40b',
        width: '70%',
        paddingVertical: 12,
        borderRadius: 30,
        marginVertical: 10
    },
    buttonActiveText: {
        color: '#fff',
        fontSize: 16,
        textAlign: 'center',
        fontWeight: '600'
    },
    buttonCancelText: {
        color: '#2f60aa',
        fontSize: 16,
        marginTop: 4,
    }
});

import { Animated, Dimensions, KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import React, { useCallback, useRef } from 'react'
import { useNavigation } from '@react-navigation/native';
const { height } = Dimensions.get("window");

const GroupChoice = ({ visible, onClose }: any) => {
    const navigation = useNavigation();
    const slideAnim = useRef(new Animated.Value(height)).current;

    React.useEffect(() => {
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

    const handleNavigate = useCallback((path: string) => {
        navigation.navigate(path as never);
    }, []);

    return (
        <Modal transparent visible={visible} onRequestClose={onClose}>

            {/* Background overlay */}
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay} pointerEvents='auto' />
            </TouchableWithoutFeedback>

            {/* CONTENT OVERLAY */}
            <KeyboardAvoidingView
                pointerEvents="box-none"
                style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
                behavior={Platform.OS === "ios" ? "padding" : "height"} // better for Android
            >
                <Animated.View
                    style={[styles.container, { transform: [{ translateY: slideAnim }] }]}
                >
                    <TouchableOpacity style={styles.rowButton} onPress={() => handleNavigate("CreateGroup")}>
                        <Text style={styles.buttonText}>Create group</Text>
                    </TouchableOpacity>

                    <View style={styles.separator} />

                    <TouchableOpacity style={styles.rowButton} onPress={() => handleNavigate("JoinGroup")}>
                        <Text style={styles.buttonText}>Join group</Text>
                    </TouchableOpacity>
                </Animated.View>
            </KeyboardAvoidingView>
        </Modal>
    )
}

export default GroupChoice

const styles = StyleSheet.create({
    overlay: {
        position: "absolute",
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.45)',
    },
    container: {
        width: "85%",
        backgroundColor: "#fff",
        borderRadius: 16,
        paddingVertical: 25,
        paddingHorizontal: 20,
        elevation: 10,
        alignItems: "flex-start",
    },
    rowButton: {
        flexDirection: "row",
        width: "100%",
        alignItems: "center",
        // paddingVertical: 14,
        paddingHorizontal: 8,
    },

    icon: {
        width: 35,
        height: 35,
        backgroundColor: "#e9eef9",
        color: "#2f60aa",
        fontSize: 22,
        fontWeight: "800",
        borderRadius: 20,
        textAlign: "center",
        // paddingTop: 6,
        marginRight: 16,
    },

    buttonText: {
        fontSize: 16,
        color: "#000",
        fontWeight: "600",
    },

    separator: {
        width: "100%",
        height: 1,
        backgroundColor: "#eee",
        marginVertical: 10,
    },


})
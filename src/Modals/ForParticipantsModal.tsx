import { Animated, Dimensions, KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TouchableWithoutFeedback, View } from 'react-native'
import React from 'react'
import { useSelector } from 'react-redux';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';

const { height } = Dimensions.get("window");

const ForParticipantsModal = ({ visible, onClose, onSelect, members }: any) => {
    const slideAnim = React.useRef(new Animated.Value(height)).current;
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);
    React.useEffect(() => {
        Animated.timing(slideAnim, {
            toValue: visible ? 0 : height,
            duration: 280,
            useNativeDriver: true,
        }).start();
    }, [visible]);
    return (
        <Modal visible={visible} onRequestClose={onClose} >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay} />
            </TouchableWithoutFeedback>
            <KeyboardAvoidingView
                pointerEvents="box-none"
                style={styles.containerWrapper}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                <Animated.View
                    style={[styles.container, { transform: [{ translateY: slideAnim }], backgroundColor: theme.surface }]}
                >
                    <View>
                        <Text style={{ color: theme.text }}>Person Selecting..</Text>
                    </View>

                </Animated.View>
            </KeyboardAvoidingView>
        </Modal >
    )
}

export default ForParticipantsModal

const styles = StyleSheet.create({
    overlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.6)" // ⬅ opacity 0.4
    },
    containerWrapper: {
        flex: 1,
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: "60%", // Adjust height from top
    },
    container: {
        width: "89%",
        backgroundColor: "#fff",
        borderRadius: 16,
        paddingVertical: 25,
        paddingHorizontal: 20,
        elevation: 12,
        // alignItems: "center",
    },
})
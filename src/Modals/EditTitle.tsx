import { Animated, Dimensions, KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { editGroupTitle, selectActiveGroup } from '../slices/GroupSlice';

const { height } = Dimensions.get("window");

const EditTitle = ({ visible = false, onClose }: { visible: boolean, onClose: () => void }) => {
    const dispatch = useDispatch();
    const selectedGroup = useSelector(selectActiveGroup);
    // console.log("selected group ", selectedGroup?.title);    
    const slideAnim = useRef(new Animated.Value(height)).current;
    React.useEffect(() => {
        if (visible && selectedGroup?.title) {
            setTitle(selectedGroup.title || "");
        }
    }, [visible, selectedGroup]);
    const [title, setTitle] = React.useState(selectedGroup?.title || "1213123");
    const handleTitleChangePressed = () => {
        if (title.trim() === "") return;
        dispatch(editGroupTitle({ groupId: selectedGroup.id, title: title.trim() }));
        onClose();
    }

    useEffect(() => {
        Animated.timing(slideAnim, {
            toValue: visible ? 0 : height,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [visible]);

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
                    <Text style={styles.label}>Change Name</Text>

                    <TextInput
                        value={title}
                        onChangeText={setTitle}
                        placeholder="Enter group title"
                        placeholderTextColor="#888"
                        style={styles.input}
                        selectionColor="#2f60aa"
                        cursorColor="#27b40b"
                        autoFocus={true}
                        returnKeyType='done'
                    />

                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.okBtn} onPress={handleTitleChangePressed}>
                            <Text style={styles.okText}>OK</Text>
                        </TouchableOpacity>
                    </View>

                </Animated.View>
            </KeyboardAvoidingView>

        </Modal>
    );
};

export default EditTitle;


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
        alignItems: "center",
    },
    label: {
        width: "100%",
        fontSize: 18,
        color: "#444",
        marginBottom: 12,
    },
    input: {
        width: "100%",
        height: 45,
        borderBottomWidth: 1.2,
        borderBottomColor: "#2f60aa",
        paddingHorizontal: 10,
        fontSize: 16,
        color: "#000",
    },
    buttonContainer: {
        width: "100%",
        flexDirection: "row",
        justifyContent: "flex-end",
        marginTop: 20,
    },
    cancelBtn: {
        paddingVertical: 10,
        paddingHorizontal: 18,
        marginRight: 12,
    },
    cancelText: {
        fontSize: 16,
        color: "#444",
    },
    okBtn: {
        paddingVertical: 10,
        paddingHorizontal: 22,
        backgroundColor: "#2f60aa",
        borderRadius: 8,
    },
    okText: {
        fontSize: 16,
        color: "#fff",
        fontWeight: "600"
    }
});

import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { useSelector } from 'react-redux';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';

const Input = () => {
    const [value, setValue] = React.useState("");
    const slots = Array(9).fill(null);
    const inputRef = React.useRef<TextInput>(null);
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);
    return (
        <TouchableOpacity onPress={() => inputRef.current?.focus()} activeOpacity={1} style={styles.wrapper} >
            <TextInput
                style={styles.hiddenInput}
                ref={inputRef}
                value={value}
                focusable
                onChangeText={setValue}
                maxLength={9}
                autoCorrect={false}
                autoCapitalize="characters"
                caretHidden={true}
            />

            <View style={[styles.slotRow, { backgroundColor: theme.inputBackground, borderColor: theme.primary }]}>
                {slots.map((_, index) => {
                    const char = value[index];
                    return (
                        <View key={index} style={[styles.slotBox]}>
                            {char ? (
                                <Text style={[styles.char, { color: theme.primary }]}>{char}</Text>
                            ) : (
                                <View style={[styles.dot, { backgroundColor: theme.primary }]} />
                            )}
                        </View>
                    );
                })}
            </View>

        </TouchableOpacity>
    )
}

export default Input;

const styles = StyleSheet.create({
    wrapper: {
        marginVertical: 20,
        alignItems: "center",
    },

    /** Hidden input, real typing happens here */
    hiddenInput: {
        width: 1,
        height: 1,
        opacity: 0,
    },

    /** Row of 9 boxes */
    slotRow: {
        flexDirection: "row",
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#49a836ff",
        borderRadius: 6,
        padding: 10,
    },

    /** each slot */
    slotBox: {
        width: 15,
        // backgroundColor:'red',
        height: 25,
        overflow: 'visible',
        marginHorizontal: 8,
        alignItems: "center",
        justifyContent: "center",
    },

    char: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#49a836ff",
        fontFamily: "monospace",
    },

    dot: {
        width: 6,
        height: 6,
        borderRadius: 5,
        backgroundColor: "#49a836ff",
    },
});

import React, { useState, useEffect } from 'react';
import { View, TextInput, Text, TouchableOpacity, StyleSheet } from 'react-native';

const SwitchableInputs = ({ members }) => {
    const [activeIndex, setActiveIndex] = useState(0); // Tracks which input is currently active
    const [inputValues, setInputValues] = useState(members.map(() => "")); // Initialize empty values for all inputs
    const [stack, setStack] = useState([activeIndex]); // Use React state to track the stack

    // Handle text changes in the input fields
    const handleInputChange = (text, index) => {
        const newValues = [...inputValues];
        newValues[index] = text;
        setInputValues(newValues);
    };

    // Initialize the stack with the first active index when the component loads
    useEffect(() => {
        // Push the initial active index to the stack
        setStack([activeIndex]);
    }, []); // Empty dependency array ensures this only runs once when the component mounts



    // Handle input field clicks (switching between active and inactive)
    const handleInputClick = (index) => {
        const newValues = [...inputValues];

        // Check if the clicked input is the last one
        if (index === inputs.length - 1) {
            // If it's the last input, we need to disable the oldest input and set it to "remainder"
            if (stack.length === inputs.length - 1) {
                const oldestIndex = stack[0];
                newValues[oldestIndex] = "remainder"; // Set the oldest input value to 'remainder'
                setStack(stack.slice(1)); // Remove the oldest element from the stack
            }
        } else {
            // For all other inputs, pop the oldest from the stack
            if (stack.length === inputs.length - 1) {
                const oldestIndex = stack[0];
                newValues[oldestIndex] = "remainder"; // Set the oldest input value to 'remainder'
                setStack(stack.slice(1)); // Remove the oldest element from the stack
            }
        }

        // Push the current input index onto the stack
        setStack((prevStack) => [...prevStack, index]); // Update the stack using state
        setInputValues(newValues); // Update the input values
        setActiveIndex(index); // Set the clicked input as active
    };

    const toggleSelect = (item: any) => {
        console.log("item ", item);
    }
    return (
        <View style={styles.container}>
            {members.map((input, index) => {

                return (
                    <View key={index} style={styles.inputContainer}>
                        <TouchableOpacity
                            style={[
                                styles.inputWrapper,
                                activeIndex === index ? styles.activeInput : styles.inactiveInput,
                            ]}
                            onPress={() => handleInputClick(index)} // Handle click to switch
                        >
                            <TextInput
                                style={styles.input}
                                editable={activeIndex === index} // Only allow editing for the active input
                                value={inputValues[index]}
                                onChangeText={(text) => handleInputChange(text, index)} // Handle text change
                                placeholder={input}
                                placeholderTextColor="#4b4343ff"
                                keyboardType='numeric'
                            />
                        </TouchableOpacity>
                        <Text>{activeIndex === index ? 'Editing' : 'Inactive'}</Text>
                    </View>
                )
            })}
        </View>
    );
};

export default SwitchableInputs;

const styles = StyleSheet.create({
    container: {
        padding: 20,
    },
    inputContainer: {
        marginBottom: 10,
    },
    inputWrapper: {
        borderWidth: 1,
        padding: 10,
    },
    activeInput: {
        borderColor: 'blue',
    },
    inactiveInput: {
        borderColor: 'gray',
    },
    input: {
        height: 40,
        paddingLeft: 10,
        color: '#000'
    },
});

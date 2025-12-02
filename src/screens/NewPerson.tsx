import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { addMember } from '../slices/MemberSlice';
import { nanoid } from '@reduxjs/toolkit';
import { selectActiveGroupId } from '../slices/GroupSlice';

const NewPerson = () => {
    const navigation = useNavigation();
    const groupId = useSelector(selectActiveGroupId);
    const [name, setName] = React.useState("");
    const dispatch = useDispatch();
    const handleSaveName = () => {
        if (!name.trim()) return;
        dispatch(addMember({ id: nanoid(), name: name, groupId: groupId }));
        navigation.navigate("RootDrawer" as never);
    }
    React.useLayoutEffect(() => {
        navigation.setOptions({
            headerTitle: "",
            headerRight: () => (
                <TouchableOpacity onPress={handleSaveName}>
                    <Text style={{ color: '#fff', marginRight: 4 }}>Save</Text>
                </TouchableOpacity>
            )
        })
    }, [name]);
    return (
        <View style={styles.container}>
            <View style={styles.miniContainer}>
                <TextInput style={{ backgroundColor: '#fff', marginVertical: 10 }} placeholder='Name' value={name} onChangeText={(text) => setName(text)} placeholderTextColor="#353131ff" />
            </View>
        </View>
    )
}

export default NewPerson

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#e3e3e3ff"
    },
    miniContainer: {
        width: '100%',
        height: 100,
        padding: 3
    }
})
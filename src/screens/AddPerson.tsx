import 'react-native-get-random-values'; // Import this first
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { checkContactsPermissionStatus, fetchContactsList } from '../services/ContactsPermission';
import useDebounce from '../hooks/UseDebounce';
import { useDispatch, useSelector } from 'react-redux';
import { addMember } from '../slices/MemberSlice';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';
import { v4 as uuidv4 } from 'uuid';
import getContacts from '../services/ContactsPermission';
const AddPerson = ({ navigation, route }: any) => {
    const { groupId } = route.params;
    // console.log("groupid ", groupId);
    const [isContactPermission, setContactsAccessPermisson] = React.useState(false);
    const InputRef = React.useRef<TextInput>(null);
    const [name, setName] = React.useState('');
    const [contacts, setContacts] = React.useState<string[]>([]);
    const [filteredContacts, setFilteredContacts] = React.useState<string[]>([]);
    const [lowerCaseItems, setLowerCaseItems] = React.useState<string[]>([]);
    const dispatch = useDispatch();
    const members = useSelector((state: any) => state.Member?.Members ?? []);

    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);
    const onNextPressed = React.useCallback(() => {
        navigation.navigate("RootDrawer")
    }, []);

    React.useLayoutEffect(() => {
        navigation.setOptions({
            headerRight: () => (
                <TouchableOpacity onPress={onNextPressed}>
                    <Text style={{ color: theme.text, marginRight: 15 }}>
                        Next
                    </Text>
                </TouchableOpacity>
            ),
            headerStyle: { backgroundColor: theme.surface },
            headerTintColor: theme.text
        })
    }, [navigation, onNextPressed, theme]);
    const handleAddPerson = (newName: string) => {
        if (!newName) return;
        const normalized = String(newName).trim();
        const newMember = {
            id: uuidv4(),
            name: normalized,
            groupId: groupId
        };
        // Prevent adding duplicates (case-insensitive) within the same group
        const exists = members.some((m: any) => m.groupId === groupId && String(m.name).toLowerCase() === String(normalized).toLowerCase());
        if (exists) {
            Alert.alert("Member Selection", "This member is already added");
            setName('');
            setFilteredContacts([]);
            InputRef.current?.focus();
            return;
        }
        dispatch(addMember(newMember));
        setName('');
        setFilteredContacts([]);
        InputRef.current?.focus();
    }

    const isAccessGranted = React.useCallback(async () => {
        try {
            console.log("User tapped SUGGEST FROM CONTACTS");
            // This calls getContacts which will request permission if needed, then fetch
            const list = await getContacts() as any;
            if (list && list.length > 0) {
                setContactsAccessPermisson(true);
                const contactNames = list.slice(0, 30);
                setContacts(contactNames);
                setLowerCaseItems(contactNames);
                setFilteredContacts(contactNames);
                console.log("Contacts loaded successfully:", contactNames.length);
            } else {
                Alert.alert("Contacts", "No contacts found. Please ensure device has contacts.");
            }
        } catch (error) {
            console.error("Error loading contacts:", error);
            Alert.alert("Error", "Failed to load contacts");
        }
    }, [])

    const handleNameChange = (text: string) => {
        setName(text);
        const list = contacts.filter((c, i) => {
            const lower = lowerCaseItems[i];
            return lower && lower.includes(text);
        });
        setFilteredContacts(list);
    }

    const nameAndContacts = [name, ...filteredContacts].filter(
        (item) => typeof item === "string" && item.trim() !== ""
    );
    const debouncedName = useDebounce(name, 200);
    React.useEffect(() => {
        if (!debouncedName) {
            setFilteredContacts(contacts);
            return;
        }
        const lowerText = debouncedName?.toLowerCase();

        const list = contacts.filter((c, i) =>
            lowerCaseItems[i]?.includes(lowerText)
        );

        setFilteredContacts(list.slice(0, 15));
    }, [debouncedName]);

    // Check permission on component mount (silently - no permission request dialog)
    React.useEffect(() => {
        const checkPermissionAndLoadIfGranted = async () => {
            try {
                // First check if permission is already granted (silent check, no dialog)
                const hasPermission = await checkContactsPermissionStatus();
                console.log("Permission status on mount:", hasPermission);

                if (hasPermission) {
                    // Permission already granted, fetch contacts silently
                    const contactsList = await fetchContactsList();
                    if (contactsList && contactsList.length > 0) {
                        setContactsAccessPermisson(true);
                        setContacts(contactsList.slice(0, 30) as string[]);
                        setLowerCaseItems(contactsList.slice(0, 30) as string[]);
                        console.log("Contacts loaded on mount:", contactsList.length);
                    }
                } else {
                    console.log("Permission not granted yet - user can tap SUGGEST FROM CONTACTS to request");
                }
            } catch (error) {
                console.error("Error checking permission on mount:", error);
            }
        };
        checkPermissionAndLoadIfGranted();
    }, []);
    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.background }]} keyboardShouldPersistTaps="handled">
            <View style={styles.inputView}>
                <TextInput
                    ref={InputRef}
                    placeholder='New Person'
                    value={name}
                    onChangeText={(text) => handleNameChange(text)}
                    autoFocus
                    placeholderTextColor={theme.textSecondary}
                    style={[styles.nameInput, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.inputBorder }]}
                />
                {
                    name ?
                        <View style={{ width: 330, height: 'auto', marginTop: 5, padding: 10, backgroundColor: theme.surface }}>
                            {
                                nameAndContacts.map((item, index) => (
                                    <TouchableOpacity key={`${item.toString()}-${index}`} style={{ height: 40 }} onPress={() => handleAddPerson(item)}>
                                        <Text style={{ textTransform: 'capitalize', color: theme.text }}>{item}</Text>
                                    </TouchableOpacity>
                                ))
                            }
                            {!isContactPermission && <TouchableOpacity style={{ paddingVertical: 20, borderTopWidth: 1, borderTopColor: theme.border }} onPress={() => isAccessGranted()}>
                                <Text style={{ color: theme.primary, fontWeight: '600' }}>SUGGEST FROM CONTACTS</Text>
                            </TouchableOpacity>}
                        </View>
                        : null}
            </View>

            {
                // derive selected members from Redux store filtered by groupId
                (() => {
                    const selectedMembers = members.filter((m: any) => m.groupId === groupId);
                    if (selectedMembers.length > 0) {
                        return selectedMembers.map((member: any) => (
                            <View
                                key={String(member.id)}
                                style={{
                                    width: 330,
                                    borderBottomWidth: 1,
                                    borderBottomColor: theme.border,
                                    backgroundColor: theme.surface,
                                    marginTop: 4,
                                    padding: 10,
                                    height: 40
                                }}
                            >
                                <Text style={{ textTransform: 'capitalize', color: theme.text }}>{member.name}</Text>
                            </View>
                        ));
                    }
                    return (
                        <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                            <Text style={{ color: theme.textSecondary, marginTop: 20 }}>
                                Add All participating persons
                            </Text>
                        </View>
                    );
                })()
            }

        </ScrollView>
    )
}

export default AddPerson

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#2f60aaff',
        flexDirection: 'column',
        flex: 1,
        padding: 15
    },
    inputView: {
        flexDirection: 'column',
        alignItems: 'center'
    },
    nameInput: {
        width: 330,
        height: 45,
        borderWidth: 1,
        borderColor: '#fff',
        color: '#000',
        backgroundColor: '#fff',
        paddingHorizontal: 10,
    },
})
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import getContacts from '../services/ContactsPermission';
import useDebounce from '../hooks/UseDebounce';
const AddPerson = () => {
    const [isContactPermission, setContactsAccessPermisson] = React.useState(false);
    const InputRef = React.useRef<TextInput>(null);
    const [name, setName] = React.useState('');
    const [persons, setPersons] = React.useState<string[]>([]);
    const [contacts, setContacts] = React.useState<any>([]);
    const [filteredContacts, setFilteredContacts] = React.useState<string[]>([]);
    const [lowerCaseItems, setLowerCaseItems] = React.useState<string[]>([]);
    const handleAddPerson = (newName: string) => {
        console.log("handle Add Person ... ", newName);
        if (!newName) return;
        setPersons((prev) => {
            const isUnique = prev.includes(newName);
            console.log("is unique ", isUnique);
            if (isUnique) return prev;
            return [newName, ...prev];
        })
        setName('');
        setFilteredContacts([]);
        InputRef.current?.focus();
    }

    const isAccessGranted = async () => {
        const list = await getContacts() as any;
        if (list) {
            setContactsAccessPermisson(true);
            const contactNames = list.slice(0, 30);
            setContacts(contactNames);
            setLowerCaseItems(contactNames);
            setFilteredContacts(contactNames);
        }
        // console.log("access demanding..", list);
    }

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
    return (
        <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
            <View style={styles.inputView}>
                <TextInput ref={InputRef} placeholder='New Person' value={name} onChangeText={(text) => handleNameChange(text)} autoFocus placeholderTextColor="#e3e3e3" style={styles.nameInput} />
                {
                    name ?
                        <View style={{ width: 330, height: 'auto', marginTop: 5, padding: 10, backgroundColor: "#fff" }}>
                            {
                                nameAndContacts.map((item, index) => (
                                    <TouchableOpacity key={`${item.toString()}-${index}`} style={{ height: 40 }} onPress={() => handleAddPerson(item)}>
                                        <Text style={{ textTransform: 'capitalize' }}>{item}</Text>
                                    </TouchableOpacity>
                                ))
                            }
                            {!isContactPermission && <TouchableOpacity style={{ paddingVertical: 20, borderTopWidth: 1, borderTopColor: '#868585ff' }} onPress={() => isAccessGranted()}>
                                <Text style={{ color: '#2f60aaff', fontWeight: 600 }}>SUGGEST FROM CONTACTS</Text>
                            </TouchableOpacity>}
                        </View>
                        : null}
            </View>

            {
                persons && persons.length > 0 ? (
                    <>
                        {persons.map((person, index) => (
                            <View
                                key={person.toString()}
                                style={{
                                    width: 330,
                                    borderBottomWidth: 1,
                                    borderBottomColor: '#2f60aaff',
                                    backgroundColor: '#fff',
                                    marginTop: 4,
                                    padding: 10,
                                    height: 40

                                }}
                            >
                                <Text style={{ textTransform: 'capitalize' }}>{person}</Text>
                            </View>
                        ))}
                    </>
                ) : (
                    <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                        <Text style={{ color: '#fff', marginTop: 20 }}>
                            Add All participating persons
                        </Text>
                    </View>
                )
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
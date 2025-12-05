import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { useNavigation } from '@react-navigation/native';
import { selectedCurrency } from '../slices/CurrencySlice';
import { useSelector } from 'react-redux';
// import Participants from '../Modals/Participants';
import { selectMembersByGroupId } from '../slices/MemberSlice';
import { selectActiveGroupId } from '../slices/GroupSlice';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import ParticipantsModal from '../Modals/ParticipantsModal';
import ParticipantsModalV2 from '../Modals/ParticipantsModalV2';
import ForParticipantsModal from '../Modals/ForParticipantsModal';
const AddExpense = () => {
    const navigation = useNavigation();
    const [title, setTitle] = React.useState("");
    const [amount, setAmount] = React.useState(0);
    const [participantModal, setParticipantModal] = React.useState(false);
    const [forParticipantModal, setForParticipantModal] = React.useState(false);
    const activeGroupId = useSelector(selectActiveGroupId);
    // const members = useSelector(selectMembersByGroupId(activeGroupId));
    const members = [
        {
            id: '1',
            name: 'Mubashir',
            groupId: 1
        },
        {
            id: '2',
            name: 'Ali',
            groupId: 1
        },
        {
            id: '3',
            name: 'Nomi',
            groupId: 1
        },
        {
            id: '4',
            name: 'John',
            groupId: 1
        },
    ]
    const currency = useSelector(selectedCurrency);
    const [date, setDate] = React.useState(new Date());
    const [showDatePicker, setShowDatePicker] = React.useState(false);
    // console.log("selected currency in AddExpense:", currency.code);
    const [moreClicked, setMoreClicked] = React.useState(false);
    const [participants, setParticipants] = React.useState([]);
    React.useLayoutEffect(() => {
        navigation.setOptions({
            headerTitle: "",
            headerRight: () => (
                <TouchableOpacity>
                    <Text style={{ color: '#fff', marginRight: 4 }}>Save</Text>
                </TouchableOpacity>
            )
        })
    }, []);
    const handleSelectDate = (_event: any, selectedDate: any) => {
        setShowDatePicker(false);

        if (selectedDate) {
            setDate(selectedDate);
        }
    };
    const handleToggleMoreClick = () => {
        setMoreClicked(prev => !prev);
    }
    const handleNavigate = (screen: String) => {
        navigation.navigate(screen as never);
    }
    const handleOpenParticipantsModal = () => {
        setParticipantModal(true);
        // console.log("✔ Opening Participants Modal");
    }
    const handleCloseParticipantModal = () => {
        setParticipantModal(false);
    }
    const handleSelectedParticipants = (selectedParticipants: any) => {
        // setParticipants(selectedParticipants);
        console.log('selected participants in Add Expense ', selectedParticipants);
    }
    // displaying the names of participants 

    return (
        <View style={styles.container}>
            <View style={styles.miniHeader}>
                <TextInput
                    value={title}
                    onChangeText={(text) => setTitle(text as never)}
                    placeholder='Title'
                    placeholderTextColor="#e3e3e3"
                    style={styles.titleInput}
                />
            </View>
            <View style={styles.AmountAndCurrencySection}>
                <View style={styles.AmountSection}>
                    <Text style={styles.miniTitle}>Amount</Text>
                    <TextInput keyboardType='numeric' style={{ marginRight: 10 }} value={amount.toString()} onChangeText={(text) => setAmount(text as never)} />
                </View>
                {
                    moreClicked ? (
                        <View style={styles.AmountSection}>
                            <Text style={styles.miniTitle}>Currency</Text>
                            <TouchableOpacity onPress={() => handleNavigate("CountriesCurrencies")}>
                                <Text style={{ marginRight: 10, fontWeight: 500 }}>{currency.symbol ?? "$"} {currency?.code ?? "USD"}</Text>
                            </TouchableOpacity>
                        </View>
                    ) : null
                }
            </View>
            <View style={styles.bothSections}>
                <TouchableOpacity style={styles.bySection} onPress={() => { setParticipantModal(true) }}>
                    <Text style={styles.sectionTitle}>By</Text>
                    <Text style={styles.sectionTitle}>
                        {participants.length === 0
                            ? members?.[0]?.name || "Select"
                            : participants.length === 1
                                ? members.find(m => m.id === participants[0])?.name
                                : `${members.find(m => m.id === participants[0])?.name} + ${participants.length - 1}`
                        }
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.bySection}>
                    <Text style={styles.sectionTitle}>For</Text>
                    <Text style={styles.sectionTitle}>2 persons</Text>
                </TouchableOpacity>
            </View>
            {moreClicked ? (
                <>
                    <View style={styles.dateSection}>
                        <TouchableOpacity
                            style={styles.dateSectionButton}
                            onPress={() => setShowDatePicker(true)}
                        >
                            <Text>Date</Text>
                            <Text>{dayjs(date).format("DD/MM/YYYY")}</Text>
                        </TouchableOpacity>
                    </View>
                    {showDatePicker && (
                        <DateTimePicker
                            value={date}
                            mode="date"
                            display="calendar"
                            onChange={handleSelectDate}
                        />
                    )}
                </>
            ) : null}
            {
                !moreClicked ? (
                    <View style={styles.buttonSection}>
                        <TouchableOpacity onPress={handleToggleMoreClick} style={styles.button}>
                            <Text style={{ color: '#2f60aa', fontWeight: 600, fontSize: 16 }}>More</Text>
                        </TouchableOpacity>
                    </View>
                ) : null
            }
            <ParticipantsModalV2
                visible={participantModal} members={members} onClose={handleCloseParticipantModal} onSelect={handleSelectedParticipants}
            />
            <ForParticipantsModal visible={forParticipantModal} members={members} onClose={() => setForParticipantModal(prev => !prev)} onSelect={() => { }} />
        </View>
    )
}

export default AddExpense

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#e3e3e3ff'
    },
    miniHeader: {
        height: 60,
        width: '100%',
        backgroundColor: '#2f60aaff',
        justifyContent: 'flex-end',
    },
    titleInput: {
        padding: 10,
        fontSize: 19,
        color: '#fff'
    },
    AmountAndCurrencySection: {
        flexDirection: 'column',
        marginVertical: 20,
    },
    AmountSection: {
        backgroundColor: '#fff',
        paddingVertical: 5,
        paddingHorizontal: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#e3e3e3'
    },
    miniTitle: {
        padding: 10,
        fontSize: 16,
    },
    bothSections: {
        flexDirection: 'column',
        backgroundColor: '#fff',
    },
    bySection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 10,
        height: 50,
        borderBottomWidth: 1,
        borderBottomColor: '#e3e3e3'
    },
    sectionTitle: {
        fontSize: 15,
        color: '#000',
        textTransform: 'capitalize'
    },
    buttonSection: {
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10
    },
    button: {
        width: 90,
        height: 45,
        borderRadius: 50,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOpacity: 0.5,
        shadowOffset: { width: 2, height: 4 },
        shadowRadius: 8,
    },
    dateSection: {
        backgroundColor: '#fff',
        justifyContent: 'center',
        height: 50,
        marginVertical: 20
    },
    dateSectionButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 8
    }
})
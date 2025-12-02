import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { selectedCurrency } from '../slices/CurrencySlice';
import { selectActiveGroupId } from '../slices/GroupSlice';
import { selectMembersByGroupId } from '../slices/MemberSlice';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import NewPaymentParticipant from '../Modals/NewPaymentParticipant';

const NewPayment = () => {
    const navigation = useNavigation();
    const [amount, setAmount] = React.useState(0);
    const activeGroupId = useSelector(selectActiveGroupId);
    const members = useSelector(selectMembersByGroupId(activeGroupId));
    const currency = useSelector(selectedCurrency);
    const [moreClicked, setMoreClicked] = React.useState(false);
    const [participantModal, setParticipantModal] = React.useState(false);
    const [date, setDate] = React.useState(new Date());
    const [showDatePicker, setShowDatePicker] = React.useState(false);
    const [isSelectingFor, setIsSelectingFor] = React.useState(false);
    const [bySelectMember, setBySelectMember] = React.useState(null);
    const [forSelectMember, setForSelectMember] = React.useState(null);

    const handleSelectBy = () => {
        setIsSelectingFor(false);
        setParticipantModal(true);
    };

    const handleSelectFor = () => {
        setIsSelectingFor(true);
        setParticipantModal(true);
    };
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
    const handleNavigate = (screen: String) => {
        navigation.navigate(screen as never);
    }
    const handleToggleMoreClick = () => {
        setMoreClicked(prev => !prev);
    }

    const handleSelectDate = (_event: any, selectedDate: any) => {
        setShowDatePicker(false);

        if (selectedDate) {
            setDate(selectedDate);
        }
    };
    const handleOpenParticipantsModal = () => {
        setParticipantModal(true);
        // console.log("✔ Opening Participants Modal");
    }
    const handleCloseParticipantModal = () => {
        setParticipantModal(false);
    }
    return (
        <View style={styles.container}>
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
                <TouchableOpacity style={styles.bySection} onPress={handleSelectBy}>
                    <Text style={styles.sectionTitle}>By</Text>
                    <Text style={styles.sectionTitle}>{bySelectMember?.name ?? members[0].name}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.bySection} onPress={handleSelectFor}>
                    <Text style={styles.sectionTitle}>For</Text>
                    <Text style={styles.sectionTitle}>{forSelectMember?.name ?? "Select"}</Text>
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
            <NewPaymentParticipant
                visible={participantModal}
                onClose={() => setParticipantModal(false)}
                members={members}
                selectedBy={bySelectMember}
                selectedFor={forSelectMember}
                isSelectingFor={isSelectingFor}
                onSelect={(member: any) => {
                    if (isSelectingFor) {
                        setForSelectMember(member);
                    } else {
                        setBySelectMember(member);
                    }
                    setParticipantModal(false);
                }}
            />
        </View>
    )
}

export default NewPayment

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
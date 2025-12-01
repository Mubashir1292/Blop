import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { countriesCurrencies } from '../services/CountriesAndCurrencies';
import { useDispatch } from 'react-redux';
import { setCurrency } from '../slices/CurrencySlice';
import { useNavigation } from '@react-navigation/native';
const CountriesCurrencies = () => {
    const [searchValue, setSearchValue] = React.useState("");
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const handleSelectCurrency = (currency: any) => {
        dispatch(setCurrency(currency));
        navigation.goBack();
    };
    const filteredData = countriesCurrencies.filter((item) => item.country.toLowerCase().includes(searchValue.toLowerCase()));
    return (
        <View style={styles.container}>
            <TextInput style={styles.searchingInput} placeholder="Currency Name" placeholderTextColor="#5c5757ff" value={searchValue} onChangeText={(text) => setSearchValue(text)} />
            <FlatList
                data={filteredData}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                    <TouchableOpacity style={styles.recentVisited} onPress={() => handleSelectCurrency(item)}>
                        <Text style={{ fontWeight: "600", fontSize: 16 }}>{item.code}</Text>
                        <Text style={{ fontSize: 16, flex: 1, marginLeft: 16 }}>{item.country}</Text>
                        <Text>{item.symbol}</Text>
                    </TouchableOpacity>
                )}
            />
        </View>
    )
}

export default CountriesCurrencies

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#2f60aaff'
    },
    searchingInput: {
        borderWidth: 1,
        borderColor: '#e3e3e3',
        margin: 10,
        padding: 8,
        borderRadius: 4,
        backgroundColor: '#fff'
    },
    recentVisited: {
        width: "100%",
        padding: 15,
        height: 50,
        backgroundColor: '#fff',
        flexDirection: 'row',
        alignContent: 'center',
        justifyContent: 'space-between'
    }
})
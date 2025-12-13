import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { countriesCurrencies } from '../services/CountriesAndCurrencies';
import { useDispatch, useSelector } from 'react-redux';
import { setCurrency } from '../slices/CurrencySlice';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';
const CountriesCurrencies = () => {
    const [searchValue, setSearchValue] = React.useState("");
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const isDarkMode = useSelector(selectIsDarkMode);
    const theme = getTheme(isDarkMode);

    const handleSelectCurrency = (currency: any) => {
        dispatch(setCurrency(currency));
        navigation.goBack();
    };
    const filteredData = countriesCurrencies.filter((item) => item.country.toLowerCase().includes(searchValue.toLowerCase()));
    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <TextInput
                style={[styles.searchingInput, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder, color: theme.text }]}
                placeholder="Currency Name"
                placeholderTextColor={theme.textSecondary}
                value={searchValue}
                onChangeText={(text) => setSearchValue(text)}
            />
            <FlatList
                data={filteredData}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                    <TouchableOpacity style={[styles.recentVisited, { backgroundColor: theme.surface }]} onPress={() => handleSelectCurrency(item)}>
                        <Text style={{ fontWeight: "600", fontSize: 16, color: theme.text }}>{item.code}</Text>
                        <Text style={{ fontSize: 16, flex: 1, marginLeft: 16, color: theme.text }}>{item.country}</Text>
                        <Text style={{ color: theme.text }}>{item.symbol}</Text>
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
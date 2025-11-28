import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
interface countryAndCurrency {
    country: string,
    currency: string,
    code: string,
    symbol: string
}
import { countriesCurrencies } from '../services/CountriesAndCurrencies'
const CountriesCurrencies = () => {
    const [recentSelected, setRecentSelected] = React.useState<countryAndCurrency | any>(countriesCurrencies);

    return (
        <View style={styles.container}>
            <FlatList
                data={countriesCurrencies}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                    <TouchableOpacity style={styles.recentVisited}>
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
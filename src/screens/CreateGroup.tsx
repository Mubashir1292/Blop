import { StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { useNavigation } from '@react-navigation/native';

const CreateGroup = () => {
  const [isEnabled, setIsEnabled] = React.useState(false);
  const [selectedCurrency, setSelectedCurrency] = React.useState('');
  const toggleSwitch = () => {
    setIsEnabled((prev) => !prev);
  }
  const navigation=useNavigation<any>();
  return (
    <View style={styles.container} >
      <View style={styles.inputView}>
        <TextInput placeholder='Name' autoFocus placeholderTextColor="#e3e3e3" style={styles.nameInput} />
      </View>
      <View style={styles.smallContainer}>
        <View style={styles.shareTextView}>
          <Text style={styles.shareText}>Share online</Text>
          <Switch onValueChange={toggleSwitch} value={isEnabled} />
        </View>
      </View>
      <View style={styles.currencyContainer}>
        <TouchableOpacity style={styles.currencyButton} onPress={()=>navigation.navigate("CountriesCurrencies")}>
          <Text style={styles.whiteText}>Currency</Text>
          <Text style={styles.whiteText}>$ (USD)</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

export default CreateGroup

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#2f60aaff',
    flexDirection: 'column',
    flex: 1,
    padding: 16
  },
  inputView: {
    flexDirection: 'column',
    alignItems: 'center'
  },
  nameInput: {
    width: 240,
    height: 50,
    borderWidth: 1,
    borderColor: '#fff',
    color: '#000',
    backgroundColor: '#fff',
    paddingHorizontal: 10,
  },
  smallContainer: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  shareTextView: {
    width: 240,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderColor: '#fff',
    borderBottomWidth: 1,
    paddingTop: 30,
    paddingBottom: 20,
  },
  shareText: {
    color: '#fff',
    fontSize: 16
  },
  currencyContainer: {
    justifyContent: 'center',
  },
  currencyButton: {
    padding: 25,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center'
  },
  whiteText: {
    color: '#fff',
    fontSize: 16
  }
})
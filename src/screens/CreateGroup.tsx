import 'react-native-get-random-values'; // Import this first
import { Alert, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { selectedCurrency } from '../slices/CurrencySlice';
import { addGroup, setActiveGroup } from '../slices/GroupSlice';
import { selectIsDarkMode } from '../slices/ThemeSlice';
import { getTheme } from '../constants/theme';
import { v4 as uuidv4 } from 'uuid';

const CreateGroup = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();
  const [groupTitle, setGroupTitle] = React.useState('');
  const [isEnabled, setIsEnabled] = React.useState(false);
  const newId = uuidv4();
  const toggleSwitch = () => {
    setIsEnabled((prev) => !prev);
  }
  const currencySelected = useSelector(selectedCurrency);
  const isDarkMode = useSelector(selectIsDarkMode);
  const theme = getTheme(isDarkMode);

  const onNextPress = React.useCallback(() => {
    const newGroup = {
      id: newId,
      title: groupTitle,
      currencyCode: currencySelected,
      shareOnline: isEnabled,
    };
    if (!newGroup.title) {
      Alert.alert("Fields must not be empty", "Please write the name of group");
      return;
    }
    dispatch(addGroup(newGroup));
    dispatch(setActiveGroup(newGroup.id));
    navigation.navigate("AddPerson", { groupId: newGroup.id });
  }, [groupTitle, isEnabled, currencySelected, navigation, dispatch]);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={onNextPress}>
          <Text style={{ color: theme.text, marginRight: 15 }}>
            Next
          </Text>
        </TouchableOpacity>
      ),
      headerStyle: { backgroundColor: theme.surface }, // Ensure header uses theme
      headerTintColor: theme.text
    })
  }, [navigation, onNextPress, theme]);

  const handleSelectCurrency = () => {
    navigation.navigate("CountriesCurrencies");
  };
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]} >
      <View style={styles.inputView}>
        <TextInput
          value={groupTitle}
          onChangeText={(text) => setGroupTitle(text)}
          placeholder='Name'
          autoFocus
          placeholderTextColor={theme.textSecondary}
          style={[styles.nameInput, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.inputBorder }]}
        />
      </View>
      <View style={styles.smallContainer}>
        <View style={[styles.shareTextView, { borderColor: theme.border }]}>
          <Text style={[styles.shareText, { color: theme.text }]}>Share online</Text>
          <Switch
            onValueChange={toggleSwitch}
            value={isEnabled}
            trackColor={{ false: theme.inputBorder, true: theme.primary }}
            thumbColor={isEnabled ? theme.surface : '#f4f3f4'}
          />
        </View>
      </View>
      <View style={styles.currencyContainer}>
        <TouchableOpacity style={styles.currencyButton} onPress={handleSelectCurrency}>
          <Text style={[styles.whiteText, { color: theme.text }]}>{currencySelected.currency}</Text>
          <Text style={[styles.whiteText, { color: theme.text }]}>{currencySelected.code}</Text>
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
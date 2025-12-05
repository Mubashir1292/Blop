
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import SplashScreen from './src/screens/SplashScreen';
import CreateGroup from './src/screens/CreateGroup';
import CountriesCurrencies from './src/screens/CountriesCurrencies';
import AddPerson from './src/screens/AddPerson';
import JoinGroup from './src/screens/JoinGroup';
import RootNavigator from './src/components/RootDrawer';
import { Provider } from 'react-redux';
import store from './src/store';
import AddExpense from './src/screens/AddExpense';
import NewPayment from './src/screens/NewPayment';
import NewPerson from './src/screens/NewPerson';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import SampleScreen from './src/screens/SampleScreen';

const App = () => {
  const Stack = createNativeStackNavigator();
  const [menuVisible, setMenuVisible] = React.useState(false);
  // ---- MENU BUTTON (inside App, now it can use state) ----
  const menuButton = () => (
    <TouchableOpacity onPress={() => setMenuVisible(!menuVisible)}>
      {/* <Ionicons name="ellipsis-vertical" size={22} color="#fff" /> */}
    </TouchableOpacity>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <NavigationContainer>
          <Stack.Navigator initialRouteName='AddExpense' screenOptions={{ headerTintColor: '#fff' }}>

            <Stack.Screen
              name="SplashScreen"
              component={SplashScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="SampleScreen"
              component={SampleScreen}
              options={({ navigation }) => ({
                headerTitle: '',
                // headerRight: () => (
                //   <TouchableOpacity onPress={() => navigation.navigate("RootDrawer")
                //   } > <Text style={{ color: '#fff' }}>Create</Text></TouchableOpacity>
                // ),
                headerStyle: { backgroundColor: '#2f60aaff' }
              })}
            />

            <Stack.Screen
              name="JoinGroup"
              component={JoinGroup}
              options={{
                headerTitle: '',
                headerRight: () => (
                  <TouchableOpacity><Text style={{ color: '#fff' }}>Join</Text></TouchableOpacity>
                ),
                headerStyle: { backgroundColor: '#2f60aaff' }
              }}
            />

            <Stack.Screen
              name="CreateGroup"
              component={CreateGroup}
              options={({ navigation }) => ({
                headerTitle: '',
                // headerRight: () => (
                //   <TouchableOpacity onPress={() => {
                //     navigation.navigate("AddPerson")
                //   }}>
                //     <Text style={{ color: '#fff' }}>Next</Text>
                //   </TouchableOpacity>
                // ),
                headerStyle: { backgroundColor: '#2f60aaff' }
              })}
            />

            <Stack.Screen
              name="AddPerson"
              component={AddPerson}
              options={({ navigation }) => ({
                headerTitle: '',
                // headerRight: () => (
                //   <TouchableOpacity onPress={() => navigation.navigate("RootDrawer")
                //   } > <Text style={{ color: '#fff' }}>Create</Text></TouchableOpacity>
                // ),
                headerStyle: { backgroundColor: '#2f60aaff' }
              })}
            />
            <Stack.Screen
              name="CountriesCurrencies"
              component={CountriesCurrencies}
              options={{
                headerTitle: '',
                headerRight: menuButton,
                headerStyle: { backgroundColor: '#2f60aaff' }
              }}
            />

            <Stack.Screen
              name="AddExpense"
              component={AddExpense}
              options={{
                // headerTitle: '',
                // headerRight: menuButton,
                headerShadowVisible: false,
                headerStyle: { backgroundColor: '#2f60aaff' },
              }}
            />
            <Stack.Screen
              name="NewPayment"
              component={NewPayment}
              options={{
                // headerTitle: '',
                // headerRight: menuButton,
                headerShadowVisible: false,
                headerStyle: { backgroundColor: '#2f60aaff' },
              }}
            />

            <Stack.Screen
              name="NewPerson"
              component={NewPerson}
              options={{
                // headerTitle: '',
                // headerRight: menuButton,
                headerShadowVisible: false,
                headerStyle: { backgroundColor: '#2f60aaff' },
              }}
            />

            <Stack.Screen name="RootDrawer" component={RootNavigator}
              options={{ headerShown: false }}
            />

          </Stack.Navigator>

          {/* ---- DROPDOWN MENU (shows when icon is clicked) ---- */}
          {
            menuVisible && (
              <View style={styles.overlay} pointerEvents="box-none">
                <View style={styles.menuBox}>
                  <TouchableOpacity style={styles.menuItem}>
                    <Text style={styles.menuText}>Show Rates</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.menuItem}>
                    <Text style={styles.menuText}>Update Rates</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )
          }

        </NavigationContainer >
      </Provider>
    </GestureHandlerRootView>
  );
};

export default App;


const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  },
  menuBox: {
    position: 'absolute',
    top: 60,     // Adjust if header height changes
    right: 10,
    backgroundColor: '#fff',
    width: 150,
    borderRadius: 8,
    elevation: 8,
    paddingVertical: 8,
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  menuText: {
    fontSize: 16,
    color: '#333'
  }
});

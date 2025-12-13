
import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
// import SplashScreen from './src/screens/SplashScreen';
import Home from './src/screens/Home';
import GroupDetails from './src/screens/GroupDetails';
import CreateGroup from './src/screens/CreateGroup';
import CountriesCurrencies from './src/screens/CountriesCurrencies';
import AddPerson from './src/screens/AddPerson';
import JoinGroup from './src/screens/JoinGroup';
import RootNavigator from './src/components/RootDrawer';
import BottomNavigation from './src/components/BottomNavigation';
import { Provider, useDispatch } from 'react-redux';
import store from './src/store';
import AddExpense from './src/screens/AddExpense';
import NewPayment from './src/screens/NewPayment';
import NewPerson from './src/screens/NewPerson';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
// import SampleScreen from './src/screens/SampleScreen';
import Analytics from './src/screens/Analytics';
import Settings from './src/screens/Settings';

import { useSelector } from 'react-redux';
import { selectIsDarkMode } from './src/slices/ThemeSlice';
import { getTheme } from './src/constants/theme';
import SplashScreen from './src/screens/SplashScreen';

// Database imports
import { initDatabase } from './src/services/database';
import { loadGroupsFromDB } from './src/slices/GroupSlice';
import { loadMembersFromDB } from './src/slices/MemberSlice';
import { loadExpensesFromDB } from './src/slices/ExpenseSlice';
import { loadPaymentsFromDB } from './src/slices/PaymentSlice';

const NavbarWrapper = ({ children }: any) => {
  const isDarkMode = useSelector(selectIsDarkMode);
  const theme = getTheme(isDarkMode);

  // We need to pass the theme down or use it to configure the navigator.
  // Since the navigator is inside, we can't easily pass props to it from here if it was defined outside.
  // But wait, the App component *contains* the provider, so we can't use useSelector directly inside App component 
  // because the Provider is rendered INSIDE App.

  // CRITICAL FIX: We need a wrapper component inside Provider to access Redux store.
  return children(theme);
}



const Stack = createNativeStackNavigator();

const AppContent = () => {
  const [menuVisible, setMenuVisible] = React.useState(false);
  const isDarkMode = useSelector(selectIsDarkMode);
  const theme = getTheme(isDarkMode);
  const dispatch = useDispatch();

  // Database initialization state
  const [dbInitialized, setDbInitialized] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  // Track the current route name
  const [currentRouteName, setCurrentRouteName] = React.useState('SplashScreen');

  // Initialize database and load data on app start
  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('Initializing database...');
        await initDatabase();
        console.log('Database initialized successfully');

        // Load all data from database into Redux
        console.log('Loading data from database...');
        await Promise.all([
          dispatch(loadGroupsFromDB() as any),
          dispatch(loadMembersFromDB() as any),
          dispatch(loadExpensesFromDB() as any),
          dispatch(loadPaymentsFromDB() as any)
        ]);
        console.log('Data loaded successfully');

        // Initialize sync service (non-critical, can fail)
        try {
          console.log('Initializing sync service...');
          const { initializeSync } = require('./src/services/syncService');
          await initializeSync();
          console.log('Sync service initialized');
        } catch (syncError) {
          console.warn('Sync service initialization failed (non-critical):', syncError);
          // Continue without sync - app can work offline
        }

        setDbInitialized(true);
      } catch (error) {
        console.error('Error initializing app:', error);
        setDbError('Failed to initialize database. Please restart the app.');
        setDbInitialized(true); // Allow app to continue even with error
      }
    };

    initializeApp();
  }, [dispatch]);

  // Show loading screen while database is initializing
  if (!dbInitialized) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingText, { color: theme.text }]}>Loading...</Text>
      </View>
    );
  }

  // Show error if database initialization failed
  if (dbError) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorText, { color: theme.danger }]}>{dbError}</Text>
      </View>
    );
  }

  // ---- MENU BUTTON (inside App, now it can use state) ----
  const menuButton = () => (
    <TouchableOpacity onPress={() => setMenuVisible(!menuVisible)}>
      {/* <Ionicons name="ellipsis-vertical" size={22} color="#fff" /> */}
    </TouchableOpacity>
  );

  return (
    <NavigationContainer
      onStateChange={(state) => {
        const routeName = state?.routes[state.index].name;
        if (routeName) {
          setCurrentRouteName(routeName);
        }
      }}
    >
      <View style={{ flex: 1 }}>
        <Stack.Navigator screenOptions={{
          headerTintColor: theme.text,
          headerStyle: { backgroundColor: theme.surface },
          headerShadowVisible: false, // Optional for cleaner look, but let's keep it simple.
          contentStyle: { backgroundColor: theme.background }
        }}>

          <Stack.Screen
            name="SplashScreen"
            component={SplashScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="Home"
            component={Home}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="GroupDetails"
            component={GroupDetails}
            options={{ headerShown: false }}
          />

          {/* <Stack.Screen
          name="SampleScreen"
          component={SampleScreen}
          options={({ navigation }) => ({
            headerTitle: '',
            headerStyle: { backgroundColor: theme.primary }
          })}
        /> */}

          <Stack.Screen
            name="Analytics"
            component={Analytics}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="Settings"
            component={Settings}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="JoinGroup"
            component={JoinGroup}
            options={{
              headerTitle: '',
              headerRight: () => (
                <TouchableOpacity><Text style={{ color: '#fff' }}>Join</Text></TouchableOpacity>
              ),
              headerStyle: { backgroundColor: theme.primary }
            }}
          />

          <Stack.Screen
            name="CreateGroup"
            component={CreateGroup}
            options={({ navigation }) => ({
              headerTitle: '',
              headerStyle: { backgroundColor: theme.primary }
            })}
          />

          <Stack.Screen
            name="AddPerson"
            component={AddPerson}
            options={({ navigation }) => ({
              headerTitle: '',
              headerStyle: { backgroundColor: theme.primary }
            })}
          />
          <Stack.Screen
            name="CountriesCurrencies"
            component={CountriesCurrencies}
            options={{
              headerTitle: '',
              headerRight: menuButton,
              headerStyle: { backgroundColor: theme.primary }
            }}
          />

          <Stack.Screen
            name="AddExpense"
            component={AddExpense}
            options={{
              headerShadowVisible: false,
              headerStyle: { backgroundColor: theme.primary },
            }}
          />
          <Stack.Screen
            name="NewPayment"
            component={NewPayment}
            options={{
              headerShadowVisible: false,
              headerStyle: { backgroundColor: theme.primary },
            }}
          />

          <Stack.Screen
            name="NewPerson"
            component={NewPerson}
            options={{
              headerShadowVisible: false,
              headerStyle: { backgroundColor: theme.primary },
            }}
          />

          <Stack.Screen name="RootDrawer" component={RootNavigator}
            options={{ headerShown: false }}
          />

        </Stack.Navigator>

        {/* Persistent Bottom Navigation conditionally rendered */}
        {['Home', 'Analytics', 'Settings'].includes(currentRouteName) && (
          <BottomNavigation activeTab={currentRouteName as 'Home' | 'Analytics' | 'Settings'} />
        )}

        {/* ---- DROPDOWN MENU (shows when icon is clicked) ---- */}
        {
          menuVisible && (
            <View style={styles.overlay} pointerEvents="box-none">
              <View style={[styles.menuBox, { backgroundColor: theme.surface }]}>
                <TouchableOpacity style={styles.menuItem}>
                  <Text style={[styles.menuText, { color: theme.text }]}>Show Rates</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.menuItem}>
                  <Text style={[styles.menuText, { color: theme.text }]}>Update Rates</Text>
                </TouchableOpacity>
              </View>
            </View>
          )
        }
      </View>
    </NavigationContainer >
  );
};

const App = () => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <AppContent />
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
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    paddingHorizontal: 32,
  }
});

import { Animated, Image, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import React, { useLayoutEffect } from 'react'
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import TestingTopMenu from './TestingTopMenu';
import { useNavigation } from '@react-navigation/native';
import Payment from '../assets/icons/Payment.tsx';
import Person from '../assets/icons/Person.tsx';
import Expense from '../assets/icons/Expense.tsx';
const Tab = createMaterialTopTabNavigator();
const Dashboard = () => {
  const [fabOpen, setFabOpen] = React.useState(false);
  const slideFab = React.useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();

  const handleToggleFab = () => {
    setFabOpen((curr) => !curr);

    Animated.timing(slideFab, {
      toValue: fabOpen ? 0 : 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }
  const translateY = slideFab.interpolate({
    inputRange: [0, 1],
    outputRange: [150, -20], // start below FAB → stop above it
  });
  const handleOverlayPress = () => {
    if (fabOpen) {
      setFabOpen(false);  // Close the menu
      Animated.timing(slideFab, {
        toValue: 0, // Reset to original position
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  };
  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: !fabOpen });
  }, [fabOpen]);

  const handleNavigate = (screen: String) => {
    navigation.navigate(screen as never);
  }


  return (
    <>
      <TestingTopMenu />
      {/* SLIDING MENU */}
      {fabOpen ?
        <TouchableWithoutFeedback onPress={handleOverlayPress}>
          <View style={styles.overlay} pointerEvents='auto'>
            <Animated.View style={[styles.menuContainer, { opacity: slideFab }, { transform: [{ translateY }] }]}>
              <TouchableOpacity style={styles.menuItem} onPress={() => handleNavigate("AddExpense")}>
                <View>
                  <Text style={styles.menuText}>New expense</Text>
                  <Text style={styles.menuDesc}>A purchase made for the group</Text>
                </View>
                <View style={styles.bi}>
                  <Expense />
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={() => handleNavigate("NewPayment")}>
                <View>
                  <Text style={styles.menuText}>New payment</Text>
                  <Text style={styles.menuDesc}>A payment within the group</Text>
                </View>
                <View style={styles.bi}>
                  <Payment />
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={()=>handleNavigate("NewPerson")}>
                <View>
                  <Text style={styles.menuText}>New person</Text>
                  <Text style={styles.menuDesc}>Somebody to split costs with</Text>
                </View>
                <View style={styles.bi}>
                  <Person />
                </View>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </TouchableWithoutFeedback>
        :
        null
      }

      {/* FLOATING BUTTON */}
      <TouchableOpacity style={styles.fabButton} onPress={handleToggleFab}>
        <Text style={{ color: "#fff", fontSize: 28 }}>+</Text>
      </TouchableOpacity>

    </>
  )
}


export default Dashboard

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%'
  },
  bottomHeader: {
    width: '100%',
    height: 80,
    backgroundColor: '#2f60aaff',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryButton: {
    backgroundColor: '#3a78d4f5',
    padding: 15,
    boxSizing: 'border-box',
    borderRadius: 17,
  },
  highlight: {
    width: 100,
    height: 45,
    backgroundColor: '#3a78d4',
    borderRadius: 20,
    position: 'absolute',
    left: 70,   // offset to center tabs (same as tabWidth * -1)
  },
  tabButton: {
    width: 120,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10, // keeps text above sliding highlight
  },
  btnText: {
    fontSize: 15,
    color: '#fff',
  },
  participantsView: {
    width: '100%',
    height: 'auto',
    padding: 15,
    backgroundColor: '#fff',
    flexDirection: 'column',
    marginVertical: 15
  },
  participant: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#e3e3e3',
    paddingBottom: 12
  },
  participantText: {
    color: '#000',
    fontWeight: 700,
    fontSize: 15,
  },
  otherOptions: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionButton: {
    width: 100,
    padding: 14,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginVertical: 5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  optionText: {
    color: '#2f60aaff',
    fontWeight: 700,
    textAlign: 'center',
    fontSize: 16
  },

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    zIndex: 9,
  },

  menuContainer: {
    position: "absolute",
    bottom: 80,
    right: 10,
    width: 270,
    borderRadius: 8,
    zIndex: 20,   // <<< Ensures menu is above overlay
  },
  fabButton: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 55,
    height: 55,
    backgroundColor: "#27b40b",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 10,
    zIndex: 25,
  },


  menuItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 15,
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  menuText: {
    fontSize: 17,
    color: "#000",
    fontWeight: 700
  },
  menuDesc: {
    fontSize: 12,
    color: '#505050ff'
  },
  bi: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 50,
    height: 50,
    borderRadius: 50,
    backgroundColor: '#fff',
    elevation: 10,
  }

})
import { createDrawerNavigator } from "@react-navigation/drawer";
import Dashboard from "../screens/Dashboard";
import { Text, TouchableOpacity, View, StyleSheet, Animated, TouchableWithoutFeedback } from "react-native";
import React from "react";
import MyIcon from "../assets/icons/ellipsis-vertical";
import EditTitle from "../Modals/EditTitle";
import { useNavigation } from "@react-navigation/native";
import CustomDrawerComponent from "./CustomDrawerComponent";
import { selectActiveGroup } from "../slices/GroupSlice";
import { useSelector } from "react-redux";
const Drawer = createDrawerNavigator();

export default function RootNavigator() {
  const navigation = useNavigation();
  const [menuVisible, setMenuVisible] = React.useState(false);
  const [modalVisible, setModalVisible] = React.useState(false);
  const menuAnim = React.useRef(new Animated.Value(-200)).current;
  const activeGroup = useSelector(selectActiveGroup);
  const menuButton = () => (
    <TouchableOpacity
      style={{ marginRight: 10 }}
      activeOpacity={1}
      onPress={() => toggleMenu()}
    >
      <MyIcon />
    </TouchableOpacity>
  );

  const handleOverlayPress = () => {
    if (menuVisible) {
      toggleMenu();
    }
  };
  const toggleMenu = (callback?: () => void) => {
    const toValue = menuVisible ? 200 : 0;

    Animated.timing(menuAnim, {
      toValue,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setMenuVisible(prev => !prev);
      if (callback) callback();
    });
  };


  const handleToggleModal = () => {
    setModalVisible(prev => !prev);
  }

  return (
    <>
      <Drawer.Navigator
        drawerContent={(props) => <CustomDrawerComponent {...props} />}
        screenOptions={{
          drawerStyle: { backgroundColor: 'transparent', width: '70%' },
          headerStyle: { backgroundColor: '#2f60aa', height: 40 },
          headerTintColor: '#fff',
        }}
      >

        <Drawer.Screen
          name="Dashboard"
          component={Dashboard}
          options={({ navigation }) => ({
            headerTitle: activeGroup?.title,
            headerTitleAlign: "center",

            headerLeft: () => (
              <TouchableOpacity onPress={() => navigation.openDrawer()}>
                <Text style={{ color: "#fff", fontSize: 35, marginLeft: 12 }}>≡</Text>
              </TouchableOpacity>
            ),
            headerShadowVisible: false,
            headerRight: menuButton,
          })}
        />

      </Drawer.Navigator>

      {/* THE MENU OVERLAY */}
      {menuVisible && (
        <TouchableWithoutFeedback onPress={handleOverlayPress}>
          <View style={styles.overlay} pointerEvents="auto">
            <Animated.View
              style={[styles.menuBox, { transform: [{ translateX: menuAnim }] }]}
            >
              <TouchableOpacity style={styles.menuItem} onPress={() => toggleMenu()}>
                <Text style={styles.menuText}>Total expenditure</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={() => toggleMenu()}>
                <Text style={styles.menuText}>Add group photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={() => {
                toggleMenu();
                handleToggleModal();
              }} >
                <Text style={styles.menuText}>Change name</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={() => {
                toggleMenu(() => navigation.navigate("CountriesCurrencies"))
              }}>
                <Text style={styles.menuText}>Change currency</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={() => toggleMenu()}>
                <Text style={styles.menuText}>Leave group</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </TouchableWithoutFeedback >
      )
      }
      <EditTitle visible={modalVisible} onClose={handleToggleModal} />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    width: "100%",
    height: "100%",
  },
  menuBox: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: '#fff',
    borderRadius: 2,
    width: 180,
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

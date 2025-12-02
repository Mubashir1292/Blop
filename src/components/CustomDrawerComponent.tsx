import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import Pencil from '../assets/icons/Pencil'
import Information from '../assets/icons/Information'
import Feedback from '../assets/icons/Feedback'
import { selectAllGroups, selectActiveGroupId, setActiveGroup } from '../slices/GroupSlice'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigation } from '@react-navigation/native'
import GroupChoice from '../Modals/GroupChoice'
// import { ToastAndroid } from 'react-native'
const CustomDrawerComponent = (props: any) => {
    const groups = useSelector(selectAllGroups);
    const activeGroupId = useSelector(selectActiveGroupId);
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const [groupChoiceModal, setGroupChoiceModal] = React.useState(false);

    const handleGroupPress = (group: any) => {
        dispatch(setActiveGroup(group.id));
        navigation.navigate('RootDrawer' as never);
        props.navigation.closeDrawer();
    };

    return (
        <View style={{ flex: 1, backgroundColor: "#fff" }}>
            <View style={{ backgroundColor: "#2f60aa", paddingBottom: 20 }}>
                {/* Drawer Header */}
                <View style={styles.drawerHeader}>
                    <Text style={styles.drawerTitle}>Groups</Text>
                    <Pencil style={styles.drawerEdit} />
                </View>

                {/* Group List */}
                <View style={styles.groupList}>
                    {groups && groups.map((group: any, index: Number) => {
                        const isActive = group.id === activeGroupId;
                        return (
                            <TouchableOpacity
                                style={[styles.groupItem, { backgroundColor: isActive ? '#fff' : '#2f60aa' }]}
                                key={group.id}
                                onPress={() => handleGroupPress(group)}
                            >
                                <Text style={[styles.groupText, { color: isActive ? '#000' : '#fff' }]}>{group.title}</Text>
                            </TouchableOpacity>
                        )
                    })}
                </View>
            </View>
            {/* Add Group Button */}
            <TouchableOpacity style={styles.addGroupBtn} onPress={() => { setGroupChoiceModal(true) }}>
                <Text style={styles.plusIcon}>+</Text>
            </TouchableOpacity>
            {/* Bottom Links */}
            <View style={styles.bottomLinks}>
                <TouchableOpacity style={styles.bottomLinkBox}>
                    <Feedback />
                    <Text style={styles.linkText}>Feedback</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.bottomLinkBox}>
                    <Information />
                    <Text style={styles.linkText}>About Blop</Text>
                </TouchableOpacity>
            </View>
            <GroupChoice visible={groupChoiceModal} onClose={() => setGroupChoiceModal(false)} />
        </View >
    )
}

export default CustomDrawerComponent

const styles = StyleSheet.create({
    drawerHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#ffffff55",
    },
    drawerTitle: {
        color: "#fff",
        fontSize: 20,
        fontWeight: "700",
    },
    drawerEdit: {
        color: "#fff",
    },

    groupList: {
        paddingVertical: 10,
        paddingHorizontal: 10,
    },
    groupItem: {
        paddingVertical: 12,
        paddingHorizontal: 13,
        borderRadius: 8,
        marginBottom: 5,
    },
    groupText: {
        color: "#000",
        fontSize: 16,
    },

    addGroupBtn: {
        width: 50,
        height: 50,
        backgroundColor: "#fff",
        borderRadius: 50,
        justifyContent: "center",
        alignItems: "center",
        alignSelf: "flex-end",
        zIndex: 10,
        marginTop: -25,
        marginRight: 10,
        elevation: 15,
        shadowColor: '#000',
        shadowOpacity: 2,
        shadowRadius: 15,
        shadowOffset: { width: 4, height: 16 },

        // marginVertical: 20,
    },
    plusIcon: {
        color: "#2f60aa",
        fontSize: 30,
        fontWeight: 400,
    },
    bottomLinkBox: {
        flexDirection: 'row',
        alignSelf: 'flex-start',
        alignItems: 'center',
    },
    bottomLinks: {
        gap: 15,
        padding: 0,
    },
    linkText: {
        color: "#000",
        fontSize: 16,
        marginLeft: 10
    }

})

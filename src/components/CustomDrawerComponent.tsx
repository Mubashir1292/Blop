import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import Pencil from '../assets/icons/Pencil'
import Information from '../assets/icons/Information'
import Feedback from '../assets/icons/Feedback'

const CustomDrawerComponent = (props: any) => {
    return (
        <View style={{ flex: 1, backgroundColor: "#fff" }}>
            <View style={{ backgroundColor: "#2f60aa" }}>
                {/* Drawer Header */}
                <View style={styles.drawerHeader}>
                    <Text style={styles.drawerTitle}>Groups</Text>
                    <Pencil style={styles.drawerEdit} />
                </View>

                {/* Group List */}
                <View style={styles.groupList}>
                    {/* Example Groups */}
                    <TouchableOpacity style={styles.groupItem}>
                        <Text style={styles.groupText}>Trip Friends</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.groupItem}>
                        <Text style={styles.groupText}>Office Team</Text>
                    </TouchableOpacity>
                </View>
            </View>
            {/* Add Group Button */}
            <TouchableOpacity style={styles.addGroupBtn}>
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

        </View>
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
        backgroundColor: "#ffffff22",
    },
    groupText: {
        color: "#fff",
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
        marginTop: -24,
        marginRight: 10,
        elevation: 12,
        shadowColor: '#000',
        shadowOpacity: 1,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },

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

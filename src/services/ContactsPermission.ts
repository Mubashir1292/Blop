import { PermissionsAndroid } from "react-native";
import Contacts from 'react-native-contacts';
async function requestContactPermission() {
    try {
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
        console.error(error);
        return false;
    }
}
export default async function getContacts() {
    try {
        const permission = await requestContactPermission();
        console.log("perission", permission);
        if (!permission) return;
        const contacts = await Contacts.getAllWithoutPhotos();
        return contacts.map(c => (c && c.displayName?.toLowerCase()));
    } catch (error) {
        console.error(error);
    }
}

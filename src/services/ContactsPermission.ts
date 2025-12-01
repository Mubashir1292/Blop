import { PermissionsAndroid, Platform, Alert, Linking } from "react-native";
import Contacts from 'react-native-contacts';

/**
 * Check permission status WITHOUT showing any dialog/alert
 * Returns true if already granted, false otherwise
 */
export async function checkContactsPermissionStatus() {
    try {
        if (Platform.OS !== "android") return true;

        const readContactsGranted = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.READ_CONTACTS
        );
        console.log("Contacts permission status:", readContactsGranted);
        return readContactsGranted;
    } catch (error) {
        console.error("Permission check error:", error);
        return false;
    }
}

/**
 * Request permission from user (shows the Android permission dialog)
 * Should only be called when user explicitly wants to access contacts
 */
export async function requestContactsPermission() {
    try {
        if (Platform.OS !== "android") return true;

        const permissions = [
            PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
        ];

        const granted = await PermissionsAndroid.requestMultiple(permissions);

        const readContactsPermission = granted[PermissionsAndroid.PERMISSIONS.READ_CONTACTS];

        const isGranted =
            readContactsPermission === PermissionsAndroid.RESULTS.GRANTED 
        console.log("Contacts permission requested. Result:", isGranted);

        if (!isGranted && readContactsPermission === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
            Alert.alert(
                "Permission Required",
                "Contacts access is permanently denied. Please enable it in app settings.",
                [
                    { text: "Open Settings", onPress: () => Linking.openSettings() },
                    { text: "Cancel" }
                ]
            );
        }

        return isGranted;
    } catch (err) {
        console.warn("Permission request error:", err);
        return false;
    }
}

/**
 * Fetch contacts from device (assumes permission is already granted)
 */
export async function fetchContactsList() {
    try {
        const contacts = await Contacts.getAllWithoutPhotos();
        console.log("Contacts fetched successfully:", contacts.length);

        const contactNames = contacts
            .map(c => c && c.displayName?.toLowerCase())
            .filter(Boolean);

        return contactNames;
    } catch (error) {
        console.error("Get contacts error:", error);
        return null;
    }
}

/**
 * Default export: Fetch contacts with permission check
 * This requests permission if not already granted
 */
export default async function getContacts() {
    try {
        // First check if permission is already granted
        const hasPermission = await checkContactsPermissionStatus();
        console.log("Has permission on getContacts call:", hasPermission);

        if (!hasPermission) {
            // If not granted, request it
            const requested = await requestContactsPermission();
            if (!requested) {
                console.log("Permission not granted by user");
                return null;
            }
        }

        // Permission is now granted, fetch contacts
        return await fetchContactsList();
    } catch (error) {
        console.error("Get contacts error:", error);
        return null;
    }
}

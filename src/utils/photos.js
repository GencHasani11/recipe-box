// Device feature: camera and photo library through expo-image-picker.
// Photos the picker returns live in a cache folder the system may clear,
// so we copy them into the app's document folder before saving the recipe.
import { Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { File, Directory, Paths } from 'expo-file-system';

const PICKER_OPTIONS = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [4, 3],
  quality: 0.7,
};

export async function takePhoto() {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('Camera access needed', 'Allow camera access in Settings to take a photo of your dish.');
    return null;
  }
  const result = await ImagePicker.launchCameraAsync(PICKER_OPTIONS);
  return result.canceled ? null : result.assets[0].uri;
}

export async function pickPhoto() {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('Photo access needed', 'Allow photo access in Settings to choose a picture of your dish.');
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
  return result.canceled ? null : result.assets[0].uri;
}

// Copies a picked photo into <documents>/photos and returns the new uri.
// Falls back to the original uri if copying is not possible (e.g. on web).
export async function keepPhoto(uri) {
  if (!uri || Platform.OS === 'web') return uri;
  try {
    const folder = new Directory(Paths.document, 'photos');
    folder.create({ intermediates: true, idempotent: true });
    const source = new File(uri);
    if (source.uri.startsWith(folder.uri)) return uri; // already kept
    const extension = source.name.includes('.') ? source.name.split('.').pop() : 'jpg';
    const target = new File(folder, `dish-${Date.now()}.${extension}`);
    await source.copy(target);
    return target.uri;
  } catch (error) {
    console.warn('Could not copy photo, using original', error);
    return uri;
  }
}

// Removes a photo the app copied earlier. Ignores anything outside our folder.
export function deletePhoto(uri) {
  if (!uri || Platform.OS === 'web') return;
  try {
    const folder = new Directory(Paths.document, 'photos');
    if (!uri.startsWith(folder.uri)) return;
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch (error) {
    console.warn('Could not delete photo', error);
  }
}

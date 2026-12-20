// Reads and writes the user's saved recipes on the phone with AsyncStorage.
// The whole list is stored as one JSON string under a single key.
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@recipe-box/saved-recipes/v1';

export async function loadSavedRecipes() {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    const list = json ? JSON.parse(json) : [];
    return Array.isArray(list) ? list : [];
  } catch (error) {
    console.warn('Could not read saved recipes', error);
    return [];
  }
}

export async function writeSavedRecipes(list) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (error) {
    console.warn('Could not save recipes', error);
  }
}

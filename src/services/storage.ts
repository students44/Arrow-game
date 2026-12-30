import AsyncStorage from '@react-native-async-storage/async-storage';
import { decode, encode, defaults } from '../store/profile';
import type { Profile } from '../types/game';
export const KEY = 'arrow-escape:v1';
export async function load() {
  try {
    return decode(await AsyncStorage.getItem(KEY));
  } catch {
    return defaults();
  }
}
let writes = Promise.resolve();
export function save(profile: Profile) {
  const value = encode(profile);
  writes = writes
    .then(() => AsyncStorage.setItem(KEY, value))
    .catch(() => {
      console.warn('Arrow Escape could not save progress');
    });
  return writes;
}

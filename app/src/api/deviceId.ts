import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";

const STORAGE_KEY = "yumfit.device_id";

let cachedId: string | null = null;

export async function getDeviceId(): Promise<string> {
  if (cachedId) return cachedId;

  const existing = await AsyncStorage.getItem(STORAGE_KEY);
  if (existing) {
    cachedId = existing;
    return existing;
  }

  const generated = Crypto.randomUUID();
  await AsyncStorage.setItem(STORAGE_KEY, generated);
  cachedId = generated;
  return generated;
}

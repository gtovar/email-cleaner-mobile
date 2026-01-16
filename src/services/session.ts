import * as SecureStore from "expo-secure-store";

const SESSION_TOKEN_KEY = "session_token";

export const storeSessionToken = async (token: string) => {
  await SecureStore.setItemAsync(SESSION_TOKEN_KEY, token);
};

export const getSessionToken = async () => {
  return SecureStore.getItemAsync(SESSION_TOKEN_KEY);
};

export const clearSessionToken = async () => {
  await SecureStore.deleteItemAsync(SESSION_TOKEN_KEY);
};

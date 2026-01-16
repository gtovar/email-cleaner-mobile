import { useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { AUTH_REDIRECT_URI, GOOGLE_MOBILE_CLIENT_ID } from "../config/env";
import PrimaryButton from "../components/PrimaryButton";
import { exchangeGoogleCode } from "../services/api";
import { storeSessionToken } from "../services/session";

type LoginScreenProps = {
  onAuthenticated: () => void;
};

const LoginScreen = ({ onAuthenticated }: LoginScreenProps) => {
  const [error, setError] = useState<string | null>(null);
  const isExchangingRef = useRef(false);
  const redirectUri = useMemo(() => AUTH_REDIRECT_URI, []);

  WebBrowser.maybeCompleteAuthSession();

  const discovery = AuthSession.useAutoDiscovery("https://accounts.google.com");
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: GOOGLE_MOBILE_CLIENT_ID,
      scopes: ["openid", "email", "https://www.googleapis.com/auth/gmail.readonly"],
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
      usePKCE: true,
    },
    discovery
  );

  useEffect(() => {
    const handleResponse = async () => {
      if (response?.type === "success") {
        try {
          if (isExchangingRef.current) {
            return;
          }
          isExchangingRef.current = true;
          const code = response.params.code;
          if (!code || !request?.codeVerifier) {
            throw new Error("Missing auth code or code verifier.");
          }
          const result = await exchangeGoogleCode({
            code,
            code_verifier: request.codeVerifier,
            redirect_uri: redirectUri,
          });
          await storeSessionToken(result.session_token);
          onAuthenticated();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Login failed.");
        } finally {
          isExchangingRef.current = false;
        }
      } else if (response?.type === "error") {
        setError("OAuth failed. Please try again.");
      }
    };

    handleResponse();
  }, [response, redirectUri, request?.codeVerifier]);

  const handleLogin = () => {
    setError(null);
    promptAsync();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Email Cleaner</Text>
      <Text style={styles.subtitle}>Sign in with Gmail to continue.</Text>
      <PrimaryButton
        label="Continue with Google"
        onPress={handleLogin}
        disabled={!request}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Text style={styles.hint}>
        This opens the browser for OAuth. Return to the app after completing login.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#334155",
    marginBottom: 24,
  },
  hint: {
    marginTop: 16,
    fontSize: 12,
    color: "#64748b",
  },
  error: {
    marginTop: 12,
    color: "#b91c1c",
    fontSize: 12,
  },
});

export default LoginScreen;

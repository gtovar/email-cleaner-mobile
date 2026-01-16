import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import PrimaryButton from "../components/PrimaryButton";
import { getHistory, HistoryItem } from "../services/api";

type Status = "idle" | "loading" | "error" | "success";

type HistoryScreenProps = {
  onBack: () => void;
};

const HistoryScreen = ({ onBack }: HistoryScreenProps) => {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const loadHistory = async () => {
    try {
      setStatus("loading");
      setError(null);
      const data = await getHistory(1, 25);
      setItems(data);
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
      setStatus("error");
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <PrimaryButton label="Back" onPress={onBack} />
      </View>

      {status === "loading" && <ActivityIndicator size="large" color="#0f172a" />}
      {status === "error" && <Text style={styles.errorText}>{error}</Text>}

      <FlatList
        data={items}
        keyExtractor={(item) => `${item.emailId}-${item.timestamp}`}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.subject}>{item.emailId}</Text>
            <Text style={styles.meta}>Action: {item.action}</Text>
            <Text style={styles.meta}>When: {item.timestamp}</Text>
          </View>
        )}
        ListEmptyComponent={
          status === "success" ? (
            <Text style={styles.emptyText}>No history yet.</Text>
          ) : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    paddingTop: 52,
    paddingHorizontal: 24,
    paddingBottom: 16,
    backgroundColor: "#e2e8f0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0f172a",
  },
  listContent: {
    padding: 24,
    gap: 16,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#0f172a",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  subject: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0f172a",
  },
  meta: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 4,
  },
  emptyText: {
    textAlign: "center",
    color: "#64748b",
  },
  errorText: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    color: "#b91c1c",
  },
});

export default HistoryScreen;

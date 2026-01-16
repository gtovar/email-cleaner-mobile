import { useEffect, useMemo, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import PrimaryButton from "../components/PrimaryButton";
import {
  confirmAction,
  EmailItem,
  getSuggestions,
  getSummary,
  SummaryResponse,
} from "../services/api";
import { clearSessionToken } from "../services/session";

type Period = "daily" | "weekly";

type Status = "idle" | "loading" | "error" | "success";

type DashboardScreenProps = {
  onLogout: () => void;
};

type DashboardNavigation = NativeStackNavigationProp<{
  History: undefined;
}>;

const DashboardScreen = ({ onLogout }: DashboardScreenProps) => {
  const navigation = useNavigation<DashboardNavigation>();
  const [period, setPeriod] = useState<Period>("daily");
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [emails, setEmails] = useState<EmailItem[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setStatus("loading");
      setError(null);
      const [summaryResponse, suggestionResponse] = await Promise.all([
        getSummary(period),
        getSuggestions(),
      ]);
      setSummary(summaryResponse);
      setEmails(suggestionResponse);
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
      setStatus("error");
    }
  };

  useEffect(() => {
    loadData();
  }, [period]);

  const summaryLabel = useMemo(() => {
    if (!summary) {
      return "No summary data";
    }
    const total = summary.totalSuggestions ?? 0;
    const confirmed = summary.totalConfirmed ?? 0;
    const events = summary.totalEvents ?? 0;
    return `Suggestions: ${total} · Confirmed: ${confirmed} · Events: ${events}`;
  }, [summary]);

  const breakdownLabel = useMemo(() => {
    if (!summary) {
      return null;
    }
    const parts: string[] = [];
    const suggested = summary.suggestedActions || {};
    const confirmed = summary.confirmedActions || {};
    const classifications = summary.classifications || {};

    if (Object.keys(suggested).length) {
      parts.push(
        `Suggested: ${Object.entries(suggested)
          .map(([key, value]) => `${key} ${value}`)
          .join(", ")}`
      );
    }
    if (Object.keys(confirmed).length) {
      parts.push(
        `Confirmed: ${Object.entries(confirmed)
          .map(([key, value]) => `${key} ${value}`)
          .join(", ")}`
      );
    }
    if (Object.keys(classifications).length) {
      parts.push(
        `Classes: ${Object.entries(classifications)
          .map(([key, value]) => `${key} ${value}`)
          .join(", ")}`
      );
    }

    return parts.join(" · ");
  }, [summary]);

  const handleConfirm = async (emailId: string, action: string) => {
    await confirmAction({ emailIds: [emailId], action });
    setEmails((prev) => prev.filter((email) => email.id !== emailId));
  };

  const handleLogout = async () => {
    await clearSessionToken();
    onLogout();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Dashboard</Text>
          <View style={styles.headerActions}>
            <PrimaryButton label="History" onPress={() => navigation.navigate("History")} />
            <PrimaryButton label="Logout" onPress={handleLogout} />
          </View>
        </View>
        <View style={styles.toggleRow}>
          <PrimaryButton
            label="Daily"
            onPress={() => setPeriod("daily")}
            disabled={period === "daily"}
          />
          <PrimaryButton
            label="Weekly"
            onPress={() => setPeriod("weekly")}
            disabled={period === "weekly"}
          />
        </View>
        <Text style={styles.summaryText}>{summaryLabel}</Text>
        {breakdownLabel ? (
          <Text style={styles.breakdownText}>{breakdownLabel}</Text>
        ) : null}
      </View>

      {status === "loading" && <ActivityIndicator size="large" color="#0f172a" />}
      {status === "error" && <Text style={styles.errorText}>{error}</Text>}

      <FlatList
        data={emails}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.subject}>{item.subject ?? "(No subject)"}</Text>
            <Text style={styles.meta}>{item.from ?? "Unknown sender"}</Text>
            <Text style={styles.snippet}>{item.snippet ?? ""}</Text>
            <View style={styles.actionsRow}>
              <PrimaryButton
                label="Accept"
                onPress={() => handleConfirm(item.id, "accept")}
              />
              <PrimaryButton
                label="Reject"
                onPress={() => handleConfirm(item.id, "reject")}
              />
            </View>
          </View>
        )}
        ListEmptyComponent={
          status === "success" ? (
            <Text style={styles.emptyText}>No suggestions yet.</Text>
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
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 12,
  },
  toggleRow: {
    flexDirection: "row",
    gap: 12,
  },
  summaryText: {
    marginTop: 12,
    fontSize: 14,
    color: "#334155",
  },
  breakdownText: {
    marginTop: 6,
    fontSize: 12,
    color: "#475569",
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
    fontSize: 16,
    fontWeight: "600",
    color: "#0f172a",
  },
  meta: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 4,
  },
  snippet: {
    fontSize: 13,
    color: "#475569",
    marginTop: 8,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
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

export default DashboardScreen;

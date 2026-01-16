import { API_BASE_URL, API_ORIGIN } from "../config/env";
import { getSessionToken } from "./session";

export type Suggestion = {
  action: string;
  classification?: string;
  confidence_score?: number;
};

export type EmailItem = {
  id: string;
  from?: string;
  subject?: string;
  date?: string;
  snippet?: string;
  suggestions?: Suggestion[];
};

export type SummaryResponse = {
  period: "daily" | "weekly";
  totalSuggestions: number;
  totalConfirmed: number;
  totalEvents: number;
  suggestedActions?: Record<string, number>;
  confirmedActions?: Record<string, number>;
  classifications?: Record<string, number>;
  windowStart?: string;
  windowEnd?: string;
};

export type HistoryItem = {
  emailId: string;
  action: string;
  timestamp: string;
  details?: Record<string, unknown>;
};

const DEFAULT_TIMEOUT_MS = 10000;

const withTimeout = async <T>(promise: Promise<T>, timeoutMs: number) => {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error("Request timeout")), timeoutMs);
  });
  const result = await Promise.race([promise, timeout]);
  if (timeoutId) {
    clearTimeout(timeoutId);
  }
  return result;
};

const request = async <T>(path: string, options: RequestInit = {}) => {
  const sessionToken = await getSessionToken();
  const authHeader = sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {};
  const response = await withTimeout(
    fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...authHeader,
        ...(options.headers || {}),
      },
    }),
    DEFAULT_TIMEOUT_MS
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
};

export const getSuggestions = async (): Promise<EmailItem[]> => {
  const response = await request<{ emails?: EmailItem[] }>("/suggestions");
  return Array.isArray(response.emails) ? response.emails : [];
};

export const getSummary = async (
  period: "daily" | "weekly"
): Promise<SummaryResponse> => {
  return request<SummaryResponse>(`/notifications/summary?period=${period}`);
};

export const confirmAction = async (payload: {
  emailIds: string[];
  action: string;
}) => {
  return request<{ ok: boolean }>("/notifications/confirm", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

export const exchangeGoogleCode = async (payload: {
  code: string;
  code_verifier: string;
  redirect_uri: string;
}) => {
  const response = await withTimeout(
    fetch(`${API_ORIGIN}/auth/google/mobile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
    DEFAULT_TIMEOUT_MS
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Auth exchange failed: ${response.status}`);
  }

  return (await response.json()) as {
    session_token: string;
    expires_in: number;
    email: string;
  };
};

export const getHistory = async (
  page = 1,
  perPage = 20
): Promise<HistoryItem[]> => {
  const response = await request<{ data?: HistoryItem[] }>(
    `/notifications/history?page=${page}&perPage=${perPage}`
  );
  return Array.isArray(response.data) ? response.data : [];
};

/**
 * SOS History Screen
 * - Displays a timeline of past SOS events
 * - Each entry shows date, time, risk score, and simulated location
 * - Has a clear all button
 */
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  useColorScheme,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useApp, SOSEvent } from "@/contexts/AppContext";

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(isoString: string): { date: string; time: string } {
  const d = new Date(isoString);
  const date = d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const time = d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return { date, time };
}

function getRiskLevel(score: number) {
  if (score <= 3) return { label: "Low", color: "#2E7D32", bg: "#E8F5E9", darkBg: "#1B3A1C" };
  if (score <= 6) return { label: "Medium", color: "#F57F17", bg: "#FFF8E1", darkBg: "#3A2800" };
  return { label: "High", color: "#C62828", bg: "#FFEBEE", darkBg: "#3A1010" };
}

// ── Event Card ────────────────────────────────────────────────────────────────
function SOSEventCard({ event, isDark }: { event: SOSEvent; isDark: boolean }) {
  const C = isDark ? Colors.dark : Colors.light;
  const { date, time } = formatDate(event.date);
  const risk = getRiskLevel(event.riskScore);

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
      {/* Left: timeline dot + line */}
      <View style={styles.timelineCol}>
        <View style={[styles.timelineDot, { backgroundColor: risk.color }]} />
        <View style={[styles.timelineLine, { backgroundColor: C.border }]} />
      </View>

      {/* Right: content */}
      <View style={styles.cardContent}>
        {/* Date / time row */}
        <View style={styles.dateRow}>
          <View style={styles.dateBlock}>
            <Ionicons name="calendar-outline" size={13} color={C.textMuted} />
            <Text style={[styles.dateText, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
              {date}
            </Text>
          </View>
          <View style={styles.dateBlock}>
            <Ionicons name="time-outline" size={13} color={C.textMuted} />
            <Text style={[styles.dateText, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
              {time}
            </Text>
          </View>
        </View>

        {/* Location */}
        <View style={styles.locationRow}>
          <Ionicons name="location" size={15} color={C.primary} />
          <Text style={[styles.locationText, { color: C.text, fontFamily: "Poppins_500Medium" }]}>
            {event.location}
          </Text>
        </View>

        {/* Coordinates */}
        <Text style={[styles.coordText, { color: C.textMuted, fontFamily: "Poppins_400Regular" }]}>
          {event.latitude}, {event.longitude}
        </Text>

        {/* Risk badge */}
        <View style={[styles.riskBadge, { backgroundColor: isDark ? risk.darkBg : risk.bg }]}>
          <Text style={[styles.riskBadgeLabel, { color: risk.color, fontFamily: "Poppins_400Regular" }]}>
            Risk Score
          </Text>
          <Text style={[styles.riskBadgeScore, { color: risk.color, fontFamily: "Poppins_700Bold" }]}>
            {event.riskScore.toFixed(1)}
          </Text>
          <Text style={[styles.riskBadgeDen, { color: risk.color, fontFamily: "Poppins_400Regular" }]}>
            /10
          </Text>
          <View style={[styles.riskLevel, { backgroundColor: risk.color }]}>
            <Text style={[styles.riskLevelText, { fontFamily: "Poppins_600SemiBold" }]}>
              {risk.label}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

// ── Stats Strip ───────────────────────────────────────────────────────────────
function StatsStrip({ events, isDark }: { events: SOSEvent[]; isDark: boolean }) {
  const C = isDark ? Colors.dark : Colors.light;
  if (events.length === 0) return null;

  const avgRisk = events.reduce((sum, e) => sum + e.riskScore, 0) / events.length;
  const highRisk = events.filter((e) => e.riskScore > 6).length;

  return (
    <View style={[styles.statsStrip, { backgroundColor: C.surface, borderColor: C.border }]}>
      <View style={styles.statItem}>
        <Text style={[styles.statNum, { color: C.primary, fontFamily: "Poppins_700Bold" }]}>
          {events.length}
        </Text>
        <Text style={[styles.statLabel, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
          Total
        </Text>
      </View>
      <View style={[styles.statDivider, { backgroundColor: C.border }]} />
      <View style={styles.statItem}>
        <Text style={[styles.statNum, { color: "#F57F17", fontFamily: "Poppins_700Bold" }]}>
          {avgRisk.toFixed(1)}
        </Text>
        <Text style={[styles.statLabel, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
          Avg Risk
        </Text>
      </View>
      <View style={[styles.statDivider, { backgroundColor: C.border }]} />
      <View style={styles.statItem}>
        <Text style={[styles.statNum, { color: "#C62828", fontFamily: "Poppins_700Bold" }]}>
          {highRisk}
        </Text>
        <Text style={[styles.statLabel, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
          High Risk
        </Text>
      </View>
    </View>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function HistoryScreen() {
  const { sosHistory, clearHistory } = useApp();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();

  const handleClearAll = () => {
    Alert.alert(
      "Clear History",
      "Remove all SOS history records?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: () => {
            clearHistory();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: C.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 16,
            paddingBottom: insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.screenTitle, { color: C.text, fontFamily: "Poppins_700Bold" }]}>
              SOS History
            </Text>
            <Text style={[styles.screenSub, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
              {sosHistory.length} event{sosHistory.length !== 1 ? "s" : ""} recorded
            </Text>
          </View>
          {sosHistory.length > 0 && (
            <Pressable
              onPress={handleClearAll}
              style={({ pressed }) => [
                styles.clearBtn,
                { borderColor: C.disconnected, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Ionicons name="trash-outline" size={16} color={C.disconnected} />
              <Text style={[styles.clearBtnText, { color: C.disconnected, fontFamily: "Poppins_500Medium" }]}>
                Clear
              </Text>
            </Pressable>
          )}
        </View>

        {/* Stats */}
        <StatsStrip events={sosHistory} isDark={isDark} />

        {/* Empty State */}
        {sosHistory.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={56} color={C.textMuted} />
            <Text style={[styles.emptyTitle, { color: C.text, fontFamily: "Poppins_600SemiBold" }]}>
              No SOS Events Yet
            </Text>
            <Text style={[styles.emptyBody, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
              Your SOS alert history will appear here when you trigger an SOS from the Home screen.
            </Text>
          </View>
        )}

        {/* Event list */}
        {sosHistory.length > 0 && (
          <View style={styles.timeline}>
            {sosHistory.map((event) => (
              <SOSEventCard key={event.id} event={event} isDark={isDark} />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  screenTitle: { fontSize: 28, lineHeight: 34 },
  screenSub: { fontSize: 13, marginTop: 2 },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 20,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: 4,
  },
  clearBtnText: { fontSize: 13 },

  // Stats strip
  statsStrip: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  statItem: { flex: 1, alignItems: "center" },
  statNum: { fontSize: 26 },
  statLabel: { fontSize: 12, marginTop: 2 },
  statDivider: { width: 1, marginVertical: 4 },

  // Timeline
  timeline: { paddingBottom: 8 },
  card: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    overflow: "hidden",
  },
  timelineCol: {
    width: 24,
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 0,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginBottom: 4,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    borderRadius: 1,
    marginBottom: -1,
  },
  cardContent: {
    flex: 1,
    padding: 16,
    paddingLeft: 6,
  },
  dateRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  dateBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dateText: { fontSize: 12 },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 3,
  },
  locationText: { fontSize: 15 },
  coordText: { fontSize: 11, marginBottom: 10 },

  // Risk badge
  riskBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
  },
  riskBadgeLabel: { fontSize: 12 },
  riskBadgeScore: { fontSize: 16 },
  riskBadgeDen: { fontSize: 11, marginRight: 6 },
  riskLevel: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  riskLevelText: { color: "#fff", fontSize: 11 },

  // Empty state
  emptyState: { alignItems: "center", paddingVertical: 60, gap: 10 },
  emptyTitle: { fontSize: 18, marginTop: 8 },
  emptyBody: { fontSize: 14, textAlign: "center", lineHeight: 20, paddingHorizontal: 20 },
});

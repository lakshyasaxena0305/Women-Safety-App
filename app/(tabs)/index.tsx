/**
 * Home Screen
 * - Shows device connection status (simulated Bluetooth)
 * - Displays current risk score with animated progress bar
 * - Large SOS button with confirmation dialog
 * - Updates risk score every 3 seconds when connected
 */
import React, { useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  Modal,
  ScrollView,
  useColorScheme,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  interpolateColor,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";

// ── Risk color helper ─────────────────────────────────────────────────────────
function getRiskLevel(score: number) {
  if (score <= 3) return { label: "Safe", color: "#2E7D32", bg: "#E8F5E9", darkBg: "#1B3A1C" };
  if (score <= 6) return { label: "Caution", color: "#F57F17", bg: "#FFF8E1", darkBg: "#3A2800" };
  return { label: "Danger", color: "#C62828", bg: "#FFEBEE", darkBg: "#3A1010" };
}

// ── Pulsing ring animation component ────────────────────────────────────────
function PulseRing({ color, size }: { color: string; size: number }) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.6);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(withTiming(1.4, { duration: 900 }), withTiming(1, { duration: 900 })),
      -1,
      false
    );
    opacity.value = withRepeat(
      withSequence(withTiming(0, { duration: 900 }), withTiming(0.6, { duration: 900 })),
      -1,
      false
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 3,
          borderColor: color,
        },
        animStyle,
      ]}
    />
  );
}

// ── SOS Button ────────────────────────────────────────────────────────────────
function SOSButton({ onPress, disabled }: { onPress: () => void; disabled: boolean }) {
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = withTiming(0.93, { duration: 100 });
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: 150 });
  };

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.sosWrapper, animStyle]}>
      <PulseRing color="#D32F2F" size={200} />
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={({ pressed }) => [styles.sosButton, disabled && styles.sosButtonDisabled]}
      >
        <LinearGradient
          colors={disabled ? ["#9E9E9E", "#757575"] : ["#E53935", "#B71C1C"]}
          style={styles.sosGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.sosText}>SOS</Text>
          <Text style={styles.sosSubText}>{disabled ? "Connect Device" : "Hold to Alert"}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

// ── Risk Score Card ───────────────────────────────────────────────────────────
function RiskScoreCard({ score, isDark }: { score: number; isDark: boolean }) {
  const C = isDark ? Colors.dark : Colors.light;
  const risk = getRiskLevel(score);
  const progressWidth = useSharedValue(0);

  useEffect(() => {
    progressWidth.value = withTiming(score / 10, {
      duration: 700,
      easing: Easing.out(Easing.quad),
    });
  }, [score]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value * 100}%`,
    backgroundColor: risk.color,
  }));

  return (
    <View style={[styles.riskCard, { backgroundColor: C.card, borderColor: C.border }]}>
      <View style={styles.riskHeader}>
        <View>
          <Text style={[styles.riskLabel, { color: C.textSecondary, fontFamily: "Poppins_500Medium" }]}>
            Risk Score
          </Text>
          <View style={styles.riskScoreRow}>
            <Text style={[styles.riskScoreNum, { color: risk.color, fontFamily: "Poppins_700Bold" }]}>
              {score.toFixed(1)}
            </Text>
            <Text style={[styles.riskScoreDen, { color: C.textMuted, fontFamily: "Poppins_400Regular" }]}>
              /10
            </Text>
          </View>
        </View>
        <View style={[styles.riskBadge, { backgroundColor: isDark ? risk.darkBg : risk.bg }]}>
          <Ionicons
            name={score <= 3 ? "shield-checkmark" : score <= 6 ? "warning" : "alert-circle"}
            size={16}
            color={risk.color}
          />
          <Text style={[styles.riskBadgeText, { color: risk.color, fontFamily: "Poppins_600SemiBold" }]}>
            {risk.label}
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={[styles.progressTrack, { backgroundColor: C.surfaceSecondary }]}>
        <Animated.View style={[styles.progressBar, progressStyle]} />
      </View>

      {/* Scale markers */}
      <View style={styles.scaleRow}>
        {["0", "2", "4", "6", "8", "10"].map((n) => (
          <Text key={n} style={[styles.scaleText, { color: C.textMuted, fontFamily: "Poppins_400Regular" }]}>
            {n}
          </Text>
        ))}
      </View>
    </View>
  );
}

// ── Confirmation Modal ────────────────────────────────────────────────────────
function SOSConfirmModal({
  visible,
  onConfirm,
  onCancel,
  isDark,
}: {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isDark: boolean;
}) {
  const C = isDark ? Colors.dark : Colors.light;
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (!visible) {
      setCountdown(5);
      return;
    }
    const timer = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(timer);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [visible]);

  // Auto-confirm after countdown reaches 0
  useEffect(() => {
    if (visible && countdown === 0) {
      onConfirm();
    }
  }, [countdown, visible]);

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={[styles.modalOverlay, { backgroundColor: C.overlay }]}>
        <View style={[styles.modalBox, { backgroundColor: C.surface }]}>
          {/* Warning icon */}
          <View style={styles.modalIconWrap}>
            <LinearGradient colors={["#E53935", "#B71C1C"]} style={styles.modalIcon}>
              <Ionicons name="alert-circle" size={36} color="#fff" />
            </LinearGradient>
          </View>

          <Text style={[styles.modalTitle, { color: C.text, fontFamily: "Poppins_700Bold" }]}>
            Send SOS Alert?
          </Text>
          <Text style={[styles.modalBody, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
            This will notify all your emergency contacts with your current location. Auto-sending in{" "}
            <Text style={{ color: Colors.light.primary, fontFamily: "Poppins_700Bold" }}>{countdown}s</Text>
          </Text>

          <View style={styles.modalActions}>
            <Pressable
              onPress={onCancel}
              style={[styles.modalBtn, styles.modalBtnCancel, { borderColor: C.border }]}
            >
              <Text style={[styles.modalBtnCancelText, { color: C.text, fontFamily: "Poppins_600SemiBold" }]}>
                Cancel
              </Text>
            </Pressable>
            <Pressable onPress={onConfirm} style={[styles.modalBtn, styles.modalBtnConfirm]}>
              <LinearGradient colors={["#E53935", "#B71C1C"]} style={styles.modalBtnGrad}>
                <Text style={[styles.modalBtnConfirmText, { fontFamily: "Poppins_700Bold" }]}>
                  SEND NOW
                </Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const { isConnected, riskScore, toggleConnection, triggerSOS } = useApp();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const [showSOSModal, setShowSOSModal] = useState(false);

  // Animated connection dot
  const dotOpacity = useSharedValue(1);
  useEffect(() => {
    if (isConnected) {
      dotOpacity.value = withRepeat(
        withSequence(withTiming(0.3, { duration: 700 }), withTiming(1, { duration: 700 })),
        -1
      );
    } else {
      dotOpacity.value = withTiming(1);
    }
  }, [isConnected]);

  const dotStyle = useAnimatedStyle(() => ({ opacity: dotOpacity.value }));

  const handleSOSPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setShowSOSModal(true);
  };

  const handleSOSConfirm = () => {
    setShowSOSModal(false);
    triggerSOS();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      "SOS Sent",
      "Your emergency contacts have been alerted with your location.",
      [{ text: "OK" }]
    );
  };

  const handleSOSCancel = () => {
    setShowSOSModal(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.appTitle, { color: C.text, fontFamily: "Poppins_700Bold" }]}>
              Women Safety
            </Text>
            <Text style={[styles.appSubtitle, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
              Your personal safety guardian
            </Text>
          </View>
          <Ionicons name="shield-half" size={32} color={C.primary} />
        </View>

        {/* ── Connection Card ── */}
        <Pressable
          onPress={() => {
            toggleConnection();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
          style={({ pressed }) => [
            styles.connectionCard,
            {
              backgroundColor: isConnected
                ? isDark ? C.connectedBg : C.connectedBg
                : isDark ? C.disconnectedBg : C.disconnectedBg,
              borderColor: isConnected ? C.connected : C.disconnected,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <View style={styles.connectionLeft}>
            <Animated.View style={[styles.connectionDot, { backgroundColor: isConnected ? C.connected : C.disconnected }, dotStyle]} />
            <View>
              <Text style={[styles.connectionStatus, { color: isConnected ? C.connected : C.disconnected, fontFamily: "Poppins_600SemiBold" }]}>
                {isConnected ? "Device Connected" : "Not Connected"}
              </Text>
              <Text style={[styles.connectionHint, { color: C.textMuted, fontFamily: "Poppins_400Regular" }]}>
                {isConnected ? "Tap to disconnect" : "Tap to simulate connection"}
              </Text>
            </View>
          </View>
          <View style={[styles.btIcon, { backgroundColor: isConnected ? C.connected : C.textMuted }]}>
            <Ionicons name="bluetooth" size={16} color="#fff" />
          </View>
        </Pressable>

        {/* ── Risk Score Card ── */}
        <RiskScoreCard score={isConnected ? riskScore : 0} isDark={isDark} />

        {/* ── SOS Button ── */}
        <View style={styles.sosContainer}>
          <SOSButton onPress={handleSOSPress} disabled={false} />
        </View>

        {/* ── Tip ── */}
        <View style={[styles.tipCard, { backgroundColor: C.surface, borderColor: C.border }]}>
          <Ionicons name="information-circle" size={18} color={C.primary} style={{ marginRight: 8 }} />
          <Text style={[styles.tipText, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
            Press SOS to immediately alert your emergency contacts with your current location.
          </Text>
        </View>
      </ScrollView>

      {/* ── SOS Confirmation Modal ── */}
      <SOSConfirmModal
        visible={showSOSModal}
        onConfirm={handleSOSConfirm}
        onCancel={handleSOSCancel}
        isDark={isDark}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 20 },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  appTitle: { fontSize: 28, lineHeight: 34 },
  appSubtitle: { fontSize: 13, marginTop: 2 },

  // Connection card
  connectionCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
  },
  connectionLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  connectionDot: { width: 10, height: 10, borderRadius: 5 },
  connectionStatus: { fontSize: 15 },
  connectionHint: { fontSize: 12, marginTop: 2 },
  btIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  // Risk card
  riskCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginBottom: 20,
  },
  riskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  riskLabel: { fontSize: 13, marginBottom: 2 },
  riskScoreRow: { flexDirection: "row", alignItems: "baseline" },
  riskScoreNum: { fontSize: 48, lineHeight: 52 },
  riskScoreDen: { fontSize: 18, marginLeft: 4, marginBottom: 4 },
  riskBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  riskBadgeText: { fontSize: 13 },
  progressTrack: {
    height: 10,
    borderRadius: 6,
    overflow: "hidden",
    marginBottom: 6,
  },
  progressBar: { height: "100%", borderRadius: 6 },
  scaleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 2,
  },
  scaleText: { fontSize: 11 },

  // SOS
  sosContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8,
    height: 220,
  },
  sosWrapper: { alignItems: "center", justifyContent: "center" },
  sosButton: {
    width: 180,
    height: 180,
    borderRadius: 90,
    overflow: "hidden",
    shadowColor: "#D32F2F",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  sosButtonDisabled: { shadowColor: "#9E9E9E" },
  sosGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  sosText: {
    color: "#fff",
    fontSize: 42,
    fontFamily: "Poppins_700Bold",
    letterSpacing: 4,
  },
  sosSubText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
    fontFamily: "Poppins_500Medium",
    marginTop: 2,
  },

  // Tip
  tipCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginTop: 8,
  },
  tipText: { fontSize: 13, flex: 1, lineHeight: 19 },

  // Modal
  modalOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalBox: {
    width: "100%",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  modalIconWrap: { marginBottom: 16 },
  modalIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: { fontSize: 22, marginBottom: 10, textAlign: "center" },
  modalBody: { fontSize: 14, textAlign: "center", lineHeight: 21, marginBottom: 24 },
  modalActions: { flexDirection: "row", gap: 12, width: "100%" },
  modalBtn: { flex: 1, borderRadius: 14, overflow: "hidden", height: 52 },
  modalBtnCancel: {
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  modalBtnCancelText: { fontSize: 15 },
  modalBtnConfirm: {},
  modalBtnGrad: { flex: 1, alignItems: "center", justifyContent: "center" },
  modalBtnConfirmText: { color: "#fff", fontSize: 15 },
});

/**
 * Safe Zone Screen
 * - Add, edit, delete safe zones
 * - Fields: Zone Name, Latitude, Longitude, Radius (meters)
 * - Stored locally via AppContext → AsyncStorage
 */
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  Alert,
  useColorScheme,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";
import { useApp, SafeZone } from "@/contexts/AppContext";

// ── Form State Type ───────────────────────────────────────────────────────────
interface FormData {
  name: string;
  latitude: string;
  longitude: string;
  radius: string;
}

const EMPTY_FORM: FormData = { name: "", latitude: "", longitude: "", radius: "" };

// ── Form Modal ────────────────────────────────────────────────────────────────
function ZoneFormModal({
  visible,
  editZone,
  onClose,
  onSave,
  isDark,
}: {
  visible: boolean;
  editZone: SafeZone | null;
  onClose: () => void;
  onSave: (data: FormData) => void;
  isDark: boolean;
}) {
  const C = isDark ? Colors.dark : Colors.light;
  const [form, setForm] = useState<FormData>(EMPTY_FORM);

  // Pre-populate form when editing an existing zone
  React.useEffect(() => {
    if (editZone) {
      setForm({
        name: editZone.name,
        latitude: editZone.latitude,
        longitude: editZone.longitude,
        radius: editZone.radius,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editZone, visible]);

  const handleSave = () => {
    if (!form.name.trim()) {
      Alert.alert("Error", "Please enter a zone name.");
      return;
    }
    if (!form.latitude.trim() || !form.longitude.trim()) {
      Alert.alert("Error", "Please enter valid coordinates.");
      return;
    }
    if (!form.radius.trim() || isNaN(Number(form.radius))) {
      Alert.alert("Error", "Please enter a valid radius in meters.");
      return;
    }
    onSave(form);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={[styles.modalOverlay, { backgroundColor: C.overlay }]}>
        <View style={[styles.modalBox, { backgroundColor: C.surface }]}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: C.text, fontFamily: "Poppins_700Bold" }]}>
              {editZone ? "Edit Safe Zone" : "Add Safe Zone"}
            </Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={C.textSecondary} />
            </Pressable>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {/* Zone Name */}
            <Text style={[styles.fieldLabel, { color: C.textSecondary, fontFamily: "Poppins_500Medium" }]}>
              Zone Name
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: C.surfaceSecondary, color: C.text, borderColor: C.border, fontFamily: "Poppins_400Regular" }]}
              placeholder="e.g. Home, College, Office"
              placeholderTextColor={C.textMuted}
              value={form.name}
              onChangeText={(t) => setForm((f) => ({ ...f, name: t }))}
            />

            {/* Coordinates row */}
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.fieldLabel, { color: C.textSecondary, fontFamily: "Poppins_500Medium" }]}>
                  Latitude
                </Text>
                <TextInput
                  style={[styles.input, { backgroundColor: C.surfaceSecondary, color: C.text, borderColor: C.border, fontFamily: "Poppins_400Regular" }]}
                  placeholder="12.9716"
                  placeholderTextColor={C.textMuted}
                  value={form.latitude}
                  onChangeText={(t) => setForm((f) => ({ ...f, latitude: t }))}
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.fieldLabel, { color: C.textSecondary, fontFamily: "Poppins_500Medium" }]}>
                  Longitude
                </Text>
                <TextInput
                  style={[styles.input, { backgroundColor: C.surfaceSecondary, color: C.text, borderColor: C.border, fontFamily: "Poppins_400Regular" }]}
                  placeholder="77.5946"
                  placeholderTextColor={C.textMuted}
                  value={form.longitude}
                  onChangeText={(t) => setForm((f) => ({ ...f, longitude: t }))}
                  keyboardType="numeric"
                />
              </View>
            </View>

            {/* Radius */}
            <Text style={[styles.fieldLabel, { color: C.textSecondary, fontFamily: "Poppins_500Medium" }]}>
              Radius (meters)
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: C.surfaceSecondary, color: C.text, borderColor: C.border, fontFamily: "Poppins_400Regular" }]}
              placeholder="200"
              placeholderTextColor={C.textMuted}
              value={form.radius}
              onChangeText={(t) => setForm((f) => ({ ...f, radius: t }))}
              keyboardType="numeric"
            />

            {/* Save button */}
            <Pressable onPress={handleSave} style={{ marginTop: 8, borderRadius: 14, overflow: "hidden" }}>
              <LinearGradient colors={["#E53935", "#B71C1C"]} style={styles.saveBtn}>
                <Ionicons name="checkmark" size={20} color="#fff" />
                <Text style={[styles.saveBtnText, { fontFamily: "Poppins_600SemiBold" }]}>
                  {editZone ? "Update Zone" : "Save Zone"}
                </Text>
              </LinearGradient>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ── Zone Card ─────────────────────────────────────────────────────────────────
function ZoneCard({
  zone,
  onEdit,
  onDelete,
  isDark,
}: {
  zone: SafeZone;
  onEdit: () => void;
  onDelete: () => void;
  isDark: boolean;
}) {
  const C = isDark ? Colors.dark : Colors.light;

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
      <View style={[styles.cardIcon, { backgroundColor: isDark ? C.connectedBg : "#E8F5E9" }]}>
        <Ionicons name="location" size={22} color={C.connected} />
      </View>
      <View style={styles.cardContent}>
        <Text style={[styles.cardTitle, { color: C.text, fontFamily: "Poppins_600SemiBold" }]}>
          {zone.name}
        </Text>
        <Text style={[styles.cardMeta, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
          {zone.latitude}, {zone.longitude}
        </Text>
        <Text style={[styles.cardMeta, { color: C.textMuted, fontFamily: "Poppins_400Regular" }]}>
          Radius: {zone.radius}m
        </Text>
      </View>
      <View style={styles.cardActions}>
        <Pressable onPress={onEdit} hitSlop={8} style={[styles.iconBtn, { backgroundColor: C.surfaceSecondary }]}>
          <Ionicons name="pencil" size={16} color={C.textSecondary} />
        </Pressable>
        <Pressable onPress={onDelete} hitSlop={8} style={[styles.iconBtn, { backgroundColor: isDark ? C.disconnectedBg : "#FFEBEE" }]}>
          <Ionicons name="trash" size={16} color={C.disconnected} />
        </Pressable>
      </View>
    </View>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function SafeZoneScreen() {
  const { safeZones, addSafeZone, updateSafeZone, deleteSafeZone } = useApp();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();

  const [modalVisible, setModalVisible] = useState(false);
  const [editZone, setEditZone] = useState<SafeZone | null>(null);

  const openAdd = () => {
    setEditZone(null);
    setModalVisible(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const openEdit = (zone: SafeZone) => {
    setEditZone(zone);
    setModalVisible(true);
  };

  const handleSave = (data: FormData) => {
    if (editZone) {
      updateSafeZone(editZone.id, data);
    } else {
      addSafeZone(data);
    }
    setModalVisible(false);
  };

  const handleDelete = (zone: SafeZone) => {
    Alert.alert(
      "Delete Safe Zone",
      `Remove "${zone.name}" from your safe zones?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteSafeZone(zone.id);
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
              Safe Zones
            </Text>
            <Text style={[styles.screenSub, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
              {safeZones.length} zone{safeZones.length !== 1 ? "s" : ""} saved
            </Text>
          </View>
          <Pressable onPress={openAdd} style={[styles.addBtn, { backgroundColor: C.primary }]}>
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>

        {/* Empty State */}
        {safeZones.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="location-outline" size={56} color={C.textMuted} />
            <Text style={[styles.emptyTitle, { color: C.text, fontFamily: "Poppins_600SemiBold" }]}>
              No Safe Zones Yet
            </Text>
            <Text style={[styles.emptyBody, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
              Add places like home or office to mark them as safe zones.
            </Text>
          </View>
        )}

        {/* Zone List */}
        {safeZones.map((zone) => (
          <ZoneCard
            key={zone.id}
            zone={zone}
            isDark={isDark}
            onEdit={() => openEdit(zone)}
            onDelete={() => handleDelete(zone)}
          />
        ))}
      </ScrollView>

      <ZoneFormModal
        visible={modalVisible}
        editZone={editZone}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
        isDark={isDark}
      />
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
    marginBottom: 24,
  },
  screenTitle: { fontSize: 28, lineHeight: 34 },
  screenSub: { fontSize: 13, marginTop: 2 },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#D32F2F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },

  // Cards
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    gap: 12,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 16, marginBottom: 2 },
  cardMeta: { fontSize: 12, lineHeight: 17 },
  cardActions: { gap: 8 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  // Empty state
  emptyState: { alignItems: "center", paddingVertical: 60, gap: 10 },
  emptyTitle: { fontSize: 18, marginTop: 8 },
  emptyBody: { fontSize: 14, textAlign: "center", lineHeight: 20, paddingHorizontal: 20 },

  // Modal
  modalOverlay: { flex: 1, justifyContent: "flex-end" },
  modalBox: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: { fontSize: 20 },
  fieldLabel: { fontSize: 13, marginBottom: 6, marginTop: 12 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  row: { flexDirection: "row" },
  saveBtn: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    marginBottom: 16,
  },
  saveBtnText: { color: "#fff", fontSize: 16 },
});

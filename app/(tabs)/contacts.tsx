/**
 * Emergency Contacts Screen
 * - Add, edit, delete emergency contacts
 * - Fields: Name, Phone Number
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
import { useApp, EmergencyContact } from "@/contexts/AppContext";

interface FormData {
  name: string;
  phone: string;
}

const EMPTY_FORM: FormData = { name: "", phone: "" };

// ── Avatar Color based on first letter ────────────────────────────────────────
const AVATAR_COLORS = ["#E53935", "#8E24AA", "#1E88E5", "#00897B", "#F4511E", "#6D4C41"];
function avatarColor(name: string) {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx] ?? "#E53935";
}

// ── Form Modal ────────────────────────────────────────────────────────────────
function ContactFormModal({
  visible,
  editContact,
  onClose,
  onSave,
  isDark,
}: {
  visible: boolean;
  editContact: EmergencyContact | null;
  onClose: () => void;
  onSave: (data: FormData) => void;
  isDark: boolean;
}) {
  const C = isDark ? Colors.dark : Colors.light;
  const [form, setForm] = useState<FormData>(EMPTY_FORM);

  React.useEffect(() => {
    if (editContact) {
      setForm({ name: editContact.name, phone: editContact.phone });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editContact, visible]);

  const handleSave = () => {
    if (!form.name.trim()) {
      Alert.alert("Error", "Please enter a contact name.");
      return;
    }
    if (!form.phone.trim()) {
      Alert.alert("Error", "Please enter a phone number.");
      return;
    }
    onSave(form);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={[styles.modalOverlay, { backgroundColor: C.overlay }]}>
        <View style={[styles.modalBox, { backgroundColor: C.surface }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: C.text, fontFamily: "Poppins_700Bold" }]}>
              {editContact ? "Edit Contact" : "Add Contact"}
            </Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={C.textSecondary} />
            </Pressable>
          </View>

          {/* Name */}
          <Text style={[styles.fieldLabel, { color: C.textSecondary, fontFamily: "Poppins_500Medium" }]}>
            Full Name
          </Text>
          <TextInput
            style={[styles.input, { backgroundColor: C.surfaceSecondary, color: C.text, borderColor: C.border, fontFamily: "Poppins_400Regular" }]}
            placeholder="e.g. Mom, Sister, Friend"
            placeholderTextColor={C.textMuted}
            value={form.name}
            onChangeText={(t) => setForm((f) => ({ ...f, name: t }))}
            autoCapitalize="words"
          />

          {/* Phone */}
          <Text style={[styles.fieldLabel, { color: C.textSecondary, fontFamily: "Poppins_500Medium" }]}>
            Phone Number
          </Text>
          <TextInput
            style={[styles.input, { backgroundColor: C.surfaceSecondary, color: C.text, borderColor: C.border, fontFamily: "Poppins_400Regular" }]}
            placeholder="+1 555-0100"
            placeholderTextColor={C.textMuted}
            value={form.phone}
            onChangeText={(t) => setForm((f) => ({ ...f, phone: t }))}
            keyboardType="phone-pad"
          />

          <Pressable onPress={handleSave} style={{ marginTop: 16, borderRadius: 14, overflow: "hidden" }}>
            <LinearGradient colors={["#E53935", "#B71C1C"]} style={styles.saveBtn}>
              <Ionicons name="checkmark" size={20} color="#fff" />
              <Text style={[styles.saveBtnText, { fontFamily: "Poppins_600SemiBold" }]}>
                {editContact ? "Update Contact" : "Save Contact"}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ── Contact Card ──────────────────────────────────────────────────────────────
function ContactCard({
  contact,
  onEdit,
  onDelete,
  isDark,
}: {
  contact: EmergencyContact;
  onEdit: () => void;
  onDelete: () => void;
  isDark: boolean;
}) {
  const C = isDark ? Colors.dark : Colors.light;
  const color = avatarColor(contact.name);

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
      {/* Avatar with initial */}
      <View style={[styles.avatar, { backgroundColor: color }]}>
        <Text style={[styles.avatarLetter, { fontFamily: "Poppins_700Bold" }]}>
          {contact.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.cardContent}>
        <Text style={[styles.cardName, { color: C.text, fontFamily: "Poppins_600SemiBold" }]}>
          {contact.name}
        </Text>
        <View style={styles.phoneRow}>
          <Ionicons name="call-outline" size={13} color={C.textMuted} />
          <Text style={[styles.cardPhone, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
            {contact.phone}
          </Text>
        </View>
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
export default function ContactsScreen() {
  const { contacts, addContact, updateContact, deleteContact } = useApp();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();

  const [modalVisible, setModalVisible] = useState(false);
  const [editContact, setEditContact] = useState<EmergencyContact | null>(null);

  const openAdd = () => {
    setEditContact(null);
    setModalVisible(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const openEdit = (c: EmergencyContact) => {
    setEditContact(c);
    setModalVisible(true);
  };

  const handleSave = (data: FormData) => {
    if (editContact) {
      updateContact(editContact.id, data);
    } else {
      addContact(data);
    }
    setModalVisible(false);
  };

  const handleDelete = (contact: EmergencyContact) => {
    Alert.alert(
      "Remove Contact",
      `Remove "${contact.name}" from emergency contacts?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            deleteContact(contact.id);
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
              Contacts
            </Text>
            <Text style={[styles.screenSub, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
              {contacts.length} emergency contact{contacts.length !== 1 ? "s" : ""}
            </Text>
          </View>
          <Pressable onPress={openAdd} style={[styles.addBtn, { backgroundColor: C.primary }]}>
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>

        {/* Info banner */}
        <View style={[styles.infoBanner, { backgroundColor: isDark ? "#1A1A2E" : "#EDE7F6", borderColor: isDark ? "#3D2B5C" : "#B39DDB" }]}>
          <Ionicons name="information-circle" size={18} color={isDark ? "#CE93D8" : "#7B1FA2"} />
          <Text style={[styles.infoBannerText, { color: isDark ? "#CE93D8" : "#7B1FA2", fontFamily: "Poppins_400Regular" }]}>
            These contacts will receive your SOS alert with your current location.
          </Text>
        </View>

        {/* Empty State */}
        {contacts.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={56} color={C.textMuted} />
            <Text style={[styles.emptyTitle, { color: C.text, fontFamily: "Poppins_600SemiBold" }]}>
              No Contacts Yet
            </Text>
            <Text style={[styles.emptyBody, { color: C.textSecondary, fontFamily: "Poppins_400Regular" }]}>
              Add trusted family or friends who can be alerted in emergencies.
            </Text>
          </View>
        )}

        {/* Contacts list */}
        {contacts.map((contact) => (
          <ContactCard
            key={contact.id}
            contact={contact}
            isDark={isDark}
            onEdit={() => openEdit(contact)}
            onDelete={() => handleDelete(contact)}
          />
        ))}
      </ScrollView>

      <ContactFormModal
        visible={modalVisible}
        editContact={editContact}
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
    marginBottom: 16,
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

  // Info banner
  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 20,
  },
  infoBannerText: { fontSize: 13, flex: 1, lineHeight: 18 },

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
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLetter: { fontSize: 20, color: "#fff" },
  cardContent: { flex: 1 },
  cardName: { fontSize: 16, marginBottom: 3 },
  phoneRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  cardPhone: { fontSize: 13 },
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
  saveBtn: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    marginBottom: 8,
  },
  saveBtnText: { color: "#fff", fontSize: 16 },
});

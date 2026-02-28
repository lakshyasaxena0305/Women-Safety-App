// App-wide color palette for Women Safety app
// Supports light and dark mode

const BRAND_RED = "#D32F2F";
const BRAND_RED_LIGHT = "#FF5252";
const BRAND_RED_DARK = "#B71C1C";

export const Colors = {
  light: {
    // Backgrounds
    background: "#F5F5F7",
    surface: "#FFFFFF",
    surfaceSecondary: "#F0F0F2",
    card: "#FFFFFF",

    // Text
    text: "#1A1A1A",
    textSecondary: "#6B6B6B",
    textMuted: "#9E9E9E",

    // Brand
    primary: BRAND_RED,
    primaryLight: BRAND_RED_LIGHT,
    primaryDark: BRAND_RED_DARK,

    // Status
    connected: "#2E7D32",
    connectedBg: "#E8F5E9",
    disconnected: "#C62828",
    disconnectedBg: "#FFEBEE",
    warning: "#E65100",
    warningBg: "#FFF3E0",

    // Risk score colors
    riskLow: "#2E7D32",      // 0-3: safe
    riskMedium: "#F57F17",   // 4-6: caution
    riskHigh: "#C62828",     // 7-10: danger

    // UI Elements
    border: "#E0E0E0",
    borderLight: "#F0F0F0",
    shadow: "#000000",

    // Tab bar
    tabBarBg: "#FFFFFF",
    tabActive: BRAND_RED,
    tabInactive: "#9E9E9E",

    // Overlays
    overlay: "rgba(0,0,0,0.5)",
  },
  dark: {
    // Backgrounds
    background: "#0D0D0D",
    surface: "#1A1A1A",
    surfaceSecondary: "#242424",
    card: "#1A1A1A",

    // Text
    text: "#F5F5F5",
    textSecondary: "#BDBDBD",
    textMuted: "#757575",

    // Brand
    primary: BRAND_RED_LIGHT,
    primaryLight: "#FF6B6B",
    primaryDark: BRAND_RED,

    // Status
    connected: "#66BB6A",
    connectedBg: "#1B3A1C",
    disconnected: "#EF5350",
    disconnectedBg: "#3A1A1A",
    warning: "#FFA726",
    warningBg: "#3A2800",

    // Risk score colors
    riskLow: "#66BB6A",
    riskMedium: "#FFA726",
    riskHigh: "#EF5350",

    // UI Elements
    border: "#2C2C2C",
    borderLight: "#222222",
    shadow: "#000000",

    // Tab bar
    tabBarBg: "#1A1A1A",
    tabActive: BRAND_RED_LIGHT,
    tabInactive: "#616161",

    // Overlays
    overlay: "rgba(0,0,0,0.7)",
  },
};

export type ColorScheme = typeof Colors.light;

export default Colors;

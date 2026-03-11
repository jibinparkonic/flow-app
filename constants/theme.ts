export const Colors = {
  routine: {
    main: "#FF6B6B",
    light: "#FFE8E8",
    dark: "#E05555",
    gradient: ["#FF6B6B", "#FF8E8E"] as const,
  },
  notes: {
    main: "#4ECDC4",
    light: "#E0FAF7",
    dark: "#36B5AD",
    gradient: ["#4ECDC4", "#6EE7DE"] as const,
  },
  reminders: {
    main: "#FFD93D",
    light: "#FFF8DC",
    dark: "#E6C235",
    gradient: ["#FFD93D", "#FFE66D"] as const,
  },
  todos: {
    main: "#6C5CE7",
    light: "#EDE8FF",
    dark: "#5A4BD6",
    gradient: ["#6C5CE7", "#A29BFE"] as const,
  },
  brand: {
    primary: "#6C5CE7",
    secondary: "#3B82F6",
    gradient: ["#3B82F6", "#7C5CFC", "#9B6DFF"] as const,
    cyan: "#00E5FF",
  },
  light: {
    background: "#FFF8F0",
    surface: "#FFFFFF",
    text: "#2D3436",
    textSecondary: "#636E72",
    textTertiary: "#B2BEC3",
    border: "#F0E6D8",
    overlay: "rgba(0,0,0,0.35)",
  },
  dark: {
    background: "#1A1B2E",
    surface: "#242540",
    text: "#FFFFFF",
    textSecondary: "#A0A3BD",
    textTertiary: "#6B6E8A",
    border: "#353657",
    overlay: "rgba(0,0,0,0.55)",
  },
  noteColors: [
    "#4ECDC4",
    "#FF6B6B",
    "#FFD93D",
    "#6C5CE7",
    "#FD79A8",
    "#00B894",
    "#E17055",
    "#0984E3",
  ],
  white: "#FFFFFF",
  black: "#000000",
  success: "#00B894",
  error: "#FF6B6B",
  warning: "#FFD93D",
};

export const Typography = {
  size: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    "2xl": 24,
    "3xl": 30,
    "4xl": 40,
    "5xl": 52,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 28,
  full: 999,
};

export const Shadows = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
};

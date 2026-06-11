export const C = {
  bg: "#080808",
  card: "#111111",
  card2: "#1A1A1A",
  border: "#242424",
  green: "#00FF88",
  cyan: "#00E5FF",
  pink: "#FF2D78",
  yellow: "#FFE600",
  purple: "#BF5AF2",
  orange: "#FF6B00",
  white: "#F0F0F0",
  gray: "#666666",
  muted: "#333333",
  overlay: "rgba(0,0,0,0.88)",
};

export function glow(color: string, radius = 14, opacity = 0.45) {
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: opacity,
    shadowRadius: radius,
    elevation: 10,
  };
}

import type { Group } from "./contract";

export const GROUP_STYLE: Record<Group, { color: string; soft: string; blurb: string }> = {
  Leaders: { color: "#0E7A4F", soft: "#E3F2EA", blurb: "High inclusion and high green finance." },
  "Inclusive but not green": { color: "#2563EB", soft: "#E6EEFD", blurb: "Many people are included, but little green finance." },
  "Green but excluding": { color: "#B45309", soft: "#FBEFDF", blurb: "Green finance exists, but many people are left out." },
  Lagging: { color: "#B4413C", soft: "#F8E7E6", blurb: "Low on both inclusion and green finance." },
  "Not scored (high-income)": { color: "#475569", soft: "#EEF1F5", blurb: "High-income country. The index focuses on low- and middle-income markets, so it isn't scored." },
  "Insufficient data": { color: "#6B7280", soft: "#EEEFF1", blurb: "A whole pillar is missing, so we don't score it. We don't guess." },
};

export const fmt = {
  score: (n: number | null) => (n === null ? "—" : n.toFixed(1)),
  pct: (n: number | null) => (n === null ? "—" : `${Math.round(n)}%`),
  pts: (n: number | null) => (n === null ? "—" : `${n.toFixed(0)} pts`),
  num: (n: number | null) => (n === null ? "—" : n.toLocaleString("en-US", { maximumFractionDigits: 1 })),
};

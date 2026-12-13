import {
  BedDouble,
  CalendarDays,
  Car,
  CarTaxiFront,
  Coffee,
  Compass,
  ConciergeBell,
  Flame,
  Gift,
  HelpCircle,
  House,
  LayoutGrid,
  Leaf,
  Luggage,
  Mail,
  Map,
  MapPin,
  MessageCircle,
  Plane,
  Refrigerator,
  Snowflake,
  Sofa,
  Sparkles,
  Tv,
  Utensils,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";

// Thin line icons that replace the emoji stored in the homepage content.
// Content files keep their emoji keys; only the rendering changes.
const iconByEmoji: Record<string, LucideIcon> = {
  "✨": Sparkles,
  "🔥": Flame,
  "🧭": Compass,
  "🏡": House,
  "🛎️": ConciergeBell,
  "🛋️": Sofa,
  "🗂️": LayoutGrid,
  "📅": CalendarDays,
  "❓": HelpCircle,
  "✉️": Mail,
  "✈️": Plane,
  "⚡": Zap,
  "📺": Tv,
  "📶": Wifi,
  "🚗": Car,
  "🚕": CarTaxiFront,
  "🧳": Luggage,
  "🛏️": BedDouble,
  "🗺️": Map,
  "💬": MessageCircle,
  "🧼": Sparkles,
  "🧊": Refrigerator,
  "🍖": Utensils,
  "🌿": Leaf,
  "❄️": Snowflake,
  "☕": Coffee,
  "📍": MapPin,
  "🎁": Gift,
};

function normalize(emoji: string) {
  const trimmed = (emoji || "").trim();
  return iconByEmoji[trimmed] ? trimmed : trimmed.replace(/️/g, "");
}

export function HomeLineIcon({
  emoji,
  size = 18,
  className = "",
}: {
  emoji?: string;
  size?: number;
  className?: string;
}) {
  if (!emoji) return null;
  const key = normalize(emoji);
  const Icon = iconByEmoji[key] ?? iconByEmoji[`${key}️`];
  if (!Icon) return null;
  return <Icon aria-hidden="true" width={size} height={size} strokeWidth={1.6} className={className} />;
}

const emojiPattern = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]️?(‍[\p{Extended_Pictographic}]️?)*/gu;

/** Removes emoji from visible text and tidies the spaces left behind. */
export function stripEmoji(value: string) {
  if (!value) return value;
  const cleaned = value.replace(emojiPattern, "").replace(/️/g, "");
  if (cleaned === value) return value;
  return cleaned.replace(/[ \t]{2,}/g, " ").trim();
}

const iconKeys = new Set(["icon", "ctaIcon"]);
// The live last-minute widget parses its own labels (e.g. "👤×2"); leave it untouched.
const skipKeys = new Set(["lastMinute"]);

/** Deep copy of the homepage data with emoji removed from every visible string. */
export function withoutEmoji<T>(value: T, key = ""): T {
  if (typeof value === "string") {
    return (iconKeys.has(key) ? value : stripEmoji(value)) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => withoutEmoji(item, key)) as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = skipKeys.has(k) ? v : withoutEmoji(v, k);
    }
    return out as T;
  }
  return value;
}

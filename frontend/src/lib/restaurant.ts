import { format, getDay, parseISO } from "date-fns";
import type { AccompanimentOption, DeliveryZone, OrderType } from "@/types";

export const RESTAURANT_INFO = {
  name: "Tandoori Nights",
  tagline: "Authentic Indian & Bangladeshi Cuisine in Preston, Paignton",
  address: "286 Torquay Road, Preston, Paignton, TQ3 2EU",
  street: "286 Torquay Road",
  locality: "Preston, Paignton",
  postcode: "TQ3 2EU",
  phone: "01803 522364",
  phoneHref: "tel:01803522364",
  email: "hello@tandoorinights-paignton.co.uk",
  closedDayIndex: 3, // Wednesday (0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed)
  closedDayName: "Wednesday",
  lunchWindow: { start: "11:30", end: "14:00", label: "11:30am – 2:00pm" },
  eveningWindow: { start: "17:30", end: "22:30", label: "5:30pm – 10:30pm" },
  lastDeliveryTime: "22:00",
  lastDeliveryLabel: "10:00pm",
  minDeliveryOrder: 15.0,
  deliveryFees: {
    paignton_3mi: {
      label: "Paignton & Preston (within 3 miles)",
      fee: 1.0,
      description: "£1.00 delivery on orders over £15 within 3 miles",
    },
    torquay: {
      label: "Torquay Delivery Zone",
      fee: 3.5,
      description: "£3.50 flat delivery to Torquay (orders over £15)",
    },
  },
  collectionDiscountThreshold: 20.0,
  collectionDiscountRate: 0.1, // 10% off collection over £20 (excl. set meals)
  upgradePrice: 1.95,
  setMealPrice: 15.95,
} as const;

export const OPENING_HOURS = [
  { day: "Monday", lunch: "11:30am – 2:00pm", evening: "5:30pm – 10:30pm", closed: false },
  { day: "Tuesday", lunch: "11:30am – 2:00pm", evening: "5:30pm – 10:30pm", closed: false },
  { day: "Wednesday", lunch: "CLOSED", evening: "CLOSED", closed: true },
  { day: "Thursday", lunch: "11:30am – 2:00pm", evening: "5:30pm – 10:30pm", closed: false },
  { day: "Friday", lunch: "11:30am – 2:00pm", evening: "5:30pm – 10:30pm", closed: false },
  { day: "Saturday", lunch: "11:30am – 2:00pm", evening: "5:30pm – 10:30pm", closed: false },
  { day: "Sunday", lunch: "11:30am – 2:00pm", evening: "5:30pm – 10:30pm", closed: false },
];

export const FREE_ACCOMPANIMENTS: AccompanimentOption[] = [
  { id: "boiled-rice", name: "Boiled Rice", type: "free", price: 0 },
  { id: "pilau-rice", name: "Pilau Rice", type: "free", price: 0 },
  { id: "plain-naan", name: "Plain Naan", type: "free", price: 0 },
];

export const UPGRADE_ACCOMPANIMENTS: AccompanimentOption[] = [
  { id: "garlic-naan", name: "Garlic Naan", type: "upgrade", price: 1.95 },
  { id: "peshwari-naan", name: "Peshwari Naan", type: "upgrade", price: 1.95 },
  { id: "keema-naan", name: "Keema Naan", type: "upgrade", price: 1.95 },
  { id: "cheese-naan", name: "Cheese Naan", type: "upgrade", price: 1.95 },
  { id: "special-fried-rice", name: "Special Fried Rice", type: "upgrade", price: 1.95 },
  { id: "mushroom-rice", name: "Mushroom Rice", type: "upgrade", price: 1.95 },
  { id: "egg-fried-rice", name: "Egg Fried Rice", type: "upgrade", price: 1.95 },
  { id: "coconut-rice", name: "Coconut Rice", type: "upgrade", price: 1.95 },
];

export const ALL_ACCOMPANIMENTS: AccompanimentOption[] = [
  ...FREE_ACCOMPANIMENTS,
  ...UPGRADE_ACCOMPANIMENTS,
];

export const LUNCH_SLOTS = ["11:30", "12:00", "12:30", "13:00", "13:30"];
export const EVENING_DINING_SLOTS = [
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
  "22:00",
];
export const DELIVERY_SLOTS = [
  "ASAP (35–45 mins)",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "17:45",
  "18:15",
  "18:45",
  "19:15",
  "19:45",
  "20:15",
  "20:45",
  "21:15",
  "21:45",
  "22:00 (Last Delivery)",
];
export const COLLECTION_SLOTS = [
  "ASAP (20–25 mins)",
  "11:45",
  "12:15",
  "12:45",
  "13:15",
  "13:45",
  "17:45",
  "18:15",
  "18:45",
  "19:15",
  "19:45",
  "20:15",
  "20:45",
  "21:15",
  "21:45",
  "22:15",
];

export function isWednesdayDate(dateStr: string): boolean {
  if (!dateStr) return false;
  try {
    return getDay(parseISO(dateStr)) === RESTAURANT_INFO.closedDayIndex;
  } catch {
    return false;
  }
}

export function getNextOpenDateStr(fromDate = new Date()): string {
  const d = new Date(fromDate);
  if (getDay(d) === RESTAURANT_INFO.closedDayIndex) {
    d.setDate(d.getDate() + 1);
  }
  return format(d, "yyyy-MM-dd");
}

export function getServiceStatus(now = new Date()): {
  isOpen: boolean;
  label: string;
  sublabel: string;
} {
  const day = getDay(now);
  if (day === RESTAURANT_INFO.closedDayIndex) {
    return {
      isOpen: false,
      label: "Closed Today (Wednesday)",
      sublabel: "Reopens Thursday at 11:30am",
    };
  }
  const mins = now.getHours() * 60 + now.getMinutes();
  const lunchStart = 11 * 60 + 30;
  const lunchEnd = 14 * 60;
  const eveningStart = 17 * 60 + 30;
  const lastDelivery = 22 * 60;
  const eveningEnd = 22 * 60 + 30;

  if (mins >= lunchStart && mins <= lunchEnd) {
    return {
      isOpen: true,
      label: "Open for Lunch Service",
      sublabel: "Open until 2:00pm • Evening service starts 5:30pm",
    };
  }
  if (mins >= eveningStart && mins <= lastDelivery) {
    return {
      isOpen: true,
      label: "Open for Evening Service",
      sublabel: "Last delivery 10:00pm • Collection until 10:30pm",
    };
  }
  if (mins > lastDelivery && mins <= eveningEnd) {
    return {
      isOpen: true,
      label: "Collection & Dine-In Only",
      sublabel: "Last delivery passed (10:00pm) • Open until 10:30pm",
    };
  }
  if (mins < lunchStart) {
    return {
      isOpen: false,
      label: "Opens at 11:30am",
      sublabel: "Lunch 11:30am–2:00pm • Dinner 5:30pm–10:30pm",
    };
  }
  if (mins > lunchEnd && mins < eveningStart) {
    return {
      isOpen: false,
      label: "Midday Break — Reopens 5:30pm",
      sublabel: "Pre-orders open for evening delivery & collection",
    };
  }
  return {
    isOpen: false,
    label: "Closed for Tonight",
    sublabel: "Next service at 11:30am (Closed Wednesdays)",
  };
}

export function calculateDeliveryFee(
  orderType: OrderType,
  zone: DeliveryZone,
  subtotal: number
): { fee: number; eligible: boolean; reason?: string } {
  if (orderType === "collection") {
    return { fee: 0, eligible: true };
  }
  if (subtotal < RESTAURANT_INFO.minDeliveryOrder) {
    const remaining = (RESTAURANT_INFO.minDeliveryOrder - subtotal).toFixed(2);
    return {
      fee: RESTAURANT_INFO.deliveryFees[zone].fee,
      eligible: false,
      reason: `Minimum £15.00 order required for delivery (add £${remaining} more or choose Collection).`,
    };
  }
  return {
    fee: RESTAURANT_INFO.deliveryFees[zone].fee,
    eligible: true,
  };
}

export function inferZoneFromPostcode(postcode: string): DeliveryZone | null {
  const clean = postcode.trim().toUpperCase();
  if (clean.startsWith("TQ3") || clean.startsWith("TQ4") || clean.startsWith("TQ5")) {
    return "paignton_3mi";
  }
  if (clean.startsWith("TQ1") || clean.startsWith("TQ2")) {
    return "torquay";
  }
  return null;
}

/**
 * Plays a pleasant two-tone brass bell / kitchen ticket chime using the Web Audio API.
 */
export function playKitchenAlertTone(): void {
  if (typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [659.25, 880.0, 1046.5]; // E5 -> A5 -> C6 warm kitchen chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.48);
    });
  } catch {
    // Ignore autoplay blocks until user interaction
  }
}

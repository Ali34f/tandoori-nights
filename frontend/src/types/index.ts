export type SpiceLevel = "none" | "mild" | "medium" | "hot" | "very-hot";

export type MenuCategory =
  | "Starters"
  | "Tandoori Specialties"
  | "House Specialities"
  | "Traditional Curries"
  | "The Ultimate Balti"
  | "Biryani Dishes"
  | "Seafood Specials"
  | "Vegetarian Mains"
  | "Side Dishes"
  | "Rice & Breads"
  | "English & Drinks"
  | "Set Meals";

export type Allergen =
  | "Dairy"
  | "Gluten"
  | "Nuts"
  | "Mustard"
  | "Crustaceans"
  | "Eggs"
  | "Soy"
  | "Sesame"
  | "Sulphites";

export interface DishVariant {
  id: string;
  name: string;
  priceDelta: number;
}

export interface AccompanimentOption {
  id: string;
  name: string;
  type: "free" | "upgrade";
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  category: MenuCategory;
  spiceLevel: SpiceLevel;
  vegetarian?: boolean;
  vegan?: boolean;
  glutenFree?: boolean;
  popular?: boolean;
  available: boolean;
  allergens: Allergen[];
  variants?: DishVariant[];
  eligibleForFreeAccompaniment?: boolean;
  includedSideNote?: string;
  imageEmoji?: string;
}

export interface CartItem {
  cartItemId: string;
  menuItemId: string;
  name: string;
  category: MenuCategory;
  unitBasePrice: number;
  quantity: number;
  selectedVariant?: DishVariant;
  selectedAccompaniment?: AccompanimentOption;
  notes?: string;
}

export type OrderType = "delivery" | "collection";
export type DeliveryZone = "paignton_3mi" | "torquay";

export type OrderStatus =
  | "received"
  | "preparing"
  | "cooking"
  | "ready"
  | "out_for_delivery"
  | "completed"
  | "cancelled";

export interface OrderRecord {
  id: string;
  reference: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  orderType: OrderType;
  deliveryZone?: DeliveryZone;
  address?: string;
  postcode?: string;
  requestedSlot: string;
  paymentMethod: "card" | "cash";
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  estimatedMinutes: number;
  kitchenNotes?: string;
}

export type BookingStatus = "pending" | "confirmed" | "seated" | "cancelled" | "no_show";

export interface TableBooking {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  service: "lunch" | "evening";
  guests: number;
  seatingPreference: "main_dining" | "window" | "quiet_corner";
  dietaryNotes?: string;
  occasion?: string;
  status: BookingStatus;
  createdAt: string;
}

export type ReviewStatus = "published" | "pending" | "hidden";

export interface CustomerReview {
  id: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  dishOrdered?: string;
  orderType: "Dine-in" | "Delivery" | "Collection";
  createdAt: string;
  status: ReviewStatus;
  adminReply?: string;
}

export type UserRole = "customer" | "staff" | "admin";

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  defaultAddress: string;
  defaultPostcode: string;
  deliveryZone: DeliveryZone;
  dietaryPreferences: string[];
}

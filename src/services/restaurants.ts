import { supabase } from "@/supabase/client";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Restaurant {
  id: string;
  name: string;
  description?: string;
  cuisine?: string;
  image_url?: string;
  rating?: number;
  review_count?: number;
  delivery_time?: string;
  delivery_fee?: number;
  address?: string;
  is_open?: boolean;
  featured?: boolean;
  veg?: boolean;
  price_for_two?: number;
  distance?: string;
  created_at?: string;
}

export interface RestaurantWithParsed extends Restaurant {
  deliveryTime: string;
  deliveryFee: string;
  reviewCount: number;
  distance: string;
  priceForTwo: string;
  image?: string;
  logo?: string;
  featured: boolean;
  veg: boolean;
  open: boolean;
  _deliveryMinutes: number;
  _deliveryFeeNum: number;
  _distanceNum: number;
  _priceForTwoNum: number;
}

// ─── Parsing helpers ─────────────────────────────────────────────────────────

function parseDeliveryTimeFn(time?: string): { display: string; minutes: number } {
  if (!time) return { display: "30-40 min", minutes: 35 };
  const match = time.match(/(\d+)/);
  const mins = match ? parseInt(match[1]) : 30;
  return {
    display: time.includes("-") ? time : `${mins - 10}-${mins + 10} min`,
    minutes: mins,
  };
}

function parseDeliveryFeeFn(fee?: number): { display: string; num: number } {
  if (fee === undefined || fee === null || fee === 0) {
    return { display: "Free", num: 0 };
  }
  return { display: `$${fee.toFixed(2)}`, num: fee };
}

function parseDistanceFn(dist?: string): { display: string; num: number } {
  if (!dist) return { display: "2.0 mi", num: 2.0 };
  const match = dist.match(/([\d.]+)/);
  const num = match ? parseFloat(match[1]) : 2.0;
  return { display: dist.includes("mi") ? dist : `${num.toFixed(1)} mi`, num };
}

function parsePriceForTwoFn(price?: number): { display: string; num: number } {
  if (!price) return { display: "$300", num: 300 };
  return { display: `$${price}`, num: price };
}

export function parseRestaurantForDisplay(r: Restaurant): RestaurantWithParsed {
  const delivery = parseDeliveryTimeFn(r.delivery_time);
  const fee = parseDeliveryFeeFn(r.delivery_fee);
  const dist = parseDistanceFn(r.distance);
  const price = parsePriceForTwoFn(r.price_for_two);

  return {
    ...r,
    deliveryTime: delivery.display,
    deliveryFee: fee.display,
    reviewCount: r.review_count || 0,
    distance: dist.display,
    priceForTwo: price.display,
    image: r.image_url,
    logo: r.image_url,
    featured: r.featured || (r.rating ?? 0) >= 4.7,
    veg: r.veg || false,
    open: r.is_open !== false,
    _deliveryMinutes: delivery.minutes,
    _deliveryFeeNum: fee.num,
    _distanceNum: dist.num,
    _priceForTwoNum: price.num,
  };
}

// ─── Data fetching via Supabase ───────────────────────────────────────────────

export async function fetchRestaurants(): Promise<{
  data: Restaurant[];
  error: string | null;
}> {
  try {
    if (!supabase) {
      return { data: [], error: "Supabase client not initialized" };
    }

    const { data, error } = await supabase
      .from("restaurants")
      .select("*")
      .order("rating", { ascending: false })
      .order("name", { ascending: true });

    if (error) {
      return { data: [], error: error.message };
    }
    return { data: data || [], error: null };
  } catch (err) {
    return { data: [], error: err instanceof Error ? err.message : "Unknown error" };
  }
}

export async function fetchRestaurantById(
  id: string
): Promise<{ data: Restaurant | null; error: string | null }> {
  try {
    if (!supabase) {
      return { data: null, error: "Supabase client not initialized" };
    }

    const { data, error } = await supabase
      .from("restaurants")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data || null, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Unknown error" };
  }
}

export async function searchRestaurants(
  query: string
): Promise<{ data: Restaurant[]; error: string | null }> {
  try {
    if (!supabase) {
      return { data: [], error: "Supabase client not initialized" };
    }

    const { data, error } = await supabase
      .from("restaurants")
      .select("*")
      .or(`name.ilike.%${query}%,cuisine.ilike.%${query}%`)
      .order("rating", { ascending: false });

    if (error) {
      return { data: [], error: error.message };
    }
    return { data: data || [], error: null };
  } catch (err) {
    return { data: [], error: err instanceof Error ? err.message : "Unknown error" };
  }
}

export async function fetchRestaurantsByCuisine(
  cuisine: string
): Promise<{ data: Restaurant[]; error: string | null }> {
  try {
    if (!supabase) {
      return { data: [], error: "Supabase client not initialized" };
    }

    const { data, error } = await supabase
      .from("restaurants")
      .select("*")
      .ilike("cuisine", `%${cuisine}%`)
      .order("rating", { ascending: false });

    if (error) {
      return { data: [], error: error.message };
    }
    return { data: data || [], error: null };
  } catch (err) {
    return { data: [], error: err instanceof Error ? err.message : "Unknown error" };
  }
}

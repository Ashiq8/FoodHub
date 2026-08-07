import { supabase } from "@/supabase/client";

// ─── Types ─────────────────────────────────────────────────────────────────

export interface MenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  image_url?: string;
  is_available: boolean;
  is_veg: boolean;
  preparation_time: number;
  created_at?: string;
}

// Parsed menu item for UI display
export interface ParsedMenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  veg: boolean;
  rating: number;
  prepTime: string;
  image: string;
  popular?: boolean;
}

// Category with items grouped
export interface MenuCategory {
  id: string;
  category: string;
  items: ParsedMenuItem[];
}

// ─── Parsing helpers ─────────────────────────────────────────────────────────

function parseMenuItemForDisplay(item: MenuItem): ParsedMenuItem {
  return {
    id: item.id,
    name: item.name,
    description: item.description || "",
    price: `$${item.price.toFixed(2)}`,
    veg: item.is_veg,
    rating: 4.3 + Math.random() * 0.7, // Mock rating since not in DB
    prepTime: `${item.preparation_time} min`,
    image: item.image_url || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop",
    popular: item.preparation_time <= 15,
  };
}

function groupByCategory(items: MenuItem[]): MenuCategory[] {
  const grouped = items.reduce((acc, item) => {
    const cat = item.category;
    if (!acc[cat]) {
      acc[cat] = [];
    }
    acc[cat].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  return Object.entries(grouped).map(([category, catItems], index) => ({
    id: `cat-${index}`,
    category,
    items: catItems.map(parseMenuItemForDisplay),
  }));
}

// ─── Data fetching via Supabase ───────────────────────────────────────────────

export async function fetchMenuItemsByRestaurant(
  restaurantId: string
): Promise<{ data: MenuCategory[]; error: string | null }> {
  try {
    if (!supabase) {
      return { data: [], error: "Supabase client not initialized" };
    }

    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .eq("is_available", true)
      .order("category", { ascending: true })
      .order("name", { ascending: true });

    if (error) {
      return { data: [], error: error.message };
    }

    const categories = groupByCategory(data || []);
    return { data: categories, error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

export async function fetchAllMenuItems(): Promise<{
  data: MenuItem[];
  error: string | null;
}> {
  try {
    if (!supabase) {
      return { data: [], error: "Supabase client not initialized" };
    }

    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .eq("is_available", true)
      .order("restaurant_id", { ascending: true })
      .order("category", { ascending: true });

    if (error) {
      return { data: [], error: error.message };
    }

    return { data: data || [], error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

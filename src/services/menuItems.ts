import { supabase } from "@/supabase/client";

// ─── Types (matching JSON format expected by RestaurantDetailsPage) ─────────────

export interface MenuItem {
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

export interface MenuCategory {
  id: string;
  category: string;
  items: MenuItem[];
}

// ─── Supabase fetch ─────────────────────────────────────────────────────────────

interface SupabaseMenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  is_available: boolean;
  is_veg: boolean;
  preparation_time: number;
}

/**
 * Fetch menu items for a restaurant from Supabase and group by category.
 * Returns data in the same format as menu-items.json.
 */
export async function fetchMenuItemsByRestaurant(
  restaurantId: string
): Promise<{ data: MenuCategory[]; error: string | null }> {
  try {
    if (!supabase) {
      return { data: [], error: "Database not connected" };
    }

    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .eq("is_available", true)
      .order("category", { ascending: true });

    if (error) {
      return { data: [], error: error.message };
    }

    const items = (data || []) as SupabaseMenuItem[];

    // Group by category
    const grouped = items.reduce((acc, item) => {
      const cat = item.category || "Other";
      if (!acc[cat]) {
        acc[cat] = [];
      }
      acc[cat].push(item);
      return acc;
    }, {} as Record<string, SupabaseMenuItem[]>);

    // Transform to JSON format
    const categories: MenuCategory[] = Object.entries(grouped).map(
      ([category, catItems], index) => ({
        id: `cat-${index}`,
        category,
        items: catItems.map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description || "",
          price: `$${item.price.toFixed(2)}`,
          veg: item.is_veg,
          rating: 4.0 + Math.random() * 0.9, // Mock rating
          prepTime: `${item.preparation_time} min`,
          image:
            item.image_url ||
            "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop",
          popular: item.preparation_time <= 15,
        })),
      })
    );

    return { data: categories, error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

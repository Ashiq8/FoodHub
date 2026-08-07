import { supabase } from "@/supabase/client";

// ─── Types matching menu-items.json ─────────────────────────────────────────

export interface MenuItemRow {
  id: string;
  name: string;
  description: string;
  price: string; // "₹280"
  veg: boolean;
  rating: number;
  prepTime: string; // "25 min"
  image: string;
  popular?: boolean;
}

export interface MenuCategory {
  id: string;
  category: string;
  items: MenuItemRow[];
}

// ─── Fetch from Supabase and format ─────────────────────────────────────────

export async function fetchMenuItemsByRestaurant(
  restaurantId: string
): Promise<MenuCategory[]> {
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .eq("is_available", true)
    .order("category", { ascending: true });

  if (error || !data || data.length === 0) {
    return [];
  }

  // Group items by category
  const grouped: Record<string, MenuItemRow[]> = {};

  for (const item of data) {
    const cat = item.category || "Other";
    if (!grouped[cat]) {
      grouped[cat] = [];
    }

    // Format price as ₹
    const formattedPrice = `₹${item.price}`;

    // Format prepTime
    const formattedPrepTime = item.preparation_time
      ? `${item.preparation_time} min`
      : "20 min";

    // Use image_url or placeholder
    const imageUrl =
      item.image_url && item.image_url.trim() !== ""
        ? item.image_url
        : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop";

    grouped[cat].push({
      id: item.id,
      name: item.name,
      description: item.description || "",
      price: formattedPrice,
      veg: item.is_veg ?? true,
      rating: item.rating ?? 4.3,
      prepTime: formattedPrepTime,
      image: imageUrl,
      popular: item.popular ?? false,
    });
  }

  // Convert to array format matching JSON structure
  const categoryOrder = [
    "Recommended",
    "Starters",
    "Main Course",
    "Biryani",
    "Pizza",
    "Burgers",
    "Desserts",
    "Drinks",
  ];

  const categories: MenuCategory[] = [];

  // Add ordered categories first
  for (const catName of categoryOrder) {
    if (grouped[catName]) {
      categories.push({
        id: `cat-${catName.toLowerCase().replace(/\s+/g, "-")}`,
        category: catName,
        items: grouped[catName],
      });
      delete grouped[catName];
    }
  }

  // Add remaining categories (dynamic)
  for (const [catName, items] of Object.entries(grouped)) {
    categories.push({
      id: `cat-${catName.toLowerCase().replace(/\s+/g, "-")}`,
      category: catName,
      items,
    });
  }

  return categories;
}

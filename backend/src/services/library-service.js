import { sanitizePlainText } from "../utils/sanitize.js";

export const createLibraryService = ({ orderModel }) => ({
  async getLibraryByEmail(email) {
    const normalizedEmail = sanitizePlainText(email).toLowerCase();
    const items = await orderModel.getLibraryByEmail(normalizedEmail);
    return items;
  },
  async verifyItemOwnership(email, songId) {
    const normalizedEmail = sanitizePlainText(email).toLowerCase();
    const items = await orderModel.getLibraryByEmail(normalizedEmail);
    const item = items.find((i) => i.id === songId || i.item_id === songId);
    return !!item;
  },
  async getProductById(productId) {
    const { supabase } = await import("../config/supabase.js");
    const { data, error } = await supabase
      .from('products')
      .select('id, title, category_id, experience')
      .eq('id', productId)
      .single();
    
    if (error) return null;
    return data;
  },
  async getAllProducts() {
    const { supabase } = await import("../config/supabase.js");
    const { data, error } = await supabase
      .from('products')
      .select('id, title, image, experience')
      .order('title', { ascending: true });

    if (error || !data) return [];

    // Format to match the shape of library items so the player works identically
    return data.map((p) => ({
      item_id: p.id,
      id: p.id,
      title: p.title,
      image: p.image || "",
      experience: p.experience || null,
      audioUrl: p.experience?.audio_url || null,
      embedCode: p.experience?.embed_code || null,
      order_id: "admin-preview",
      quantity: 1,
    }));
  },
});

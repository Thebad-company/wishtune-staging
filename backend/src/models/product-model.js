import { supabase } from "../config/supabase.js";
import { logger } from "../config/logger.js";
import crypto from "node:crypto";

export const createProductModel = () => {
  return {
    async getAllProducts() {
      const { data, error } = await supabase.from("products").select("*");
      if (error) {
        logger.error({ err: error }, "Error fetching products");
        throw error;
      }
      return data;
    },
    async createProduct(productData) {
      const product = {
        id: productData.id || crypto.randomUUID(),
        ...productData
      };
      const { data, error } = await supabase.from("products").insert(product).select().single();
      if (error) {
        logger.error({ err: error }, "Error creating product");
        throw error;
      }
      return data;
    },
    async updateProduct(id, productData) {
      const { data, error } = await supabase.from("products").update(productData).eq("id", id).select().single();
      if (error) {
        logger.error({ err: error, id }, "Error updating product");
        throw error;
      }
      return data;
    },
    async deleteProduct(id) {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) {
        logger.error({ err: error, id }, "Error deleting product");
        throw error;
      }
      return true;
    }
  };
};

import crypto from "node:crypto";
import { supabase } from "../config/supabase.js";
import { logger } from "../config/logger.js";

export const userModelSchema = Object.freeze({
  id: "string",
  email: "string",
  phone: "string",
  createdAt: "string",
  verifiedAt: "string",
  lastLoginAt: "string",
});

export const createUserModel = () => {
  return {
    schema: userModelSchema,
    async findByEmail(email) {
      const normalizedEmail = String(email || "").toLowerCase();
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("email", normalizedEmail)
        .single();
      
      if (error || !data) return null;
      
      return {
        id: data.id,
        email: data.email,
        phone: data.phone,
        createdAt: data.created_at,
        verifiedAt: data.verified_at,
        lastLoginAt: data.last_login_at,
      };
    },
    async createVerifiedUser(email, timestampIso, phone = null) {
      const normalizedEmail = String(email || "").toLowerCase();
      const user = {
        id: crypto.randomUUID(),
        email: normalizedEmail,
        phone,
        created_at: timestampIso,
        verified_at: timestampIso,
        last_login_at: timestampIso,
      };

      const { data, error } = await supabase.from("users").insert(user).select().single();
      if (error) logger.error({ err: error, email: normalizedEmail }, "Error creating user");
      
      const savedUser = data || user;
      return {
        id: savedUser.id,
        email: savedUser.email,
        phone: savedUser.phone,
        createdAt: savedUser.created_at,
        verifiedAt: savedUser.verified_at,
        lastLoginAt: savedUser.last_login_at,
      };
    },
    async markLogin(email, timestampIso) {
      const normalizedEmail = String(email || "").toLowerCase();
      
      const { data, error } = await supabase
        .from("users")
        .update({ last_login_at: timestampIso })
        .eq("email", normalizedEmail)
        .select()
        .single();
        
      if (error) {
        logger.error({ err: error, email: normalizedEmail }, "Error marking login");
        return null;
      }
      
      return {
        id: data.id,
        email: data.email,
        phone: data.phone,
        createdAt: data.created_at,
        verifiedAt: data.verified_at,
        lastLoginAt: data.last_login_at,
      };
    },
  };
};

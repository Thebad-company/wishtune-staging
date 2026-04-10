import { supabase } from "../config/supabase.js";
import { logger } from "../config/logger.js";

export const authCodeSchema = Object.freeze({
  email: "string",
  codeHash: "string",
  expiresAtMs: "number",
  attempts: "number",
  createdAt: "string",
});

export const createAuthCodeModel = () => {
  return {
    schema: authCodeSchema,

    async save(codeRecord) {
      const { error } = await supabase
        .from("auth_codes")
        .upsert(
          {
            email: codeRecord.email,
            code_hash: codeRecord.codeHash,
            expires_at_ms: codeRecord.expiresAtMs,
            attempts: codeRecord.attempts,
            created_at: codeRecord.createdAt,
          },
          { onConflict: "email" },
        );

      if (error) {
        logger.error({ err: error }, "Failed to save auth code");
        throw error;
      }
      return codeRecord;
    },

    async findByEmail(email) {
      const normalizedEmail = String(email || "").toLowerCase();
      const { data, error } = await supabase
        .from("auth_codes")
        .select("*")
        .eq("email", normalizedEmail)
        .single();

      if (error || !data) return null;

      return {
        email: data.email,
        codeHash: data.code_hash,
        expiresAtMs: data.expires_at_ms,
        attempts: data.attempts,
        createdAt: data.created_at,
      };
    },

    async deleteByEmail(email) {
      const normalizedEmail = String(email || "").toLowerCase();
      const { error } = await supabase
        .from("auth_codes")
        .delete()
        .eq("email", normalizedEmail);

      if (error) {
        logger.warn({ err: error, email: normalizedEmail }, "Failed to delete auth code");
      }
    },

    async incrementAttempts(email) {
      const normalizedEmail = String(email || "").toLowerCase();

      // Fetch current, increment, update — Supabase JS v2 has no native increment
      const { data: existing, error: fetchError } = await supabase
        .from("auth_codes")
        .select("attempts")
        .eq("email", normalizedEmail)
        .single();

      if (fetchError || !existing) return null;

      const newAttempts = existing.attempts + 1;

      const { data, error } = await supabase
        .from("auth_codes")
        .update({ attempts: newAttempts })
        .eq("email", normalizedEmail)
        .select()
        .single();

      if (error || !data) return null;

      return {
        email: data.email,
        codeHash: data.code_hash,
        expiresAtMs: data.expires_at_ms,
        attempts: data.attempts,
        createdAt: data.created_at,
      };
    },
  };
};

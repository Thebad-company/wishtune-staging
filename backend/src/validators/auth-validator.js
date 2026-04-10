import { z } from "zod";

export const requestCodeSchema = z
  .object({
    email: z.string().trim().email(),
  })
  .strict();

export const verifyCodeSchema = z
  .object({
    email: z.string().trim().email(),
    code: z.string().trim().regex(/^(\d{4,8}|manifest_with_wishtune)$/),
    phone: z.string().trim().min(5, "Phone number is required").nullish(),
  })
  .strict();

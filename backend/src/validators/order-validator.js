import { z } from "zod";

const deliveryUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (value) => value.startsWith("/") || value.startsWith("http://") || value.startsWith("https://"),
    "deliveryUrl must be a relative or absolute URL",
  );

const orderItemSchema = z
  .object({
    id: z.string().trim().min(1).max(100).optional(),
    title: z.string().trim().min(1).max(200),
    quantity: z.number().int().positive().max(100).optional(),
    unitPrice: z.number().nonnegative().optional(),
    deliveryUrl: deliveryUrlSchema,
  })
  .strict();

export const sendOrderEmailSchema = z
  .object({
    id: z.string().trim().min(1).max(80),
    email: z.string().trim().email(),
    items: z.array(orderItemSchema).max(50).optional(),
    paymentStatus: z.string().trim().max(50).optional(),
    paymentProvider: z.string().trim().max(50).optional(),
    paymentId: z.string().trim().max(120).nullable().optional(),
    paymentOrderId: z.string().trim().max(120).nullable().optional(),
    paymentSignature: z.string().trim().max(200).nullable().optional(),
    total: z.number().nonnegative().optional(),
    createdAt: z.string().datetime().optional(),
  })
  .passthrough();

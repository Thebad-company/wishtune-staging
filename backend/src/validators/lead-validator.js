import { z } from "zod";

export const leadCaptureSchema = z
  .object({
    email: z.string().trim().email(),
    source: z.string().trim().min(1).max(100).optional(),
    metadata: z.record(z.string().max(100), z.unknown()).optional(),
    capturedAt: z.string().datetime().optional(),
  })
  .strict();

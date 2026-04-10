import { sanitizeMetadata, sanitizePlainText } from "../utils/sanitize.js";
import { nowIso } from "../utils/time.js";

export const createLeadService = ({ leadModel }) => ({
  async captureLead(payload) {
    const normalizedLead = {
      email: sanitizePlainText(payload.email).toLowerCase(),
      source: sanitizePlainText(payload.source || "unknown").slice(0, 100),
      metadata: sanitizeMetadata(payload.metadata),
      capturedAt: payload.capturedAt || nowIso(),
    };

    return leadModel.create(normalizedLead);
  },
});

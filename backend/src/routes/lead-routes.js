import { Router } from "express";

import { asyncHandler } from "../utils/async-handler.js";
import { leadCaptureSchema } from "../validators/lead-validator.js";

export const createLeadRoutes = ({ leadController, validateBody }) => {
  const router = Router();

  router.post(
    "/api/lead/capture",
    validateBody(leadCaptureSchema),
    asyncHandler(leadController.captureLead),
  );

  return router;
};

import { Router } from "express";

import { createAuthRoutes } from "./auth-routes.js";
import { createHealthRoutes } from "./health-routes.js";
import { createLeadRoutes } from "./lead-routes.js";
import { createLibraryRoutes } from "./library-routes.js";
import { createOrderRoutes } from "./order-routes.js";
import { createPaymentRoutes } from "./payment-routes.js";
import { createProductRoutes } from "./product-routes.js";
import { createUploadRoutes } from "./upload-routes.js";

export const createApiRouter = ({ controllers, middlewares }) => {
  const router = Router();

  router.use(createHealthRoutes({ healthController: controllers.health }));
  router.use(
    createAuthRoutes({
      authController: controllers.auth,
      validateBody: middlewares.validateBody,
      requireJwt: middlewares.requireJwt,
      optionalJwt: middlewares.optionalJwt,
      requestCodeRateLimit: middlewares.requestCodeRateLimit,
      verifyCodeRateLimit: middlewares.verifyCodeRateLimit,
    }),
  );
  router.use(
    createLeadRoutes({
      leadController: controllers.lead,
      validateBody: middlewares.validateBody,
    }),
  );
  router.use(
    createOrderRoutes({
      orderEmailController: controllers.orderEmail,
      validateBody: middlewares.validateBody,
      requireJwt: middlewares.requireJwt,
      requireAdmin: middlewares.requireAdmin,
    }),
  );
  router.use(
    createLibraryRoutes({
      libraryController: controllers.library,
      requireJwt: middlewares.requireJwt,
      optionalJwt: middlewares.optionalJwt,
    }),
  );
  router.use(
    createPaymentRoutes({
      paymentController: controllers.payment,
      requireJwt: middlewares.requireJwt,
    }),
  );
  router.use(
    "/api/products",
    createProductRoutes({
      controllers,
      middlewares,
    }),
  );
  router.use(
    "/api/upload",
    createUploadRoutes({
      controllers,
      middlewares,
    }),
  );

  return router;
};

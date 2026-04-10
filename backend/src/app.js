import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createAuthController } from "./controllers/auth-controller.js";
import { createHealthController } from "./controllers/health-controller.js";
import { createLeadController } from "./controllers/lead-controller.js";
import { createLibraryController } from "./controllers/library-controller.js";
import { createOrderEmailController } from "./controllers/order-email-controller.js";
import { createPaymentController } from "./controllers/payment-controller.js";
import { createProductController } from "./controllers/product-controller.js";
import { createUploadController } from "./controllers/upload-controller.js";
import { createAuthCodeModel } from "./models/auth-code-model.js";
import { createLeadModel } from "./models/lead-model.js";
import { createOrderModel } from "./models/order-model.js";
import { createUserModel } from "./models/user-model.js";
import { createProductModel } from "./models/product-model.js";
import { createJwtVerificationMiddleware } from "./middlewares/authenticate-jwt.js";
import { createRequireAdminMiddleware } from "./middlewares/require-admin.js";
import { createAuthRateLimiters } from "./middlewares/auth-rate-limit.js";
import { errorHandler, notFoundHandler } from "./middlewares/error-handler.js";
import { requestLogger } from "./middlewares/request-logger.js";
import { createSecurityMiddlewares } from "./middlewares/security.js";
import { validateBody } from "./middlewares/validate-request.js";
import { createApiRouter } from "./routes/index.js";
import { createAuthEmailService } from "./services/auth-email-service.js";
import { createAuthService } from "./services/auth-service.js";
import { createLeadService } from "./services/lead-service.js";
import { createGoogleSheetService } from "./services/google-sheet-service.js";
import { createLibraryService } from "./services/library-service.js";
import { createOrderEmailService } from "./services/order-email-service.js";
import { createPaymentService } from "./services/payment-service.js";
import { createLogEmailProvider } from "./services/providers/log-email-provider.js";
import { createNodemailerEmailProvider } from "./services/providers/nodemailer-email-provider.js";
import { createSendgridEmailProvider } from "./services/providers/sendgrid-email-provider.js";
import { logger } from "./config/logger.js";

export const createApp = (config) => {
  const app = express();

  const leadModel = createLeadModel({ maxRecords: config.storage.maxLeads });
  const orderModel = createOrderModel({ maxRecords: config.storage.maxEmailEvents });
  const userModel = createUserModel();
  const authCodeModel = createAuthCodeModel();
  const productModel = createProductModel();

  const googleSheetService = createGoogleSheetService({ config });
  const leadService = createLeadService({ leadModel });

  const providers = {
    log: createLogEmailProvider({ logger }),
    smtp: createNodemailerEmailProvider({
      host: config.email.smtp.host,
      port: config.email.smtp.port,
      secure: config.email.smtp.secure,
      user: config.email.smtp.user,
      pass: config.email.smtp.pass,
      fromAddress: config.email.from,
    }),
    sendgrid: createSendgridEmailProvider({
      apiKey: config.email.sendgridApiKey,
      fromAddress: config.email.from,
    }),
  };

  const authEmailService = createAuthEmailService({
    providers,
    emailConfig: config.email,
    authConfig: config.auth,
  });

  const authService = createAuthService({
    userModel,
    authCodeModel,
    authEmailService,
    googleSheetService,
    authConfig: {
      jwtSecret: config.auth.jwtSecret,
      jwtExpiresIn: config.auth.jwtExpiresIn,
      jwtIssuer: config.auth.jwtIssuer,
      codeLength: config.auth.codeLength,
      codeTtlMs: config.auth.codeTtlMs,
      maxAttempts: config.auth.maxCodeAttempts,
    },
  });

  const libraryService = createLibraryService({ orderModel });

  const orderEmailService = createOrderEmailService({
    emailConfig: config.email,
    orderModel,
    providers,
  });

  const paymentService = createPaymentService({ config, orderModel, orderEmailService, googleSheetService });

  const controllers = {
    health: createHealthController({ appName: config.app.name, emailMode: config.email.mode }),
    auth: createAuthController({ authService, authCookieConfig: config.auth.cookie }),
    lead: createLeadController({ leadService }),
    orderEmail: createOrderEmailController({ orderEmailService, orderModel }),
    library: createLibraryController({ libraryService }),
    payment: createPaymentController({ paymentService, orderModel }),
    product: createProductController({ productModel }),
    upload: createUploadController(),
  };

  const securityMiddlewares = createSecurityMiddlewares({
    allowedOrigins: config.security.allowedOrigins,
    rateLimitConfig: config.security.rateLimit,
    allowLocalhostDev: config.logging.nodeEnv !== "production",
  });
  const authRateLimiters = createAuthRateLimiters({
    rateLimitConfig: config.auth.rateLimit,
  });

  const middlewares = {
    validateBody,
    requestCodeRateLimit: authRateLimiters.requestCodeLimiter,
    verifyCodeRateLimit: authRateLimiters.verifyCodeLimiter,
    requireJwt: createJwtVerificationMiddleware({
      required: true,
      jwtSecret: config.auth.jwtSecret,
      jwtIssuer: config.auth.jwtIssuer,
      jwtAlgorithms: config.auth.jwtAlgorithms,
      cookieName: config.auth.cookie.name,
    }),
    optionalJwt: createJwtVerificationMiddleware({
      required: false,
      jwtSecret: config.auth.jwtSecret,
      jwtIssuer: config.auth.jwtIssuer,
      jwtAlgorithms: config.auth.jwtAlgorithms,
      cookieName: config.auth.cookie.name,
    }),
    requireAdmin: createRequireAdminMiddleware(),
  };

  app.disable("x-powered-by");
  app.use(requestLogger);
  app.use(securityMiddlewares.helmetMiddleware);
  app.use(securityMiddlewares.enforceAllowedOrigin);
  app.use(securityMiddlewares.corsMiddleware);
  app.use(express.json({
    limit: config.server.jsonLimit,
    verify: (req, res, buf) => {
      req.rawBody = buf;
    }
  }));
  app.use(securityMiddlewares.rateLimiter);

  const storagePath = path.join(process.cwd(), "storage");
  // Images are public (product thumbnails). Audio is NOT — must go through /api/library/stream/:songId
  app.use("/api/media/images", express.static(path.join(storagePath, "images")));

  app.get("/", (_req, res) => {
    res.status(200).json({ ok: true, service: config.app.name });
  });

  app.use(createApiRouter({ controllers, middlewares }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

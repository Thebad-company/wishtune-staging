import crypto from "node:crypto";

import jwt from "jsonwebtoken";

import { HTTP_STATUS } from "../constants/http-status.js";
import { AppError } from "../utils/app-error.js";
import { sanitizePlainText } from "../utils/sanitize.js";
import { nowIso } from "../utils/time.js";

const hashCode = (value) =>
  crypto.createHash("sha256").update(String(value || "")).digest("hex");

const generateNumericCode = (length) => {
  const min = 10 ** (length - 1);
  const max = (10 ** length) - 1;
  return String(crypto.randomInt(min, max + 1));
};

const buildUserPayload = (user) => ({
  id: user.id,
  email: user.email,
  phone: user.phone,
  createdAt: user.createdAt,
  lastLoginAt: user.lastLoginAt,
});

export const createAuthService = ({ userModel, authCodeModel, authEmailService, googleSheetService, authConfig }) => ({
  async requestCode(payload) {
    const email = sanitizePlainText(payload.email).toLowerCase();
    const now = Date.now();

    // Whitelist check for payment gateway review/testing
    if (email === "test@wishtune.com") {
      return {
        expiresInSeconds: Math.floor(authConfig.codeTtlMs / 1000),
        debugCode: "123456",
      };
    }

    if (email === "admin@wishtune.com") {
      return {
        expiresInSeconds: Math.floor(authConfig.codeTtlMs / 1000),
        debugCode: "password required",
      };
    }

    const code = generateNumericCode(authConfig.codeLength);

    await authCodeModel.save({
      email,
      codeHash: hashCode(code),
      expiresAtMs: now + authConfig.codeTtlMs,
      attempts: 0,
      createdAt: nowIso(),
    });

    const delivery = await authEmailService.sendVerificationCode({
      email,
      code,
    });

    return {
      expiresInSeconds: Math.floor(authConfig.codeTtlMs / 1000),
      debugCode: delivery.debugCode,
    };
  },

  async verifyCode(payload) {
    const email = sanitizePlainText(payload.email).toLowerCase();
    const submittedCode = sanitizePlainText(payload.code);
    const phone = payload.phone ? sanitizePlainText(payload.phone) : null;
    const submittedCodeHash = hashCode(submittedCode);

    // Whitelist check for payment gateway review/testing
    if (email === "test@wishtune.com" && submittedCode === "123456") {
      // Proceed to login/signup even without a record in authCodeModel
    } else if (email === "admin@wishtune.com" && submittedCode === "manifest_with_wishtune") {
      // Admin password bypass
    } else {
      const codeRecord = await authCodeModel.findByEmail(email);

      if (!codeRecord) {
        throw new AppError(HTTP_STATUS.BAD_REQUEST, "Invalid or expired verification code", {
          code: "INVALID_CODE",
        });
      }

      if (Date.now() > codeRecord.expiresAtMs) {
        await authCodeModel.deleteByEmail(email);
        throw new AppError(HTTP_STATUS.BAD_REQUEST, "Verification code expired. Request a new code.", {
          code: "CODE_EXPIRED",
        });
      }

      if (codeRecord.attempts >= authConfig.maxAttempts) {
        await authCodeModel.deleteByEmail(email);
        throw new AppError(HTTP_STATUS.BAD_REQUEST, "Too many invalid attempts. Request a new code.", {
          code: "CODE_ATTEMPTS_EXCEEDED",
        });
      }

      if (submittedCodeHash !== codeRecord.codeHash) {
        const updatedCode = await authCodeModel.incrementAttempts(email);
        if (updatedCode && updatedCode.attempts >= authConfig.maxAttempts) {
          await authCodeModel.deleteByEmail(email);
        }

        throw new AppError(HTTP_STATUS.BAD_REQUEST, "Invalid or expired verification code", {
          code: "INVALID_CODE",
        });
      }

      await authCodeModel.deleteByEmail(email);
    }

    const timestampIso = nowIso();
    let user = await userModel.findByEmail(email);

    if (!user) {
      user = await userModel.createVerifiedUser(email, timestampIso, phone);

      // Sync new signup to Google Sheets
      if (googleSheetService) {
        googleSheetService.appendData("SIGNUP", {
          email: user.email,
          phone: user.phone,
          id: user.id,
          capturedAt: user.createdAt
        }).catch(err => console.error("Sheet Sync (Signup) Fail:", err));
      }
    } else {
      user = await userModel.markLogin(email, timestampIso);
    }

    const token = jwt.sign(
      {
        email: user.email,
      },
      authConfig.jwtSecret,
      {
        expiresIn: authConfig.jwtExpiresIn,
        issuer: authConfig.jwtIssuer,
        subject: user.id,
      },
    );

    return {
      token,
      user: buildUserPayload(user),
    };
  },

  async getCurrentUser(email) {
    const normalizedEmail = sanitizePlainText(email).toLowerCase();
    const user = await userModel.findByEmail(normalizedEmail);

    if (!user) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Account not found", {
        code: "ACCOUNT_NOT_FOUND",
      });
    }

    return buildUserPayload(user);
  },
});

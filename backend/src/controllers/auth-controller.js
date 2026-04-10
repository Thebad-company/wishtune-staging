import { HTTP_STATUS } from "../constants/http-status.js";
import { config } from "../config/env.js";

const buildAuthCookieOptions = (authCookieConfig) => ({
  httpOnly: true,
  secure: authCookieConfig.secure,
  sameSite: authCookieConfig.sameSite,
  maxAge: authCookieConfig.maxAgeMs,
  path: authCookieConfig.path,
  ...(authCookieConfig.domain ? { domain: authCookieConfig.domain } : {}),
});

const buildClearCookieOptions = (authCookieConfig) => ({
  httpOnly: true,
  secure: authCookieConfig.secure,
  sameSite: authCookieConfig.sameSite,
  path: authCookieConfig.path,
  ...(authCookieConfig.domain ? { domain: authCookieConfig.domain } : {}),
});

const enrichUser = (user) => {
  if (!user) return null;
  return {
    ...user,
    isAdmin: config.admin.emails.includes(user.email.toLowerCase()),
  };
};

export const createAuthController = ({ authService, authCookieConfig }) => ({
  async requestCode(req, res) {
    const result = await authService.requestCode(req.validatedBody);
    const payload = {
      ok: true,
      expiresInSeconds: result.expiresInSeconds,
    };

    if (result.debugCode) {
      payload.debugCode = result.debugCode;
    }

    res.status(HTTP_STATUS.OK).json(payload);
  },

  async verifyCode(req, res) {
    const result = await authService.verifyCode(req.validatedBody);
    res.cookie(
      authCookieConfig.name,
      result.token,
      buildAuthCookieOptions(authCookieConfig),
    );

    res.status(HTTP_STATUS.OK).json({
      ok: true,
      user: enrichUser(result.user),
      token: result.token,
    });
  },

  async logout(_req, res) {
    res.clearCookie(authCookieConfig.name, buildClearCookieOptions(authCookieConfig));
    res.status(HTTP_STATUS.OK).json({
      ok: true,
    });
  },

  async getMe(req, res) {
    if (!req.auth?.email) {
      return res.status(HTTP_STATUS.OK).json({
        ok: true,
        user: null,
      });
    }

    const user = await authService.getCurrentUser(req.auth.email);

    res.status(HTTP_STATUS.OK).json({
      ok: true,
      user: enrichUser(user),
    });
  },
});

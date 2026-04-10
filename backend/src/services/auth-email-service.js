import { AppError } from "../utils/app-error.js";
import { HTTP_STATUS } from "../constants/http-status.js";

const buildCodeEmailHtml = ({ code }) => {
  return `
  <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111;">
    <h2 style="margin:0 0 12px;">Your Wishtune Verification Code</h2>
    <p style="margin:0 0 8px;">Use this code to continue:</p>
    <p style="margin:0 0 16px;font-size:28px;letter-spacing:4px;font-weight:700;">${code}</p>
    <p style="margin:0;color:#555;">This code expires in 10 minutes.</p>
  </div>`;
};

export const createAuthEmailService = ({ providers, emailConfig, authConfig }) => ({
  async sendVerificationCode({ email, code }) {
    const provider = providers[emailConfig.mode];
    if (!provider) {
      throw new AppError(HTTP_STATUS.INTERNAL_SERVER_ERROR, "Unsupported email mode", {
        code: "UNSUPPORTED_EMAIL_MODE",
      });
    }

    const subject = "Your Wishtune login code";
    const html = buildCodeEmailHtml({ code });

    await provider.send({
      to: email,
      subject,
      html,
      meta: {
        type: "auth-code",
        code, // Pass the raw code for logging
      },
    });

    return {
      mode: emailConfig.mode,
      debugCode: authConfig.debugCodeEnabled ? code : undefined,
    };
  },
});

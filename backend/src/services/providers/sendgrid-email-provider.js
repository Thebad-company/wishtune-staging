import { HTTP_STATUS } from "../../constants/http-status.js";
import { AppError } from "../../utils/app-error.js";

export const createSendgridEmailProvider = ({ apiKey, fromAddress }) => ({
  async send({ to, subject, html }) {
    if (!apiKey || !fromAddress) {
      throw new AppError(HTTP_STATUS.INTERNAL_SERVER_ERROR, "SendGrid is not configured", {
        code: "SENDGRID_MISCONFIGURED",
      });
    }

    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: fromAddress },
        subject,
        content: [{ type: "text/html", value: html }],
      }),
    });

    if (!response.ok) {
      const rawBody = await response.text();
      throw new AppError(HTTP_STATUS.BAD_GATEWAY, "Email delivery failed", {
        code: "SENDGRID_REQUEST_FAILED",
        details: {
          status: response.status,
          body: rawBody || response.statusText,
        },
      });
    }
  },
});

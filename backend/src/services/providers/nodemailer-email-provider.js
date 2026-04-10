import nodemailer from "nodemailer";
import { HTTP_STATUS } from "../../constants/http-status.js";
import { AppError } from "../../utils/app-error.js";

export const createNodemailerEmailProvider = ({ host, port, secure, user, pass, fromAddress }) => {
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
    // Add timeouts to prevent hanging
    connectionTimeout: 10000, // 10s
    greetingTimeout: 10000,   // 10s
    socketTimeout: 30000,     // 30s
  });

  return {
    async send({ to, subject, html }) {
      if (!host || !user || !pass || !fromAddress) {
        throw new AppError(HTTP_STATUS.INTERNAL_SERVER_ERROR, "SMTP is not configured properly", {
          code: "SMTP_MISCONFIGURED",
        });
      }

      // Redirect emails from the sender to a specific Gmail address as per user request
      let recipient = to;
      if (to === "wishtune@gocommercially.com") {
        recipient = "visuyal10@gmail.com";
      }

      try {
        await transporter.sendMail({
          from: fromAddress,
          to: recipient,
          subject,
          html,
        });
      } catch (error) {
        throw new AppError(HTTP_STATUS.BAD_GATEWAY, "Email delivery failed", {
          code: "SMTP_REQUEST_FAILED",
          details: {
            message: error.message,
            stack: error.stack,
          },
        });
      }
    },
  };
};

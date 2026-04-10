export const createLogEmailProvider = ({ logger }) => ({
  async send({ to, subject, orderId, itemCount, meta, html }) {
    const emailType = meta?.type || "order";
    const htmlPreview =
      emailType === "auth-code"
        ? (meta?.code || (typeof html === "string" ? html.match(/font-size:28px.*?>(.*?)<\/p>/)?.[1] || "No code found" : "No content"))
        : (typeof html === "string" ? html.slice(0, 140) : "");

    logger.info(
      {
        to,
        subject,
        orderId,
        itemCount,
        emailType,
        htmlPreview,
      },
      "EMAIL_MODE=log",
    );

    if (emailType === "auth-code") {
      console.log("\n" + "=".repeat(50));
      console.log(`🔥 VERIFICATION CODE FOR ${to}: ${htmlPreview} 🔥`);
      console.log("=".repeat(50) + "\n");
    }
  },
});

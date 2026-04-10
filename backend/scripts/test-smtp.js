import { config } from "../src/config/env.js";
import { createNodemailerEmailProvider } from "../src/services/providers/nodemailer-email-provider.js";

async function testSmtp() {
  console.log("Testing SMTP Configuration...");
  console.log(`Mode: ${config.email.mode}`);
  console.log(`Host: ${config.email.smtp.host}`);
  console.log(`User: ${config.email.smtp.user}`);
  
  if (config.email.mode !== "smtp") {
    console.error("Error: EMAIL_MODE is not set to 'smtp' in your .env file.");
    process.exit(1);
  }

  const { host, port, secure, user, pass } = config.email.smtp;
  const fromAddress = config.email.from;
  const toAddress = process.argv[2] || fromAddress;

  console.log("\nAttempting to send test email...");
  console.log(`From: ${fromAddress}`);
  console.log(`To: ${toAddress}`);
  
  const provider = createNodemailerEmailProvider({
    host,
    port,
    secure,
    user,
    pass,
    fromAddress
  });

  try {
    await provider.send({
      to: toAddress,
      subject: "Test Email from Wishtune Backend",
      html: "<h1>It works!</h1><p>If you're reading this, your SMTP configuration is correct and the password was successfully decrypted.</p>"
    });
    console.log("\n✅ Success! Test email sent to:", toAddress);
    console.log("Check your inbox (or spam folder).");
  } catch (error) {
    console.error("\n❌ Error sending email:");
    console.error(error.message);
    if (error.details) {
      console.error("Details:", JSON.stringify(error.details, null, 2));
    }
  }
}

testSmtp();

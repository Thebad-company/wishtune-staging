import { createAuthService } from "../src/services/auth-service.js";
import { createAuthCodeModel } from "../src/models/auth-code-model.js";
import { createUserModel } from "../src/models/user-model.js";
import { createAuthEmailService } from "../src/services/auth-email-service.js";
import { createNodemailerEmailProvider } from "../src/services/providers/nodemailer-email-provider.js";
import { config } from "../src/config/env.js";
import { logger } from "../src/config/logger.js";
import { createLogEmailProvider } from "../src/services/providers/log-email-provider.js";

async function testOtpFlow() {
  console.log("--- Starting OTP End-to-End Test ---");
  console.log(`Email Mode: ${config.email.mode}`);
  
  // 1. Setup services
  const userModel = createUserModel(); 
  const authCodeModel = createAuthCodeModel();
  
  const providers = {
    smtp: createNodemailerEmailProvider({
      ...config.email.smtp,
      fromAddress: config.email.from
    }),
    log: createLogEmailProvider({ logger })
  };

  const authEmailService = createAuthEmailService({
    providers,
    emailConfig: config.email,
    authConfig: config.auth
  });

  const authService = createAuthService({
    userModel,
    authCodeModel,
    authEmailService,
    authConfig: config.auth
  });

  const testEmail = "wishtune@gocommercially.com"; // This should be redirected to visuyal10@gmail.com by the provider

  // 2. Request Code
  console.log(`\n1. Requesting OTP for: ${testEmail}...`);
  try {
    const requestResult = await authService.requestCode({ email: testEmail });
    console.log("✅ Request successful!");
    
    // In debug mode, the code is returned
    const debugCode = requestResult.debugCode;
    console.log(`Debug OTP (from response): ${debugCode}`);
    
    if (!debugCode) {
      console.log("Note: If debugCode is undefined, check your email for the code.");
      process.exit(0); 
    }

    // 3. Verify Code
    console.log(`\n2. Verifying OTP: ${debugCode}...`);
    const verifyResult = await authService.verifyCode({ 
      email: testEmail, 
      code: debugCode 
    });
    
    console.log("✅ Verification successful!");
    console.log("Generated JWT Token:", verifyResult.token.substring(0, 20) + "...");
    console.log("User Email:", verifyResult.user.email);
    
    console.log("\n--- OTP Flow Verified Successfully! ---");
  } catch (error) {
    console.error("\n❌ Error during OTP flow:");
    console.error(error.message);
    if (error.details) {
      console.error("Details:", JSON.stringify(error.details, null, 2));
    }
  }
}

testOtpFlow();

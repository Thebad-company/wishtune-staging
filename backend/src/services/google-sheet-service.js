import { logger } from "../config/logger.js";

/**
 * Service to handle Google Sheets integration via Apps Script Webhook.
 * This is a lightweight way to append data to a spreadsheet without
 * needing complex OAuth setup or the Google Cloud SDK.
 */
export const createGoogleSheetService = ({ config }) => {
  const webhookUrl = config.googleSheet.webhookUrl;

  return {
    /**
     * Send lead data to the Google Sheet.
     * @param {Object} lead - The normalized lead record.
     */
    async appendLead(lead) {
      if (!webhookUrl) {
        logger.debug("Google Sheet Webhook URL not configured. Skipping append.");
        return { success: false, reason: "NOT_CONFIGURED" };
      }

      try {
        const payload = {
          type: "LEAD",
          email: lead.email,
          source: lead.source,
          capturedAt: lead.capturedAt,
          metadata: JSON.stringify(lead.metadata || {}),
        };

        const response = await fetch(webhookUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorText = await response.text();
          logger.error(`Google Sheet append failed with status ${response.status}: ${errorText}`);
          return { success: false, status: response.status };
        }

        return { success: true };
      } catch (error) {
        logger.error(`Error sending data to Google Sheet: ${error.message}`);
        return { success: false, error: error.message };
      }
    },
    
    /**
     * Generic append for other data types (like orders).
     */
    async appendData(type, data) {
        if (!webhookUrl) {
            logger.debug("Google Sheet Webhook URL not configured. Skipping sync.");
            return { success: false };
        }
        
        try {
            logger.info({ type, email: data.email }, "Syncing data to Google Sheet...");
            const response = await fetch(webhookUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type, ...data })
            });
            
            if (!response.ok) {
                logger.error(`Google Sheet sync failed (${type}): ${response.status}`);
            }
            return { success: response.ok };
        } catch (error) {
            logger.error(`Generic Google Sheet append failed: ${error.message}`);
            return { success: false };
        }
    }
  };
};

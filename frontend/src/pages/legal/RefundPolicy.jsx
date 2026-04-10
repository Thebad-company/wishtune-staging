import React, { useEffect } from 'react';
import TextPage from '../TextPage';

const content = `
### 1. Digital Products Only
All products offered on Wishtune are strictly digital and non-tangible. No physical products will be shipped or delivered. Upon purchase, you receive instant access to your digital audio assets.

---

### 2. No Refunds
**All sales are final.** Due to the instant access and digital delivery of our products, we do not offer refunds, exchanges, or cancellations under any circumstances. This includes, but is not limited to:

*   **Accidental purchases** or "change of mind."
*   **Unmet expectations** regarding the content.
*   **Technical issues** due to user error (e.g., entering the wrong email).
*   **Internet limitations** preventing the download of files.

Please review all product descriptions and previews carefully before confirming your purchase.

---

### 3. Product Clarity & Usage
By purchasing from Wishtune, you acknowledge and agree that:

*   **Affirmation Focus:** You are primarily purchasing the affirmation recordings.
*   **Gifted Music:** Any background music provided is a gifted ambient layer and not the primary paid product.
*   **Personal Use Only:** Our products are for your private, non-commercial use only. Resale or redistribution is strictly prohibited.

---

### 4. Unauthorized Distribution
Redistributing, reselling, or uploading Wishtune products to any public platform or file-sharing service is a violation of international copyright laws. This will result in an immediate and permanent ban from our store, and we reserve the right to pursue further legal action.

---

### 5. Chargebacks
Initiating a chargeback without first contacting our support team is considered an act of bad faith and a breach of our terms. Customers who initiate a chargeback will:

1.  **Lose Access** to all previously purchased digital products.
2.  **Be Permanently Banned** from our store and future releases.
3.  **Be Liable** for recovery of fees and potential legal costs.

---

### 6. Technical Support
If you are experiencing genuine technical difficulties with your download or have questions about your files, our team is here to help:

*   **Email:** support@wishtune.com

Please Note: Contacting support does not guarantee a refund or cancellation, as our policy is one of finality for digital goods.

---

### 7. Medical Disclaimer
Wishtune products are for relaxation and personal development. They are not a substitute for professional medical advice, diagnosis, or treatment. We do not offer refunds based on perceived medical efficacy or health-related claims.
`;

const RefundPolicy = () => {
    useEffect(() => { window.scrollTo(0, 0); }, []);
    return <TextPage title="Refund & Cancellation Policy" content={content} date="Effective Date: January 2026" />;
};

export default RefundPolicy;

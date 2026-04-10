import React, { useEffect } from 'react';
import TextPage from '../TextPage';

const content = `
### 1. Consent and Capacity
To use our services, you must be at least 18 years old and capable of forming a binding contract. By accessing the Site and purchasing our products, you warrant that you meet this requirement and agree to be legally bound by these Terms.

---

### 2. Intellectual Property Rights
All content on Wishtune, including but not limited to audio files, designs, texts, branding, visuals, and all digital products, is the sole property of Wishtune and is protected under Indian and international copyright laws. 

*   **Usage:** You are purchasing a license to use the affirmation content for personal development.
*   **Gifted Layers:** Any music or beats embedded are provided as a complementary "gift" and are not the primary commercial product.
*   **Restrictions:** Unauthorized reproduction, sharing, resale, or distribution of any content is strictly prohibited.

---

### 3. User Content & Testimonials
By submitting testimonials, reviews, or comments to us, you grant Wishtune a perpetual, worldwide, royalty-free license to use, reproduce, and publish your content for marketing, educational, or promotional purposes.

---

### 4. User Responsibilities
As a user of our services, you agree to the following:

*   **No Sharing:** You will not share, resell, or redistribute our digital files or your account access.
*   **Lawful Use:** You will use the Site and products only for lawful purposes as outlined in these Terms.
*   **Confidentiality:** You agree to keep proprietary scripts and processes obtained through your purchase confidential.

---

### 5. Disclaimer & Medical Waiver
**IMPORTANT:** All content on this Site is for informational and entertainment purposes only. 

*   **Not Medical Advice:** Wishtune products are for relaxation and personal development and are not a substitute for professional medical advice, diagnosis, or treatment. 
*   **No Guarantees:** We do not guarantee specific outcomes, biological results, or transformations. 
*   **Assumption of Risk:** Our products are not intended to treat or cure any condition. Use them at your own discretion.

---

### 6. Limitation of Liability
To the fullest extent permitted by law, Wishtune disclaims any liability for damages (direct, indirect, incidental, or consequential) arising from your use of this Site or our products. You agree to use our digital products at your own risk.

---

### 7. Payments & Billing
You are responsible for providing accurate billing information. 

*   **Payment Failure:** Incomplete or failed transactions may result in immediate revocation of access to digital products.
*   **Transaction Finality:** All successful payments are considered final and non-refundable.

---

### 8. Refunds & Chargebacks
*   **No Refunds:** Due to the digital nature of our products, no refunds or exchanges will be issued.
*   **Fraudulent Activity:** Any chargeback attempt will be considered fraudulent and will result in a permanent ban and potential legal action to recover fees.

---

### 9. Choice of Law & Jurisdiction
These Terms are governed by and construed under the laws of **India**. You agree that any disputes will be handled exclusively in the jurisdiction of **New Delhi, India**.

---

### 10. Dispute Resolution
You agree to first attempt informal resolution by contacting us at support@wishtune.com. If resolution is not achieved, you agree to binding arbitration in New Delhi and waive your right to participate in any class action lawsuits.

---

### 11. Changes to These Terms
We reserve the right to update these Terms at any time. It is your responsibility to review them periodically. Continued use of the Site after updates constitutes your agreement to the new Terms.

---

### 12. Contact Information
If you have any questions regarding these Terms & Conditions, please reach out to our legal team:

*   **Email:** support@wishtune.com
`;

const TermsConditions = () => {
    useEffect(() => { window.scrollTo(0, 0); }, []);
    return <TextPage title="Terms & Conditions" content={content} date="Effective Date: January 2026" />;
};

export default TermsConditions;

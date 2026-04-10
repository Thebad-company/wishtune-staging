import { escapeHtml } from "../../utils/sanitize.js";

export const buildOrderEmailHtml = (order) => {
  const rows = (Array.isArray(order.items) ? order.items : [])
    .map((item) => {
      const safeTitle = escapeHtml(item.title);

      return `<tr>
  <td style="padding:8px 0;border-bottom:1px solid #eee;">${safeTitle}</td>
  <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">Stream in App</td>
</tr>`;
    })
    .join("");

  return `
  <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111;">
    <h2 style="margin:0 0 12px;">Your Wishtune Order Is Ready</h2>
    <p style="margin:0 0 16px;">Order ID: <strong>${escapeHtml(order.id)}</strong></p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
      <thead>
        <tr>
          <th style="text-align:left;padding-bottom:8px;">Item</th>
          <th style="text-align:right;padding-bottom:8px;">Access</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <p style="margin:0 0 8px;color:#555;">Log in with your purchase email to stream your tracks.</p>
    <p style="margin:0;color:#555;">Thank you for your purchase.</p>
  </div>`;
};

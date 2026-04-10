/**
 * safeEmbed.js
 *
 * Converts raw admin embed input (either a plain URL or an iframe HTML snippet)
 * into a validated, safe `src` URL — or `null` if the domain is not trusted.
 *
 * Usage:
 *   import { SafeEmbed } from './safeEmbed';
 *   <SafeEmbed raw={product.experience.embed_code} title="Track Player" />
 *
 * The component renders a plain <iframe> with a fixed attribute set.
 * It never injects arbitrary HTML into the DOM.
 */

import React from "react";

/**
 * Domains whose video embeds we trust.
 * Add more here if you integrate other providers.
 */
const ALLOWED_EMBED_DOMAINS = new Set([
  "video.gocommercially.com",
  "gocommercially.com",
  "www.gocommercially.com",
]);

/**
 * Extract a URL from admin input.
 * Handles two cases:
 *   1. Plain URL: "https://video.gocommercially.com/abc123"
 *   2. Raw iframe HTML: '<iframe src="https://video.gocommercially.com/..." ...></iframe>'
 *
 * Returns the raw extracted string (not yet validated).
 */
const extractUrl = (raw) => {
  if (!raw) return null;
  const trimmed = raw.trim();

  // Case 1: plain URL
  if (!trimmed.startsWith("<")) {
    return trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
  }

  // Case 2: iframe snippet — pull the src attribute value
  const match = trimmed.match(/src\s*=\s*["']([^"']+)["']/i);
  return match ? match[1] : null;
};

/**
 * Validate that a URL's hostname is in the trusted allowlist.
 * Returns the validated URL string, or null if untrusted / unparseable.
 */
const validateEmbedUrl = (url) => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    // Enforce HTTPS only
    if (parsed.protocol !== "https:") return null;
    if (ALLOWED_EMBED_DOMAINS.has(parsed.hostname)) return parsed.href;
    return null;
  } catch {
    return null;
  }
};

/**
 * getSafeEmbedSrc — combine extract + validate.
 * Returns a safe URL string or null.
 */
export const getSafeEmbedSrc = (raw) => {
  return validateEmbedUrl(extractUrl(raw));
};

/**
 * SafeEmbed React component.
 * Renders a sandboxed <iframe> when the embed URL is trusted,
 * or nothing (null) when the URL is untrusted / missing.
 *
 * Props:
 *   raw   — the raw embed_code value from the database
 *   title — accessible title for the iframe (optional)
 *   style — additional inline styles for the wrapper div (optional)
 */
export const SafeEmbed = ({ raw, title = "Embedded Player", style = {} }) => {
  const safeSrc = getSafeEmbedSrc(raw);

  if (!safeSrc) {
    // Untrusted or empty — render nothing
    return null;
  }

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        ...style,
      }}
    >
      <iframe
        src={safeSrc}
        title={title}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          border: "none",
        }}
        frameBorder="0"
        scrolling="no"
        allowFullScreen
        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox="allow-scripts allow-same-origin allow-presentation allow-fullscreen"
      />
    </div>
  );
};

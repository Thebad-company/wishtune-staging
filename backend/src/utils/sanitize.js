const CONTROL_CHARACTERS = /[\u0000-\u001F\u007F]/g;

export const sanitizePlainText = (value, fallback = "") =>
  String(value ?? fallback).replace(CONTROL_CHARACTERS, "").trim();

export const sanitizeMetadata = (value) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  const safeEntries = Object.entries(value)
    .slice(0, 50)
    .map(([key, entryValue]) => [sanitizePlainText(key).slice(0, 100), normalizeValue(entryValue)])
    .filter(([key]) => key.length > 0);

  return Object.fromEntries(safeEntries);
};

const normalizeValue = (value) => {
  if (typeof value === "string") {
    return sanitizePlainText(value).slice(0, 500);
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => normalizeValue(item));
  }

  if (value && typeof value === "object") {
    return sanitizeMetadata(value);
  }

  return null;
};

export const escapeHtml = (value) =>
  String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

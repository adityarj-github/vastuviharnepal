const siteUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://vastuviharnepal.netlify.app";

export const siteOrigin = new URL(siteUrl).origin;

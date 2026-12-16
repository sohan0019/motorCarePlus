const backendUrl = process.env.BACKEND_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001";

export const env = {
  backendUrl: backendUrl.replace(/\/$/, ""),
  tokenCookie: "motorcare_access_token",
  refreshCookie: "motorcare_refresh_token",
  isProduction: process.env.NODE_ENV === "production",
};

/** Base URL of the PinePal backend. Override with NEXT_PUBLIC_API_URL (e.g. in .env.local). */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

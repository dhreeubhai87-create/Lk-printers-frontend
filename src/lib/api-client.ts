export const API_BASE_URL = import.meta.env.VITE_API_URL || "https://printers-backend-5ji8.onrender.com";

export const getBackendImageUrl = (imgPath?: string): string => {
  if (!imgPath) return "";
  if (imgPath.startsWith("http://") || imgPath.startsWith("https://") || imgPath.startsWith("data:")) return imgPath;
  const base = API_BASE_URL.replace(/\/$/, "");
  const normalized = imgPath.startsWith("/") ? imgPath : `/${imgPath}`;
  return `${base}${normalized}`;
};

export type ApiError = Error & {
  status?: number;
  data?: unknown;
};

const buildUrl = (path: string) => `${API_BASE_URL.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;

const parseResponse = async (response: Response) => {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
};

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = buildUrl(path);
  const response = await fetch(url, options);
  const data = await parseResponse(response);

  if (!response.ok) {
    const message = typeof data === "string" ? data : (data as any)?.message || response.statusText || "Request failed";
    const error = new Error(message) as ApiError;
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data as T;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  username?: string;
  businessName?: string;
  phoneNumber?: string;
  whatsappNo?: string;
  Country?: string;
  country?: string;
  state?: string;
  district?: string;
  city?: string;
  pinCode?: string;
  gstTax?: string;
  gstNumber?: string;
  panNumber?: string;
  fullAddress?: string;
  refCode?: string;
  referenceCode?: string;
  [key: string]: any;
}

export async function registerUser<T = any>(payload: SignupPayload): Promise<T> {
  const body = {
    name: payload.name || payload.username || "",
    email: payload.email,
    password: payload.password,
    username: payload.name || payload.username || "",
    businessName: payload.businessName || payload.name || "",
    phoneNumber: payload.phoneNumber || payload.whatsappNo || "",
    Country: payload.Country || payload.country || "India",
    state: payload.state || "",
    district: payload.district || "",
    city: payload.city || "",
    pinCode: payload.pinCode || "",
    gstTax: payload.gstTax || payload.gstNumber || "",
    panNumber: payload.panNumber ? payload.panNumber.toUpperCase() : "",
    fullAddress: payload.fullAddress || "",
    refCode: payload.refCode || payload.referenceCode || ""
  };

  return apiRequest<T>("/api/user/signup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

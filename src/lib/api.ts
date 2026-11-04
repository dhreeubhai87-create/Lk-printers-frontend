import { apiRequest } from "@/lib/api-client";

/**
 * MOCK BACKEND API LAYER
 * ----------------------
 * This simulates a real backend server using localStorage for persistence.
 * Includes artificial delays to mimic network latency.
 */

const STORAGE_KEYS = {
  USER_PROFILE: "lk-printer-profile",
  USER_SETTINGS: "lk-printer-settings",
};

// Resolved instantly to make the website load and response extremely fast
const sleep = (ms: number) => Promise.resolve();

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  company: string;
  businessName?: string;
  username?: string;
  id?: string;
  whatsappNo?: string;
  address?: string;
  gstNumber?: string;
  gstin?: string;
  panNumber?: string;
  pan?: string;
  state?: string;
  district?: string;
  city?: string;
  pinCode?: string;
}

export interface UserSettings {
  emailNotify: boolean;
  twoFactor: boolean;
  darkMode: boolean;
  language: string;
  currency: string;
}

export const api = {
  /**
   * Fetch user profile from the "backend"
   */
  getProfile: async (): Promise<UserProfile> => {
    const token = localStorage.getItem("lk-auth-token");
    if (!token) {
      const saved = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      if (saved) return JSON.parse(saved);

      // Default initial profile
      return {
        name: "Dheeraj Kumar",
        email: "dheeraj@example.com",
        phone: "+91 9876543210",
        company: "Dheeraj Designs Ltd."
      };
    }

    const data = await apiRequest<{ response: any }>("/api/user/profile", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
    const dbUser = data.response;

    // Read any locally stored profile so pan/gstin already saved are not lost
    const existingRaw = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    const existingLocal = existingRaw ? JSON.parse(existingRaw) : {};

    const resolvedPan = dbUser.panNumber || dbUser.pan || existingLocal.panNumber || existingLocal.pan || "";
    const resolvedGstin = dbUser.gstTax || dbUser.gstin || dbUser.gstNumber || existingLocal.gstin || existingLocal.gstNumber || "";

    const mappedProfile = {
      ...existingLocal,
      id: dbUser._id,
      name: dbUser.username,
      yourName: dbUser.username,
      email: dbUser.email,
      phone: dbUser.phoneNumber,
      whatsappNo: dbUser.phoneNumber,
      company: dbUser.businessName,
      businessName: dbUser.businessName,
      address: dbUser.fullAddress || "",
      fullAddress: dbUser.fullAddress || "",
      gstNumber: resolvedGstin,
      gstin: resolvedGstin,
      panNumber: resolvedPan,
      pan: resolvedPan,
      state: dbUser.state,
      district: dbUser.district,
      city: dbUser.city,
      pinCode: dbUser.pinCode
    };

    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(mappedProfile));
    return mappedProfile;
  },

  /**
   * Save user profile to the "backend"
   */
  updateProfile: async (profile: UserProfile): Promise<boolean> => {
    const token = localStorage.getItem("lk-auth-token");
    if (!token) {
      // No token – just persist all profile fields (including pan/gstin) directly
      const existingRaw = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      const existingProfile = existingRaw ? JSON.parse(existingRaw) : {};
      const merged = {
        ...existingProfile,
        ...profile,
        pan: profile.panNumber || profile.pan || existingProfile.pan || existingProfile.panNumber || "",
        panNumber: profile.panNumber || profile.pan || existingProfile.panNumber || existingProfile.pan || "",
        gstin: profile.gstNumber || profile.gstin || existingProfile.gstin || existingProfile.gstNumber || "",
        gstNumber: profile.gstNumber || profile.gstin || existingProfile.gstNumber || existingProfile.gstin || "",
      };
      localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(merged));
      return true;
    }

    const data = await apiRequest<{ response: any }>("/api/user/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        businessName: profile.company,
        username: profile.name,
        email: profile.email,
        phoneNumber: profile.phone,
        Country: "India",
        state: profile.state || "",
        district: profile.district || "",
        city: profile.city || "",
        pinCode: profile.pinCode || "",
        gstTax: profile.gstNumber || profile.gstin || "",
        panNumber: profile.panNumber || profile.pan || "",
        fullAddress: profile.address || ""
      })
    });
    const dbUser = data.response;
    // Merge: keep any fields from current profile (like pan/panNumber) that backend may not return
    const existingRaw = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    const existingProfile = existingRaw ? JSON.parse(existingRaw) : {};

    const resolvedPan = dbUser.panNumber || dbUser.pan || profile.panNumber || profile.pan || existingProfile.panNumber || existingProfile.pan || "";
    const resolvedGstin = dbUser.gstTax || dbUser.gstin || profile.gstNumber || profile.gstin || existingProfile.gstNumber || existingProfile.gstin || "";

    const mappedProfile = {
      ...existingProfile,
      id: dbUser._id || existingProfile.id,
      name: dbUser.username || profile.name,
      yourName: dbUser.username || profile.name,
      email: dbUser.email || profile.email,
      phone: dbUser.phoneNumber || profile.phone,
      whatsappNo: dbUser.phoneNumber || profile.phone,
      company: dbUser.businessName || profile.company,
      businessName: dbUser.businessName || profile.company,
      address: dbUser.fullAddress || profile.address || "",
      fullAddress: dbUser.fullAddress || profile.address || "",
      gstNumber: resolvedGstin,
      gstin: resolvedGstin,
      panNumber: resolvedPan,
      pan: resolvedPan,
      state: dbUser.state || profile.state || "",
      district: dbUser.district || profile.district || "",
      city: dbUser.city || profile.city || "",
      pinCode: dbUser.pinCode || profile.pinCode || ""
    };

    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(mappedProfile));
    return true;
  },

  /**
   * Fetch user settings from the "backend"
   */
  getSettings: async (): Promise<UserSettings> => {
    await sleep(500);
    const saved = localStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
    if (saved) return JSON.parse(saved);

    return {
      emailNotify: true,
      twoFactor: false,
      darkMode: false,
      language: "English",
      currency: "INR (₹)"
    };
  },

  /**
   * Update user settings on the "backend"
   */
  updateSettings: async (settings: UserSettings): Promise<boolean> => {
    await sleep(600);
    localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(settings));
    return true;
  },

  updatePassword: async (
    oldPassword: string,
    newPassword: string
  ): Promise<boolean> => {
    const token = localStorage.getItem("lk-auth-token");

    if (!token) {
      throw new Error("Please login again");
    }

    await apiRequest("/api/user/change-password", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({
        oldPassword,
        newPassword,
      }),
    });

    return true;
  }
};

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

// Types
export interface Address {
  id: string;
  label: "home" | "work" | "other";
  address: string;
  city: string;
  state: string;
  zip: string;
  isDefault: boolean;
}

export interface NotificationSettings {
  email: boolean;
  sms: boolean;
  push: boolean;
  offers: boolean;
  orderUpdates: boolean;
}

export interface Profile {
  name: string;
  email: string;
  phone: string;
  avatar: string | null;
  dob: string;
  gender: string;
}

interface ProfileContextType {
  profile: Profile;
  addresses: Address[];
  notificationSettings: NotificationSettings;
  loading: boolean;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  updateAvatar: (avatar: string | null) => Promise<void>;
  addAddress: (address: Omit<Address, "id">) => void;
  updateAddress: (id: string, updates: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  updateNotificationSettings: (updates: Partial<NotificationSettings>) => void;
  refreshProfile: () => Promise<void>;
}

// Default empty profile
const defaultProfile: Profile = {
  name: "",
  email: "",
  phone: "",
  avatar: null,
  dob: "",
  gender: "",
};

const defaultAddresses: Address[] = [];

const defaultNotificationSettings: NotificationSettings = {
  email: true,
  sms: true,
  push: false,
  offers: true,
  orderUpdates: true,
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user, profile: authProfile, refreshProfile: refreshAuthProfile } = useAuth();
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [addresses, setAddresses] = useState<Address[]>(defaultAddresses);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(defaultNotificationSettings);
  const [loading, setLoading] = useState(true);

  // Sync profile from auth context when it changes
  useEffect(() => {
    if (authProfile) {
      setProfile({
        name: authProfile.full_name || "",
        email: authProfile.email || "",
        phone: authProfile.phone || "",
        avatar: authProfile.avatar_url || null,
        dob: "", // Not stored in profiles table
        gender: "", // Not stored in profiles table
      });
    } else if (!user) {
      // User logged out, reset profile
      setProfile(defaultProfile);
      setAddresses([]);
    }
  }, [authProfile, user]);

  // Fetch profile from database
  const fetchProfileFromDb = async () => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (!error && data) {
        setProfile({
          name: data.full_name || "",
          email: data.email || "",
          phone: data.phone || "",
          avatar: data.avatar_url || null,
          dob: "", // Not stored
          gender: "", // Not stored
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load profile on mount or user change
  useEffect(() => {
    if (user) {
      fetchProfileFromDb();
    } else {
      setProfile(defaultProfile);
      setLoading(false);
    }
  }, [user]);

  const refreshProfile = async () => {
    await fetchProfileFromDb();
    await refreshAuthProfile();
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!supabase || !user) return;

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: updates.name ?? profile.name,
          email: updates.email ?? profile.email,
          phone: updates.phone ?? profile.phone,
        })
        .eq("id", user.id);

      if (error) {
        console.error("Error updating profile:", error);
        throw error;
      }

      // Update local state
      setProfile((prev) => ({ ...prev, ...updates }));
      
      // Refresh auth profile
      await refreshAuthProfile();
    } catch (error) {
      console.error("Error in updateProfile:", error);
      throw error;
    }
  };

  const updateAvatar = async (avatar: string | null) => {
    if (!supabase || !user) return;

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_url: avatar })
        .eq("id", user.id);

      if (error) {
        console.error("Error updating avatar:", error);
        throw error;
      }

      setProfile((prev) => ({ ...prev, avatar }));
      await refreshAuthProfile();
    } catch (error) {
      console.error("Error in updateAvatar:", error);
      throw error;
    }
  };

  const addAddress = (address: Omit<Address, "id">) => {
    const newAddress: Address = {
      ...address,
      id: crypto.randomUUID(),
    };
    if (address.isDefault) {
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: false })).concat(newAddress)
      );
    } else {
      setAddresses((prev) => [...prev, newAddress]);
    }
  };

  const updateAddress = (id: string, updates: Partial<Address>) => {
    setAddresses((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const updated = { ...a, ...updates };
          if (updates.isDefault) {
            return { ...updated, isDefault: true };
          }
          return updated;
        }
        if (updates.isDefault) {
          return { ...a, isDefault: false };
        }
        return a;
      })
    );
  };

  const deleteAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const setDefaultAddress = (id: string) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
  };

  const updateNotificationSettings = (updates: Partial<NotificationSettings>) => {
    setNotificationSettings((prev) => ({ ...prev, ...updates }));
  };

  return (
    <ProfileContext.Provider
      value={{
        profile,
        addresses,
        notificationSettings,
        loading,
        updateProfile,
        updateAvatar,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        updateNotificationSettings,
        refreshProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
}

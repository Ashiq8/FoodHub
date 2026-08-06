import { createContext, useContext, useState, type ReactNode } from "react";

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
  updateProfile: (updates: Partial<Profile>) => void;
  updateAvatar: (avatar: string | null) => void;
  addAddress: (address: Omit<Address, "id">) => void;
  updateAddress: (id: string, updates: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  updateNotificationSettings: (updates: Partial<NotificationSettings>) => void;
}

const defaultProfile: Profile = {
  name: "Alex Johnson",
  email: "alex.johnson@email.com",
  phone: "9876543210",
  avatar: null,
  dob: "1995-03-15",
  gender: "male",
};

const defaultAddresses: Address[] = [
  {
    id: "1",
    label: "home",
    address: "123 Main Street, Apartment 4B",
    city: "San Francisco",
    state: "CA",
    zip: "94102",
    isDefault: true,
  },
  {
    id: "2",
    label: "work",
    address: "456 Market Street, Floor 12",
    city: "San Francisco",
    state: "CA",
    zip: "94103",
    isDefault: false,
  },
];

const defaultNotificationSettings: NotificationSettings = {
  email: true,
  sms: true,
  push: false,
  offers: true,
  orderUpdates: true,
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [addresses, setAddresses] = useState<Address[]>(defaultAddresses);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(defaultNotificationSettings);

  const updateProfile = (updates: Partial<Profile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  const updateAvatar = (avatar: string | null) => {
    setProfile((prev) => ({ ...prev, avatar }));
  };

  const addAddress = (address: Omit<Address, "id">) => {
    const newAddress: Address = {
      ...address,
      id: Date.now().toString(),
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
            setAddresses((current) =>
              current.map((addr) =>
                addr.id === id ? updated : { ...addr, isDefault: false }
              )
            );
            return updated;
          }
          return updated;
        }
        return a;
      })
    );
    if (updates.isDefault) {
      setAddresses((prev) => prev.map((a) => (a.id === id ? { ...a, isDefault: true } : { ...a, isDefault: false })));
    }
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
        updateProfile,
        updateAvatar,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        updateNotificationSettings,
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

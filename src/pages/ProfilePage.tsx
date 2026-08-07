import { useState } from "react";
import { Camera, Edit2, Mail, Phone, Calendar, User as UserIcon, MapPin, Plus, Pencil, Trash2, X, Loader2 } from "lucide-react";
import { useProfile, type Address } from "@/contexts/ProfileContext";
import { Button } from "@/components/Button";
import { toast } from "sonner";

export default function ProfilePage() {
  const { profile, updateProfile, addresses, addAddress, updateAddress, deleteAddress } = useProfile();
  
  // Personal Info Modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Address Modal state
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  
  // Saving state
  const [isSaving, setIsSaving] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    dob: profile.dob,
    gender: profile.gender,
  });
  
  // Address form state
  const [addressForm, setAddressForm] = useState({
    label: "home" as "home" | "work" | "other",
    address: "",
    city: "",
    state: "",
    zip: "",
    isDefault: false,
  });
  
  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});

  // Sync form data when profile changes
  useState(() => {
    setFormData({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      dob: profile.dob,
      gender: profile.gender,
    });
  });

  // Get initials from name
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Generate consistent color from name
  const getAvatarColor = (name: string) => {
    const colors = [
      "bg-orange-500",
      "bg-amber-500",
      "bg-red-500",
      "bg-pink-500",
      "bg-purple-500",
      "bg-indigo-500",
      "bg-blue-500",
      "bg-cyan-500",
      "bg-teal-500",
      "bg-green-500",
    ];
    const index = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return "Not set";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Get label display
  const getLabelDisplay = (label: string) => {
    return label.charAt(0).toUpperCase() + label.slice(1);
  };

  // Validate personal info form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (phoneDigits.length !== 10) {
      newErrors.phone = "Phone number must be exactly 10 digits";
    }

    if (!formData.dob) {
      newErrors.dob = "Date of birth is required";
    }

    if (!formData.gender) {
      newErrors.gender = "Gender is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate address form
  const validateAddressForm = () => {
    const newErrors: Record<string, string> = {};

    if (!addressForm.label) {
      newErrors.label = "Label is required";
    }
    if (!addressForm.address.trim()) {
      newErrors.address = "Address is required";
    }
    if (!addressForm.city.trim()) {
      newErrors.city = "City is required";
    }
    if (!addressForm.state.trim()) {
      newErrors.state = "State is required";
    }
    if (!addressForm.zip.trim()) {
      newErrors.zip = "ZIP code is required";
    } else if (!/^\d+$/.test(addressForm.zip)) {
      newErrors.zip = "ZIP code must be numeric";
    }

    setAddressErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle personal info save - async with Supabase update
  const handleSave = async () => {
    if (validateForm()) {
      setIsSaving(true);
      try {
        await updateProfile({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          dob: formData.dob,
          gender: formData.gender,
        });
        toast.success("Profile Updated", {
          description: "Your profile has been saved successfully.",
        });
        setIsEditModalOpen(false);
        setErrors({});
      } catch (error) {
        toast.error("Update Failed", {
          description: "Unable to save your profile. Please try again.",
        });
      } finally {
        setIsSaving(false);
      }
    }
  };

  // Handle cancel
  const handleCancel = () => {
    setFormData({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      dob: profile.dob,
      gender: profile.gender,
    });
    setErrors({});
    setIsEditModalOpen(false);
  };

  // Handle input change
  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  // Open add address modal
  const openAddAddressModal = () => {
    setEditingAddress(null);
    setAddressForm({
      label: "home",
      address: "",
      city: "",
      state: "",
      zip: "",
      isDefault: addresses.length === 0,
    });
    setAddressErrors({});
    setIsAddressModalOpen(true);
  };

  // Open edit address modal
  const openEditAddressModal = (address: Address) => {
    setEditingAddress(address);
    setAddressForm({
      label: address.label,
      address: address.address,
      city: address.city,
      state: address.state,
      zip: address.zip,
      isDefault: address.isDefault,
    });
    setAddressErrors({});
    setIsAddressModalOpen(true);
  };

  // Handle address input change
  const handleAddressInputChange = (field: string, value: string | boolean) => {
    setAddressForm((prev) => ({ ...prev, [field]: value }));
    if (addressErrors[field]) {
      setAddressErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  // Save address
  const handleSaveAddress = () => {
    if (validateAddressForm()) {
      if (editingAddress) {
        updateAddress(editingAddress.id, {
          label: addressForm.label,
          address: addressForm.address.trim(),
          city: addressForm.city.trim(),
          state: addressForm.state.trim(),
          zip: addressForm.zip.trim(),
          isDefault: addressForm.isDefault,
        });
      } else {
        addAddress({
          label: addressForm.label,
          address: addressForm.address.trim(),
          city: addressForm.city.trim(),
          state: addressForm.state.trim(),
          zip: addressForm.zip.trim(),
          isDefault: addressForm.isDefault,
        });
      }
      setIsAddressModalOpen(false);
      setAddressErrors({});
    }
  };

  // Cancel address modal
  const handleCancelAddress = () => {
    setAddressForm({
      label: "home",
      address: "",
      city: "",
      state: "",
      zip: "",
      isDefault: false,
    });
    setAddressErrors({});
    setIsAddressModalOpen(false);
  };

  // Delete address
  const handleDeleteAddress = (id: string) => {
    deleteAddress(id);
    setDeleteConfirmId(null);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-primary/90 to-primary px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-end gap-6">
            {/* Avatar */}
            <div className="relative">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.name || "Profile"}
                  className="h-32 w-32 rounded-full border-4 border-white object-cover shadow-lg"
                />
              ) : (
                <div
                  className={`flex h-32 w-32 items-center justify-center rounded-full border-4 border-white text-4xl font-bold text-white shadow-lg ${getAvatarColor(
                    profile.name || "User"
                  )}`}
                >
                  {getInitials(profile.name || "U")}
                </div>
              )}
              <button className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition-transform hover:scale-105">
                <Camera className="h-5 w-5 text-gray-600" />
              </button>
            </div>

            {/* Profile Info */}
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-3xl font-bold text-white">{profile.name || "User"}</h1>
              <p className="mt-1 text-lg text-white/90">{profile.email}</p>
              <p className="mt-1 text-white/80">{profile.phone || "No phone"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Personal Information Card */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">Personal Information</h2>
            <Button
              variant="outline"
              onClick={() => setIsEditModalOpen(true)}
              className="border-primary text-primary hover:bg-primary/10"
            >
              <Edit2 className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </div>

          {/* Info Grid */}
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Full Name */}
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <UserIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Full Name</p>
                <p className="text-base font-semibold text-foreground">{profile.name || "Not set"}</p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                <p className="text-base font-semibold text-foreground">{profile.email || "Not set"}</p>
              </div>
            </div>

            {/* Phone */}
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Phone className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Phone Number</p>
                <p className="text-base font-semibold text-foreground">{profile.phone || "Not set"}</p>
              </div>
            </div>

            {/* Date of Birth */}
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Date of Birth</p>
                <p className="text-base font-semibold text-foreground">{formatDate(profile.dob)}</p>
              </div>
            </div>

            {/* Gender */}
            <div className="flex items-start gap-4 sm:col-span-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <UserIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Gender</p>
                <p className="text-base font-semibold capitalize text-foreground">
                  {profile.gender || "Not set"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Saved Addresses Card */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">Saved Addresses</h2>
            <Button
              variant="outline"
              onClick={openAddAddressModal}
              className="border-primary text-primary hover:bg-primary/10"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add New Address
            </Button>
          </div>

          {/* Empty State */}
          {addresses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <MapPin className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">No Saved Addresses</h3>
              <p className="mb-6 text-sm text-muted-foreground">
                Add your first delivery address.
              </p>
              <Button
                onClick={openAddAddressModal}
                className="bg-primary hover:bg-primary/90"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Address
              </Button>
            </div>
          ) : (
            /* Address Grid */
            <div className="grid gap-4 sm:grid-cols-2">
              {addresses.map((address) => (
                <div
                  key={address.id}
                  className="group relative rounded-lg border border-border p-4 transition-all hover:border-primary/50 hover:shadow-md"
                >
                  {/* Default Badge */}
                  {address.isDefault && (
                    <span className="absolute right-3 top-3 rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-white">
                      Default
                    </span>
                  )}

                  {/* Label */}
                  <div className="mb-3 flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    <span className="font-semibold text-foreground">
                      {getLabelDisplay(address.label)}
                    </span>
                  </div>

                  {/* Address Details */}
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p className="font-medium text-foreground">{address.address}</p>
                    <p>
                      {address.city}, {address.state} {address.zip}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditAddressModal(address)}
                      className="flex-1 border-primary/50 text-primary hover:bg-primary/10"
                    >
                      <Pencil className="mr-1.5 h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteConfirmId(address.id)}
                      className="border-red-200 text-red-500 hover:bg-red-50 hover:border-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <h2 className="mb-6 text-xl font-bold text-foreground">Edit Profile</h2>

            <div className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className={`w-full rounded-lg border px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                    errors.name ? "border-red-500 focus:ring-red-500" : "border-input focus:border-primary"
                  }`}
                  placeholder="Enter your full name"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-500">{errors.name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className={`w-full rounded-lg border px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                    errors.email ? "border-red-500 focus:ring-red-500" : "border-input focus:border-primary"
                  }`}
                  placeholder="Enter your email"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  className={`w-full rounded-lg border px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                    errors.phone ? "border-red-500 focus:ring-red-500" : "border-input focus:border-primary"
                  }`}
                  placeholder="Enter 10-digit phone number"
                  maxLength={10}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
                )}
              </div>

              {/* Date of Birth */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Date of Birth <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.dob}
                  onChange={(e) => handleInputChange("dob", e.target.value)}
                  className={`w-full rounded-lg border px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                    errors.dob ? "border-red-500 focus:ring-red-500" : "border-input focus:border-primary"
                  }`}
                />
                {errors.dob && (
                  <p className="mt-1 text-xs text-red-500">{errors.dob}</p>
                )}
              </div>

              {/* Gender */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Gender <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => handleInputChange("gender", e.target.value)}
                  className={`w-full rounded-lg border px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                    errors.gender ? "border-red-500 focus:ring-red-500" : "border-input focus:border-primary"
                  }`}
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                {errors.gender && (
                  <p className="mt-1 text-xs text-red-500">{errors.gender}</p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isSaving} className="bg-primary hover:bg-primary/90">
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Address Modal */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-foreground">
                {editingAddress ? "Edit Address" : "Add New Address"}
              </h2>
              <button
                onClick={handleCancelAddress}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Label */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Label <span className="text-red-500">*</span>
                </label>
                <select
                  value={addressForm.label}
                  onChange={(e) => handleAddressInputChange("label", e.target.value)}
                  className={`w-full rounded-lg border px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                    addressErrors.label ? "border-red-500 focus:ring-red-500" : "border-input focus:border-primary"
                  }`}
                >
                  <option value="home">Home</option>
                  <option value="work">Work</option>
                  <option value="other">Other</option>
                </select>
                {addressErrors.label && (
                  <p className="mt-1 text-xs text-red-500">{addressErrors.label}</p>
                )}
              </div>

              {/* Address */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={addressForm.address}
                  onChange={(e) => handleAddressInputChange("address", e.target.value)}
                  className={`w-full rounded-lg border px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                    addressErrors.address ? "border-red-500 focus:ring-red-500" : "border-input focus:border-primary"
                  }`}
                  placeholder="Street address"
                />
                {addressErrors.address && (
                  <p className="mt-1 text-xs text-red-500">{addressErrors.address}</p>
                )}
              </div>

              {/* City & State Row */}
              <div className="grid grid-cols-2 gap-4">
                {/* City */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) => handleAddressInputChange("city", e.target.value)}
                    className={`w-full rounded-lg border px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                      addressErrors.city ? "border-red-500 focus:ring-red-500" : "border-input focus:border-primary"
                    }`}
                    placeholder="City"
                  />
                  {addressErrors.city && (
                    <p className="mt-1 text-xs text-red-500">{addressErrors.city}</p>
                  )}
                </div>

                {/* State */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={addressForm.state}
                    onChange={(e) => handleAddressInputChange("state", e.target.value)}
                    className={`w-full rounded-lg border px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                      addressErrors.state ? "border-red-500 focus:ring-red-500" : "border-input focus:border-primary"
                    }`}
                    placeholder="State"
                  />
                  {addressErrors.state && (
                    <p className="mt-1 text-xs text-red-500">{addressErrors.state}</p>
                  )}
                </div>
              </div>

              {/* ZIP */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  ZIP Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={addressForm.zip}
                  onChange={(e) => handleAddressInputChange("zip", e.target.value)}
                  className={`w-full rounded-lg border px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                    addressErrors.zip ? "border-red-500 focus:ring-red-500" : "border-input focus:border-primary"
                  }`}
                  placeholder="ZIP code"
                  maxLength={10}
                />
                {addressErrors.zip && (
                  <p className="mt-1 text-xs text-red-500">{addressErrors.zip}</p>
                )}
              </div>

              {/* Default Checkbox */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={addressForm.isDefault}
                  onChange={(e) => handleAddressInputChange("isDefault", e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <label htmlFor="isDefault" className="text-sm text-foreground">
                  Set as default address
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={handleCancelAddress}>
                Cancel
              </Button>
              <Button onClick={handleSaveAddress} className="bg-primary hover:bg-primary/90">
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl">
            <h2 className="mb-2 text-lg font-bold text-foreground">Delete Address</h2>
            <p className="mb-6 text-sm text-muted-foreground">
              Are you sure you want to delete this address? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteConfirmId(null)}
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleDeleteAddress(deleteConfirmId)}
                className="bg-red-500 hover:bg-red-600"
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

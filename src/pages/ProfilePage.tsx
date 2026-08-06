import { useState } from "react";
import { Camera, Edit2 } from "lucide-react";
import { useProfile } from "@/contexts/ProfileContext";
import { Button } from "@/components/Button";

export default function ProfilePage() {
  const { profile } = useProfile();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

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
                  alt={profile.name}
                  className="h-32 w-32 rounded-full border-4 border-white object-cover shadow-lg"
                />
              ) : (
                <div
                  className={`flex h-32 w-32 items-center justify-center rounded-full border-4 border-white text-4xl font-bold text-white shadow-lg ${getAvatarColor(
                    profile.name
                  )}`}
                >
                  {getInitials(profile.name)}
                </div>
              )}
              <button className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition-transform hover:scale-105">
                <Camera className="h-5 w-5 text-gray-600" />
              </button>
            </div>

            {/* Profile Info */}
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-3xl font-bold text-white">{profile.name}</h1>
              <p className="mt-1 text-lg text-white/90">{profile.email}</p>
              <p className="mt-1 text-white/80">{profile.phone}</p>
            </div>

            {/* Edit Profile Button */}
            <Button
              onClick={() => setIsEditModalOpen(true)}
              className="bg-white text-primary hover:bg-white/90"
            >
              <Edit2 className="mr-2 h-4 w-4" />
              Edit Profile
            </Button>
          </div>
        </div>
      </div>

      {/* Content Area - Will add more sections in later stages */}
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-center text-muted-foreground">
          More profile sections coming in Stage 2...
        </p>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <h2 className="mb-4 text-xl font-bold text-foreground">Edit Profile</h2>
            <p className="text-sm text-muted-foreground">
              Personal information form will be added in Stage 2.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setIsEditModalOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={() => setIsEditModalOpen(false)}>Save</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

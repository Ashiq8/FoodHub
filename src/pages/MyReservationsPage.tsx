import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Clock, Users, Gift, MapPin, ArrowRight, UtensilsCrossed } from "lucide-react";

// Mock data types
interface Reservation {
  id: string;
  restaurant: string;
  restaurantImage: string;
  date: string;
  time: string;
  guests: number;
  occasion: string;
  status: "upcoming" | "completed" | "cancelled";
}

// Mock data - 6 reservations
const mockReservations: Reservation[] = [
  {
    id: "RES-2026-84729",
    restaurant: "The Golden Wok",
    restaurantImage: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400&h=300&fit=crop",
    date: "2026-08-15",
    time: "7:00 PM",
    guests: 4,
    occasion: "Birthday",
    status: "upcoming",
  },
  {
    id: "RES-2026-91823",
    restaurant: "Bella Italia",
    restaurantImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop",
    date: "2026-08-20",
    time: "8:30 PM",
    guests: 2,
    occasion: "Anniversary",
    status: "upcoming",
  },
  {
    id: "RES-2026-72341",
    restaurant: "Sakura Sushi",
    restaurantImage: "https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=400&h=300&fit=crop",
    date: "2026-07-10",
    time: "6:30 PM",
    guests: 3,
    occasion: "Business Dinner",
    status: "completed",
  },
  {
    id: "RES-2026-65219",
    restaurant: "The Burger Joint",
    restaurantImage: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=400&h=300&fit=crop",
    date: "2026-07-05",
    time: "12:00 PM",
    guests: 2,
    occasion: "Casual",
    status: "completed",
  },
  {
    id: "RES-2026-54107",
    restaurant: "Ocean Blue",
    restaurantImage: "https://images.unsplash.com/photo-1544148103-0773bf10d330?w=400&h=300&fit=crop",
    date: "2026-06-22",
    time: "7:30 PM",
    guests: 6,
    occasion: "Celebration",
    status: "cancelled",
  },
  {
    id: "RES-2026-48392",
    restaurant: "Spice Garden",
    restaurantImage: "https://images.unsplash.com/photo-1517244683847-7456b63c5969?w=400&h=300&fit=crop",
    date: "2026-06-15",
    time: "1:00 PM",
    guests: 4,
    occasion: "Family Gathering",
    status: "cancelled",
  },
];

// Format date for display
const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Status badge styles
const getStatusBadge = (status: string) => {
  switch (status) {
    case "upcoming":
      return {
        bg: "bg-blue-100",
        text: "text-blue-700",
        label: "Upcoming",
      };
    case "completed":
      return {
        bg: "bg-green-100",
        text: "text-green-700",
        label: "Completed",
      };
    case "cancelled":
      return {
        bg: "bg-gray-100",
        text: "text-gray-600",
        label: "Cancelled",
      };
    default:
      return {
        bg: "bg-gray-100",
        text: "text-gray-700",
        label: status,
      };
  }
};

export default function MyReservationsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"upcoming" | "completed" | "cancelled">("upcoming");

  // Filter reservations based on active tab
  const filteredReservations = mockReservations.filter((r) => r.status === activeTab);

  // Tab counts
  const tabCounts = {
    upcoming: mockReservations.filter((r) => r.status === "upcoming").length,
    completed: mockReservations.filter((r) => r.status === "completed").length,
    cancelled: mockReservations.filter((r) => r.status === "cancelled").length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-border bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted transition-colors"
            >
              <ArrowRight className="h-5 w-5 rotate-180" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-foreground">My Reservations</h1>
              <p className="text-sm text-muted-foreground">Manage your upcoming and previous reservations.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Tabs */}
        <div className="mb-6 overflow-x-auto">
          <div className="inline-flex min-w-full gap-2 rounded-2xl bg-gray-100 p-1.5 sm:min-w-0">
            <button
              onClick={() => setActiveTab("upcoming")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all sm:flex-none ${
                activeTab === "upcoming"
                  ? "bg-white text-orange-600 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Calendar className="h-4 w-4" />
              <span>Upcoming</span>
              {tabCounts.upcoming > 0 && (
                <span className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === "upcoming" ? "bg-orange-100 text-orange-600" : "bg-gray-200 text-gray-600"
                }`}>
                  {tabCounts.upcoming}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("completed")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all sm:flex-none ${
                activeTab === "completed"
                  ? "bg-white text-orange-600 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>Completed</span>
              {tabCounts.completed > 0 && (
                <span className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === "completed" ? "bg-orange-100 text-orange-600" : "bg-gray-200 text-gray-600"
                }`}>
                  {tabCounts.completed}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("cancelled")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all sm:flex-none ${
                activeTab === "cancelled"
                  ? "bg-white text-orange-600 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <UtensilsCrossed className="h-4 w-4" />
              <span>Cancelled</span>
              {tabCounts.cancelled > 0 && (
                <span className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === "cancelled" ? "bg-orange-100 text-orange-600" : "bg-gray-200 text-gray-600"
                }`}>
                  {tabCounts.cancelled}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Reservations Grid */}
        {filteredReservations.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredReservations.map((reservation, index) => {
              const statusBadge = getStatusBadge(reservation.status);
              return (
                <div
                  key={reservation.id}
                  className="animate-stagger overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Restaurant Image */}
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={reservation.restaurantImage}
                      alt={reservation.restaurant}
                      className="h-full w-full object-cover"
                    />
                    {/* Status Badge */}
                    <div className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${statusBadge.bg} ${statusBadge.text}`}>
                      {statusBadge.label}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    {/* Restaurant Name */}
                    <div className="mb-3 flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-orange-500" />
                      <h3 className="font-bold text-foreground truncate">{reservation.restaurant}</h3>
                    </div>

                    {/* Reservation ID */}
                    <p className="mb-3 text-xs text-muted-foreground">
                      ID: {reservation.id}
                    </p>

                    {/* Details Grid */}
                    <div className="mb-4 grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">{formatDate(reservation.date)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">{reservation.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          {reservation.guests} {reservation.guests === 1 ? "Guest" : "Guests"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Gift className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground truncate">{reservation.occasion}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/reservation/${reservation.id}`)}
                        className="flex-1 rounded-xl border-2 border-orange-200 bg-white px-3 py-2 text-sm font-semibold text-orange-600 transition-all hover:bg-orange-50"
                      >
                        View Details
                      </button>
                      {reservation.status === "upcoming" && (
                        <>
                          <button
                            className="flex-1 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:from-orange-600 hover:to-orange-700"
                          >
                            Modify
                          </button>
                          <button
                            className="flex-1 rounded-xl border-2 border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 transition-all hover:bg-red-50"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="flex min-h-[400px] flex-col items-center justify-center rounded-3xl bg-white py-16 text-center shadow-sm">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-orange-100">
              <Calendar className="h-10 w-10 text-orange-400" />
            </div>
            <h3 className="mb-2 text-xl font-bold text-foreground">No Reservations Found</h3>
            <p className="mb-6 max-w-sm text-muted-foreground">
              {activeTab === "upcoming"
                ? "You don't have any upcoming reservations."
                : activeTab === "completed"
                ? "You don't have any completed reservations."
                : "You don't have any cancelled reservations."}
            </p>
            <button
              onClick={() => navigate("/restaurants")}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 font-semibold text-white shadow-lg transition-all hover:from-orange-600 hover:to-orange-700 hover:shadow-xl"
            >
              <span>Browse Restaurants</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

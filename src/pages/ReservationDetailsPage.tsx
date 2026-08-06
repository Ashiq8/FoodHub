import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Users,
  Gift,
  MapPin,
  Phone,
  FileText,
  Star,
  PhoneCall,
  Navigation,
  Edit,
  XCircle,
  QrCode,
  CheckCircle,
  Circle,
} from "lucide-react";

// Mock reservation data
const mockReservationDetails = {
  id: "RES-2026-84729",
  restaurant: "The Golden Wok",
  restaurantImage: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&h=400&fit=crop",
  cuisine: "Chinese",
  rating: 4.8,
  address: "123 Dragon Street, Chinatown, NY 10013",
  phone: "+1 (212) 555-0123",
  date: "2026-08-15",
  time: "7:00 PM",
  guests: 4,
  occasion: "Birthday",
  phoneNumber: "+1 (917) 555-9876",
  specialRequests: "Window seat preferred. Birthday cake for dessert at 8 PM.",
  estimatedWait: "15-20 minutes",
  status: "confirmed" as const,
  timeline: [
    { step: "Reservation Created", completed: true, time: "Aug 10, 2026 at 2:30 PM" },
    { step: "Confirmed", completed: true, time: "Aug 10, 2026 at 2:35 PM" },
    { step: "Table Reserved", completed: true, time: "Aug 10, 2026 at 3:00 PM" },
    { step: "Ready For Arrival", completed: false, time: "" },
  ],
};

// Status badge styles
const getStatusBadge = (status: string) => {
  switch (status) {
    case "confirmed":
      return {
        bg: "bg-green-100",
        text: "text-green-700",
        border: "border-green-200",
        label: "Confirmed",
      };
    case "pending":
      return {
        bg: "bg-yellow-100",
        text: "text-yellow-700",
        border: "border-yellow-200",
        label: "Pending",
      };
    case "completed":
      return {
        bg: "bg-blue-100",
        text: "text-blue-700",
        border: "border-blue-200",
        label: "Completed",
      };
    case "cancelled":
      return {
        bg: "bg-red-100",
        text: "text-red-700",
        border: "border-red-200",
        label: "Cancelled",
      };
    default:
      return {
        bg: "bg-gray-100",
        text: "text-gray-700",
        border: "border-gray-200",
        label: status,
      };
  }
};

// Format date for display
const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export default function ReservationDetailsPage() {
  const { reservationId } = useParams<{ reservationId: string }>();
  const navigate = useNavigate();

  // In production, fetch reservation by ID using reservationId param
  const reservation = mockReservationDetails;
  const statusBadge = getStatusBadge(reservation.status);

  // Prevent unused param warning in dev (used when connecting to backend)
  console.log("Loading reservation:", reservationId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-border bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/my-reservations")}
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-foreground">Reservation Details</h1>
              <p className="text-sm text-muted-foreground">View your reservation information</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Desktop: Two-column layout, Mobile: Single column */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Main Content */}
          <div className="space-y-6 lg:col-span-2">
            {/* Restaurant Hero Image */}
            <div className="relative overflow-hidden rounded-3xl bg-white shadow-md">
              <img
                src={reservation.restaurantImage}
                alt={reservation.restaurant}
                className="h-64 w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex items-end justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-white">{reservation.restaurant}</h2>
                    <div className="mt-1 flex items-center gap-2 text-white/90">
                      <span className="flex items-center gap-1 text-sm">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        {reservation.rating}
                      </span>
                      <span className="text-sm">•</span>
                      <span className="text-sm">{reservation.cuisine}</span>
                    </div>
                  </div>
                  <div className={`rounded-full px-4 py-1.5 text-sm font-semibold ${statusBadge.bg} ${statusBadge.text}`}>
                    {statusBadge.label}
                  </div>
                </div>
              </div>
            </div>

            {/* Reservation Timeline */}
            <div className="rounded-3xl bg-white p-6 shadow-md">
              <h3 className="mb-6 text-lg font-bold text-foreground">Reservation Timeline</h3>
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-4 top-0 h-full w-0.5 bg-gray-200" />
                
                {/* Timeline steps */}
                <div className="space-y-6">
                  {reservation.timeline.map((step, index) => (
                    <div key={index} className="relative flex items-start gap-4">
                      {/* Orange indicator */}
                      <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        step.completed 
                          ? "bg-orange-500 text-white" 
                          : "bg-gray-200 text-gray-400"
                      }`}>
                        {step.completed ? (
                          <CheckCircle className="h-5 w-5" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </div>
                      
                      {/* Step content */}
                      <div className="flex-1 pt-1">
                        <p className={`font-semibold ${step.completed ? "text-foreground" : "text-muted-foreground"}`}>
                          {step.step}
                        </p>
                        {step.time && (
                          <p className="text-sm text-muted-foreground">{step.time}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Reservation Details Card */}
            <div className="rounded-3xl bg-white p-6 shadow-md">
              <h3 className="mb-6 text-lg font-bold text-foreground">Reservation Information</h3>
              
              <div className="grid gap-6 sm:grid-cols-2">
                {/* Reservation ID */}
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100">
                    <FileText className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Reservation ID</p>
                    <p className="font-semibold text-foreground">{reservation.id}</p>
                  </div>
                </div>

                {/* Date */}
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-semibold text-foreground">{formatDate(reservation.date)}</p>
                  </div>
                </div>

                {/* Time */}
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100">
                    <Clock className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Time</p>
                    <p className="font-semibold text-foreground">{reservation.time}</p>
                  </div>
                </div>

                {/* Guests */}
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100">
                    <Users className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Number of Guests</p>
                    <p className="font-semibold text-foreground">{reservation.guests} {reservation.guests === 1 ? "Guest" : "Guests"}</p>
                  </div>
                </div>

                {/* Occasion */}
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-100">
                    <Gift className="h-5 w-5 text-pink-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Occasion</p>
                    <p className="font-semibold text-foreground">{reservation.occasion}</p>
                  </div>
                </div>

                {/* Phone Number */}
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-100">
                    <Phone className="h-5 w-5 text-cyan-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone Number</p>
                    <p className="font-semibold text-foreground">{reservation.phoneNumber}</p>
                  </div>
                </div>

                {/* Estimated Wait */}
                <div className="flex items-start gap-3 sm:col-span-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100">
                    <Clock className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Estimated Waiting Time</p>
                    <p className="font-semibold text-foreground">{reservation.estimatedWait}</p>
                  </div>
                </div>
              </div>

              {/* Special Requests */}
              {reservation.specialRequests && (
                <div className="mt-6 rounded-2xl bg-gray-50 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground">Special Requests</span>
                  </div>
                  <p className="text-foreground">{reservation.specialRequests}</p>
                </div>
              )}
            </div>

            {/* QR Code Card */}
            <div className="rounded-3xl bg-white p-6 shadow-md">
              <h3 className="mb-4 text-lg font-bold text-foreground">Your QR Code</h3>
              <div className="flex flex-col items-center">
                {/* QR Code Placeholder */}
                <div className="relative mb-4 flex h-48 w-48 items-center justify-center rounded-2xl bg-gray-100 p-4">
                  {/* Placeholder QR graphic */}
                  <div className="grid h-full w-full grid-cols-8 gap-0.5">
                    {Array.from({ length: 64 }).map((_, i) => (
                      <div
                        key={i}
                        className={`rounded-sm ${
                          (i % 3 === 0 || i % 7 === 0) ? "bg-orange-500" : "bg-white"
                        }`}
                      />
                    ))}
                  </div>
                  <QrCode className="absolute inset-0 m-auto h-12 w-12 text-orange-300" />
                </div>
                <p className="mb-2 text-center text-sm font-medium text-foreground">
                  {reservation.id}
                </p>
                <p className="text-center text-sm text-muted-foreground">
                  Show this QR code at the restaurant.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Restaurant Information Card */}
            <div className="rounded-3xl bg-white p-6 shadow-md">
              <h3 className="mb-4 text-lg font-bold text-foreground">Restaurant</h3>
              
              {/* Restaurant Info */}
              <div className="mb-4 flex items-center gap-3">
                <img
                  src={reservation.restaurantImage}
                  alt={reservation.restaurant}
                  className="h-16 w-16 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-foreground truncate">{reservation.restaurant}</h4>
                  <div className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                    <span>{reservation.rating}</span>
                    <span className="mx-1">•</span>
                    <span>{reservation.cuisine}</span>
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="mb-4 flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                <p className="text-sm text-muted-foreground">{reservation.address}</p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-3 font-semibold text-white shadow-sm transition-all hover:from-orange-600 hover:to-orange-700">
                  <PhoneCall className="h-4 w-4" />
                  <span>Call Restaurant</span>
                </button>
                <button className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-orange-200 bg-white py-3 font-semibold text-orange-600 transition-all hover:bg-orange-50">
                  <Navigation className="h-4 w-4" />
                  <span>Get Directions</span>
                </button>
              </div>
            </div>

            {/* Reservation Summary Card */}
            <div className="rounded-3xl bg-gradient-to-br from-orange-500 to-orange-600 p-6 text-white shadow-md">
              <h3 className="mb-4 text-lg font-bold">Reservation Summary</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-white/80">Reservation ID</span>
                  <span className="font-medium">{reservation.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/80">Booking Date</span>
                  <span className="font-medium">{formatDate(reservation.date)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/80">Time</span>
                  <span className="font-medium">{reservation.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/80">Guests</span>
                  <span className="font-medium">{reservation.guests}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/80">Occasion</span>
                  <span className="font-medium">{reservation.occasion}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/80">Status</span>
                  <span className="font-medium">{statusBadge.label}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-orange-200 bg-white py-3 font-semibold text-orange-600 transition-all hover:bg-orange-50">
                <Edit className="h-4 w-4" />
                <span>Modify Reservation</span>
              </button>
              <button className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-red-200 bg-white py-3 font-semibold text-red-600 transition-all hover:bg-red-50">
                <XCircle className="h-4 w-4" />
                <span>Cancel Reservation</span>
              </button>
              <button
                onClick={() => navigate("/my-reservations")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-100 py-3 font-semibold text-muted-foreground transition-all hover:bg-gray-200"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Reservations</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

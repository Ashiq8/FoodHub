import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle, Calendar, Clock, Users, Phone, Gift, MapPin, ArrowRight } from "lucide-react";

interface ReservationData {
  restaurant: string;
  date: string;
  time: string;
  guests: string;
  occasion: string;
  phone: string;
}

export default function ReservationSuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state as ReservationData;

  // Generate mock reservation ID
  const generateReservationId = () => {
    const year = new Date().getFullYear();
    const randomNum = Math.floor(Math.random() * 90000) + 10000;
    return `RES-${year}-${randomNum}`;
  };

  const reservationId = generateReservationId();

  // Format date for display
  const formatDate = (dateStr: string) => {
    if (!dateStr) return "Not specified";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Estimate waiting time based on guests
  const getEstimatedWait = (guests: string) => {
    const num = parseInt(guests);
    if (num <= 2) return "10-15 minutes";
    if (num <= 4) return "15-20 minutes";
    if (num <= 6) return "20-30 minutes";
    return "30-45 minutes";
  };

  // Fallback data if accessed directly
  const displayData: ReservationData = data || {
    restaurant: "Restaurant",
    date: "",
    time: "",
    guests: "2",
    occasion: "Not specified",
    phone: "",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-border bg-white shadow-sm">
        <div className="container mx-auto flex items-center gap-4 px-4 py-4">
          <button
            onClick={() => navigate("/")}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"
          >
            <ArrowRight className="h-5 w-5 rotate-180" />
          </button>
          <h1 className="text-xl font-bold">Reservation</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-lg">
          {/* Success Card */}
          <div className="overflow-hidden rounded-3xl border-0 bg-white shadow-xl">
            {/* Success Header */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-10 text-center">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-lg">
                <CheckCircle className="h-12 w-12 text-orange-500" />
              </div>
              <h2 className="text-2xl font-bold text-white">Reservation Confirmed!</h2>
              <p className="mt-2 text-orange-100">Your table has been reserved successfully</p>
            </div>

            {/* Reservation Details */}
            <div className="p-6">
              {/* Restaurant Name */}
              <div className="mb-6 text-center">
                <div className="mb-2 flex items-center justify-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span className="text-sm">Restaurant</span>
                </div>
                <p className="text-xl font-bold text-foreground">
                  {displayData.restaurant || "Restaurant"}
                </p>
              </div>

              {/* Divider */}
              <div className="mb-6 h-px bg-gradient-to-r from-transparent via-orange-200 to-transparent" />

              {/* Details Grid */}
              <div className="space-y-4">
                {/* Reservation ID */}
                <div className="flex items-center justify-between rounded-xl bg-orange-50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
                      <span className="text-sm font-bold text-orange-600">ID</span>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Reservation ID</p>
                      <p className="font-semibold text-foreground">{reservationId}</p>
                    </div>
                  </div>
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
                      <Calendar className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Date</p>
                      <p className="font-semibold text-foreground text-sm">
                        {formatDate(displayData.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
                      <Clock className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Time</p>
                      <p className="font-semibold text-foreground">
                        {displayData.time || "Not specified"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Guests & Occasion */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
                      <Users className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Guests</p>
                      <p className="font-semibold text-foreground">
                        {displayData.guests || "2"} {parseInt(displayData.guests || "2") === 1 ? "Guest" : "Guests"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
                      <Gift className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Occasion</p>
                      <p className="font-semibold text-foreground text-sm">
                        {displayData.occasion || "Not specified"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
                    <Phone className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Phone Number</p>
                    <p className="font-semibold text-foreground">
                      {displayData.phone
                        ? `(${displayData.phone.slice(0, 3)}) ${displayData.phone.slice(3, 6)}-${displayData.phone.slice(6)}`
                        : "Not specified"}
                    </p>
                  </div>
                </div>

                {/* Estimated Wait */}
                <div className="flex items-center justify-between rounded-xl border-2 border-orange-200 bg-orange-50/50 px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-200">
                      <Clock className="h-5 w-5 text-orange-700" />
                    </div>
                    <div>
                      <p className="text-xs text-orange-700">Estimated Waiting Time</p>
                      <p className="font-bold text-orange-600">
                        {getEstimatedWait(displayData.guests || "2")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="my-6 h-px bg-gradient-to-r from-transparent via-orange-200 to-transparent" />

              {/* Buttons */}
              <div className="space-y-3">
                <button
                  onClick={() => navigate("/my-reservations")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 font-semibold text-white shadow-lg transition-all hover:from-orange-600 hover:to-orange-700 hover:shadow-xl active:scale-[0.98]"
                >
                  <span>View My Reservations</span>
                  <ArrowRight className="h-5 w-5" />
                </button>

                <button
                  onClick={() => navigate("/restaurants")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-orange-200 bg-white px-6 py-4 font-semibold text-orange-600 transition-all hover:bg-orange-50 active:scale-[0.98]"
                >
                  Back to Restaurants
                </button>
              </div>

              {/* Footer Note */}
              <p className="mt-6 text-center text-xs text-muted-foreground">
                A confirmation has been sent to your phone. Please arrive 10 minutes before your reservation time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Star, MapPin, Clock, ArrowLeft, Calendar, Users, Phone, Gift, MessageSquare, RefreshCw } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/Button";
import { fetchRestaurantById, parseRestaurantForDisplay } from "@/services/restaurants";

const TIME_SLOTS = [
  "12:00 PM",
  "12:30 PM",
  "1:00 PM",
  "1:30 PM",
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
  "8:00 PM",
];

const GUEST_OPTIONS = ["1", "2", "3", "4", "5", "6", "7+"];

const OCCASIONS = [
  "Birthday",
  "Anniversary",
  "Business Meeting",
  "Family Dinner",
  "Date Night",
  "Friends Gathering",
  "Other",
];

export default function ReservationPage() {
  const { restaurantId } = useParams<{ restaurantId: string }>();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState<ReturnType<typeof parseRestaurantForDisplay> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    date: "",
    time: "",
    guests: "",
    occasion: "",
    specialRequests: "",
    phone: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const fetchData = async () => {
    if (!restaurantId) return;
    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await fetchRestaurantById(restaurantId);
    if (fetchError) {
      setError(fetchError);
    } else if (data) {
      setRestaurant(parseRestaurantForDisplay(data));
    } else {
      setError("Restaurant not found");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [restaurantId]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.date) {
      newErrors.date = "Date is required";
    }

    if (!formData.time) {
      newErrors.time = "Time is required";
    }

    if (!formData.guests) {
      newErrors.guests = "Number of guests is required";
    }

    if (!formData.phone) {
      newErrors.phone = "Phone number is required";
    } else {
      const digitsOnly = formData.phone.replace(/\D/g, "");
      if (digitsOnly.length !== 10) {
        newErrors.phone = "Phone must contain exactly 10 digits";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      navigate("/reservation-success", {
        state: {
          restaurant: restaurant?.name,
          date: formData.date,
          time: formData.time,
          guests: formData.guests,
          occasion: formData.occasion || "Not specified",
          phone: formData.phone,
        },
      });
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setFormData((prev) => ({ ...prev, phone: value }));
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: "" }));
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading restaurant...</p>
      </div>
    );
  }

  // Error state
  if (error || !restaurant) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <EmptyState
          title="Restaurant not found"
          description={error || "Unable to load restaurant details."}
          icon="error"
          actionLabel="Go Back"
          onAction={() => navigate(-1)}
        />
        <Button onClick={fetchData} variant="outline" className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-border bg-white shadow-sm">
        <div className="container mx-auto flex items-center gap-4 px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-bold">Reserve a Table</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-6 lg:grid-cols-5">
            {/* Restaurant Card */}
            <div className="lg:col-span-2">
              <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-md">
                <div className="relative h-48">
                  <img
                    src={restaurant.image || restaurant.logo || ""}
                    alt={restaurant.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <h2 className="text-xl font-bold text-foreground">{restaurant.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{restaurant.cuisine}</p>

                  <div className="mt-3 flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{restaurant.rating ?? "N/A"}</span>
                    <span className="text-sm text-muted-foreground">
                      ({restaurant.reviewCount?.toLocaleString() ?? 0} reviews)
                    </span>
                  </div>

                  <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                    {restaurant.address && (
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                        <span>{restaurant.address}</span>
                      </div>
                    )}
                    {restaurant.deliveryTime && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 flex-shrink-0 text-primary" />
                        <span>{restaurant.deliveryTime}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Reservation Form */}
            <div className="lg:col-span-3">
              <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-md">
                <div className="border-b border-border bg-primary/5 px-5 py-4">
                  <h3 className="text-lg font-semibold">Reservation Details</h3>
                </div>

                <form onSubmit={handleSubmit} className="p-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    {/* Date */}
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
                        <Calendar className="h-4 w-4 text-primary" />
                        Reservation Date
                      </label>
                      <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        min={new Date().toISOString().split("T")[0]}
                        className={`w-full rounded-lg border px-3 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                          errors.date
                            ? "border-destructive"
                            : "border-input bg-background"
                        }`}
                      />
                      {errors.date && (
                        <p className="mt-1 text-xs text-destructive">{errors.date}</p>
                      )}
                    </div>

                    {/* Time */}
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
                        <Clock className="h-4 w-4 text-primary" />
                        Reservation Time
                      </label>
                      <select
                        name="time"
                        value={formData.time}
                        onChange={handleChange}
                        className={`w-full rounded-lg border px-3 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                          errors.time
                            ? "border-destructive"
                            : "border-input bg-background"
                        }`}
                      >
                        <option value="">Select time</option>
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                      {errors.time && (
                        <p className="mt-1 text-xs text-destructive">{errors.time}</p>
                      )}
                    </div>

                    {/* Guests */}
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
                        <Users className="h-4 w-4 text-primary" />
                        Number of Guests
                      </label>
                      <select
                        name="guests"
                        value={formData.guests}
                        onChange={handleChange}
                        className={`w-full rounded-lg border px-3 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                          errors.guests
                            ? "border-destructive"
                            : "border-input bg-background"
                        }`}
                      >
                        <option value="">Select guests</option>
                        {GUEST_OPTIONS.map((num) => (
                          <option key={num} value={num}>
                            {num} {num === "1" ? "Guest" : "Guests"}
                          </option>
                        ))}
                      </select>
                      {errors.guests && (
                        <p className="mt-1 text-xs text-destructive">{errors.guests}</p>
                      )}
                    </div>

                    {/* Occasion */}
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
                        <Gift className="h-4 w-4 text-primary" />
                        Occasion
                      </label>
                      <select
                        name="occasion"
                        value={formData.occasion}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="">Select occasion (optional)</option>
                        {OCCASIONS.map((occ) => (
                          <option key={occ} value={occ}>
                            {occ}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Phone */}
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
                        <Phone className="h-4 w-4 text-primary" />
                        Contact Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handlePhoneChange}
                        placeholder="Enter 10-digit phone number"
                        className={`w-full rounded-lg border px-3 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                          errors.phone
                            ? "border-destructive"
                            : "border-input bg-background"
                        }`}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-destructive">{errors.phone}</p>
                      )}
                    </div>

                    {/* Special Requests */}
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
                        <MessageSquare className="h-4 w-4 text-primary" />
                        Special Requests
                      </label>
                      <textarea
                        name="specialRequests"
                        value={formData.specialRequests}
                        onChange={handleChange}
                        rows={3}
                        placeholder="Window seat, Birthday cake, High chair..."
                        className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                      />
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => navigate(-1)}
                      className="flex-1 rounded-lg border border-input bg-white px-6 py-3 font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground shadow transition-colors hover:bg-primary/90"
                    >
                      Reserve Table
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

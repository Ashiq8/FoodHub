import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, UtensilsCrossed, Mail } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { forgotPassword, loading: authLoading } = useAuth();

  // Form state
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation error
  const [error, setError] = useState<string | undefined>();

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Reset error
    setError(undefined);

    // Validate
    if (!email) {
      setError("Email is required");
      return;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);

    // Use Supabase forgot password
    const result = await forgotPassword(email);

    setIsSubmitting(false);

    if (result.success) {
      toast.success("Password reset email sent successfully.", {
        description: "Check your email for instructions to reset your password.",
      });
      navigate("/login");
    } else {
      toast.error("Request Failed", {
        description: result.error || "Unable to send password reset email.",
      });
    }
  };

  const isLoading = isSubmitting || authLoading;

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-xl">
          {/* Header with branding */}
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-10 text-center">
            {/* Logo */}
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-lg">
              <UtensilsCrossed className="h-8 w-8 text-orange-500" />
            </div>
            <h1 className="mb-2 text-3xl font-bold text-white">FoodHub</h1>
            <h2 className="text-xl font-semibold text-white/90">Forgot Password</h2>
            <p className="mt-2 text-sm text-white/80">
              Enter your registered email address and we'll send you a password reset link.
            </p>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            {/* Email Icon */}
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-100">
                <Mail className="h-10 w-10 text-orange-500" />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-foreground">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(undefined);
                  }}
                  placeholder="you@example.com"
                  className={`w-full rounded-xl border bg-white px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                    error ? "border-red-500" : "border-border"
                  }`}
                />
                {error && <p className="mt-1.5 text-sm text-red-500">{error}</p>}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-3.5 font-semibold text-white shadow-lg transition-all hover:from-orange-600 hover:to-orange-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send Reset Link"
                )}
              </button>
            </form>

            {/* Back to Login */}
            <div className="mt-6 text-center">
              <Link
                to="/login"
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-orange-200 py-3.5 font-semibold text-orange-600 transition-all hover:bg-orange-50"
              >
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

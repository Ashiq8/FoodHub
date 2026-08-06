import { Link } from "react-router-dom";
import { UtensilsCrossed, UserPlus } from "lucide-react";

export function RegisterPage() {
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
            <h2 className="text-xl font-semibold text-white/90">Create Account</h2>
            <p className="mt-2 text-white/80">Join FoodHub for delicious meals delivered to your door.</p>
          </div>

          {/* Content */}
          <div className="px-8 py-8 text-center">
            <div className="mb-6">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
                <UserPlus className="h-8 w-8 text-orange-500" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">Registration Coming Soon</h3>
              <p className="text-sm text-muted-foreground">
                Account registration is not available yet. Please use the demo account to explore FoodHub.
              </p>
            </div>

            {/* Demo Credentials */}
            <div className="mb-6 rounded-2xl bg-orange-50 p-4">
              <p className="text-sm font-medium text-orange-700">Demo Account:</p>
              <p className="text-sm text-orange-600">demo@foodhub.com</p>
              <p className="text-sm text-orange-600">foodhub123</p>
            </div>

            {/* Back to Login */}
            <Link
              to="/login"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-3.5 font-semibold text-white shadow-lg transition-all hover:from-orange-600 hover:to-orange-700 hover:shadow-xl"
            >
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

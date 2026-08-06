import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const [showToast, setShowToast] = useState(false);

  // Show toast when redirected to login
  useEffect(() => {
    if (!isLoading && !isAuthenticated && showToast) {
      toast.error("Please login to continue.");
      setShowToast(false);
    }
  }, [isLoading, isAuthenticated, showToast]);

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Not authenticated - redirect to login
  if (!isAuthenticated) {
    // Set the intended destination for redirect after login
    const intendedPath = location.pathname !== "/login" ? location.pathname : "/";
    setShowToast(true);
    
    return <Navigate to="/login" state={{ from: intendedPath }} replace />;
  }

  // Authenticated - render children
  return <>{children}</>;
}

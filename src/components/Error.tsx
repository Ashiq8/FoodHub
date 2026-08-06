import { AlertCircle, RefreshCw, Home } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "./Button";

interface ErrorProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function Error({ title = "Something went wrong", message, onRetry }: ErrorProps) {
  return (
    <div className="flex h-[50vh] flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="rounded-full bg-destructive/10 p-4">
        <AlertCircle className="h-10 w-10 text-destructive" />
      </div>
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold">{title}</h2>
        <p className="text-muted-foreground">
          {message || "We encountered an unexpected error. Please try again."}
        </p>
      </div>
      <div className="flex gap-4">
        {onRetry && (
          <Button onClick={onRetry} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        )}
        <Button asChild>
          <Link to="/">
            <Home className="mr-2 h-4 w-4" />
            Go Home
          </Link>
        </Button>
      </div>
    </div>
  );
}

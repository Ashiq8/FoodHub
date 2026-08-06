import { DollarSign } from "lucide-react";

export default function DriverEarningsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-orange-500 rounded-2xl shadow-lg mb-6">
          <DollarSign className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Driver Earnings</h1>
        <p className="text-gray-600 text-lg">Coming in Stage 3</p>
      </div>
    </div>
  );
}

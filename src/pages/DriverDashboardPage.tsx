import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Truck,
  DollarSign,
  Package,
  Star,
  Clock,
  User,
  Home,
  BarChart3,
  History,
  Settings,
  Circle,
  ChevronRight,
} from "lucide-react";

const mockDriver = {
  name: "John Driver",
  avatar: "JD",
  rating: 4.8,
  todayEarnings: 127.50,
  completedDeliveries: 12,
  isOnline: true,
};

const stats = [
  { label: "Today's Earnings", value: `$${mockDriver.todayEarnings.toFixed(2)}`, icon: DollarSign, color: "text-green-600" },
  { label: "Completed", value: mockDriver.completedDeliveries.toString(), icon: Package, color: "text-orange-500" },
  { label: "Rating", value: mockDriver.rating.toString(), icon: Star, color: "text-yellow-500" },
  { label: "Active Order", value: "0", icon: Clock, color: "text-blue-500" },
];

const quickActions = [
  { label: "Available Orders", icon: Package, path: "/driver/orders" },
  { label: "Delivery History", icon: History, path: "/driver/history" },
  { label: "Earnings", icon: BarChart3, path: "/driver/earnings" },
  { label: "Profile", icon: User, path: "/driver/profile" },
];

const navItems = [
  { label: "Dashboard", icon: Home, path: "/driver/dashboard" },
  { label: "Orders", icon: Package, path: "/driver/orders" },
  { label: "Earnings", icon: DollarSign, path: "/driver/earnings" },
  { label: "History", icon: Clock, path: "/driver/history" },
  { label: "Profile", icon: User, path: "/driver/profile" },
];

export default function DriverDashboardPage() {
  const location = useLocation();
  const [isOnline, setIsOnline] = useState(mockDriver.isOnline);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 pb-24">
      {/* Header */}
      <div className="bg-orange-500 text-white px-4 py-6 rounded-b-3xl shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg">
              {mockDriver.avatar}
            </div>
            <div>
              <h1 className="font-semibold text-lg">{mockDriver.name}</h1>
              <div className="flex items-center gap-1 text-sm text-orange-100">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span>{mockDriver.rating}</span>
              </div>
            </div>
          </div>
          <Link to="/driver/profile" className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <Settings className="w-5 h-5" />
          </Link>
        </div>

        {/* Online/Offline Switch */}
        <div className="flex items-center justify-between bg-white/10 rounded-xl px-4 py-3">
          <div className="flex items-center gap-2">
            <Circle className={`w-3 h-3 ${isOnline ? "fill-green-400 text-green-400" : "fill-gray-400 text-gray-400"}`} />
            <span className="font-medium">{isOnline ? "Online" : "Offline"}</span>
          </div>
          <button
            onClick={() => setIsOnline(!isOnline)}
            className={`relative w-14 h-7 rounded-full transition-colors ${
              isOnline ? "bg-green-400" : "bg-gray-400"
            }`}
          >
            <span
              className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                isOnline ? "left-8" : "left-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-6 space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
                <span className="text-xs text-gray-500">{stat.label}</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <Link
                key={action.path}
                to={action.path}
                className="flex items-center gap-3 p-3 bg-orange-50 hover:bg-orange-100 rounded-xl transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center">
                  <action.icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-sm font-medium text-gray-700">{action.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Current Status Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Current Status</h2>
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
                <Truck className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">{isOnline ? "Online" : "Offline"}</p>
                <p className="text-sm text-gray-600">
                  {isOnline ? "Waiting for orders..." : "You are currently offline"}
                </p>
              </div>
            </div>
            <Circle className={`w-4 h-4 ${isOnline ? "fill-green-500 text-green-500 animate-pulse" : "fill-gray-400 text-gray-400"}`} />
          </div>
        </div>

        {/* Today's Summary */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Today's Summary</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Deliveries Completed</span>
              <span className="font-semibold text-gray-900">{mockDriver.completedDeliveries}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Total Earnings</span>
              <span className="font-semibold text-green-600">${mockDriver.todayEarnings.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-600">Average Rating</span>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold text-gray-900">{mockDriver.rating}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent Activity</h2>
            <Link to="/driver/history" className="text-orange-500 text-sm font-medium flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="text-center py-6 text-gray-500">
            <Clock className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            <p>No recent deliveries</p>
            <p className="text-sm text-gray-400">Start accepting orders to see your activity</p>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 safe-area-pb">
        <div className="flex justify-around items-center">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center py-2 px-3 rounded-xl transition-colors ${
                  isActive
                    ? "text-orange-500 bg-orange-50"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? "fill-orange-500" : ""}`} />
                <span className="text-xs mt-1 font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

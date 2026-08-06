import { HashRouter, Routes, Route } from "react-router-dom";
import { MainLayout } from "@/layouts";
import { CartProvider, FavoritesProvider, ProfileProvider } from "@/contexts";
import { OrdersProvider } from "@/contexts/OrdersContext";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { HomePage, LoginPage, NotFoundPage, RegisterPage, ForgotPasswordPage, CartPage, CheckoutPage, OrderSuccessPage, OrdersPage, FavoritesPage, ProfilePage, DriverLoginPage, DriverDashboardPage, DriverOrdersPage, DriverEarningsPage, DriverHistoryPage, DriverProfilePage } from "@/pages";
import RestaurantListingPage from "@/pages/RestaurantListingPage";
import RestaurantDetailsPage from "@/pages/RestaurantDetailsPage";
import ReservationPage from "@/pages/ReservationPage";
import ReservationSuccessPage from "@/pages/ReservationSuccessPage";
import ReservationDetailsPage from "@/pages/ReservationDetailsPage";
import MyReservationsPage from "@/pages/MyReservationsPage";

function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <CartProvider>
          <OrdersProvider>
            <ProfileProvider>
              <HashRouter>
                <Routes>
                  <Route path="/" element={<MainLayout />}>
                    <Route index element={<HomePage />} />
                    <Route path="restaurants" element={<RestaurantListingPage />} />
                    <Route path="restaurant/:id" element={<RestaurantDetailsPage />} />
                    <Route path="reservation/:restaurantId" element={<ReservationPage />} />
                    <Route path="reservation-success" element={<ReservationSuccessPage />} />
                    <Route path="my-reservations" element={<ProtectedRoute><MyReservationsPage /></ProtectedRoute>} />
                    <Route path="reservation/:reservationId" element={<ProtectedRoute><ReservationDetailsPage /></ProtectedRoute>} />
                    <Route path="favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
                    <Route path="cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
                    <Route path="checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                    <Route path="order-success" element={<ProtectedRoute><OrderSuccessPage /></ProtectedRoute>} />
                    <Route path="orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
                    <Route path="profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                    <Route path="login" element={<LoginPage />} />
                    <Route path="register" element={<RegisterPage />} />
                    <Route path="forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                  <Route path="/driver/login" element={<DriverLoginPage />} />
                  <Route path="/driver/dashboard" element={<DriverDashboardPage />} />
                  <Route path="/driver/orders" element={<DriverOrdersPage />} />
                  <Route path="/driver/earnings" element={<DriverEarningsPage />} />
                  <Route path="/driver/history" element={<DriverHistoryPage />} />
                  <Route path="/driver/profile" element={<DriverProfilePage />} />
                </Routes>
              </HashRouter>
            </ProfileProvider>
          </OrdersProvider>
        </CartProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}

export default App;

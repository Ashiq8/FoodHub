import { HashRouter, Routes, Route } from "react-router-dom";
import { MainLayout } from "@/layouts";
import { CartProvider, FavoritesProvider, ProfileProvider } from "@/contexts";
import { OrdersProvider } from "@/contexts/OrdersContext";
import { HomePage, LoginPage, NotFoundPage, RegisterPage, ForgotPasswordPage, CartPage, CheckoutPage, OrderSuccessPage, OrdersPage, FavoritesPage, ProfilePage, DriverLoginPage, DriverDashboardPage, DriverOrdersPage, DriverEarningsPage, DriverHistoryPage, DriverProfilePage } from "@/pages";
import RestaurantListingPage from "@/pages/RestaurantListingPage";
import RestaurantDetailsPage from "@/pages/RestaurantDetailsPage";
import ReservationPage from "@/pages/ReservationPage";
import ReservationSuccessPage from "@/pages/ReservationSuccessPage";
import ReservationDetailsPage from "@/pages/ReservationDetailsPage";
import MyReservationsPage from "@/pages/MyReservationsPage";

function App() {
  return (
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
                  <Route path="my-reservations" element={<MyReservationsPage />} />
                  <Route path="reservation/:reservationId" element={<ReservationDetailsPage />} />
                  <Route path="favorites" element={<FavoritesPage />} />
                  <Route path="cart" element={<CartPage />} />
                  <Route path="checkout" element={<CheckoutPage />} />
                  <Route path="order-success" element={<OrderSuccessPage />} />
                  <Route path="orders" element={<OrdersPage />} />
                  <Route path="profile" element={<ProfilePage />} />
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
  );
}

export default App;

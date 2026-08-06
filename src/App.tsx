import { HashRouter, Routes, Route } from "react-router-dom";
import { MainLayout } from "@/layouts";
import { CartProvider } from "@/contexts";
import { OrdersProvider } from "@/contexts/OrdersContext";
import { HomePage, LoginPage, NotFoundPage, RegisterPage, CartPage, CheckoutPage, OrderSuccessPage, OrdersPage } from "@/pages";
import RestaurantListingPage from "@/pages/RestaurantListingPage";
import RestaurantDetailsPage from "@/pages/RestaurantDetailsPage";

function App() {
  return (
    <CartProvider>
      <OrdersProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<HomePage />} />
              <Route path="restaurants" element={<RestaurantListingPage />} />
              <Route path="restaurant/:id" element={<RestaurantDetailsPage />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="order-success" element={<OrderSuccessPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </HashRouter>
      </OrdersProvider>
    </CartProvider>
  );
}

export default App;

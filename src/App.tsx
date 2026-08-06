import { HashRouter, Routes, Route } from "react-router-dom";
import { MainLayout } from "@/layouts";
import { HomePage, LoginPage, NotFoundPage, RegisterPage } from "@/pages";
import RestaurantListingPage from "@/pages/RestaurantListingPage";

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="restaurants" element={<RestaurantListingPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;

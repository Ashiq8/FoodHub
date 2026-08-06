import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, Search, ShoppingCart, User, ClipboardList, Heart, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/Button";
import LogoutConfirmationDialog from "@/components/LogoutConfirmationDialog";
import { cn } from "@/lib/utils";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useAuth } from "@/contexts/AuthContext";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Restaurants", href: "/restaurants" },
  { name: "Favorites", href: "/favorites" },
  { name: "My Orders", href: "/orders" },
  { name: "Profile", href: "/profile" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const { favoritesCount } = useFavorites();
  const { isAuthenticated, logout } = useAuth();

  const handleCartClick = () => {
    navigate("/cart");
  };

  const handleLoginClick = () => {
    navigate("/login");
  };

  const handleLogoutConfirm = () => {
    logout();
    toast.success("Logged out successfully.", {
      description: "Come back soon!",
    });
    navigate("/");
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-white shadow-sm">
        {/* Top Bar */}
        <div className="hidden bg-primary px-4 py-2 text-center text-sm text-primary-foreground md:block">
          🎉 Free delivery on your first order! Use code: <span className="font-semibold">WELCOME50</span>
        </div>

        <nav className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
                <span className="text-xl font-bold text-white">F</span>
              </div>
              <span className="text-2xl font-bold text-foreground">Food</span>
              <span className="text-2xl font-bold text-primary">Hub</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden items-center justify-center gap-6 lg:gap-8 xl:gap-10 md:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className={cn(
                    "flex items-center gap-1 whitespace-nowrap text-sm font-medium text-foreground transition-colors hover:text-primary relative",
                    link.name === "Favorites" && "whitespace-nowrap",
                  )}
                >
                  {link.name === "Favorites" && (
                    <>
                      <Heart className="h-4 w-4" />
                      {link.name}
                      {favoritesCount > 0 && (
                        <span className="absolute -right-6 top-0 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                          {favoritesCount > 9 ? "9+" : favoritesCount}
                        </span>
                      )}
                    </>
                  )}
                  {link.name === "My Orders" && <ClipboardList className="h-4 w-4 flex-shrink-0" />}
                  {link.name === "Profile" && <User className="h-4 w-4" />}
                  {!link.name.includes("Favorites") && !link.name.includes("My Orders") && !link.name.includes("Profile") && link.name}
                </Link>
              ))}
            </div>

            {/* Right Icons */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Search Button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="hidden md:flex"
              >
                <Search className="h-5 w-5" />
              </Button>

              {/* Cart Button */}
              <button
                onClick={handleCartClick}
                className="relative rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-white animate-bounce-in">
                    {totalItems > 99 ? "99+" : totalItems}
                  </span>
                )}
              </button>

              {/* Login / Profile / Logout */}
              {isAuthenticated ? (
                <>
                  <Link to="/profile">
                    <Button variant="outline" size="sm" className="hidden md:flex">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowLogoutDialog(true)}
                    className="hidden md:flex text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/register">
                    <Button variant="outline" size="sm" className="hidden md:flex">
                      Register
                    </Button>
                  </Link>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={handleLoginClick}
                    className="hidden md:flex bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                  >
                    <LogIn className="mr-2 h-4 w-4" />
                    Login
                  </Button>
                </>
              )}

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(!isOpen)}
                className="md:hidden"
              >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>

          {/* Search Bar (Mobile/Tablet) */}
          <div
            className={cn(
              "overflow-hidden transition-all duration-300 md:hidden",
              isSearchOpen ? "max-h-20 pb-4" : "max-h-0"
            )}
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search restaurants, cuisines, dishes..."
                className="w-full rounded-lg border bg-background py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </nav>

        {/* Mobile Menu */}
        <div
          className={cn(
            "overflow-hidden border-t bg-white transition-all duration-300 md:hidden",
            isOpen ? "max-h-screen" : "max-h-0"
          )}
        >
          <div className="container mx-auto px-4 py-4">
            {/* Mobile Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search restaurants, cuisines, dishes..."
                className="w-full rounded-lg border bg-background py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Mobile Nav Links */}
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-muted"
                >
                  {link.name === "Favorites" && (
                    <>
                      <Heart className="h-5 w-5" />
                      {link.name}
                      {favoritesCount > 0 && (
                        <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                          {favoritesCount > 9 ? "9+" : favoritesCount}
                        </span>
                      )}
                    </>
                  )}
                  {link.name === "My Orders" && (
                    <>
                      <ClipboardList className="h-5 w-5" />
                      {link.name}
                    </>
                  )}
                  {link.name === "Profile" && (
                    <>
                      <User className="h-5 w-5" />
                      {link.name}
                    </>
                  )}
                  {!link.name.includes("Favorites") && !link.name.includes("My Orders") && !link.name.includes("Profile") && link.name}
                </Link>
              ))}
              
              {/* Mobile Cart Link */}
              <Link
                to="/cart"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-between rounded-lg px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-muted"
              >
                <span className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Cart
                </span>
                {totalItems > 0 && (
                  <span className="flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-primary px-2 text-xs font-bold text-white">
                    {totalItems}
                  </span>
                )}
              </Link>

              {/* Mobile Login / Register / Profile */}
              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <User className="h-5 w-5" />
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      setShowLogoutDialog(true);
                      setIsOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-4 py-3 text-base font-medium text-red-600 transition-colors hover:bg-red-50"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      navigate("/register");
                      setIsOpen(false);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-orange-200 px-4 py-3 text-base font-semibold text-orange-600 transition-all hover:bg-orange-50"
                  >
                    Register
                  </button>
                  <button
                    onClick={() => {
                      handleLoginClick();
                      setIsOpen(false);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-3 text-base font-semibold text-white transition-all hover:from-orange-600 hover:to-orange-700"
                  >
                    <LogIn className="h-5 w-5" />
                    Login
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Logout Confirmation Dialog */}
      <LogoutConfirmationDialog
        open={showLogoutDialog}
        onOpenChange={setShowLogoutDialog}
        onConfirm={handleLogoutConfirm}
      />
    </>
  );
}

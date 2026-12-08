import { About } from "./components/About";
import { CartBar } from "./components/CartBar";
import { CartDrawer } from "./components/CartDrawer";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { InfoSection } from "./components/InfoSection";
import { MenuSection } from "./components/MenuSection";
import { Navbar } from "./components/Navbar";
import { Toast } from "./components/Toast";
import { CartProvider } from "./context/CartContext";
import { MenuProvider } from "./context/MenuContext";
import { AdminApp } from "./admin/AdminApp";

/**
 * DZ LEGENDS PIZZA — online menu + admin dashboard.
 */
export default function App() {
  const path = window.location.pathname;
  if (path === '/admin' || path.startsWith('/admin/')) {
    return <AdminApp />;
  }

  return (
    <MenuProvider>
      <CartProvider>
        <Navbar />
        <main>
          <Hero />
          <MenuSection />
          <About />
          <InfoSection />
        </main>
        <Footer />
        <CartBar />
        <CartDrawer />
        <Toast />
      </CartProvider>
    </MenuProvider>
  );
}

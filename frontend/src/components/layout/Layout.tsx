import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useThemeStore } from "../../store/themeStore";
import { ToastContainer } from "../ui/ToastContainer";
import { CommandPalette } from "./CommandPalette";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { ThemeStudioModal } from "./ThemeStudioModal";

export function Layout() {
  const location = useLocation();
  const applyToDocument = useThemeStore((s) => s.applyToDocument);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    applyToDocument();
    const onOpen = () => setCommandOpen(true);
    window.addEventListener("hireflow:open-command", onOpen);
    return () => window.removeEventListener("hireflow:open-command", onOpen);
  }, [applyToDocument]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onOpenCommand={() => setCommandOpen(true)} />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <ThemeStudioModal />
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
      <ToastContainer />
    </div>
  );
}

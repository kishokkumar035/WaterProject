import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#F0F7FF] via-[#E6F7FF] to-[#DDF8FF]">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-1 p-6 md:p-8"
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
}

export default AdminLayout;

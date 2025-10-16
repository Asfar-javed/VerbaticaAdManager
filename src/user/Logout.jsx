// src/user/Logout.jsx
import React from "react";
import { LogOut, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Logout = ({ isOpen, onConfirm, onCancel }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 40 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="bg-[#141821] p-8 rounded-2xl w-full max-w-sm shadow-[0_0_25px_rgba(37,117,252,0.3)] text-center"
          >
            {/* Icon */}
            <div className="flex justify-center mb-4">
              <LogOut className="w-12 h-12 text-red-500" />
            </div>

            {/* Title */}
            <h1 className="text-xl font-semibold mb-2">Confirm Logout</h1>
            <p className="text-gray-400 mb-6">
              Are you sure you want to log out of your account?
            </p>

            {/* Buttons */}
            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={onCancel}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2a2a2a] hover:bg-[#333] transition text-sm"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="button"
                onClick={onConfirm}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 transition font-medium text-sm"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Logout;

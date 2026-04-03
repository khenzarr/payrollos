"use client";
import { useState, useEffect } from "react";

export function useUIMode() {
  const [mode, setMode] = useState("classic");

  useEffect(() => {
    const saved = localStorage.getItem("payrollos_ui_mode");
    if (saved === "advanced" || saved === "classic") setMode(saved);
  }, []);

  function toggle() {
    setMode((prev) => {
      const next = prev === "classic" ? "advanced" : "classic";
      localStorage.setItem("payrollos_ui_mode", next);
      return next;
    });
  }

  return { mode, toggle };
}

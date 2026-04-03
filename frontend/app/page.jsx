"use client";

import { useState, useEffect } from "react";
import { useUIMode } from "../lib/useUIMode";
import { fetchOWSStatus } from "../lib/api";
import ClassicDashboard from "../components/classic/ClassicDashboard";

// Lazy-load advanced dashboard — if it errors, we fall back to classic
let AdvancedDashboard = null;

export default function Page() {
  const { mode, toggle } = useUIMode();
  const [owsMode, setOwsMode] = useState("MOCK");
  const [advancedFailed, setAdvancedFailed] = useState(false);
  const [AdvComp, setAdvComp] = useState(null);

  // Probe OWS status on mount
  useEffect(() => {
    fetchOWSStatus()
      .then((d) => setOwsMode(d.mode || "MOCK"))
      .catch(() => setOwsMode("MOCK"));
  }, []);

  // Dynamically import advanced component
  useEffect(() => {
    if (mode === "advanced" && !advancedFailed) {
      import("../components/advanced/AdvancedDashboard")
        .then((m) => setAdvComp(() => m.default))
        .catch(() => {
          console.warn("Advanced UI failed to load, falling back to classic.");
          setAdvancedFailed(true);
        });
    }
  }, [mode, advancedFailed]);

  const showAdvanced = mode === "advanced" && !advancedFailed && AdvComp;

  if (showAdvanced) {
    return (
      <ErrorBoundary onError={() => setAdvancedFailed(true)}>
        <AdvComp owsMode={owsMode} onToggleMode={toggle} />
      </ErrorBoundary>
    );
  }

  return <ClassicDashboard owsMode={owsMode} onToggleMode={toggle} />;
}

// Minimal error boundary to catch advanced UI crashes
import { Component } from "react";
class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { crashed: false }; }
  static getDerivedStateFromError() { return { crashed: true }; }
  componentDidCatch() { this.props.onError?.(); }
  render() {
    if (this.state.crashed) return null;
    return this.props.children;
  }
}

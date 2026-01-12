import { useState, useEffect } from "react";

export interface AccessibilitySettings {
  fontSize: "normal" | "large" | "xlarge";
  highContrast: boolean;
  reducedMotion: boolean;
}

export function useAccessibility() {
  const [settings, setSettings] = useState<AccessibilitySettings>({
    fontSize: "normal",
    highContrast: false,
    reducedMotion: false,
  });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Load accessibility settings from localStorage
    const saved = localStorage.getItem("accessibilitySettings");
    if (saved) {
      setSettings(JSON.parse(saved));
    }

    // Check system preference for reduced motion
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) {
      setSettings((prev) => ({ ...prev, reducedMotion: true }));
    }

    setMounted(true);
  }, []);

  useEffect(() => {
    // Apply settings
    const root = document.documentElement;

    // Font size
    switch (settings.fontSize) {
      case "large":
        root.style.fontSize = "18px";
        break;
      case "xlarge":
        root.style.fontSize = "20px";
        break;
      default:
        root.style.fontSize = "16px";
    }

    // High contrast
    if (settings.highContrast) {
      root.classList.add("high-contrast");
    } else {
      root.classList.remove("high-contrast");
    }

    // Reduced motion
    if (settings.reducedMotion) {
      root.classList.add("reduced-motion");
    } else {
      root.classList.remove("reduced-motion");
    }

    localStorage.setItem("accessibilitySettings", JSON.stringify(settings));
  }, [settings]);

  const toggleFontSize = () => {
    setSettings((prev) => {
      const sizes: Array<"normal" | "large" | "xlarge"> = ["normal", "large", "xlarge"];
      const currentIndex = sizes.indexOf(prev.fontSize);
      const nextIndex = (currentIndex + 1) % sizes.length;
      return { ...prev, fontSize: sizes[nextIndex] };
    });
  };

  const toggleHighContrast = () => {
    setSettings((prev) => ({ ...prev, highContrast: !prev.highContrast }));
  };

  const toggleReducedMotion = () => {
    setSettings((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }));
  };

  return {
    settings,
    toggleFontSize,
    toggleHighContrast,
    toggleReducedMotion,
    mounted,
  };
}

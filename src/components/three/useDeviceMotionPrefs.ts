"use client";

import { useEffect, useState } from "react";

export interface DeviceMotionPrefs {
  ready: boolean;
  hasWebGL: boolean;
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

/**
 * Detects WebGL support, mobile viewport, and prefers-reduced-motion safely on the client.
 */
export function useDeviceMotionPrefs(): DeviceMotionPrefs {
  const [prefs, setPrefs] = useState<DeviceMotionPrefs>({
    ready: false,
    hasWebGL: true,
    isMobile: false,
    prefersReducedMotion: false,
  });

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let webglSupported = false;
    try {
      const canvas = document.createElement("canvas");
      webglSupported = Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
      );
    } catch {
      webglSupported = false;
    }

    const update = () => {
      setPrefs({
        ready: true,
        hasWebGL: webglSupported,
        isMobile: window.innerWidth < 768,
        prefersReducedMotion: motionQuery.matches,
      });
    };

    update();
    motionQuery.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      motionQuery.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return prefs;
}

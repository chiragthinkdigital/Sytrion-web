"use client";

import { useEffect, useState } from "react";

let cachedEnabled: boolean | null = null;
let inFlight: Promise<boolean> | null = null;

async function fetchEnabled(): Promise<boolean> {
  try {
    const res = await fetch("/api/config", { cache: "no-store" });
    if (!res.ok) return cachedEnabled ?? true;
    const data = (await res.json()) as { careerPageEnabled?: unknown };
    const enabled = data.careerPageEnabled !== false;
    cachedEnabled = enabled;
    return enabled;
  } catch {
    return cachedEnabled ?? true;
  }
}

function loadEnabled(): Promise<boolean> {
  if (!inFlight) {
    inFlight = fetchEnabled().finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}

export function useCareerPageEnabled(): boolean {
  const [enabled, setEnabled] = useState<boolean>(cachedEnabled ?? true);

  useEffect(() => {
    let active = true;
    loadEnabled().then((value) => {
      if (active) setEnabled(value);
    });
    return () => {
      active = false;
    };
  }, []);

  return enabled;
}

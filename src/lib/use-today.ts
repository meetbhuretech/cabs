"use client";

import { useEffect, useState } from "react";
import { getLocalTodayString } from "@/lib/dates";

/**
 * Today's date (YYYY-MM-DD) in the visitor's timezone. Empty string during SSR
 * and the first render so server and client markup match; set after mount.
 */
export function useToday(): string {
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(getLocalTodayString());
  }, []);

  return today;
}

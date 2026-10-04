import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { notify } from "../utility/feedback";
import { isLoggedIn, logout, msUntilLogout } from "../utility/secureStorage";

/**
 * Longest single timer we arm. JS timers are throttled or frozen while the app
 * sits in the background, so we re-arm in short hops and re-check on resume
 * instead of trusting one multi-hour timeout to fire.
 */
const MAX_TIMER_MS = 5 * 60 * 1000;

export default function useAuthCheck() {
  const [status, setStatus] = useState("checking"); // checking | in | out

  useEffect(() => {
    let alive = true;
    let timer;
    let wasIn = false;

    const check = async () => {
      const ok = await isLoggedIn();
      if (!alive) return;

      clearTimeout(timer);

      if (!ok) {
        await logout();
        if (!alive) return;
        // Only explain when a live session ended — not on a cold start.
        if (wasIn) {
          notify("Session expired", "Please log in again to continue.");
        }
        setStatus("out");
        return;
      }

      wasIn = true;
      setStatus("in");

      const remaining = await msUntilLogout();
      if (!alive || remaining === null) return;

      timer = setTimeout(check, Math.max(0, Math.min(remaining, MAX_TIMER_MS)));
    };

    check();

    // Backgrounding the app pauses the timer, so re-check the moment it
    // returns to the foreground.
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });

    return () => {
      alive = false;
      clearTimeout(timer);
      sub.remove();
    };
  }, []);

  return status;
}

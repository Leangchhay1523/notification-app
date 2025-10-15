import { useCallback, useState } from "react";
import {
  supportsNotification,
  supportsServiceWorker,
  registerServiceWorker,
  requestNotificationPermission,
  getStoredPermission,
  showNotification,
  awaitProcess,
} from "../utils/notification";

// Hook that provides a simple API to request permission, run a fake process, and show a notification.
export default function useNotification() {
  const [permission, setPermission] = useState(
    () =>
      getStoredPermission() ||
      (supportsNotification() ? Notification.permission : null)
  );
  const [countdown, setCountdown] = useState(null);

  const ensureServiceWorker = useCallback(async () => {
    if (supportsServiceWorker()) {
      try {
        await registerServiceWorker();
      } catch (e) {
        // ignore — SW helpful but not required for local Notification API
        console.warn("SW registration failed", e);
      }
    }
  }, []);

  const requestPermission = useCallback(async () => {
    const p = await requestNotificationPermission();
    setPermission(p);
    return p;
  }, []);

  const runAndNotify = useCallback(
    async ({
      seconds = 10,
      title = "Resume Generation Status",
      body = "Your Resume is ready!",
      icon,
    } = {}) => {
      // try register SW but don't fail if it doesn't
      await ensureServiceWorker();

      const p =
        permission || (supportsNotification() ? Notification.permission : null);
      if (p !== "granted") {
        const got = await requestPermission();
        if (got !== "granted") throw new Error("permission-not-granted");
      }

      await awaitProcess(seconds, (remaining) =>
        setCountdown(remaining > 0 ? remaining : 0)
      );
      setCountdown(null);

      return showNotification(title, { body, icon });
    },
    [ensureServiceWorker, permission, requestPermission]
  );

  return {
    permission,
    countdown,
    requestPermission,
    runAndNotify,
  };
}

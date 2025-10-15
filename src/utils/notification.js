// Minimal notification utilities kept simple and well-documented.
export const supportsServiceWorker = () => "serviceWorker" in navigator;
export const supportsNotification = () => "Notification" in window;

export async function registerServiceWorker() {
  if (!supportsServiceWorker()) {
    throw new Error("Service workers are not supported in this browser.");
  }

  // sw.js is in the public/ folder and served from root in Vite
  return navigator.serviceWorker.register("/sw.js");
}

export async function requestNotificationPermission() {
  if (!supportsNotification()) {
    throw new Error("Notifications are not supported in this browser.");
  }

  const permission = await Notification.requestPermission();
  try {
    localStorage.setItem("notification_permission", permission);
  } catch (e) {
    // ignore localStorage errors (e.g. in private mode)
  }
  return permission;
}

export function getStoredPermission() {
  try {
    return localStorage.getItem("notification_permission");
  } catch (e) {
    return null;
  }
}

export async function showNotification(title, options = {}) {
  const permission =
    getStoredPermission() ||
    (supportsNotification() && Notification.permission);
  if (permission !== "granted") {
    throw new Error("Notification permission not granted.");
  }

  // Prefer showing via a Service Worker registration when available.
  // On some Android browsers the `Notification` constructor is restricted and
  // will throw "Illegal constructor"; using
  // `ServiceWorkerRegistration.showNotification()` avoids that.
  if (supportsServiceWorker() && "serviceWorker" in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === "function") {
        return reg.showNotification(title, options);
      }
    } catch (e) {
      // ignore and fall back to the Notification constructor below
      console.warn("ServiceWorker registration check failed", e);
    }
  }

  // Fallback to the Notification constructor for browsers that support it
  if (supportsNotification() && typeof Notification === "function") {
    return new Notification(title, options);
  }

  throw new Error("No available mechanism to show notification.");
}

// A simple awaitProcess function that resolves after `seconds` and reports ticks via onTick
export function awaitProcess(seconds = 10, onTick) {
  return new Promise((resolve) => {
    let remaining = seconds;
    if (typeof onTick === "function") {
      onTick(remaining);
    }

    const interval = setInterval(() => {
      remaining -= 1;
      if (typeof onTick === "function") {
        onTick(remaining);
      }

      if (remaining <= 0) {
        clearInterval(interval);
        // small delay so UI can show "Done" briefly
        setTimeout(resolve, 300);
      }
    }, 1000);
  });
}

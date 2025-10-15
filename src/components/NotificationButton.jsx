import React from "react";
import useNotification from "../hooks/useNotification";

export default function NotificationButton({
  seconds = 10,
  icon = "/favicon.ico",
}) {
  const { permission, countdown, requestPermission, runAndNotify } =
    useNotification();

  const handleClick = async () => {
    try {
      await runAndNotify({ seconds, icon });
    } catch (e) {
      if (e.message === "permission-not-granted") {
        alert("Notifications permission was not granted.");
      } else {
        console.error(e);
        alert(e.message || String(e));
      }
    }
  };

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <button onClick={handleClick}>Generate Resume & Notify</button>
      {countdown != null ? (
        <span>Waiting... {countdown}s</span>
      ) : (
        <span>Permission: {permission || "unknown"}</span>
      )}
      <button onClick={requestPermission} style={{ marginLeft: 8 }}>
        Request Permission
      </button>
    </div>
  );
}

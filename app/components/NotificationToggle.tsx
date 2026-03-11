"use client";

import { useState, useEffect } from "react";
import {
  isNotificationSupported,
  getPermission,
  requestPermission,
} from "@/app/lib/notifications";
import { loadSettings, saveSettings } from "@/app/lib/storage";

export function NotificationToggle() {
  const [permission, setPermission] = useState<ReturnType<typeof getPermission>>("default");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    setPermission(getPermission());
  }, [mounted]);

  const handleEnable = async () => {
    const result = await requestPermission();
    setPermission(result);
  };

  if (!mounted || !isNotificationSupported()) {
    return null;
  }

  if (permission === "granted") {
    return (
      <p className="text-sm text-emerald-600">
        Notifications enabled. You’ll get reminders when the app is open.
      </p>
    );
  }

  if (permission === "denied") {
    return (
      <p className="text-sm text-tracker-brown">
        Notifications are blocked. Enable them in your browser settings to get reminders.
      </p>
    );
  }

  return (
    <div className="rounded-lg bg-tracker-bg p-3 ring-1 ring-tracker-brown/10">
      <p className="mb-2 text-sm text-tracker-brown">
        Enable browser notifications to get reminders at dose times (while this tab is open).
      </p>
      <button
        type="button"
        onClick={handleEnable}
        className="rounded bg-tracker-orange px-3 py-1.5 text-sm font-medium text-white hover:bg-tracker-orange/90"
      >
        Enable notifications
      </button>
    </div>
  );
}

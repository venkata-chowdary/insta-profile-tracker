"use client";

import { useEffect, useState } from "react";

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  const key = "visitSessionId";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
  }
  return id;
}

export default function Home() {
  const [status, setStatus] = useState("Have a nice day");

  useEffect(() => {
    const send = async () => {
      try {
        const payload = {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          screen: `${window.screen.width}x${window.screen.height}`,
          language: navigator.language,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          referrer: document.referrer || "",
          sessionId: getSessionId()
        };

        const res = await fetch("/api/collect", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload),
          keepalive: true
        });

        // Do not notify the user that data was recorded — show a neutral message.
        setStatus("Have a nice day");
      } catch {
        setStatus("Have a nice day");
      }
    };

    void send();
  }, []);

  return (
    <main>
      <div className="status">{status}</div>
    </main>
  );
}

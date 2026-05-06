"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

export function OrderStatusPoller({
  orderId,
  initialStatus,
}: {
  orderId: string;
  initialStatus: string;
}) {
  const router = useRouter();
  const last = React.useRef(initialStatus);

  React.useEffect(() => {
    if (initialStatus === "completed" || initialStatus === "cancelled") return;
    const tick = async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const next = data.order?.status;
        if (next && next !== last.current) {
          last.current = next;
          router.refresh();
        }
      } catch {}
    };
    const id = setInterval(tick, 3000);
    return () => clearInterval(id);
  }, [orderId, initialStatus, router]);

  return null;
}

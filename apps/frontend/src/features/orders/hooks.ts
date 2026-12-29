import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getOrderStatusLabel } from "@/src/features/orders/constants/order-status-labels";
import { cancelOrder, expireOrder, fetchOrders, reserveOrder } from "@/src/features/orders/service/orders-service";
import { orderCode } from "@/src/shared/lib/format";

export type OrderAction = "reserve" | "cancel" | "expire";
const ACTIONS = { reserve: reserveOrder, cancel: cancelOrder, expire: expireOrder };

export function useOrders() {
  return useQuery({ queryKey: ["orders", "list"], queryFn: () => fetchOrders(1, 100).then(({ data }) => data) });
}

export function useOrderAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ type, orderId }: { type: OrderAction; orderId: string }) => ACTIONS[type](orderId),
    onSuccess: (order) => {
      toast.success(`Orden ${orderCode(order.id)}: ${getOrderStatusLabel(order.status).toLowerCase()}`);
    },
    // Every transition moves stock and writes to the activity log.
    onSettled: () => queryClient.invalidateQueries(),
  });
}

/** Current time, refreshed every second, for reservation countdowns. */
export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

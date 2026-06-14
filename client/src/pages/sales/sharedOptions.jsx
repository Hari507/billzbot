import { useEffect, useMemo, useState } from "react";
import api from "@/api/axiosInstance";

export function useCustomerOptions() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    let isMounted = true;
    api
      .get("customers", { params: { page: 1, limit: 1000, activeOnly: true } })
      .then((response) => {
        if (!isMounted) return;
        setCustomers(response.data?.data || []);
      })
      .catch(() => {
        if (!isMounted) return;
        setCustomers([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return useMemo(
    () =>
      customers.map((customer) => ({
        value: customer.id,
        label: `${customer.firstName} ${customer.lastName}`,
      })),
    [customers],
  );
}

export function useSalesOrderOptions() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    let isMounted = true;
    api
      .get("sales-orders", { params: { page: 1, limit: 1000 } })
      .then((response) => {
        if (!isMounted) return;
        setOrders(response.data?.data || []);
      })
      .catch(() => {
        if (!isMounted) return;
        setOrders([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return useMemo(
    () =>
      orders.map((order) => ({
        value: order.id,
        label: order.orderNumber,
      })),
    [orders],
  );
}

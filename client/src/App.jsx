import { useEffect, useState } from "react";
import MainLayout from "./layouts/MainLayout";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import api from "./api/axiosInstance";
import { hasPermission } from "./lib/permissions";
import { useAppStore } from "./store/useAppStore";
import { useAuthStore } from "./store/useAuthStore";

export function ProtectedRoute() {
  const isInitailSetup = useAppStore((state) => state.isInitailSetup);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const profileLoaded = useAuthStore((state) => state.profileLoaded);
  const setProfile = useAuthStore((state) => state.setProfile);
  const logout = useAuthStore((state) => state.logout);
  const location = useLocation();
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      if (!isAuthenticated || profileLoaded) return;

      setIsLoadingProfile(true);
      setProfileError("");

      try {
        const response = await api.get("/auth/me");
        if (isMounted) setProfile(response.data);
      } catch (error) {
        if (!isMounted) return;

        if ([401, 403].includes(error.response?.status)) {
          logout();
          return;
        }

        setProfileError(
          error.response?.data?.message ||
            "Could not load your profile. Please try again.",
        );
      } finally {
        if (isMounted) setIsLoadingProfile(false);
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, logout, profileLoaded, setProfile]);

  if (isInitailSetup) {
    return <Navigate to="/steps" replace state={{ from: location }} />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!profileLoaded || isLoadingProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="space-y-3 rounded-sm border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600">
          <div>{profileError || "Loading workspace..."}</div>
          {profileError && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-sm bg-gray-700 px-3 py-1.5 text-xs font-medium text-white"
              >
                Retry
              </button>
              <Link
                to="/steps"
                className="rounded-sm border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                Change API connection
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}

export function PermissionRoute({ permission, children }) {
  const permissions = useAuthStore((state) => state.permissions);

  if (!hasPermission(permissions, permission)) {
    return (
      <div className="rounded-sm border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        You do not have permission to view this page.
      </div>
    );
  }

  return children;
}

export function PublicRoute() {
  const isInitailSetup = useAppStore((state) => state.isInitailSetup);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  if (location.pathname === "/steps") {
    return <Outlet />;
  }

  if (isInitailSetup) {
    return <Navigate to="/steps" replace />;
  }

  if (!isInitailSetup && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

/* 
  import React, { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";

export default function App() {
  const [connectionStatus, setConnectionStatus] = useState("checking_storage");
  const [host, setHost] = useState("");
  const [port, setPort] = useState("5000");
  const [formError, setFormError] = useState("");

  const [printers, setPrinters] = useState([]);
  const [selectedPrinter, setSelectedPrinter] = useState("");
  const [printerStatusMessage, setPrinterStatusMessage] = useState("");

  useEffect(() => {
    const savedHost = localStorage.getItem("server_host");
    const savedPort = localStorage.getItem("server_port");

    if (savedHost && savedPort) {
      setHost(savedHost);
      setPort(savedPort);
      verifyBackend(savedHost, savedPort);
    } else {
      setConnectionStatus("setup_form");
    }
  }, []);

  useEffect(() => {
    if (connectionStatus !== "success") return;

    async function fetchPrinters() {
      try {
        const list = await invoke("get_available_printers");
        setPrinters(list);
        const defaultPrinter = list.find((p) => p.is_default);
        if (defaultPrinter) setSelectedPrinter(defaultPrinter.name);
        else if (list.length > 0) setSelectedPrinter(list[0].name);
      } catch (err) {
        setPrinterStatusMessage("Failed to load printer system drives.");
      }
    }
    fetchPrinters();
  }, [connectionStatus]);

  // --- CORE UPDATED VERIFICATION METHOD ---
  const verifyBackend = async (targetHost, targetPort) => {
    setConnectionStatus("connecting");
    setFormError("");

    const cleanHost = targetHost.replace(/^(https?:\/\/)?/, "");
    const url = `http://${cleanHost}:${targetPort}/api/health`;

    try {
      // Standard browser AbortController for timeouts
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 4000); // 4-second timeout

      // Use standard window fetch instead of the plugin
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(id);

      if (response.ok) {
        const data = await response.json();
        if (data.status === "ok") {
          localStorage.setItem("server_host", cleanHost);
          localStorage.setItem("server_port", targetPort);
          setConnectionStatus("success");
          return;
        }
      }
      setFormError("Server responded but database reports connection issues.");
      setConnectionStatus("setup_form");
    } catch (error) {
      console.error("Fetch Error:", error);
      setFormError(
        "Could not reach server. Verify host IP, port number, or network connection.",
      );
      setConnectionStatus("setup_form");
    }
  };

  const handleConnectClick = (e) => {
    e.preventDefault();
    if (!host.trim() || !port.trim()) {
      setFormError("Please fill in both Host and Port fields.");
      return;
    }
    verifyBackend(host, port);
  };

  const handleDisconnect = () => {
    localStorage.removeItem("server_host");
    localStorage.removeItem("server_port");
    setPrinters([]);
    setSelectedPrinter("");
    setPrinterStatusMessage("");
    setConnectionStatus("setup_form");
  };

  const printRawThermalReceipt = async () => {
    if (!selectedPrinter) {
      alert("Please select a target hardware printer first.");
      return;
    }

    const ESC = "\x1B";
    const GS = "\x1D";
    const InitializePrinter = `${ESC}@`;
    const CenterJustify = `${ESC}a\x01`;
    const LeftJustify = `${ESC}a\x00`;
    const BoldOn = `${ESC}E\x01`;
    const BoldOff = `${ESC}E\x00`;
    const CutPaper = `${GS}V\x41\x00`;

    let receiptData = "";
    receiptData += InitializePrinter;
    receiptData += CenterJustify + BoldOn + "STORE RECEIPT\n" + BoldOff;
    receiptData += "================================\n" + LeftJustify;
    receiptData += "Item 1             1x    $45.00\n";
    receiptData += "Item 2             2x    $20.00\n";
    receiptData += "================================\n" + CenterJustify;
    receiptData += "TOTAL: $85.00\n\n";
    receiptData += "Thank You For Your Visit!\n\n\n";
    receiptData += CutPaper;

    try {
      setPrinterStatusMessage("Sending to hardware queue...");
      const res = await invoke("send_raw_print", {
        printerName: selectedPrinter,
        payload: receiptData,
      });
      setPrinterStatusMessage(res);
    } catch (err) {
      setPrinterStatusMessage(`Error: ${err}`);
    }
  };

  if (
    connectionStatus === "checking_storage" ||
    connectionStatus === "connecting"
  ) {
    return (
      <div>
        <h2>Establishing Handshake...</h2>
        <p>Pinging network configuration layer via Tauri Core Native Router.</p>
      </div>
    );
  }

  if (connectionStatus === "setup_form") {
    return (
      <div>
        <h2>Dynamic LAN Server Configuration</h2>
        <p>
          Enter your shared network Node.js server configurations below to
          connect.
        </p>

        <form onSubmit={handleConnectClick}>
          <div>
            <label>Server Host / IP Address</label>
            <input
              type="text"
              placeholder="e.g. 192.168.1.140"
              value={host}
              onChange={(e) => setHost(e.target.value)}
            />
          </div>

          <div>
            <label>Port</label>
            <input
              type="text"
              placeholder="5000"
              value={port}
              onChange={(e) => setPort(e.target.value)}
            />
          </div>

          {formError && <div>{formError}</div>}

          <button type="submit">Test & Save Connection</button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <nav>
        <h2>Check</h2>
        <div>
          <span>
            System Connected ({host}:{port})
          </span>
          <button onClick={handleDisconnect}>Change Server</button>
        </div>
      </nav>

      <hr />

      <div>
        <h2>Silent Hardware Spooler</h2>
        <div>
          <label>Select Target Printer Device:</label>
          <select
            value={selectedPrinter}
            onChange={(e) => setSelectedPrinter(e.target.value)}
          >
            {printers.map((p, idx) => (
              <option key={idx} value={p.name}>
                {p.name} {p.is_default ? "(Default System Device)" : ""}
              </option>
            ))}
          </select>
        </div>
        <br />
        <div>
          <button onClick={printRawThermalReceipt}>
            Execute Silent ESC/POS Command
          </button>
        </div>
        <br />
        {printerStatusMessage && <div>Engine Log: {printerStatusMessage}</div>}
      </div>
    </div>
  );
}

  
  */

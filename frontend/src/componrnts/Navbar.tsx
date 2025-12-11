"use client";

import Link from "next/link";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import ConnectButton from "./ConnectButton";

function truncateAddress(address?: string, start = 6, end = 4) {
  if (!address) return "";
  if (address.length <= start + end) return address;
  return `${address.slice(0, start)}...${address.slice(-end)}`;
}

export default function Navbar() {
  const { address, isConnecting, isConnected } = useAccount();
  const { connectors, connect, status, error } = useConnect();
  const { disconnect } = useDisconnect();

  const primaryConnector = connectors[0];
  const connecting = status === "pending" || isConnecting;
 
  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 24px",
        borderBottom: "1px solid #e5e7eb",
        position: "sticky",
        top: 0,
        background: "#ffffffcc",
        backdropFilter: "blur(6px)",
        zIndex: 10,
      }}
    >
      <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
        <Link href="/" style={{ fontWeight: 700, fontSize: "18px" }}>
          NFT Marketplace
        </Link>
        <Link href="/nft" style={{ color: "#374151" }}>
          Explore
        </Link>
        <Link href="/about" style={{ color: "#374151" }}>
          About
        </Link>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        {isConnected ? (
          <>
            <span style={{ fontSize: "14px", color: "#111827" }}>
              {truncateAddress(address)}
            </span>
            <button
              onClick={() => disconnect()}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #e5e7eb",
                background: "#f9fafb",
                cursor: "pointer",
              }}
            >
              Disconnect
            </button>
          </>
        ) : (
            <ConnectButton primaryConnector={primaryConnector} connecting={connecting} connect={connect} />
            

        )}
        {error && (
          <span style={{ color: "red", fontSize: "12px" }}>
            {error.message}
          </span>
        )}
      </div>
    </nav>
  );
}


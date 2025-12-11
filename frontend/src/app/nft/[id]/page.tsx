"use client";

import { useEffect, useState } from "react";
import { usePublicClient } from "wagmi";
import { type Address } from "viem";
import { useParams, useRouter } from "next/navigation";
import Navbar from "../../../componrnts/Navbar";

interface NFT {
  tokenId: string;
  name?: string;
  description?: string;
  image?: string;
}

const CONTRACT_ADDRESS = "0x5431D742dD93DCBCFcF352263ae914B0475e9838" as Address;

const CONTRACT_ABI = [
  {
    name: "tokenURI",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ type: "string" }],
  },
  {
    name: "ownerOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ type: "address" }],
  },
] as const;

function normalizeIpfs(uri: string) {
  if (uri.startsWith("ipfs://")) {
    return uri.replace("ipfs://", "https://ipfs.io/ipfs/");
  }
  return uri;
}

export default function NFTDetailPage() {
  const params = useParams();
  const router = useRouter();
  const tokenIdParam = params?.id;
  const tokenId = typeof tokenIdParam === 'string' ? tokenIdParam : Array.isArray(tokenIdParam) ? tokenIdParam[0] : '';
  const [nft, setNFT] = useState<NFT | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const publicClient = usePublicClient();

  useEffect(() => {
    if (!tokenId || tokenId.trim() === '') {
      setLoading(false);
      setError("Token ID is required");
      return;
    }

    if (!publicClient) {
      setLoading(false);
      setError("Please connect your wallet to view NFT details");
      return;
    }

    async function fetchNFT() {
      try {
        setLoading(true);
        setError(null);

        if (!publicClient) {
          setError("Wallet not connected");
          setLoading(false);
          return;
        }

        // Validate tokenId is a valid number
        const tokenIdNum = parseInt(tokenId, 10);
        if (isNaN(tokenIdNum) || tokenIdNum <= 0) {
          setError("Invalid token ID");
          setLoading(false);
          return;
        }

        const tokenArg = BigInt(tokenIdNum);

        const owner = (await publicClient.readContract({
          address: CONTRACT_ADDRESS,
          abi: CONTRACT_ABI,
          functionName: "ownerOf",
          args: [tokenArg],
        })) as Address;

        const tokenUri = await publicClient.readContract({
          address: CONTRACT_ADDRESS,
          abi: CONTRACT_ABI,
          functionName: "tokenURI",
          args: [tokenArg],
        });

        if (!tokenUri || typeof tokenUri !== "string" || !tokenUri.trim()) {
          setError("Token URI not found");
          setLoading(false);
          return;
        }

        const resolvedUri = normalizeIpfs(tokenUri);

        const response = await fetch(resolvedUri);
        if (!response.ok) {
          setError("Failed to fetch metadata");
          setLoading(false);
          return;
        }

        const metadata = await response.json();
        setNFT({
          tokenId: tokenIdNum.toString(),
          name: metadata.name,
          description: metadata.description,
          image: metadata.image,
        });
      } catch (err) {
        console.error("Error fetching NFT:", err);
        setError("NFT not found or error occurred");
      } finally {
        setLoading(false);
      }
    }

    fetchNFT();
  }, [publicClient, tokenId]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div style={{ 
          display: "flex", 
          justifyContent: "center", 
          alignItems: "center", 
          minHeight: "80vh",
          flexDirection: "column",
          gap: "16px"
        }}>
          <div 
            style={{
              width: "48px",
              height: "48px",
              border: "4px solid #f3f4f6",
              borderTop: "4px solid #3b82f6",
              borderRadius: "50%",
              animation: "spin 1s linear infinite"
            }}
          ></div>
          <p style={{ color: "#6b7280", fontSize: "16px" }}>Loading NFT...</p>
        </div>
      </>
    );
  }

  if (error || !nft) {
    return (
      <>
        <Navbar />
        <div style={{ 
          display: "flex", 
          justifyContent: "center", 
          alignItems: "center", 
          minHeight: "80vh",
          flexDirection: "column",
          gap: "16px",
          padding: "24px"
        }}>
          <h1 style={{ fontSize: "2rem", fontWeight: "bold", color: "#1f2937" }}>
            NFT Not Found
          </h1>
          <p style={{ color: "#6b7280", textAlign: "center" }}>
            {error || "The NFT you're looking for doesn't exist."}
          </p>
          <button
            onClick={() => router.push("/nft")}
            style={{
              padding: "12px 24px",
              backgroundColor: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "500"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#2563eb";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#3b82f6";
            }}
          >
            Back to NFT Gallery
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
        <button
          onClick={() => router.back()}
          style={{
            marginBottom: "24px",
            padding: "8px 16px",
            backgroundColor: "#f3f4f6",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#e5e7eb";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "#f3f4f6";
          }}
        >
          ← Back
        </button>

        <div style={{ display: "flex", gap: "40px", flexWrap: "wrap" }}>
          <div style={{ flex: "1", minWidth: "300px" }}>
            {nft.image && (
              <img
                src={normalizeIpfs(nft.image)}
                alt={nft.name || `NFT #${nft.tokenId}`}
                style={{
                  width: "100%",
                  maxWidth: "500px",
                  height: "auto",
                  borderRadius: "8px",
                  objectFit: "cover",
                }}
              />
            )}
          </div>

          <div style={{ flex: "1", minWidth: "300px" }}>
            <h1 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "1rem", color: "#111827" }}>
              {nft.name || `NFT #${nft.tokenId}`}
            </h1>

            <div style={{ marginBottom: "1rem", padding: "12px", backgroundColor: "#f9fafb", borderRadius: "8px" }}>
              <strong style={{ color: "#6b7280" }}>Token ID:</strong>{" "}
              <span style={{ color: "#111827" }}>{nft.tokenId}</span>
            </div>

            {nft.description && (
              <div style={{ marginBottom: "1rem" }}>
                <strong style={{ color: "#6b7280", display: "block", marginBottom: "8px" }}>Description:</strong>
                <p style={{ marginTop: "0.5rem", lineHeight: "1.6", color: "#374151" }}>{nft.description}</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}


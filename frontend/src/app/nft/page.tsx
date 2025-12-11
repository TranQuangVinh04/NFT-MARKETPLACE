"use client";

import { useEffect, useState } from "react";
import { usePublicClient } from "wagmi";
import { type Address } from "viem";
import Link from "next/link";
import Navbar from "../../componrnts/Navbar";

interface NFT {
  tokenId: string;
  name?: string;
  description?: string;
  image?: string;
  owner?: Address;
}

const CONTRACT_ADDRESS = "0x5431D742dD93DCBCFcF352263ae914B0475e9838" as Address;
const DEFAULT_TOTAL_SUPPLY = 9;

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

export default function NFTGalleryPage() {
  const [nfts, setNFTs] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const publicClient = usePublicClient();

  useEffect(() => {
    if (!publicClient) {
      setLoading(false);
      setError("Please connect your wallet to view NFTs");
      return;
    }

    const client = publicClient;
    let cancelled = false;

    async function fetchAllNFTs() {
      try {
        setLoading(true);
        setError(null);
        const nftList: NFT[] = [];
        const maxTokenId = Math.max(DEFAULT_TOTAL_SUPPLY, 0);

        for (let tokenId = 1; tokenId <= maxTokenId; tokenId++) {
          if (cancelled) break;

          const tokenArg = BigInt(tokenId);

          try {
            const owner = (await client.readContract({
              address: CONTRACT_ADDRESS,
              abi: CONTRACT_ABI,
              functionName: "ownerOf",
              args: [tokenArg],
            })) as Address;

            const tokenUri = await client.readContract({
              address: CONTRACT_ADDRESS,
              abi: CONTRACT_ABI,
              functionName: "tokenURI",
              args: [tokenArg],
            });

            if (!tokenUri || typeof tokenUri !== "string" || !tokenUri.trim()) {
              continue;
            }

            const resolvedUri = normalizeIpfs(tokenUri);

            try {
              const response = await fetch(resolvedUri);
              if (!response.ok) {
                nftList.push({ 
                  tokenId: tokenId.toString(),
                  owner 
                });
                continue;
              }

              const metadata = await response.json();
              nftList.push({
                tokenId: tokenId.toString(),
                name: metadata.name,
                description: metadata.description,
                image: metadata.image,
                owner,
              });
            } catch {
              nftList.push({ 
                tokenId: tokenId.toString(),
                owner 
              });
            }
          } catch (err) {
            continue;
          }
        }

        if (!cancelled) {
          setNFTs(nftList);
          if (nftList.length === 0) {
            setError("No NFTs found");
          }
        }
      } catch (err) {
        console.error("Error fetching NFTs:", err);
        setError("Failed to fetch NFTs. Please try again.");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchAllNFTs();

    return () => {
      cancelled = true;
    };
  }, [publicClient]);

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
          <p style={{ color: "#6b7280", fontSize: "16px" }}>Loading NFTs...</p>
        </div>
      </>
    );
  }

  if (error && nfts.length === 0) {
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
          <h2 style={{ fontSize: "24px", fontWeight: "bold", color: "#1f2937" }}>
            {error}
          </h2>
          <p style={{ color: "#6b7280", textAlign: "center" }}>
            Make sure your wallet is connected and try again.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main style={{ 
        padding: "24px",
        maxWidth: "1400px",
        margin: "0 auto"
      }}>
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ 
            fontSize: "2.5rem", 
            fontWeight: "bold", 
            marginBottom: "8px",
            color: "#111827"
          }}>
            Explore All NFTs
          </h1>
          <p style={{ 
            color: "#6b7280",
            fontSize: "16px"
          }}>
            Discover {nfts.length} unique NFT{nfts.length !== 1 ? 's' : ''} in the collection
          </p>
        </div>

        {nfts.length === 0 ? (
          <div style={{
            textAlign: "center",
            padding: "64px 24px",
            color: "#6b7280"
          }}>
            <p style={{ fontSize: "18px" }}>No NFTs found in the collection.</p>
          </div>
        ) : (
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "24px"
          }}>
            {nfts.map((nft) => (
              <Link
                key={nft.tokenId}
                href={`/nft/${nft.tokenId}`}
                style={{
                  textDecoration: "none",
                  color: "inherit",
                  display: "block",
                }}
              >
                <div style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  overflow: "hidden",
                  background: "#ffffff",
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-8px)";
                  e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.15)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
                }}
                >
                  <div style={{
                    width: "100%",
                    aspectRatio: "1",
                    background: "#f3f4f6",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden"
                  }}>
                    {nft.image ? (
                      <img
                        src={normalizeIpfs(nft.image)}
                        alt={nft.name || `NFT #${nft.tokenId}`}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = "none";
                        }}
                      />
                    ) : (
                      <div style={{ color: "#9ca3af", fontSize: "48px" }}>🖼️</div>
                    )}
                  </div>
                  
                  <div style={{ padding: "16px" }}>
                    <h3 style={{ 
                      margin: "0 0 8px 0", 
                      fontWeight: "600",
                      fontSize: "18px",
                      color: "#111827",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap"
                    }}>
                      {nft.name || `NFT #${nft.tokenId}`}
                    </h3>
                    
                    {nft.description && (
                      <p style={{ 
                        fontSize: "14px", 
                        color: "#6b7280", 
                        margin: "0 0 12px 0",
                        lineHeight: "1.5",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        maxHeight: "3em",
                      }}>
                        {nft.description && nft.description.length > 100 
                          ? `${nft.description.substring(0, 100)}...` 
                          : nft.description}
                      </p>
                    )}
                    
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      paddingTop: "12px",
                      borderTop: "1px solid #f3f4f6"
                    }}>
                      <span style={{ 
                        fontSize: "12px", 
                        color: "#9ca3af",
                        fontWeight: "500"
                      }}>
                        Token ID: <span style={{ color: "#6b7280" }}>{nft.tokenId}</span>
                      </span>
                      <span style={{
                        fontSize: "12px",
                        color: "#3b82f6",
                        fontWeight: "500"
                      }}>
                        View →
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

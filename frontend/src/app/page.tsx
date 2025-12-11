"use client";

import { useEffect, useState } from "react";
import { usePublicClient, useAccount } from "wagmi";
import { type Address } from "viem";
import Navbar from "../componrnts/Navbar";

interface NFT {
  tokenId: string;
  name?: string;
  description?: string;
  image?: string;
}

interface NFTGalleryProps {
  ownerAddress?: Address;
  totalSupply?: number; // số lượng token đã mint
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

export default function NFTGallery({

  totalSupply = DEFAULT_TOTAL_SUPPLY,
}: NFTGalleryProps) {
  const {address} = useAccount();
  const ownerAddress = address || "";
  const [nfts, setNFTs] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(true);
  const publicClient = usePublicClient();
  
  useEffect(() => {
    
    if (!publicClient || !totalSupply) {
      setLoading(true);
      return;
    }

    const client = publicClient;
    let cancelled = false;
    
    async function fetchNFTs() {
      setLoading(true);
      const filteredOwner = address?.toLowerCase()|| "";
      const nftList: NFT[] = [];
      const maxTokenId = Math.max(totalSupply, 0);
      
      try {
        for (let tokenId = 1; tokenId <= maxTokenId; tokenId++) {
          const tokenArg = BigInt(tokenId);

          const owner = (await client.readContract({
            address: CONTRACT_ADDRESS,
            abi: CONTRACT_ABI,
            functionName: "ownerOf",
            args: [tokenArg],
          })) as Address;
          if (owner.toLowerCase() !== filteredOwner) continue;

          const tokenUri = await client.readContract({
            address: CONTRACT_ADDRESS,
            abi: CONTRACT_ABI,
            functionName: "tokenURI",
            args: [tokenArg],
          });

          if (!tokenUri || typeof tokenUri !== "string" || !tokenUri.trim())
            continue;

          const resolvedUri = normalizeIpfs(tokenUri);

          try {
            const response = await fetch(resolvedUri);
            if (!response.ok) {
              nftList.push({ tokenId: tokenId.toString() });
              continue;
            }

            const metadata = await response.json();
            nftList.push({ tokenId: tokenId.toString(), ...metadata });
          } catch {
            nftList.push({ tokenId: tokenId.toString() });
          }
        }
        if (!cancelled) {
          setNFTs(nftList);
        }
      } catch (err) {
        console.error("Lỗi lấy NFT:", err);
      }

      if (!cancelled) {
        setLoading(false);
      }
    }

    if(ownerAddress){
      fetchNFTs();
    }
   
    return () => {
      cancelled = true;
    };
  }, [ownerAddress, publicClient, totalSupply]);

  if (false ) return (
  <div className="flex justify-center items-center h-screen">
    <button type="button" className=" inline-flex items-center text-body bg-neutral-primary-soft hover:text-heading focus:ring-4 focus:ring-neutral-tertiary-soft shadow-xs font-bold leading-5 rounded-base text-2xl px-8 py-10 focus:outline-none">
      <svg aria-hidden="true" className="w-4 h-4 text-neutral-tertiary animate-spin fill-brand me-2" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
          <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
      </svg>
      Loading...
  </button>
  </div>
  )
  
  


  return (
    <>
      <Navbar />
      
      <main style={{ padding: "24px" }}>
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
          {nfts.map((nft) => (
            <div key={nft.tokenId} style={{ border: "1px solid #ccc", padding: "10px", width: "220px" }}>
              {nft.image && (
                <img
                  src={nft.image.replace("ipfs://", "https://ipfs.io/ipfs/")}
                  alt={nft.name}
                  width={200}
                  height={200}
                  style={{ objectFit: "cover" }}
                />
              )}
              <h4>{nft.name}</h4>
              <p>{nft.description}</p>
              <p>
                <strong>Token ID:</strong> {nft.tokenId}
              </p>
              
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

"use client";

import { http, createConfig } from "wagmi";
import { injected } from "wagmi/connectors";
import { sepolia } from "wagmi/chains";

export const wagmiConfig = createConfig({
  chains: [sepolia],
  connectors: [injected()],
  transports: {
    [sepolia.id]: http(
      "https://sepolia.infura.io/v3/f8f62048d032440cb8474677a63d6d37"
    ),
  },
  ssr: true,
});

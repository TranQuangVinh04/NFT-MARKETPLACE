import { Connector } from "wagmi";

const ConnectButton = ({
  primaryConnector,
  connecting,
  connect,
}: {
  primaryConnector: Connector | undefined;
  connecting: boolean;
  connect: (args: { connector: Connector }) => void;
}) => {
  return (
    <button
            disabled={!primaryConnector || connecting}
            onClick={() => primaryConnector && connect({ connector: primaryConnector })}
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              border: "1px solid #111827",
              background: "#111827",
              color: "#fff",
              cursor: connecting || !primaryConnector ? "not-allowed" : "pointer",
              opacity: connecting || !primaryConnector ? 0.6 : 1,
            }}
          >
            {connecting ? "Connecting..." : primaryConnector ? "Connect Wallet" : "No wallet"}
          </button>
  );
};

export default ConnectButton;
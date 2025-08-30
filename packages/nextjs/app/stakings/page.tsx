"use client";
import type { NextPage } from "next";
import { formatUnits } from "viem";
import { useScaffoldEventHistory } from "~~/hooks/scaffold-eth";

// Use the correct interface for event args by name
interface StakeEvent {
  args: {
    staker: string;
    amount: bigint;
  };
  transactionHash?: string;
  logIndex?: number;
}

const truncateHash = (hash: string, length = 10) =>
  hash.length > length ? hash.slice(0, length) + "…" : hash;

const truncateAddress = (address: string) =>
  address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "";

const LAKA_DECIMALS = 18; // Assuming 18 decimals

const Stakings: NextPage = () => {
  const { data: stakeEvents, isLoading, error } = useScaffoldEventHistory<StakeEvent>({
    contractName: "Staker",
    eventName: "Stake", // Must match Solidity event name exactly
  });

  if (isLoading)
    return (
      <div className="flex justify-center items-center mt-10">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );

  if (error)
    return (
      <div className="text-center mt-10 text-red-600">
        Error loading stake events: {String(error)}
      </div>
    );

  return (
    <div className="flex flex-col flex-grow pt-10 px-5 items-center">
      <h1 className="text-center mb-3 text-2xl font-bold">All Staking Events</h1>
      <div className="overflow-x-auto shadow-lg w-full max-w-4xl">
        <table className="table table-zebra w-full">
          <thead>
            <tr>
              <th className="bg-primary text-white">From</th>
              <th className="bg-primary text-white">Value (LAKA)</th>
              <th className="bg-primary text-white">Txn Hash</th>
            </tr>
          </thead>
          <tbody>
            {!stakeEvents || stakeEvents.length === 0 ? (
              <tr>
                <td colSpan={3} className="text-center">
                  No staking events found.
                </td>
              </tr>
            ) : (
              stakeEvents.map((event) => {
                const fromAddress = event.args?.staker ?? "";
                const value = event.args?.amount ?? 0n;
                const txHash = event.transactionHash ?? "";
                const explorerBaseUrl = "https://0x4e4542a7.explorer.aurora-cloud.dev/tx/";

                return (
                  <tr key={txHash + event.logIndex}>
                    {/* Render truncated address */}
                    <td>{truncateAddress(fromAddress)}</td>
                    <td>{formatUnits(value, LAKA_DECIMALS)} LAKA</td>
                    <td>
                      {txHash ? (
                        <a
                          href={`${explorerBaseUrl}${txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline hover:text-blue-800"
                        >
                          {truncateHash(txHash, 12)}
                        </a>
                      ) : (
                        "N/A"
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Stakings;

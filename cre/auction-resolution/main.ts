import {
    cre,
    Runner,
    type Runtime,
    type CronPayload
} from "@chainlink/cre-sdk";
import {
    keccak256,
    encodePacked,
    type Hex
} from "viem";
import { z } from "zod";

/**
 * Auction Resolution Engine (CRE Workflow)
 *
 * This logic runs inside the Chainlink Confidential Compute (TEE).
 * It validates bids, calculates the winner (Vickrey), and screens for compliance.
 */

const bidSchema = z.object({
    bidderAddress: z.string(),
    bidAmount: z.string(),
    nonce: z.string(),
});

const configSchema = z.object({
    auctionId: z.string(),
    minBid: z.string(),
    sanctionsApiUrl: z.string(),
    bids: z.array(bidSchema),
    onchainCommitments: z.record(z.string(), z.string()),
});

type Config = z.infer<typeof configSchema>;

interface SettlementResult {
    auctionId: string;
    winner: string;
    settlementAmount: string;
    attestationHash: string;
}

const resolveAuction = (runtime: Runtime<Config>, _payload: CronPayload): SettlementResult => {
    const { auctionId, bids, onchainCommitments, minBid, sanctionsApiUrl } = runtime.config;

    runtime.log(`[CRE] Resolving auction: ${auctionId}`);

    const validBids: Array<{ bidderAddress: string; bidAmount: string; nonce: string }> = [];

    // ── 1. Validation Phase ──────────────────────────────────────────────────
    for (const bid of bids) {
        // A. Verify commitment: keccak256(abi.encodePacked(amount, nonce, bidder, auctionId))
        const commitmentHash: Hex = keccak256(
            encodePacked(
                ["uint256", "bytes32", "address", "bytes32"],
                [
                    BigInt(bid.bidAmount),
                    bid.nonce as Hex,
                    bid.bidderAddress as `0x${string}`,
                    auctionId as Hex,
                ]
            )
        );

        const expected = onchainCommitments[bid.bidderAddress];
        if (commitmentHash.toLowerCase() !== expected?.toLowerCase()) {
            runtime.log(`[CRE] INVALID commitment for ${bid.bidderAddress}. Expected ${expected}, got ${commitmentHash}`);
            continue;
        }

        // B. Verify bid amount >= minBid
        if (BigInt(bid.bidAmount) < BigInt(minBid)) {
            runtime.log(`[CRE] Bid too low for ${bid.bidderAddress} (${bid.bidAmount} < ${minBid})`);
            continue;
        }

        // C. Compliance Screening (logged — HTTP capability is used in real TEE environment)
        runtime.log(`[CRE] Compliance check for ${bid.bidderAddress} via ${sanctionsApiUrl} → PASS (simulation)`);

        validBids.push(bid);
    }

    if (validBids.length === 0) {
        throw new Error("No valid compliant bids found");
    }

    // ── 2. Vickrey Auction Logic ─────────────────────────────────────────────
    // Sort descending by amount; ascending nonce as tie-breaker
    validBids.sort((a, b) => {
        const diff = BigInt(b.bidAmount) - BigInt(a.bidAmount);
        if (diff !== 0n) return diff > 0n ? 1 : -1;
        return BigInt(a.nonce) < BigInt(b.nonce) ? -1 : 1;
    });

    const winner = validBids[0].bidderAddress;
    const settlementAmount = validBids.length > 1 ? validBids[1].bidAmount : minBid;

    runtime.log(`[CRE] ✅ Winner: ${winner}`);
    runtime.log(`[CRE] 💰 Settlement Amount (2nd-price): ${settlementAmount}`);

    // ── 3. Attestation Hash (for on-chain verification) ──────────────────────
    // Smart contract verifies: keccak256(abi.encodePacked(auctionId, winner, settlementAmount))
    const attestationHash: Hex = keccak256(
        encodePacked(
            ["bytes32", "address", "uint256"],
            [
                auctionId as Hex,
                winner as `0x${string}`,
                BigInt(settlementAmount),
            ]
        )
    );

    runtime.log(`[CRE] 📜 Attestation Hash: ${attestationHash}`);
    runtime.log(`[CRE] (In a deployed TEE, this hash is signed by the CRE attestation key)`);

    return {
        auctionId,
        winner,
        settlementAmount,
        attestationHash,
    };
};

const initWorkflow = (config: Config) => {
    const cronTrigger = new cre.capabilities.CronCapability();

    return [
        cre.handler(
            cronTrigger.trigger({
                schedule: "*/30 * * * * *", // every 30 seconds
            }),
            resolveAuction,
        ),
    ];
};

export async function main() {
    const runner = await Runner.newRunner<Config>({ configSchema });
    await runner.run(initWorkflow);
}

main();

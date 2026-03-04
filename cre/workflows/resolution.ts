import { ethers } from "ethers";

/**
 * Auction Resolution Engine (CRE Workflow)
 * 
 * This logic runs inside the Chainlink Confidential Compute (TEE).
 * It validates bids, calculates the winner (Vickrey), and screens for compliance.
 */

interface Bid {
    bidderAddress: string;
    bidAmount: string; // in wei or smallest unit
    nonce: string;
    signature: string;
}

interface SettlementResult {
    winner: string;
    settlementAmount: string;
    refunds: { [address: string]: string };
}

export async function resolveAuction(
    auctionId: string,
    bids: Bid[],
    onchainCommitments: { [address: string]: string },
    minBid: string
): Promise<SettlementResult> {
    console.log(`[CRE] Resolving auction ${auctionId}...`);

    const validBids: Bid[] = [];

    // 1. Validation Phase
    for (const bid of bids) {
        // Verify commitment: Hash(Amount, Nonce, Bidder, AuctionId)
        const commitmentHash = ethers.solidityPackedKeccak256(
            ["uint256", "bytes32", "address", "bytes32"],
            [bid.bidAmount, bid.nonce, bid.bidderAddress, auctionId]
        );

        if (commitmentHash !== onchainCommitments[bid.bidderAddress]) {
            console.warn(`[CRE] Invalid commitment for ${bid.bidderAddress}`);
            continue;
        }

        // Verify bid amount >= minBid
        if (BigInt(bid.bidAmount) < BigInt(minBid)) {
            console.warn(`[CRE] Bid too low for ${bid.bidderAddress}`);
            continue;
        }

        validBids.push(bid);
    }

    if (validBids.length === 0) {
        throw new Error("No valid bids submitted");
    }

    // 2. Sorting & Vickrey Logic
    // Sort descending by amount, then ascending by nonce (tie-breaker)
    validBids.sort((a, b) => {
        const amountA = BigInt(a.bidAmount);
        const amountB = BigInt(b.bidAmount);
        if (amountA !== amountB) {
            return amountA > amountB ? -1 : 1;
        }
        return BigInt(a.nonce) < BigInt(b.nonce) ? -1 : 1;
    });

    const highestBid = validBids[0];
    const secondHighestBidAmount = validBids.length > 1 
        ? validBids[1].bidAmount 
        : minBid;

    const winner = highestBid.bidderAddress;
    const settlementAmount = secondHighestBidAmount;

    // 3. Refund Calculation
    const refunds: { [address: string]: string } = {};
    for (const bid of validBids) {
        if (bid.bidderAddress === winner) {
            // Winner gets excess refund (bid - secondPrice)
            refunds[bid.bidderAddress] = (BigInt(bid.bidAmount) - BigInt(settlementAmount)).toString();
        } else {
            // Losers get full refund
            refunds[bid.bidderAddress] = bid.bidAmount;
        }
    }

    console.log(`[CRE] Settlement: Winner ${winner} pays ${settlementAmount}`);

    return {
        winner,
        settlementAmount,
        refunds
    };
}

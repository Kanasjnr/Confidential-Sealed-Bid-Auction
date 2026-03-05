const { ethers } = require("ethers");

const auctionId = ethers.id("auction-123");
const bidder1 = "0x1111111111111111111111111111111111111111";
const bidder2 = "0x2222222222222222222222222222222222222222";
const bidder3 = "0x3333333333333333333333333333333333333333";

const nonce1 = ethers.id("nonce1");
const nonce2 = ethers.id("nonce2");
const nonce3 = ethers.id("nonce3");

const bid1 = "1000"; // bidder1 bids 1000
const bid2 = "1500"; // bidder2 bids 1500 (Winner)
const bid3 = "500";  // bidder3 bids 500

const h1 = ethers.solidityPackedKeccak256(["uint256", "bytes32", "address", "bytes32"], [bid1, nonce1, bidder1, auctionId]);
const h2 = ethers.solidityPackedKeccak256(["uint256", "bytes32", "address", "bytes32"], [bid2, nonce2, bidder2, auctionId]);
const h3 = ethers.solidityPackedKeccak256(["uint256", "bytes32", "address", "bytes32"], [bid3, nonce3, bidder3, auctionId]);

const config = {
    auctionId,
    minBid: "800",
    sanctionsApiUrl: "https://echo.free.beeceptor.com", // Mock API that will just return 200 OK (we'll mock response if needed, or rely on failure try/catch)
    bids: [
        { bidderAddress: bidder1, bidAmount: bid1, nonce: nonce1 },
        { bidderAddress: bidder2, bidAmount: bid2, nonce: nonce2 },
        { bidderAddress: bidder3, bidAmount: bid3, nonce: nonce3 } // This one should be rejected (bid too low)
    ],
    onchainCommitments: {
        [bidder1]: h1,
        [bidder2]: h2,
        [bidder3]: h3
    }
};

const fs = require('fs');
fs.writeFileSync('config.staging.json', JSON.stringify(config, null, 2));
console.log("Mock config generated successfully");

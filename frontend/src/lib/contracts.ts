export const CONFIDENTIAL_AUCTION_ABI = [
  "function submitBidCommitment(bytes32 auctionId, bytes32 commitment, uint256 escrowAmount) external",
  "function initializeAuction(uint256 minBid, uint256 maxBid, uint256 deadline, bytes32 itemMetadataHash) external returns (bytes32 auctionId)",
  "function closeAuction(bytes32 auctionId) external",
  "function executeSettlement(bytes32 auctionId, bytes signature, address winner, uint256 settlementAmount) external",
  "function processRefund(bytes32 auctionId, address bidder) external",
  "function emergencyAbort(bytes32 auctionId) external",
  "function auctions(bytes32) view returns (address auctioneer, uint256 minBid, uint256 maxBid, uint256 deadline, uint8 phase, uint256 bidCount, bytes32 itemMetadataHash, uint256 totalEscrow)",
  "function bidCommitments(bytes32, address) view returns (bytes32)",
  "function bidEscrow(bytes32, address) view returns (uint256)",
  "function bidderExists(bytes32, address) view returns (bool)",
  "function auctionWinner(bytes32) view returns (address)",
  "function settlementExecuted(bytes32) view returns (bool)",
  "function refundClaimed(bytes32, address) view returns (bool)",
  "function creAttestationKey() view returns (address)",
  "function settlementToken() view returns (address)"
]

// Note: Replace with the actual deployed address on your local Anvil testnet
export const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3" 

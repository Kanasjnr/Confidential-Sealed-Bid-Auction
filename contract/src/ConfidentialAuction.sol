// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

/**
 * @title ConfidentialAuction
 * @dev Implements a confidential sealed-bid auction using Chainlink CRE settlement.
 */
contract ConfidentialAuction is AccessControl, ReentrancyGuard {
    using SafeERC20 for IERC20;
    using ECDSA for bytes32;
    using MessageHashUtils for bytes32;

    bytes32 public constant AUCTIONEER_ROLE = keccak256("AUCTIONEER_ROLE");

    address public creAttestationKey;
    IERC20 public immutable settlementToken;

    enum AuctionPhase {
        INACTIVE,
        BIDDING_OPEN,
        AWAITING_SETTLEMENT,
        SETTLED,
        ABORTED
    }

    struct AuctionState {
        address auctioneer;
        uint256 minBid;
        uint256 maxBid;
        uint256 deadline;
        AuctionPhase phase;
        uint256 bidCount;
        bytes32 itemMetadataHash;
        uint256 totalEscrow;
    }

    mapping(bytes32 => AuctionState) public auctions;
    mapping(bytes32 => mapping(address => bytes32)) public bidCommitments;
    mapping(bytes32 => mapping(address => bool)) public bidderExists;
    mapping(bytes32 => mapping(address => uint256)) public bidEscrow;
    mapping(bytes32 => mapping(address => bool)) public refundClaimed;

    mapping(bytes32 => bool) public settlementExecuted;
    mapping(bytes32 => address) public auctionWinner;

    event AuctionInitialized(
        bytes32 indexed auctionId,
        address indexed auctioneer,
        uint256 deadline,
        uint256 minBid,
        uint256 maxBid
    );
    event BidCommitted(
        bytes32 indexed auctionId,
        address indexed bidder,
        bytes32 commitmentHash,
        uint256 amount
    );
    event AuctionClosed(bytes32 indexed auctionId, uint256 bidCount);
    event SettlementExecuted(
        bytes32 indexed auctionId,
        address indexed winner,
        uint256 settlementAmount
    );
    event RefundProcessed(
        bytes32 indexed auctionId,
        address indexed bidder,
        uint256 amount
    );
    event EmergencyAborted(bytes32 indexed auctionId, string reason);
    event AttestationKeyUpdated(address indexed oldKey, address indexed newKey);

    uint256 private _auctionNonce;

    constructor(address admin, address initialAttestationKey, address _token) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        creAttestationKey = initialAttestationKey;
        settlementToken = IERC20(_token);
    }

    function setAttestationKey(
        address newKey
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        emit AttestationKeyUpdated(creAttestationKey, newKey);
        creAttestationKey = newKey;
    }

    function initializeAuction(
        uint256 minBid,
        uint256 maxBid,
        uint256 deadline,
        bytes32 itemMetadataHash
    ) external onlyRole(AUCTIONEER_ROLE) returns (bytes32 auctionId) {
        require(minBid < maxBid, "Invalid bid range");
        require(deadline > block.timestamp + 1 hours, "Deadline too soon");

        auctionId = keccak256(
            abi.encodePacked(msg.sender, block.timestamp, _auctionNonce++)
        );

        auctions[auctionId] = AuctionState({
            auctioneer: msg.sender,
            minBid: minBid,
            maxBid: maxBid,
            deadline: deadline,
            phase: AuctionPhase.BIDDING_OPEN,
            bidCount: 0,
            itemMetadataHash: itemMetadataHash,
            totalEscrow: 0
        });

        emit AuctionInitialized(
            auctionId,
            msg.sender,
            deadline,
            minBid,
            maxBid
        );
    }

    function submitBidCommitment(
        bytes32 auctionId,
        bytes32 commitment,
        uint256 escrowAmount
    ) external nonReentrant {
        AuctionState storage auction = auctions[auctionId];
        require(auction.phase == AuctionPhase.BIDDING_OPEN, "Bidding not open");
        require(block.timestamp <= auction.deadline, "Auction closed");
        require(escrowAmount >= auction.minBid, "Escrow below min bid");
        require(!bidderExists[auctionId][msg.sender], "Already bid");

        settlementToken.safeTransferFrom(
            msg.sender,
            address(this),
            escrowAmount
        );

        bidCommitments[auctionId][msg.sender] = commitment;
        bidderExists[auctionId][msg.sender] = true;
        bidEscrow[auctionId][msg.sender] = escrowAmount;

        auction.bidCount++;
        auction.totalEscrow += escrowAmount;

        emit BidCommitted(auctionId, msg.sender, commitment, escrowAmount);
    }

    function closeAuction(bytes32 auctionId) external {
        AuctionState storage auction = auctions[auctionId];
        require(auction.phase == AuctionPhase.BIDDING_OPEN, "Wrong phase");
        require(block.timestamp > auction.deadline, "Auction still open");

        auction.phase = AuctionPhase.AWAITING_SETTLEMENT;
        emit AuctionClosed(auctionId, auction.bidCount);
    }

    function executeSettlement(
        bytes32 auctionId,
        bytes calldata signature,
        address winner,
        uint256 settlementAmount
    ) external nonReentrant {
        AuctionState storage auction = auctions[auctionId];
        require(
            auction.phase == AuctionPhase.AWAITING_SETTLEMENT,
            "Wrong phase"
        );
        require(!settlementExecuted[auctionId], "Already settled");
        require(bidderExists[auctionId][winner], "Winner did not bid");
        require(
            settlementAmount <= bidEscrow[auctionId][winner],
            "Inconsistent escrow"
        );

        bytes32 messageHash = keccak256(
            abi.encodePacked(auctionId, winner, settlementAmount)
        );
        bytes32 ethSignedMessageHash = messageHash.toEthSignedMessageHash();

        address signer = ethSignedMessageHash.recover(signature);
        require(signer == creAttestationKey, "Invalid CRE attestation");

        settlementExecuted[auctionId] = true;
        auctionWinner[auctionId] = winner;
        auction.phase = AuctionPhase.SETTLED;

        settlementToken.safeTransfer(auction.auctioneer, settlementAmount);

        uint256 winnerRefund = bidEscrow[auctionId][winner] - settlementAmount;
        if (winnerRefund > 0) {
            settlementToken.safeTransfer(winner, winnerRefund);
        }

        emit SettlementExecuted(auctionId, winner, settlementAmount);
    }

    function processRefund(
        bytes32 auctionId,
        address bidder
    ) external nonReentrant {
        AuctionState storage auction = auctions[auctionId];
        require(
            auction.phase == AuctionPhase.SETTLED ||
                auction.phase == AuctionPhase.ABORTED,
            "Wrong phase"
        );
        require(bidderExists[auctionId][bidder], "Not a bidder");
        require(!refundClaimed[auctionId][bidder], "Already refunded");

        if (auction.phase == AuctionPhase.SETTLED) {
            require(
                bidder != auctionWinner[auctionId],
                "Winner handled in settlement"
            );
        }

        uint256 amount = bidEscrow[auctionId][bidder];
        refundClaimed[auctionId][bidder] = true;

        settlementToken.safeTransfer(bidder, amount);

        emit RefundProcessed(auctionId, bidder, amount);
    }

    function emergencyAbort(
        bytes32 auctionId
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        AuctionState storage auction = auctions[auctionId];
        require(auction.phase != AuctionPhase.SETTLED, "Already settled");

        auction.phase = AuctionPhase.ABORTED;
        emit EmergencyAborted(auctionId, "Admin emergency abort");
    }
}

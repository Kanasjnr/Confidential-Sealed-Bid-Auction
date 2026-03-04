// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Test, console2} from "forge-std/Test.sol";
import {ConfidentialAuction} from "../src/ConfidentialAuction.sol";
import {MockToken} from "./MockToken.sol";

contract ConfidentialAuctionTest is Test {
    ConfidentialAuction public auction;
    MockToken public token;

    address public admin = address(0xAD1);
    address public auctioneer = address(0xB1);
    address public attestationKey;
    uint256 public attestationPrivateKey = 0x1234;

    address public bidder1 = address(0x111);
    address public bidder2 = address(0x222);

    function setUp() public {
        attestationKey = vm.addr(attestationPrivateKey);
        token = new MockToken();
        auction = new ConfidentialAuction(
            admin,
            attestationKey,
            address(token)
        );

        vm.startPrank(admin);
        auction.grantRole(auction.AUCTIONEER_ROLE(), auctioneer);
        vm.stopPrank();

        token.mint(bidder1, 1000 ether);
        token.mint(bidder2, 1000 ether);
    }

    function test_FullAuctionLifecycle() public {
        uint256 minBid = 100 ether;
        uint256 maxBid = 1000 ether;
        uint256 deadline = block.timestamp + 2 hours;
        bytes32 metadata = keccak256("Premium Item");

        vm.prank(auctioneer);
        bytes32 auctionId = auction.initializeAuction(
            minBid,
            maxBid,
            deadline,
            metadata
        );

        uint256 bid1Amount = 200 ether;
        bytes32 nonce1 = keccak256("nonce1");
        bytes32 commit1 = keccak256(
            abi.encode(bid1Amount, nonce1, bidder1, auctionId)
        );

        vm.startPrank(bidder1);
        token.approve(address(auction), bid1Amount);
        auction.submitBidCommitment(auctionId, commit1, bid1Amount);
        vm.stopPrank();

        uint256 bid2Amount = 300 ether;
        bytes32 nonce2 = keccak256("nonce2");
        bytes32 commit2 = keccak256(
            abi.encode(bid2Amount, nonce2, bidder2, auctionId)
        );

        vm.startPrank(bidder2);
        token.approve(address(auction), bid2Amount);
        auction.submitBidCommitment(auctionId, commit2, bid2Amount);
        vm.stopPrank();

        vm.warp(deadline + 1);
        auction.closeAuction(auctionId);

        address winner = bidder2;
        uint256 settlementAmount = bid1Amount;

        bytes32 digest = keccak256(
            abi.encodePacked(auctionId, winner, settlementAmount)
        );
        bytes32 ethSignedMessageHash = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", digest)
        );

        (uint8 v, bytes32 r, bytes32 s) = vm.sign(
            attestationPrivateKey,
            ethSignedMessageHash
        );
        bytes memory signature = abi.encodePacked(r, s, v);

        auction.executeSettlement(
            auctionId,
            signature,
            winner,
            settlementAmount
        );

        // Accessing struct member via destructuring (Getter returns a tuple)
        (, , , , ConfidentialAuction.AuctionPhase phase, , , ) = auction
            .auctions(auctionId);
        assertEq(
            uint256(phase),
            uint256(ConfidentialAuction.AuctionPhase.SETTLED)
        );

        assertEq(token.balanceOf(auctioneer), settlementAmount);
        assertEq(token.balanceOf(bidder2), 800 ether);

        auction.processRefund(auctionId, bidder1);
        assertEq(token.balanceOf(bidder1), 1000 ether);
    }

    function test_RevertIfAuctionStillOpen() public {
        uint256 deadline = block.timestamp + 2 hours;
        vm.prank(auctioneer);
        bytes32 auctionId = auction.initializeAuction(
            100 ether,
            1000 ether,
            deadline,
            keccak256("item")
        );

        vm.expectRevert("Auction still open");
        auction.closeAuction(auctionId);
    }

    function test_RevertInvalidAttestation() public {
        uint256 deadline = block.timestamp + 2 hours;
        vm.prank(auctioneer);
        bytes32 auctionId = auction.initializeAuction(
            100 ether,
            1000 ether,
            deadline,
            keccak256("item")
        );

        vm.startPrank(bidder1);
        token.approve(address(auction), 200 ether);
        auction.submitBidCommitment(auctionId, keccak256("commit"), 200 ether);
        vm.stopPrank();

        vm.warp(deadline + 1);
        auction.closeAuction(auctionId);

        uint256 wrongKey = 0x9999;
        bytes32 digest = keccak256(
            abi.encodePacked(auctionId, bidder1, uint256(200 ether))
        );
        bytes32 ethSignedMessageHash = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", digest)
        );
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(
            wrongKey,
            ethSignedMessageHash
        );
        bytes memory signature = abi.encodePacked(r, s, v);

        vm.expectRevert("Invalid CRE attestation");
        auction.executeSettlement(auctionId, signature, bidder1, 200 ether);
    }
}

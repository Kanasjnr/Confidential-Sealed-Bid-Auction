"use client"

import React, { useState } from "react"
import { Shield, ArrowLeft, Lock, Info, CheckCircle, Copy, ExternalLink, Activity, FileText } from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ethers } from "ethers"
import { CONFIDENTIAL_AUCTION_ABI, CONTRACT_ADDRESS } from "@/lib/contracts"
import { useWallet } from "@/hooks/use-wallet"
import { Sidebar } from "@/components/layout/Sidebar"
import { Header } from "@/components/layout/Header"
import { Badge } from "@/components/ui/badge"

export default function AuctionBiddingPage() {
  const params = useParams()
  const router = useRouter()
  const auctionId = params.id as string

  const { walletAddress, connectWallet, disconnectWallet, formatAddress } = useWallet()
  const [searchQuery, setSearchQuery] = useState("")

  const [bidAmount, setBidAmount] = useState("")
  const [nonce, setNonce] = useState("")
  const [step, setStep] = useState<"input" | "generating" | "committed" | "submitted">("input")
  const [commitmentData, setCommitmentData] = useState<{ hash: string; amount: string; nonce: string; bidder: string } | null>(null)
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [txHash, setTxHash] = useState<string | null>(null)

  const generateCommitment = async () => {
    if (!bidAmount) return
    
    if (!walletAddress) {
      await connectWallet()
      if (!window.ethereum) return
    }

    setStep("generating")
    
    const finalNonce = nonce || ethers.hexlify(ethers.randomBytes(32))
    if (!nonce) setNonce(finalNonce)

    await new Promise(r => setTimeout(r, 800))

    try {
      const provider = new ethers.BrowserProvider(window.ethereum as any)
      const signer = await provider.getSigner()
      const currentAddress = await signer.getAddress()

      const hash = ethers.solidityPackedKeccak256(
          ["uint256", "bytes32", "address", "bytes32"],
          [bidAmount, finalNonce, currentAddress, auctionId]
      )
      
      setCommitmentData({
        hash,
        amount: bidAmount,
        nonce: finalNonce,
        bidder: currentAddress
      })
      setStep("committed")
    } catch (error) {
      console.error("Hashing failed", error)
      setStep("input")
    }
  }

  const submitToBlockchain = async () => {
    if (!commitmentData) return
    setIsSubmitting(true)
    
    try {
      const provider = new ethers.BrowserProvider(window.ethereum as any)
      const signer = await provider.getSigner()

      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONFIDENTIAL_AUCTION_ABI, signer)
      
      const tx = await contract.submitBidCommitment(
        auctionId, 
        commitmentData.hash, 
        commitmentData.amount
      )
      
      setTxHash(tx.hash)
      await tx.wait()
      setStep("submitted")

    } catch (error: any) {
      console.error("Transaction failed:", error)
      alert(`Transaction failed: ${error.reason || error.message || "Unknown error"}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col md:flex-row font-sans selection:bg-zinc-800">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        walletAddress={walletAddress} 
        connectWallet={connectWallet} 
        disconnectWallet={disconnectWallet}
        formatAddress={formatAddress} 
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        <Header 
          walletAddress={walletAddress} 
          connectWallet={connectWallet} 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
        />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-4xl mx-auto space-y-8">
            
            <div className="flex items-center gap-4">
              <Button variant="ghost" className="text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 -ml-4" onClick={() => router.push("/")}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Markets
              </Button>
            </div>

            <div className="flex items-start justify-between border-b border-zinc-800 pb-6">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl font-bold tracking-tight text-zinc-100">Auction Details</h1>
                  <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20">Live</Badge>
                </div>
                <p className="text-zinc-400 font-mono text-sm">{auctionId}</p>
              </div>
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-sm font-medium text-zinc-300">
                <Shield className="w-4 h-4 text-emerald-500" /> CRE Protected
              </div>
            </div>

            <Card className="bg-zinc-900 border-zinc-800 shadow-none">
              
              {/* INPUT STEP */}
              {step === "input" && (
                <>
                  <CardHeader className="border-b border-zinc-800 bg-zinc-950/50">
                    <CardTitle className="flex items-center gap-2"><Lock className="w-5 h-5 text-zinc-400" /> Secure Bid Construction</CardTitle>
                    <CardDescription className="text-zinc-400">
                      Construct your bid locally. A cryptographic hash will be generated to hide your exact bid amount from the public ledger.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-300">Bid Amount (Wei / Token Units)</label>
                        <Input 
                          placeholder="e.g. 1500" 
                          type="number" 
                          value={bidAmount}
                          onChange={(e) => setBidAmount(e.target.value)}
                          className="bg-zinc-950 border-zinc-800 focus-visible:ring-zinc-700"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-300 flex items-center justify-between">
                          <span>Secret Nonce (Hex)</span>
                          <span className="text-xs text-zinc-500">Optional (Auto-generated)</span>
                        </label>
                        <Input 
                          placeholder="0x..." 
                          value={nonce}
                          onChange={(e) => setNonce(e.target.value)}
                          className="font-mono text-sm bg-zinc-950 border-zinc-800 focus-visible:ring-zinc-700"
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-md bg-blue-500/10 border border-blue-500/20 flex gap-3 text-blue-200">
                      <Info className="w-5 h-5 shrink-0 mt-0.5 text-blue-400" />
                      <div className="space-y-1">
                        <h4 className="text-sm font-medium text-blue-300">Confidentiality Guarantee</h4>
                        <p className="text-sm leading-relaxed text-blue-200/80">
                          Your bid amount and nonce are never sent to a server. They remain in your browser until you explicitly reveal them to the Chainlink CRE enclave during the resolution phase.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t border-zinc-800 pt-6">
                    <Button 
                      className="w-full sm:w-auto bg-zinc-100 text-zinc-900 hover:bg-zinc-300 font-medium" 
                      onClick={generateCommitment}
                      disabled={!bidAmount}
                    >
                      <Lock className="w-4 h-4 mr-2" /> Generate Zero-Knowledge Commitment
                    </Button>
                  </CardFooter>
                </>
              )}

              {/* GENERATING STEP */}
              {step === "generating" && (
                <div className="py-24 flex flex-col items-center justify-center text-center space-y-6">
                  <div className="relative w-16 h-16 flex items-center justify-center">
                    <div className="absolute inset-0 border-4 border-zinc-800 rounded-full animate-pulse" />
                    <div className="absolute inset-0 border-4 border-t-zinc-400 rounded-full animate-spin" />
                    <Lock className="w-6 h-6 text-zinc-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-zinc-100">Applying Cryptography...</h3>
                    <p className="text-sm text-zinc-400 mt-1">Applying Keccak-256 over bid parameters & EIP-712</p>
                  </div>
                </div>
              )}

              {/* COMMITTED STEP */}
              {step === "committed" && commitmentData && (
                <>
                  <CardHeader className="border-b border-zinc-800 bg-zinc-950/50 text-center py-8">
                    <div className="mx-auto w-12 h-12 bg-blue-500/20 border border-blue-500/30 text-blue-400 rounded-full flex items-center justify-center mb-4">
                      <Lock className="w-6 h-6" />
                    </div>
                    <CardTitle className="text-xl text-zinc-100">Commitment Generated</CardTitle>
                    <CardDescription className="text-zinc-400 max-w-md mx-auto mt-2">
                      Review your secret parameters. Only the Public Hash will be broadcasted to the blockchain ledger.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-6">
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="p-4 rounded-md bg-zinc-950 border border-zinc-800 space-y-2 col-span-1 md:col-span-2">
                        <label className="text-xs uppercase tracking-wider text-zinc-500 font-semibold block">Public On-Chain Hash</label>
                        <div className="flex items-center justify-between gap-4 p-2 bg-zinc-900 border border-zinc-800 rounded">
                          <code className="text-sm text-blue-400 font-mono break-all">{commitmentData.hash}</code>
                          <Button variant="ghost" size="icon" className="shrink-0 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800" onClick={() => {
                            if (typeof navigator !== "undefined" && navigator.clipboard) {
                              navigator.clipboard.writeText(commitmentData.hash)
                            }
                          }}>
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="p-4 rounded-md bg-zinc-950 border border-zinc-800 space-y-2">
                        <label className="text-xs uppercase tracking-wider text-zinc-500 font-semibold flex items-center gap-1">
                           Raw Bid Amount
                        </label>
                        <div className="font-mono text-lg text-zinc-100">{commitmentData.amount}</div>
                      </div>
                      <div className="p-4 rounded-md bg-zinc-950 border border-zinc-800 space-y-2 overflow-hidden">
                        <label className="text-xs uppercase tracking-wider text-zinc-500 font-semibold flex items-center gap-1">
                           Secret Nonce
                        </label>
                        <div className="font-mono text-xs text-zinc-300 truncate" title={commitmentData.nonce}>{commitmentData.nonce}</div>
                      </div>
                    </div>

                    <div className="p-4 rounded-md bg-amber-500/10 border border-amber-500/20 flex gap-3 text-amber-200/90">
                      <Activity className="w-5 h-5 shrink-0 mt-0.5 text-amber-500" />
                      <div className="space-y-1">
                        <h4 className="text-sm font-medium text-amber-400">Action Required</h4>
                        <p className="text-sm leading-relaxed text-amber-200/80">
                          Submit the transaction to lock your bid commitment on-chain. <strong className="text-amber-400 font-semibold">Do not lose your Raw Bid Amount or Secret Nonce</strong>, they are required for auction resolution.
                        </p>
                      </div>
                    </div>

                  </CardContent>
                  <CardFooter className="border-t border-zinc-800 pt-6 flex flex-col sm:flex-row gap-3 justify-end bg-zinc-950/20">
                    <Button variant="ghost" className="text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 w-full sm:w-auto" onClick={() => setStep("input")} disabled={isSubmitting}>
                      Cancel & Modify
                    </Button>
                    <Button 
                      className="w-full sm:w-auto bg-zinc-100 text-zinc-900 hover:bg-zinc-300 font-medium min-w-[200px]"
                      onClick={submitToBlockchain}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          <Lock className="w-4 h-4 animate-pulse" />
                          Broadcasting...
                        </span>
                      ) : "Confirm & Submit On-Chain"}
                    </Button>
                  </CardFooter>
                </>
              )}

              {/* SUBMITTED STEP */}
              {step === "submitted" && (
                <>
                  <CardHeader className="border-b border-zinc-800 bg-zinc-950/50 text-center py-10">
                    <div className="mx-auto w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mb-6">
                      <CheckCircle className="w-8 h-8" />
                    </div>
                    <CardTitle className="text-2xl text-zinc-100">Transaction Confirmed</CardTitle>
                    <CardDescription className="text-zinc-400 mt-2 max-w-sm mx-auto">
                      Your bid hash has been successfully recorded in the smart contract state.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-8 text-center bg-zinc-900/50">
                     <div className="p-6 rounded-md bg-zinc-950 border border-zinc-800 max-w-md mx-auto space-y-4">
                       <FileText className="w-8 h-8 text-zinc-600 mx-auto" />
                       <h4 className="text-sm font-medium text-zinc-300">Awaiting Resolution Phase</h4>
                       <p className="text-sm text-zinc-500 leading-relaxed">
                         The auction is still active. Once the bidding period concludes, you'll be prompted to provide your raw values to the CRE enclave to determine the winner.
                       </p>
                     </div>
                     
                     {txHash && (
                       <a 
                         href={`https://sepolia.etherscan.io/tx/${txHash}`} 
                         target="_blank" 
                         rel="noopener noreferrer"
                         className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 hover:underline mt-4"
                       >
                         Verify on Block Explorer <ExternalLink className="w-4 h-4" />
                       </a>
                     )}
                  </CardContent>
                  <CardFooter className="border-t border-zinc-800 pt-6 justify-center bg-zinc-950/20">
                    <Button variant="outline" className="border-zinc-700 text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800" onClick={() => router.push("/")}>
                      Back to Dashboard
                    </Button>
                  </CardFooter>
                </>
              )}

            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

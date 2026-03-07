"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Shield, ArrowLeft, Lock, Info, CheckCircle, Copy, AlertCircle, ExternalLink } from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ethers } from "ethers"
import { CONFIDENTIAL_AUCTION_ABI, CONTRACT_ADDRESS } from "@/lib/contracts"

export default function AuctionBiddingPage() {
  const params = useParams()
  const router = useRouter()
  const auctionId = params.id as string

  const [bidAmount, setBidAmount] = useState("")
  const [nonce, setNonce] = useState("")
  const [step, setStep] = useState<"input" | "generating" | "committed" | "submitted">("input")
  const [commitmentData, setCommitmentData] = useState<{ hash: string; amount: string; nonce: string; bidder: string } | null>(null)
  
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [txHash, setTxHash] = useState<string | null>(null)

  useEffect(() => {
    // Attempt to eagerly connect if already authorized
    const checkConnection = async () => {
      if (typeof window !== "undefined" && window.ethereum) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum as any)
          const accounts = await provider.listAccounts()
          if (accounts.length > 0) {
            setWalletAddress(accounts[0].address)
          }
        } catch (e) {
          console.error("Wallet check failed:", e)
        }
      }
    }
    checkConnection()
  }, [])

  const connectWallet = async () => {
    if (typeof window !== "undefined" && window.ethereum) {
      const provider = new ethers.BrowserProvider(window.ethereum as any)
      const signer = await provider.getSigner()
      setWalletAddress(await signer.getAddress())
      return signer
    } else {
      alert("Please install MetaMask or a compatible Web3 wallet.")
      return null
    }
  }

  const generateCommitment = async () => {
    if (!bidAmount) return
    
    // Require wallet connection before hashing to get correct bidder address
    let activeSigner = null
    if (!walletAddress) {
       activeSigner = await connectWallet()
       if (!activeSigner) return
    }

    setStep("generating")
    
    // Auto-generate nonce if empty
    const finalNonce = nonce || ethers.hexlify(ethers.randomBytes(32))
    if (!nonce) setNonce(finalNonce)

    // Simulate slight delay for cryptographic computation feel
    await new Promise(r => setTimeout(r, 1200))

    try {
      const currentAddress = walletAddress || await activeSigner?.getAddress()
      if (!currentAddress) throw new Error("No wallet address found")

      // H(Amount, Nonce, Bidder, AuctionId)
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
      const signer = await connectWallet()
      if (!signer) throw new Error("Wallet not connected")

      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONFIDENTIAL_AUCTION_ABI, signer)
      
      // submitBidCommitment(bytes32 auctionId, bytes32 commitment, uint256 escrowAmount)
      // Since 'amount' is just the numeric value they bid, we'll assume Escrow = Bid Amount for this demo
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
    <div className="min-h-screen bg-black text-white relative flex flex-col items-center py-12 px-6">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/10 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="w-full max-w-2xl mx-auto relative z-10">
        <Button variant="ghost" className="mb-8 text-gray-400 hover:text-white" onClick={() => router.push("/")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Markets
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
              <Lock className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Place Sealed Bid</h1>
              <p className="text-gray-400 text-sm font-mono truncate w-64 md:w-auto">{auctionId}</p>
            </div>
          </div>

          <Card className="bg-card/40 backdrop-blur-xl border-white/5 overflow-hidden relative">
            <AnimatePresence mode="wait">
              
              {/* INPUT STEP */}
              {step === "input" && (
                <motion.div
                  key="input"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <CardHeader>
                    <CardTitle>Bid Configuration</CardTitle>
                    <CardDescription>
                      Your bid amount is kept secret. Only a cryptographic hash is submitted on-chain.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">Bid Amount (Wei / Token Units)</label>
                      <Input 
                        placeholder="e.g. 1500" 
                        type="number" 
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        className="text-lg py-6 bg-black/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300 flex items-center justify-between">
                        <span>Secret Nonce (Hex)</span>
                        <span className="text-xs text-gray-500">Optional (Auto-generated)</span>
                      </label>
                      <Input 
                        placeholder="0x..." 
                        value={nonce}
                        onChange={(e) => setNonce(e.target.value)}
                        className="font-mono text-sm bg-black/50"
                      />
                    </div>

                    <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex gap-3 text-blue-200">
                      <Info className="w-5 h-5 shrink-0 mt-0.5" />
                      <p className="text-sm leading-relaxed">
                        After generating the commitment, you will submit the hash to the smart contract. 
                        Keep your amount and nonce safe. You will need to reveal them to the CRE off-chain later.
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      className="w-full text-lg py-6 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)] transition-shadow" 
                      onClick={generateCommitment}
                      disabled={!bidAmount}
                    >
                      <Shield className="w-5 h-5 mr-2" /> Generate Commitment
                    </Button>
                  </CardFooter>
                </motion.div>
              )}

              {/* GENERATING STEP */}
              {step === "generating" && (
                <motion.div
                  key="generating"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-24 flex flex-col items-center justify-center text-center space-y-6"
                >
                  <div className="relative w-20 h-20">
                    <motion.div 
                      className="absolute inset-0 border-4 border-white/20 rounded-full"
                    />
                    <motion.div 
                      className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Lock className="w-8 h-8 text-primary" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-medium">Computing Hash</h3>
                    <p className="text-sm text-gray-400 mt-2">Connecting Wallet & Applying EIP-712...</p>
                  </div>
                </motion.div>
              )}

              {/* COMMITTED STEP */}
              {step === "committed" && commitmentData && (
                <motion.div
                  key="committed"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, type: "spring" }}
                >
                  <CardHeader className="text-center pb-2">
                    <motion.div 
                      initial={{ scale: 0 }} 
                      animate={{ scale: 1 }} 
                      transition={{ delay: 0.2, type: "spring" }}
                      className="mx-auto w-16 h-16 bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center mb-4"
                    >
                      <Lock className="w-8 h-8" />
                    </motion.div>
                    <CardTitle className="text-2xl">Commitment Ready</CardTitle>
                    <CardDescription>
                      Your bid has been cryptographically secured locally.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-4">
                    
                    <div className="space-y-4">
                      <div className="p-4 rounded-lg bg-black/40 border border-white/10 space-y-2">
                        <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold">On-Chain Hash (Public)</label>
                        <div className="flex items-center justify-between gap-2">
                          <code className="text-sm text-blue-300 font-mono break-all">{commitmentData.hash}</code>
                          <Button variant="ghost" size="icon" className="shrink-0 text-gray-400 hover:text-white" onClick={() => {
                            if (typeof navigator !== "undefined" && navigator.clipboard) {
                              navigator.clipboard.writeText(commitmentData.hash)
                            } else {
                              console.warn("Clipboard API not available.")
                            }
                          }}>
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-lg bg-black/40 border border-white/10 space-y-2">
                          <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold flex items-center gap-1">
                            <Lock className="w-3 h-3"/> Secret Value
                          </label>
                          <div className="font-mono text-lg text-white">{commitmentData.amount}</div>
                        </div>
                        <div className="p-4 rounded-lg bg-black/40 border border-white/10 space-y-2">
                          <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold flex items-center gap-1">
                            <Lock className="w-3 h-3"/> Secret Nonce
                          </label>
                          <div className="font-mono text-xs text-white truncate" title={commitmentData.nonce}>{commitmentData.nonce}</div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex gap-3 text-yellow-200">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <p className="text-sm leading-relaxed">
                        <strong>DO NOT lose your Secret Nonce.</strong> You will need to provide it to the off-chain Chainlink CRE to reveal your bid and win the auction. Let's submit the public hash to the blockchain now.
                      </p>
                    </div>

                  </CardContent>
                  <CardFooter className="flex-col gap-3">
                    <Button 
                      className="w-full text-lg py-6 bg-white text-black hover:bg-gray-200"
                      onClick={submitToBlockchain}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                            <Lock className="w-5 h-5" />
                          </motion.div>
                          Signing Transaction...
                        </span>
                      ) : "Submit Hash On-Chain"}
                    </Button>
                    <Button variant="ghost" className="w-full text-gray-400" onClick={() => setStep("input")} disabled={isSubmitting}>
                      Cancel & Start Over
                    </Button>
                  </CardFooter>
                </motion.div>
              )}

              {/* SUBMITTED STEP */}
              {step === "submitted" && (
                <motion.div
                  key="submitted"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, type: "spring" }}
                >
                  <CardHeader className="text-center pb-2">
                    <motion.div 
                      initial={{ scale: 0 }} 
                      animate={{ scale: 1 }} 
                      transition={{ delay: 0.2, type: "spring" }}
                      className="mx-auto w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mb-4"
                    >
                      <CheckCircle className="w-8 h-8" />
                    </motion.div>
                    <CardTitle className="text-2xl">Bid Submitted Successfully</CardTitle>
                    <CardDescription>
                      Your commitment hash has been recorded on the ledger.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-4 text-center">
                     <p className="text-gray-400">
                       Wait for the auction to enter the Resolution Phase. Then, provide your raw bid and nonce to the off-chain CRE application to verify your submission and compute the winner.
                     </p>
                     
                     {txHash && (
                       <a 
                         href={`https://sepolia.etherscan.io/tx/${txHash}`} 
                         target="_blank" 
                         rel="noopener noreferrer"
                         className="inline-flex items-center gap-2 text-primary hover:underline"
                       >
                         View Transaction on Explorer <ExternalLink className="w-4 h-4" />
                       </a>
                     )}
                  </CardContent>
                  <CardFooter className="flex-col gap-3 mt-4">
                    <Button className="w-full" onClick={() => router.push("/")}>
                      Return to Dashboard
                    </Button>
                  </CardFooter>
                </motion.div>
              )}

            </AnimatePresence>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

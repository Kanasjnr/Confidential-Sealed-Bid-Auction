"use client"

import React, { useState } from "react"
import { useWallet } from "@/hooks/use-wallet"
import { Sidebar } from "@/components/layout/Sidebar"
import { Header } from "@/components/layout/Header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Clock, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export default function MyBidsPage() {
  const router = useRouter();
  const { walletAddress, connectWallet, disconnectWallet, formatAddress } = useWallet()
  const [searchQuery, setSearchQuery] = useState("")

  // Mock data for user's bids
  const MY_BIDS = [
    { id: "0x123...abc", item: "Bored Ape #4521", bidAmount: "Hidden", endsIn: "2h 15m", status: "Active", auctionState: "Live" },
    { id: "0x789...ghi", item: "Zero-Knowledge Proof Hardware IP", bidAmount: "Hidden", endsIn: "Ended", status: "Won", auctionState: "Resolving" },
  ]

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col md:flex-row font-sans selection:bg-zinc-800">
      <Sidebar 
        walletAddress={walletAddress} 
        connectWallet={connectWallet} 
        disconnectWallet={disconnectWallet}
        formatAddress={formatAddress} 
      />

      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <Header 
          walletAddress={walletAddress} 
          connectWallet={connectWallet} 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
        />

        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">My Bids</h2>
              <p className="text-sm text-zinc-400 mt-1">Manage and reveal your confidential commitments.</p>
            </div>

            <Card className="bg-zinc-900 border-zinc-800 shadow-none">
              <CardHeader className="bg-zinc-950/50 border-b border-zinc-800">
                <CardTitle>Active & Past Bids</CardTitle>
                <CardDescription className="text-zinc-400">
                  You have placed bids in 2 auctions.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-zinc-400">Auction</TableHead>
                      <TableHead className="text-zinc-400">Committed Amount</TableHead>
                      <TableHead className="text-zinc-400">Remaining Time</TableHead>
                      <TableHead className="text-zinc-400">Status</TableHead>
                      <TableHead className="text-right text-zinc-400">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MY_BIDS.map((bid) => (
                      <TableRow key={bid.id} className="border-border hover:bg-zinc-800/50 transition-colors">
                        <TableCell>
                          <div className="font-medium text-zinc-100">{bid.item}</div>
                          <div className="text-xs text-zinc-500 font-mono mt-0.5">{bid.id}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-zinc-950 border-zinc-700 text-zinc-300 font-normal">
                            <Lock className="w-3 h-3 mr-1" />
                            {bid.bidAmount}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center text-zinc-300 text-sm">
                            <Clock className="w-3.5 h-3.5 mr-1.5 text-zinc-500" />
                            {bid.endsIn}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${bid.status === 'Won' ? 'bg-emerald-500' : 'bg-blue-500'}`}></span>
                            <span className="text-sm font-medium text-zinc-300">{bid.status}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="secondary" 
                            size="sm" 
                            className="h-8 bg-zinc-100 text-zinc-900 hover:bg-zinc-300 font-medium"
                            onClick={() => router.push(`/auction/${bid.id}`)}
                          >
                            {bid.auctionState === "Resolving" ? "Reveal Priority" : "View"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {MY_BIDS.length === 0 && (
                       <TableRow>
                          <TableCell colSpan={5} className="h-24 text-center text-zinc-500">
                             No active bids found.
                          </TableCell>
                       </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

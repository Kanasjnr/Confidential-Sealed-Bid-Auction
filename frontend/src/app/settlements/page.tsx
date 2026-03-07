"use client"

import React, { useState } from "react"
import { useWallet } from "@/hooks/use-wallet"
import { Sidebar } from "@/components/layout/Sidebar"
import { Header } from "@/components/layout/Header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Shield, Clock, ArrowRight } from "lucide-react"

export default function SettlementsPage() {
  const { walletAddress, connectWallet, disconnectWallet, formatAddress } = useWallet()
  const [searchQuery, setSearchQuery] = useState("")

  const SETTLEMENTS = [
    { id: "0xabc...123", title: "Yield Farming Position (Aave)", amount: "4,500 LINK", date: "2026-03-05", status: "Settled", execution: "CRE -> Smart Contract" },
    { id: "0x789...ghi", title: "Zero-Knowledge Proof Hardware IP", amount: "Pending", date: "2026-03-07", status: "Awaiting Signatures", execution: "Multi-sig" },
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
              <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">Post-Auction Settlements</h2>
              <p className="text-sm text-zinc-400 mt-1">Review ledger events and escrow transfers from verified CRE resolutions.</p>
            </div>

            <Card className="bg-zinc-900 border-zinc-800 shadow-none">
              <CardHeader className="bg-zinc-950/50 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>Transfer History</CardTitle>
                  <CardDescription className="text-zinc-400">
                    Showing recent escrow settlements.
                  </CardDescription>
                </div>
                <div className="text-xs text-emerald-500 font-medium flex items-center bg-emerald-500/10 px-3 py-1.5 rounded-md border border-emerald-500/20">
                  <Shield className="w-3.5 h-3.5 mr-1.5" /> All verifications valid
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-zinc-400">Auction Item</TableHead>
                      <TableHead className="text-zinc-400">Escrow Transfer</TableHead>
                      <TableHead className="text-zinc-400">Execution Route</TableHead>
                      <TableHead className="text-zinc-400">Date Completed</TableHead>
                      <TableHead className="text-right text-zinc-400">State</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {SETTLEMENTS.map((event) => (
                      <TableRow key={event.id} className="border-border hover:bg-zinc-800/50 transition-colors">
                        <TableCell>
                          <div className="font-medium text-zinc-100">{event.title}</div>
                          <div className="text-xs text-zinc-500 font-mono mt-0.5">{event.id}</div>
                        </TableCell>
                        <TableCell className="font-mono text-emerald-400">
                          {event.amount !== "Pending" ? `+ ${event.amount}` : "Pending"}
                        </TableCell>
                        <TableCell className="text-zinc-300 flex items-center gap-2 mt-1.5 text-xs">
                           {event.execution}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center text-zinc-300 text-sm">
                            <Clock className="w-3.5 h-3.5 mr-1.5 text-zinc-500" />
                            {event.date}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={`text-sm font-medium px-2 py-1 rounded inline-block ${event.status === 'Settled' ? 'bg-zinc-800 text-zinc-300' : 'bg-amber-500/10 text-amber-500'}`}>
                            {event.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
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

"use client"

import React, { useState } from "react"
import { useWallet } from "@/hooks/use-wallet"
import { Sidebar } from "@/components/layout/Sidebar"
import { Header } from "@/components/layout/Header"
import { StatsGrid } from "@/components/dashboard/StatsGrid"
import { AuctionTable } from "@/components/dashboard/AuctionTable"

export default function Dashboard() {
  const { walletAddress, connectWallet, disconnectWallet, formatAddress } = useWallet()
  const [searchQuery, setSearchQuery] = useState("")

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
        
        {/* Top Header */}
        <Header 
          walletAddress={walletAddress} 
          connectWallet={connectWallet} 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
        />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            <StatsGrid />
            <AuctionTable />
          </div>
        </div>
      </main>
    </div>
  )
}

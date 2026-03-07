"use client"

import React, { useState } from "react"
import { useWallet } from "@/hooks/use-wallet"
import { Sidebar } from "@/components/layout/Sidebar"
import { Header } from "@/components/layout/Header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, TrendingUp, Activity, PieChart } from "lucide-react"

export default function AnalyticsPage() {
  const { walletAddress, connectWallet, disconnectWallet, formatAddress } = useWallet()
  const [searchQuery, setSearchQuery] = useState("")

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
              <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">Market Analytics</h2>
              <p className="text-sm text-zinc-400 mt-1">Platform volume and confidential bid metrics.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
               <Card className="bg-zinc-900 border-zinc-800 shadow-none">
                <CardHeader className="pb-2">
                  <CardDescription className="text-zinc-400 font-medium">Monthly Volume</CardDescription>
                  <CardTitle className="text-2xl font-bold tracking-tight text-zinc-100">12,450 ETH</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-emerald-400 flex items-center font-medium">
                    <TrendingUp className="w-3 h-3 mr-1" /> +24.5% vs last month
                  </div>
                </CardContent>
               </Card>

               <Card className="bg-zinc-900 border-zinc-800 shadow-none">
                <CardHeader className="pb-2">
                  <CardDescription className="text-zinc-400 font-medium">Average Bids per Auction</CardDescription>
                  <CardTitle className="text-2xl font-bold tracking-tight text-zinc-100">18.4</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-zinc-500 flex items-center font-medium">
                    <Activity className="w-3 h-3 mr-1" /> Highly competitive
                  </div>
                </CardContent>
               </Card>
            </div>

            <Card className="bg-zinc-900 border-zinc-800 shadow-none h-64 flex flex-col items-center justify-center text-zinc-500">
               <PieChart className="w-12 h-12 mb-4 text-zinc-700" />
               <p className="font-medium text-zinc-400">Detailed charts data will appear here.</p>
               <p className="text-sm">Connect your metrics indexer to view graph overlays.</p>
            </Card>

          </div>
        </div>
      </main>
    </div>
  )
}

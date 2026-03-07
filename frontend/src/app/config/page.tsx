"use client"

import React, { useState } from "react"
import { useWallet } from "@/hooks/use-wallet"
import { Sidebar } from "@/components/layout/Sidebar"
import { Header } from "@/components/layout/Header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Settings, CheckCircle2, ShieldAlert } from "lucide-react"

export default function ConfigPage() {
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
          <div className="max-w-4xl mx-auto space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">Platform Configuration</h2>
              <p className="text-sm text-zinc-400 mt-1">Manage network options, CRE attestations, and personal preferences.</p>
            </div>

            <div className="grid gap-6">
              <Card className="bg-zinc-900 border-zinc-800 shadow-none">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Settings className="w-5 h-5" /> Network Settings</CardTitle>
                  <CardDescription className="text-zinc-400">Configure Ethereum RPC nodes and gas preferences.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Default RPC URL</label>
                    <Input defaultValue="https://rpc.sepolia.org" className="bg-zinc-950 border-zinc-800 font-mono text-sm" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Ledger Network</label>
                    <Input defaultValue="Ethereum Sepolia Testnet" disabled className="bg-zinc-950 border-zinc-800 text-zinc-500" />
                  </div>
                </CardContent>
                <CardFooter className="bg-zinc-950/50 border-t border-zinc-800 pt-6">
                   <Button variant="secondary" className="bg-zinc-800 text-zinc-100 hover:bg-zinc-700">Save Configuration</Button>
                </CardFooter>
              </Card>

              <Card className="bg-zinc-900 border-zinc-800 shadow-none">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><ShieldAlert className="w-5 h-5" /> CRE Endpoint Configuration</CardTitle>
                  <CardDescription className="text-zinc-400">Establish the off-chain compute environment link for auction resolution.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-md bg-zinc-950 border border-zinc-800 flex items-start gap-3">
                     <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                     <div className="space-y-1">
                        <p className="font-medium text-sm text-zinc-200">Enclave Attestation Valid</p>
                        <p className="text-xs text-zinc-500">Connected to Chainlink Serverless CRE node. Hardware signature verified locally.</p>
                     </div>
                  </div>
                </CardContent>
              </Card>
            </div>

          </div>
        </div>
      </main>
    </div>
  )
}

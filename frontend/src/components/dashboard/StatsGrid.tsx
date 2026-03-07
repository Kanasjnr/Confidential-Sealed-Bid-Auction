import React from 'react';
import { ArrowRight, Lock, Shield } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function StatsGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="bg-zinc-900 border-zinc-800 shadow-none">
        <CardHeader className="pb-2">
          <CardDescription className="text-zinc-400 font-medium">Total Volume (30d)</CardDescription>
          <CardTitle className="text-3xl font-bold tracking-tight text-zinc-100">$24.5M</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-emerald-400 flex items-center font-medium">
            <ArrowRight className="w-3 h-3 mr-1 -rotate-45" /> +12.5% from last month
          </div>
        </CardContent>
       </Card>
      <Card className="bg-zinc-900 border-zinc-800 shadow-none">
        <CardHeader className="pb-2">
          <CardDescription className="text-zinc-400 font-medium">Active Auctions</CardDescription>
          <CardTitle className="text-3xl font-bold tracking-tight text-zinc-100">142</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-zinc-500 font-medium">
            across 8 different asset classes
          </div>
        </CardContent>
      </Card>
      <Card className="bg-zinc-900 border-zinc-800 shadow-none">
        <CardHeader className="pb-2">
          <CardDescription className="text-zinc-400 font-medium">Total Escrow Vault</CardDescription>
          <CardTitle className="text-3xl font-bold tracking-tight text-zinc-100">4,250 ETH</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-zinc-500 font-medium flex items-center">
            <Lock className="w-3 h-3 mr-1" /> Secured by CRE
          </div>
        </CardContent>
      </Card>
      <Card className="bg-zinc-900 border-zinc-800 shadow-none">
        <CardHeader className="pb-2">
          <CardDescription className="text-zinc-400 font-medium">Network Status</CardDescription>
          <CardTitle className="text-3xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <span className="flex h-3 w-3 rounded-full bg-emerald-500"></span>
            Stable
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-zinc-500 font-medium flex items-center">
            <Shield className="w-3 h-3 mr-1" /> Confidential Compute Live
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

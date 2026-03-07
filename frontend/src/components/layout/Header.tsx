import React from 'react';
import { Search, Filter, Plus, Shield } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  walletAddress: string | null;
  connectWallet: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export function Header({ walletAddress, connectWallet, searchQuery, setSearchQuery }: HeaderProps) {
  return (
    <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-8 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-10 transition-all">
      <div className="flex items-center md:hidden">
         <Shield className="w-6 h-6 mr-2 text-zinc-100" />
         <span className="font-semibold text-zinc-100 tracking-tight">Protocol</span>
      </div>
      <h1 className="text-xl font-semibold tracking-tight hidden md:block">Marketplace Overview</h1>
      <div className="flex items-center gap-4">
        <div className="relative w-64 hidden sm:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
          <Input 
            placeholder="Search auctions by ID or item..." 
            className="pl-9 bg-zinc-900 border-zinc-800 h-9 text-sm focus-visible:ring-zinc-700" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        {!walletAddress && (
          <Button className="md:hidden h-9 bg-zinc-100 text-zinc-900 hover:bg-zinc-300" onClick={connectWallet}>Connect Wallet</Button>
        )}
        <Button size="sm" className="hidden sm:flex h-9 bg-zinc-100 text-zinc-900 hover:bg-zinc-300">
          <Plus className="w-4 h-4 mr-2" /> Create Auction
        </Button>
      </div>
    </header>
  );
}

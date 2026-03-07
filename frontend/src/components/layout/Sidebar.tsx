import React from 'react';
import { Shield, Activity, FileText, BarChart3, CheckCircle2, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface SidebarProps {
  walletAddress: string | null;
  connectWallet: () => void;
  disconnectWallet: () => void;
  formatAddress: (address: string) => string;
}

export function Sidebar({ walletAddress, connectWallet, disconnectWallet, formatAddress }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { label: "Active Markets", href: "/", icon: Activity },
    { label: "My Bids", href: "/my-bids", icon: FileText },
    { label: "Analytics", href: "/analytics", icon: BarChart3 },
    { label: "Settlements", href: "/settlements", icon: CheckCircle2 },
    { label: "Config", href: "/config", icon: Settings },
  ];

  return (
    <aside className="w-full md:w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col h-auto md:h-screen sticky top-0 hidden md:flex">
      <div className="p-6 flex items-center gap-3 border-b border-zinc-800">
        <div className="bg-zinc-100 p-1.5 rounded-md">
          <Shield className="w-5 h-5 text-zinc-900" />
        </div>
        <span className="text-lg font-semibold tracking-tight text-zinc-100">Protocol</span>
      </div>
      
      <div className="px-4 py-6 flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Button
              key={item.href}
              variant={isActive ? "secondary" : "ghost"}
              className={`w-full justify-start font-medium p-0 ${
                isActive 
                  ? "bg-zinc-800 text-zinc-100 hover:bg-zinc-800"
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50"
              }`}
            >
              <Link href={item.href} className="flex items-center w-full h-full px-4 py-2">
                <Icon className={`w-4 h-4 mr-3 ${isActive ? 'text-zinc-400' : ''}`} /> 
                {item.label}
              </Link>
            </Button>
          )
        })}
      </div>

      <div className="p-4 border-t border-zinc-800">
        {walletAddress ? (
          <div className="flex items-center justify-between p-3 rounded-md bg-zinc-800/50 border border-zinc-800">
            <div className="flex items-center gap-3">
              <Avatar className="w-8 h-8 rounded-md">
                <AvatarImage src={`https://avatar.vercel.sh/${walletAddress}`} />
                <AvatarFallback className="rounded-md bg-zinc-700 text-xs">WD</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-medium leading-none">{formatAddress(walletAddress)}</span>
                <span className="text-xs text-zinc-500 mt-1">Connected</span>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-zinc-100" onClick={disconnectWallet}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <Button className="w-full bg-zinc-100 text-zinc-900 hover:bg-zinc-300" onClick={connectWallet}>
            Connect Wallet
          </Button>
        )}
      </div>
    </aside>
  );
}

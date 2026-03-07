import React from 'react';
import { Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AUCTIONS } from '@/lib/mock-data';

export function AuctionTable() {
  const router = useRouter();

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">Market Explorer</h2>
          <p className="text-sm text-zinc-400">View and participate in ongoing confidential auctions.</p>
        </div>
        <Tabs defaultValue="all" className="w-[300px]">
          <TabsList className="grid w-full grid-cols-3 bg-zinc-900 border border-zinc-800 h-9">
            <TabsTrigger value="all" className="text-xs data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-100">All Markets</TabsTrigger>
            <TabsTrigger value="active" className="text-xs data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-100">Active</TabsTrigger>
            <TabsTrigger value="resolving" className="text-xs data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-100">Resolving</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="rounded-md border border-zinc-800 bg-zinc-900 overflow-x-auto">
        <Table className="min-w-[800px]">
          <TableHeader className="bg-zinc-950/50">
            <TableRow className="border-zinc-800 hover:bg-transparent">
              <TableHead className="w-[120px] text-zinc-400 font-medium">Auction ID</TableHead>
              <TableHead className="text-zinc-400 font-medium">Asset / Item</TableHead>
              <TableHead className="text-zinc-400 font-medium">Type</TableHead>
              <TableHead className="text-zinc-400 font-medium">Min Bid</TableHead>
              <TableHead className="text-zinc-400 font-medium">Time Remaining</TableHead>
              <TableHead className="text-zinc-400 font-medium">Status</TableHead>
              <TableHead className="text-right text-zinc-400 font-medium w-[120px]">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {AUCTIONS.map((auction) => (
              <TableRow key={auction.id} className="border-zinc-800 hover:bg-zinc-800/50 transition-colors">
                <TableCell className="font-mono text-xs text-zinc-300">{auction.id}</TableCell>
                <TableCell className="font-medium text-zinc-100">{auction.item}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-zinc-950 border-zinc-700 text-zinc-300 font-normal">
                    {auction.type}
                  </Badge>
                </TableCell>
                <TableCell className="text-zinc-300">{auction.minBid}</TableCell>
                <TableCell>
                  <div className="flex items-center text-zinc-300 text-sm">
                    <Clock className="w-3.5 h-3.5 mr-1.5 text-zinc-500" />
                    {auction.endsIn}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${auction.status === 'Active' ? 'bg-blue-500' : 'bg-amber-500'}`}></span>
                    <span className="text-sm font-medium text-zinc-300">{auction.status}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant="secondary" 
                    size="sm" 
                    className="h-8 bg-zinc-100 text-zinc-900 hover:bg-zinc-300 font-medium w-full"
                    onClick={() => router.push(`/auction/${auction.id}`)}
                  >
                    {auction.status === 'Active' ? 'Submit Bid' : 'View Details'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

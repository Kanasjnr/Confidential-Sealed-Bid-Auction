import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

export function useWallet() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window !== "undefined" && window.ethereum) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum as any);
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            setWalletAddress(accounts[0].address);
          }
        } catch (e) {
          console.error("Wallet check failed:", e);
        }
      }
    };
    checkConnection();
  }, []);

  const connectWallet = async () => {
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum as any);
        const signer = await provider.getSigner();
        setWalletAddress(await signer.getAddress());
      } catch (e) {
        console.error("Connection rejected", e);
      }
    } else {
      alert("Please install MetaMask or a compatible Web3 wallet.");
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return { walletAddress, connectWallet, disconnectWallet, formatAddress };
}

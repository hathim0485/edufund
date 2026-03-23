import { useState, useEffect } from 'react';
import { X, Wallet, CheckCircle, AlertCircle } from 'lucide-react';
import { BrowserProvider, parseEther } from 'ethers';
import { getEthInrRate, formatINR, formatETH } from '../../utils/currency';

interface Campaign {
  id: string;
  studentName: string;
  courseName: string;
  collegeName: string;
  purpose: string;
  requiredAmountINR: number;
  requiredAmountETH: number;
  raisedAmountINR: number;
  raisedAmountETH: number;
  description: string;
  walletAddress: string;
  proofUrl?: string;
  createdAt: Date;
}

interface DonationModalProps {
  campaign: Campaign;
  walletBalance: number;
  onClose: () => void;
  onDonate: (updatedCampaign: Campaign) => void;
}

export function DonationModal({ campaign, walletBalance, onClose, onDonate }: DonationModalProps) {
  const [amountINR, setAmountINR] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [transactionHash, setTransactionHash] = useState('');
  const [currentRate, setCurrentRate] = useState<number | null>(null);

  const remainingINR = campaign.requiredAmountINR - campaign.raisedAmountINR;
  const walletBalanceINR = currentRate ? walletBalance * currentRate : null;

  // Fetch latest ETH/INR rate for display and conversion
  useEffect(() => {
    (async () => {
      try {
        const rate = await getEthInrRate();
        setCurrentRate(rate);
      } catch {
        // ignore
      }
    })();
  }, []);

  const handleDonate = async () => {
    const donationAmountINR = parseFloat(amountINR);
    if (!donationAmountINR || donationAmountINR <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setIsProcessing(true);

    try {
      const rate = currentRate || (await getEthInrRate());
      const donationAmountETH = donationAmountINR / rate;

      if (donationAmountETH > walletBalance) {
        throw new Error('Insufficient ETH balance in your wallet');
      }

      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('You must be logged in to donate');
      }

      if (!(window as any).ethereum) {
        throw new Error('MetaMask is not installed');
      }

      const provider = new BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();

      // Ensure Sepolia (chainId 11155111)
      const network = await provider.getNetwork();
      if (network.chainId !== 11155111n) {
        throw new Error('Please switch MetaMask to Sepolia Testnet');
      }

      const fromAddress = await signer.getAddress();

      // Send real test ETH on Sepolia
      const tx = await signer.sendTransaction({
        to: campaign.walletAddress,
        value: parseEther(donationAmountETH.toFixed(18)),
      });

      await tx.wait();

      // Notify backend with real tx details
      const res = await fetch(`${baseUrl}/campaigns/${campaign.id}/donate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amountINR: donationAmountINR,
          amountETH: donationAmountETH,
          txHash: tx.hash,
          from: fromAddress,
          to: campaign.walletAddress,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Donation failed on backend');
      }

      const data = await res.json();
      setTransactionHash(data.txHash);
      setIsProcessing(false);
      setIsSuccess(true);

      setTimeout(() => {
        onDonate({ ...data.campaign, createdAt: new Date(data.campaign.createdAt) });
      }, 2000);
    } catch (error: any) {
      setIsProcessing(false);
      
      const errorMessage = error?.message || '';

      if (errorMessage === 'Failed to fetch') {
        alert('Network error: Failed to reach the backend server. Please verify it is running.');
      } else if (errorMessage.includes('could not coalesce error') || errorMessage.includes('eth_sendTransaction') || errorMessage.includes('UNKNOWN_ERROR')) {
        alert('MetaMask failed to connect to the Ethereum Sepolia Network.\n\nPlease open MetaMask, go to Settings -> Networks -> Sepolia, and change the RPC URL to something else. Also ensure your adblocker is disabled.');
      } else {
        alert(errorMessage || 'Donation failed');
      }
    }
  };

  const handleQuickAmount = (value: number) => {
    setAmountINR(value.toString());
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Donation Successful!</h2>
          <p className="text-gray-600 mb-4">
            Your donation of {formatINR(Number(amountINR))} has been processed successfully
          </p>
          
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
            <p className="text-xs text-gray-600 mb-1">Transaction Hash</p>
            <p className="text-xs font-mono text-gray-900 break-all">{transactionHash}</p>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-extrabold text-gray-900">Make a Donation</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Campaign Info */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="font-extrabold text-gray-900 mb-1">{campaign.studentName}</h3>
            <p className="text-sm text-gray-600 mb-2">{campaign.purpose}</p>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Remaining</span>
              <span className="font-semibold text-blue-600">
                {formatINR(remainingINR)}
                {currentRate ? ` (≈ ${formatETH(remainingINR / currentRate)})` : ''}
              </span>
            </div>
          </div>

          {/* Wallet Balance */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-600">Your Wallet Balance</span>
            <span className="font-semibold text-gray-900 text-right block">
              {walletBalanceINR ? formatINR(walletBalanceINR) : '₹0'}
              <span className="text-sm text-gray-500 font-normal"> (~{walletBalance.toFixed(4)} ETH)</span>
            </span>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Donation Amount (INR)
            </label>
            <input
              type="number"
              step="1"
              min="0"
              value={amountINR}
              onChange={(e) => setAmountINR(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="e.g., 1000"
              disabled={isProcessing}
            />
            {currentRate && amountINR && (
              <p className="text-xs text-gray-500 mt-1">
                ≈ {formatETH(Number(amountINR) / currentRate)}
              </p>
            )}
          </div>

          {/* Quick Amount Buttons */}
          <div className="grid grid-cols-4 gap-2">
            {[100, 500, 1000, 2000].map(value => (
              <button
                key={value}
                onClick={() => handleQuickAmount(value)}
                className="py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-semibold"
                disabled={isProcessing}
              >
                ₹{value}
              </button>
            ))}
          </div>

          {/* Warning */}
          {amountINR && currentRate && parseFloat(amountINR) > remainingINR && (
            <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <p className="text-sm text-yellow-800">
                Your donation exceeds the remaining amount needed. The campaign will be marked as complete.
              </p>
            </div>
          )}

          {/* Donate Button */}
          <button
            onClick={handleDonate}
            disabled={isProcessing || !amountINR || parseFloat(amountINR) <= 0}
            className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processing Transaction...
              </>
            ) : (
              <>
                <Wallet className="w-5 h-5" />
                Donate Now
              </>
            )}
          </button>

          <p className="text-xs text-center text-gray-500">
            Transaction will be recorded on Ethereum Sepolia Testnet
          </p>
        </div>
      </div>
    </div>
  );
}

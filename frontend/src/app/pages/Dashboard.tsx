import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { BrowserProvider, formatEther } from 'ethers';
import { Wallet, LogOut, Plus, Heart } from 'lucide-react';
import { DonorView } from '../components/DonorView';
import { StudentView } from '../components/StudentView';
import { getEthInrRate, formatINR } from '../../utils/currency';

export function Dashboard() {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState<'donor' | 'student'>('donor');
  const [userEmail, setUserEmail] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [walletBalanceINR, setWalletBalanceINR] = useState<string>('0');
  const [ethInrRate, setEthInrRate] = useState<number | null>(null);
  const [isConnectingWallet, setIsConnectingWallet] = useState(false);
  const [walletError, setWalletError] = useState<string | null>(null);

  useEffect(() => {
    const role = localStorage.getItem('userRole') as 'donor' | 'student';
    const email = localStorage.getItem('userEmail');
    
    if (!role || !email) {
      navigate('/');
      return;
    }

    setUserRole(role);
    setUserEmail(email);
  }, [navigate]);

  const connectWallet = async () => {
    setIsConnectingWallet(true);
    setWalletError(null);

    try {
      const eth = (window as any).ethereum;
      if (!eth) {
        setWalletError('MetaMask is not installed. Please install it and try again.');
        return;
      }

      const provider = new BrowserProvider(eth);
      // Request accounts access
      await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      // Ensure we are on Sepolia (chainId 11155111)
      const network = await provider.getNetwork();
      if (network.chainId !== 11155111n) {
        throw new Error('Please switch your MetaMask network to Ethereum Sepolia Testnet.');
      }

      const balanceWei = await provider.getBalance(address);
      const balanceEth = parseFloat(formatEther(balanceWei));

      setWalletAddress(address);
      setWalletBalance(balanceEth);

      try {
        const rate = await getEthInrRate();
        setEthInrRate(rate);
        setWalletBalanceINR(formatINR(balanceEth * rate));
      } catch (rateErr) {
        console.warn('Failed to fetch exchange rate, but wallet is connected.', rateErr);
      }
    } catch (err: any) {
      console.error('Failed to connect wallet', err);
      setWalletError(err?.message || 'Failed to connect wallet');
      setWalletAddress('');
      setWalletBalance(0);
      setWalletBalanceINR('0');
    } finally {
      setIsConnectingWallet(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-gray-900">EduFund Dashboard</h1>
                <p className="text-sm text-gray-600">{userEmail}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">Wallet Balance</p>
                <p className="font-bold text-gray-900">
                  {walletBalanceINR ? walletBalanceINR : '₹0'}
                  <span className="text-sm text-gray-500 font-normal"> (~{walletBalance.toFixed(4)} ETH)</span>
                </p>
                {ethInrRate && (
                  <p className="text-xs text-gray-500">
                    1 ETH ≈ {formatINR(ethInrRate)}
                  </p>
                )}
              </div>
              
              <div className="hidden md:block bg-gray-100 rounded-lg px-4 py-2">
                <p className="text-xs text-gray-600">Wallet Status</p>
                {walletAddress ? (
                  <p className="text-sm font-mono text-gray-900">
                    {walletAddress.substring(0, 6)}...{walletAddress.substring(walletAddress.length - 4)}
                  </p>
                ) : (
                  <p className="text-sm text-gray-500">Not connected</p>
                )}
              </div>

              <button
                onClick={connectWallet}
                disabled={isConnectingWallet}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60"
              >
                <Wallet className="w-4 h-4" />
                {isConnectingWallet ? 'Connecting...' : walletAddress ? 'Reconnect Wallet' : 'Connect Wallet'}
              </button>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {walletError && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            {walletError}
          </div>
        )}

        {/* Role Indicator */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md">
            {userRole === 'donor' ? (
              <>
                <Heart className="w-5 h-5 text-red-500" />
                <span className="font-semibold text-gray-900">Donor Mode</span>
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 text-green-500" />
                <span className="font-semibold text-gray-900">Student Mode</span>
              </>
            )}
          </div>
        </div>

        {/* Content based on role */}
        {userRole === 'donor' ? (
          <DonorView walletBalance={walletBalance} />
        ) : (
          <StudentView />
        )}
      </main>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { Plus, TrendingUp, Wallet, Clock } from 'lucide-react';
import { CreateCampaignModal } from './CreateCampaignModal';
import { formatINR, formatETH } from '../../utils/currency';
import toast, { Toaster } from 'react-hot-toast';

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

interface Transaction {
  id: string;
  campaignId: string;
  studentName: string;
  amount: number;
  amountINR?: number;
  timestamp: string;
  txHash: string;
  from: string;
  to: string;
}

interface StudentViewProps {
  connectedWalletAddress?: string;
}

export function StudentView({ connectedWalletAddress }: StudentViewProps = {}) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
    const uploadsUrl = baseUrl.replace('/api', '/uploads');
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
      const [campaignsRes, donationsRes] = await Promise.all([
        fetch(`${baseUrl}/campaigns/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${baseUrl}/donations/student/recent`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (campaignsRes.ok) {
        const data = await campaignsRes.json();
        setCampaigns(
          data.map((c: any) => {
            const id = c.id ?? c._id;
            return {
              ...c,
              id,
              requiredAmountINR: c.requiredAmountINR ?? c.requiredAmount ?? 0,
              requiredAmountETH: c.requiredAmountETH ?? c.requiredAmount ?? 0,
              raisedAmountINR: c.raisedAmountINR ?? c.raisedAmount ?? 0,
              raisedAmountETH: c.raisedAmountETH ?? c.raisedAmount ?? 0,
              createdAt: new Date(c.createdAt),
            };
          })
        );
      }

      if (donationsRes.ok) {
        const txs = await donationsRes.json();
        setTransactions(
          txs.map((tx: any) => ({
            id: tx.id ?? tx._id,
            campaignId: tx.campaignId,
            studentName: tx.studentName,
            amount: tx.amountETH,
            amountINR: tx.amountINR,
            timestamp: tx.timestamp,
            txHash: tx.txHash,
            from: tx.from,
            to: tx.to,
          }))
        );
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load data. Please try again.');
    }
  };

  const handleCreateCampaign = async () => {
    // Refresh campaign list after a new campaign is created.
    await loadData();
    setShowCreateModal(false);
  };

  const totalRaisedINR = campaigns.reduce((sum, c) => sum + c.raisedAmountINR, 0);
  const totalRaisedETH = campaigns.reduce((sum, c) => sum + c.raisedAmountETH, 0);
  const activeCampaigns = campaigns.filter(c => c.raisedAmountINR < c.requiredAmountINR).length;
  const totalDonations = transactions.length;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Raised</p>
              <p className="text-2xl font-extrabold text-gray-900">
                {formatINR(totalRaisedINR)}
                <span className="text-base text-gray-500"> (~{formatETH(totalRaisedETH)})</span>
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Plus className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Campaigns</p>
              <p className="text-2xl font-extrabold text-gray-900">{activeCampaigns}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Wallet className="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Donations</p>
              <p className="text-2xl font-extrabold text-gray-900">{totalDonations}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Create Campaign Button */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-md p-8 text-white">
        <h2 className="text-2xl font-extrabold mb-2">Need Educational Support?</h2>
        <p className="mb-6 text-blue-50">
          Create a campaign to raise funds for tuition, books, hostel fees, or academic projects
        </p>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create New Campaign
        </button>
      </div>

      {/* My Campaigns */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-2xl font-extrabold text-gray-900 mb-6">My Campaigns</h2>
        
        {campaigns.length > 0 ? (
          <div className="space-y-4">
            {campaigns.map(campaign => {
              const progress = Math.min((campaign.raisedAmountINR / campaign.requiredAmountINR) * 100, 100);
              const isCompleted = campaign.raisedAmountINR >= campaign.requiredAmountINR;

              return (
                <div key={campaign.id} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-extrabold text-gray-900 mb-1">{campaign.purpose}</h3>
                      <p className="text-sm text-gray-600">{campaign.courseName} • {campaign.collegeName}</p>
                    </div>
                    {isCompleted && (
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                        Completed
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-gray-600 mb-4">{campaign.description}</p>
                {campaign.proofUrl && (
                    <div className="mb-4">
                      <a
                      href={campaign.proofUrl.startsWith('http') ? campaign.proofUrl : `${(import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace('/api', '/uploads')}/${campaign.proofUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        View uploaded proof document
                      </a>
                    </div>
                  )}

                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-semibold text-gray-900">{progress.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Raised</p>
                      <p className="font-extrabold text-gray-900">
                        {formatINR(campaign.raisedAmountINR)}
                        <span className="text-sm text-gray-500"> (~{formatETH(campaign.raisedAmountETH)})</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Goal</p>
                      <p className="font-extrabold text-gray-900">
                        {formatINR(campaign.requiredAmountINR)}
                        <span className="text-sm text-gray-500 font-normal block"> (~{formatETH(campaign.requiredAmountETH)})</span>
                      </p>
                    </div>
                  </div>

                  {/* Automatic Transfer Indication */}
                  {isCompleted ? (
                    <div className="mt-4 pt-4 border-t border-gray-200 text-center bg-green-50 rounded-lg p-3">
                      <p className="text-green-700 font-semibold text-sm">Funds have been automatically transferred to your wallet.</p>
                    </div>
                  ) : campaign.raisedAmountETH > 0 ? (
                    <div className="mt-4 pt-4 border-t border-gray-200 text-center bg-blue-50 rounded-lg p-3">
                      <p className="text-blue-700 font-semibold text-sm">Funds will be automatically transferred upon campaign completion.</p>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Plus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">You haven't created any campaigns yet</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 text-blue-600 font-semibold hover:text-blue-700"
            >
              Create your first campaign
            </button>
          </div>
        )}
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-2xl font-extrabold text-gray-900 mb-6">Recent Donations</h2>
        
        {transactions.length > 0 ? (
          <div className="space-y-3">
            {transactions.slice(-10).reverse().map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{tx.studentName}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(tx.timestamp).toLocaleDateString()} at {new Date(tx.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-green-600">
                    +{tx.amountINR ? formatINR(tx.amountINR) : `₹0`}
                    <span className="text-sm text-gray-500 font-normal block text-right"> (~{formatETH(tx.amount)})</span>
                  </p>
                  <p className="text-xs text-gray-500 font-mono">
                    {tx.txHash.substring(0, 10)}...
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No donations received yet</p>
          </div>
        )}
      </div>

      {/* Create Campaign Modal */}
      {showCreateModal && (
        <CreateCampaignModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateCampaign}
          connectedWalletAddress={connectedWalletAddress}
        />
      )}
      <Toaster />
    </div>
  );
}
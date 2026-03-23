import { useState, useEffect } from 'react';
import { Heart, TrendingUp, CheckCircle } from 'lucide-react';
import { CampaignCard } from './CampaignCard';
import { DonationModal } from './DonationModal';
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

export function DonorView({ walletBalance }: { walletBalance: number }) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [showDonationModal, setShowDonationModal] = useState(false);

  useEffect(() => {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
    const token = localStorage.getItem('authToken');

    async function loadCampaigns() {
      try {
        const res = await fetch(`${baseUrl}/campaigns`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        if (!res.ok) {
          throw new Error('Failed to load campaigns');
        }
        const data = await res.json();
        setCampaigns(
          data.map((c: any) => {
            const id = c.id ?? c._id;
            return {
              ...c,
              id,
              // Backwards compatibility for older campaigns
              requiredAmountINR: c.requiredAmountINR ?? c.requiredAmount ?? 0,
              requiredAmountETH: c.requiredAmountETH ?? c.requiredAmount ?? 0,
              raisedAmountINR: c.raisedAmountINR ?? c.raisedAmount ?? 0,
              raisedAmountETH: c.raisedAmountETH ?? c.raisedAmount ?? 0,
              createdAt: new Date(c.createdAt),
            };
          })
        );
      } catch (error) {
        console.error(error);
        toast.error('Failed to load campaigns. Please try again.');
      }
    }

    loadCampaigns();
  }, []);

  const handleDonate = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setShowDonationModal(true);
  };

  const handleDonationComplete = (updatedCampaign: Campaign) => {
    const updatedId = updatedCampaign.id || (updatedCampaign as any)._id;
    setCampaigns(prev =>
      prev.map(c => (c.id === updatedId ? { ...updatedCampaign, id: updatedId, createdAt: new Date(updatedCampaign.createdAt) } : c))
    );
    setShowDonationModal(false);
    setSelectedCampaign(null);
  };

  const totalDonatedINR = campaigns.reduce((sum, c) => sum + c.raisedAmountINR, 0);
  const totalDonatedETH = campaigns.reduce((sum, c) => sum + c.raisedAmountETH, 0);
  const totalStudentsHelped = campaigns.filter(c => c.raisedAmountINR > 0).length;
  const completedCampaigns = campaigns.filter(c => c.raisedAmountINR >= c.requiredAmountINR).length;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Heart className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Donated</p>
              <p className="text-2xl font-extrabold text-gray-900">
                {formatINR(totalDonatedINR)}
                <span className="text-base text-gray-500"> (~{formatETH(totalDonatedETH)})</span>
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Students Helped</p>
              <p className="text-2xl font-extrabold text-gray-900">{totalStudentsHelped}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <CheckCircle className="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Goals Completed</p>
              <p className="text-2xl font-extrabold text-gray-900">{completedCampaigns}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Campaigns Section */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Active Campaigns</h2>
          <p className="text-gray-600">Support students in their educational journey</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {campaigns.map(campaign => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onDonate={() => handleDonate(campaign)}
            />
          ))}
        </div>

        {campaigns.length === 0 && (
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No active campaigns at the moment</p>
          </div>
        )}
      </div>

      {/* Donation Modal */}
      {showDonationModal && selectedCampaign && (
        <DonationModal
          campaign={selectedCampaign}
          walletBalance={walletBalance}
          onClose={() => setShowDonationModal(false)}
          onDonate={handleDonationComplete}
        />
      )}
      <Toaster />
    </div>
  );
}

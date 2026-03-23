import { GraduationCap, MapPin, Target } from 'lucide-react';
import { formatINR, formatETH } from '../../utils/currency';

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
  createdAt: Date;
}

interface CampaignCardProps {
  campaign: Campaign;
  onDonate: () => void;
}

export function CampaignCard({ campaign, onDonate }: CampaignCardProps) {
  const requiredAmountETH = campaign.requiredAmountETH ?? 0;
  const raisedAmountETH = campaign.raisedAmountETH ?? 0;
  const progress = Math.min((raisedAmountETH / requiredAmountETH) * 100, 100);
  const isCompleted = raisedAmountETH >= requiredAmountETH;

  return (
    <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
            <span className="font-extrabold text-white text-lg">
              {campaign.studentName.charAt(0)}
            </span>
          </div>
          <div>
            <h3 className="font-extrabold text-gray-900">{campaign.studentName}</h3>
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <GraduationCap className="w-4 h-4" />
              <span>{campaign.courseName}</span>
            </div>
          </div>
        </div>
        {isCompleted && (
          <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
            Completed
          </span>
        )}
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <MapPin className="w-4 h-4" />
          <span>{campaign.collegeName}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-blue-600" />
          <span className="font-semibold text-gray-900">{campaign.purpose}</span>
        </div>

        <p className="text-sm text-gray-600 line-clamp-2">
          {campaign.description}
        </p>
      </div>

      {/* Progress Bar */}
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

      {/* Amounts */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <p className="text-sm text-gray-600">Raised</p>
          <p className="font-extrabold text-gray-900">
            {formatINR(campaign.raisedAmountINR)}
            <span className="text-sm text-gray-500 font-normal block"> (~{formatETH(raisedAmountETH)})</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Goal</p>
          <p className="font-extrabold text-gray-900">
            {formatINR(campaign.requiredAmountINR)}
            <span className="text-sm text-gray-500 font-normal block"> (~{formatETH(requiredAmountETH)})</span>
          </p>
        </div>
      </div>

      {/* Donate Button */}
      <button
        onClick={onDonate}
        disabled={isCompleted}
        className={`w-full py-3 rounded-lg font-semibold transition-colors ${
          isCompleted
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {isCompleted ? 'Goal Reached' : 'Donate Now'}
      </button>
    </div>
  );
}

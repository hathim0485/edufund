import { useState, useEffect } from 'react';
import { X, CheckCircle, Upload } from 'lucide-react';
import { getEthInrRate, formatINR, formatETH } from '../../utils/currency';

interface CreateCampaignModalProps {
  onClose: () => void;
  onCreate: () => void;
  connectedWalletAddress?: string;
}

export function CreateCampaignModal({ onClose, onCreate }: CreateCampaignModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    studentName: '',
    courseName: '',
    collegeName: '',
    purpose: '',
    requiredAmountINR: '',
    walletAddress: '',
    description: ''
  });
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [currentRate, setCurrentRate] = useState<number | null>(null);

  // Fetch latest ETH/INR rate for conversion display
  useEffect(() => {
    (async () => {
      try {
        const rate = await getEthInrRate();
        setCurrentRate(rate);
      } catch {
        // ignore rate fetch failures
      }
    })();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setProofFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      const rate = await getEthInrRate();
      setCurrentRate(rate);

      const requiredAmountINR = Number(formData.requiredAmountINR);
      if (!requiredAmountINR || requiredAmountINR <= 0) {
        throw new Error('Required amount must be greater than 0');
      }

      const requiredAmountETH = requiredAmountINR / rate;

      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('You must be logged in');
      }

      const body = new FormData();
      body.append('studentName', formData.studentName);
      body.append('courseName', formData.courseName);
      body.append('collegeName', formData.collegeName);
      body.append('purpose', formData.purpose);
      body.append('description', formData.description);
      body.append('requiredAmountINR', String(requiredAmountINR));
      body.append('requiredAmountETH', String(requiredAmountETH));
      body.append('walletAddress', formData.walletAddress);
      if (proofFile) {
        body.append('proofFile', proofFile);
      }

      const res = await fetch(`${baseUrl}/campaigns`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to create campaign');
      }

      onCreate();
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error: any) {
      alert(error.message || 'Failed to create campaign');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Campaign Created!</h2>
          <p className="text-gray-600">
            Your campaign has been published successfully on the blockchain
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-extrabold text-gray-900">Create Fundraising Campaign</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Student Name *
              </label>
              <input
                type="text"
                name="studentName"
                value={formData.studentName}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Course Name *
              </label>
              <input
                type="text"
                name="courseName"
                value={formData.courseName}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="e.g., B.Tech Computer Science"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              College/University Name *
            </label>
            <input
              type="text"
              name="collegeName"
              value={formData.collegeName}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="Enter your college/university name"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Education Purpose *
            </label>
            <select
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="">Select purpose</option>
              <option value="Tuition Fees">Tuition Fees</option>
              <option value="Books & Study Materials">Books & Study Materials</option>
              <option value="Hostel Fees">Hostel Fees</option>
              <option value="Academic Project">Academic Project</option>
              <option value="Research Work">Research Work</option>
              <option value="Living Expenses">Living Expenses</option>
              <option value="Other Educational Needs">Other Educational Needs</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Required Amount (INR) *
            </label>
            <input
              type="number"
              step="1"
              min="1"
              name="requiredAmountINR"
              value={formData.requiredAmountINR}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="e.g., 50000"
            />
            {currentRate && formData.requiredAmountINR && (
              <p className="text-xs text-gray-500 mt-1">
                ≈ {formatETH(Number(formData.requiredAmountINR) / currentRate)} (at ₹{Math.round(currentRate)}/ETH)
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Sepolia Wallet Address *
            </label>
            <input
              type="text"
              name="walletAddress"
              value={formData.walletAddress}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="0x..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Upload Proof / Supporting Document *
            </label>
            <div className="mt-1 flex items-center gap-4">
              <label className="cursor-pointer bg-blue-50 text-blue-600 px-4 py-2 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors font-semibold flex items-center gap-2">
                <Upload className="w-4 h-4" />
                {proofFile ? 'Change File' : 'Upload File'}
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="hidden"
                  required
                />
              </label>
              <span className="text-sm text-gray-600 truncate max-w-[200px]">
                {proofFile ? proofFile.name : 'No file chosen'}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Accepted formats: PDF, JPG, PNG. Max 5MB.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
              placeholder="Explain your situation and why you need financial support..."
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Your campaign will be published on the Ethereum blockchain and visible to all donors. Make sure all information is accurate.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              disabled={isProcessing}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Publishing to Blockchain...
                </span>
              ) : (
                'Create Campaign'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

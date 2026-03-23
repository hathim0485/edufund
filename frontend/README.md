# EduFund - Blockchain Based Crowdfunding Platform for Student Education

A fully responsive decentralized crowdfunding platform built with React, allowing students to raise funds for their educational needs using blockchain technology (Ethereum Sepolia Testnet).

## 🎯 Project Overview

This platform enables:
- **Students** to create fundraising campaigns for tuition fees, books, hostel fees, or academic projects
- **Donors** to browse and contribute to student campaigns using Test ETH
- Transparent tracking of all transactions on the blockchain
- Secure MetaMask wallet integration

**⚠️ IMPORTANT:** This platform uses **Ethereum Sepolia Testnet** with **Test ETH only**. No real money is involved.

---

## 🛠️ Technologies Used

### Frontend
- **React.js** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Lucide React** - Icons

### Backend
- **Node.js** with Express
- **MongoDB** for data storage
- **JWT** for authentication

### Blockchain (Simulated for Demo)
- **MetaMask Integration** - Wallet connection
- **Ethereum Sepolia Testnet** - Test network
- Transaction simulation with mock blockchain features

### State Management
- **localStorage** - Persistent data storage
- **React Hooks** - State management

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally or cloud instance)
- MetaMask browser extension (for Sepolia testnet)

### Installation

1. **Clone and setup backend:**
   ```bash
   cd backend
   npm install
   cp .env.example .env  # Configure JWT_SECRET and MONGO_URI
   npm run dev
   ```

2. **Setup frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Access the app:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:4000

### Configuration
- Update `.env` files with your MongoDB URI and JWT secret.
- Ensure MetaMask is connected to Sepolia testnet.

---

## 🚀 Features

### 1. Authentication & Login
- Student and Donor role selection
- Login/Signup with email and password
- MetaMask wallet authentication (simulated)
- Secure session management

### 2. Donor Dashboard
- View all active student campaigns
- See campaign details (student name, purpose, progress)
- Real-time progress tracking with visual progress bars
- Donate using Test ETH
- Transaction history
- Statistics: Total donated, students helped, goals completed

### 3. Student Dashboard
- Create fundraising campaigns with detailed information
- Track campaign progress in real-time
- View received donations and transaction history
- Statistics: Total raised, active campaigns, donation count
- Campaign management

### 4. Campaign Features
- Student name and course details
- Educational purpose (tuition, books, hostel, projects, etc.)
- Required amount and raised amount tracking
- Progress bar visualization
- Campaign descriptions
- Wallet address assignment
- Timestamp tracking

### 5. Donation System
- Quick donation amounts (0.1, 0.25, 0.5, 1 ETH)
- Custom donation amount input
- Wallet balance verification
- Transaction processing simulation
- Success confirmation with transaction hash
- Transaction recording on blockchain

### 6. Smart Features
- Responsive design (mobile, tablet, desktop)
- Real-time updates
- Transaction transparency
- Campaign completion status
- Wallet balance display
- Mock blockchain transaction hashes

---

## 📋 How to Run Locally

### Prerequisites
- Node.js (v14 or higher)
- npm or pnpm
- MetaMask browser extension (optional for testing)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd edufund-crowdfunding
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   # or
   pnpm dev
   ```

4. **Open in browser**
   ```
   http://localhost:5173
   ```

---

## 🎮 How to Use the Platform

### For Donors:
1. Go to the homepage
2. Click "Sign Up" or "Login"
3. Select "Donor (Give Money)" as your role
4. Fill in your details and click "Login with MetaMask"
5. Browse available student campaigns
6. Click "Donate Now" on any campaign
7. Enter donation amount and confirm
8. View transaction history and track your contributions

### For Students:
1. Go to the homepage
2. Click "Sign Up" or "Login"
3. Select "Student (Ask Money)" as your role
4. Fill in your details and click "Login with MetaMask"
5. Click "Create New Campaign"
6. Fill in campaign details:
   - Student name
   - Course name
   - College/University
   - Educational purpose
   - Required amount (in ETH)
   - Detailed description
7. Submit to publish on blockchain
8. Track donations and progress in your dashboard

---

## 🔐 MetaMask Setup (For Full Blockchain Integration)

**Note:** This demo uses simulated blockchain features. For real blockchain integration:

1. **Install MetaMask**
   - Visit [metamask.io](https://metamask.io)
   - Install browser extension
   - Create a new wallet

2. **Connect to Sepolia Testnet**
   - Open MetaMask
   - Click on network dropdown
   - Select "Sepolia Test Network"
   - If not visible, enable "Show test networks" in settings

3. **Get Test ETH**
   - Visit Sepolia faucet: [sepoliafaucet.com](https://sepoliafaucet.com)
   - Enter your wallet address
   - Request test ETH (free)

4. **Connect to Platform**
   - Login to EduFund
   - MetaMask will prompt for connection
   - Approve the connection
   - Start donating or creating campaigns!

---

## 📊 Smart Contract Features (For Production)

For production deployment, implement these smart contract functions:

```solidity
// Campaign Creation
function createCampaign(
    string memory _studentName,
    string memory _purpose,
    uint256 _requiredAmount,
    string memory _description
) public returns (uint256 campaignId)

// Donation
function donate(uint256 _campaignId) public payable

// Withdraw Funds
function withdrawFunds(uint256 _campaignId) public

// Get Campaign Details
function getCampaign(uint256 _campaignId) public view returns (Campaign memory)

// Track Donations
function getDonations(uint256 _campaignId) public view returns (Donation[] memory)
```

---

## 🗂️ Project Structure

```
/src
  /app
    /components
      - CampaignCard.tsx       # Individual campaign display
      - CreateCampaignModal.tsx # Campaign creation form
      - DonationModal.tsx       # Donation interface
      - DonorView.tsx          # Donor dashboard
      - StudentView.tsx        # Student dashboard
    /pages
      - Dashboard.tsx          # Main dashboard
      - Login.tsx             # Authentication page
    - App.tsx                 # Root component
    - routes.ts              # Route configuration
```

---

## 💾 Data Storage

Currently using **localStorage** for demo purposes:
- `userRole` - Current user role (donor/student)
- `userEmail` - User email address
- `campaigns` - All fundraising campaigns
- `transactions` - Donation transaction history

**For Production:** Replace with:
- MongoDB for user data and campaign metadata
- Smart contracts for transaction data
- IPFS for decentralized file storage

---

## 🔒 Security Notes

- This is a **demonstration project** for educational purposes
- Uses **Test ETH only** - no real cryptocurrency
- Not suitable for production without proper security audits
- Smart contract code needs professional audit before mainnet deployment
- Implement proper authentication and authorization for production
- Add input validation and sanitization
- Use environment variables for sensitive data

---

## 🎓 Educational Use

This project demonstrates:
- Blockchain crowdfunding concepts
- React application architecture
- Web3 wallet integration patterns
- Campaign management systems
- Transaction tracking
- Responsive UI/UX design
- TypeScript best practices

---

## 📝 Future Enhancements

- [ ] Real smart contract deployment on Sepolia
- [ ] Actual MetaMask integration with ethers.js
- [ ] Backend API with Express.js and MongoDB
- [ ] User authentication with JWT
- [ ] Campaign verification system
- [ ] Comments and updates on campaigns
- [ ] Email notifications
- [ ] Campaign categories and filtering
- [ ] Search functionality
- [ ] Social sharing features
- [ ] Analytics dashboard
- [ ] Withdrawal request system
- [ ] KYC verification for students

---

## 📄 License

This project is for educational purposes only.

---

## 👥 Contributors

Created as a mini-project for demonstrating blockchain-based crowdfunding concepts.

---

## 🆘 Support

For issues or questions about the project, please refer to:
- MetaMask documentation: [docs.metamask.io](https://docs.metamask.io)
- Ethereum documentation: [ethereum.org](https://ethereum.org)
- Sepolia testnet: [sepolia.dev](https://sepolia.dev)

---

**Remember:** This platform uses TEST cryptocurrency only. No real money is involved. Perfect for learning and demonstration purposes!

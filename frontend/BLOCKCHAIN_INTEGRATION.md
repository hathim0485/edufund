# Frontend Blockchain Integration Guide

## Overview
This guide explains how to integrate the React frontend with the actual Ethereum blockchain and smart contracts.

---

## Current Implementation

The current app uses **simulated blockchain features** with:
- localStorage for data persistence
- Mock wallet addresses and transactions
- Simulated transaction processing

This is perfect for:
- ✅ Understanding the UI/UX flow
- ✅ Testing the application without blockchain
- ✅ Demonstrating the concept
- ✅ Learning React and frontend development

---

## Real Blockchain Integration Steps

### 1. Install Required Packages

```bash
npm install ethers
# or
pnpm add ethers
```

### 2. Create Contract Configuration

Create `/src/config/blockchain.ts`:

```typescript
export const BLOCKCHAIN_CONFIG = {
  // Your deployed contract address from deployment
  CONTRACT_ADDRESS: "0x..." // Replace with actual address
  
  // Sepolia Testnet Configuration
  CHAIN_ID: 11155111,
  CHAIN_ID_HEX: "0xaa36a7",
  CHAIN_NAME: "Sepolia Testnet",
  RPC_URL: "https://rpc.sepolia.org",
  BLOCK_EXPLORER: "https://sepolia.etherscan.io",
  
  // Contract ABI (copy from artifacts after compilation)
  CONTRACT_ABI: [
    // Paste ABI from: 
    // artifacts/contracts/EduFundCrowdfunding.sol/EduFundCrowdfunding.json
    {
      "inputs": [],
      "name": "campaignCount",
      "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
      "stateMutability": "view",
      "type": "function"
    },
    // ... rest of ABI
  ]
};
```

### 3. Create Blockchain Service

Create `/src/services/blockchain.ts`:

```typescript
import { ethers } from 'ethers';
import { BLOCKCHAIN_CONFIG } from '../config/blockchain';

class BlockchainService {
  private provider: ethers.providers.Web3Provider | null = null;
  private contract: ethers.Contract | null = null;
  private signer: ethers.Signer | null = null;

  // Check if MetaMask is installed
  isMetaMaskInstalled(): boolean {
    return typeof window.ethereum !== 'undefined';
  }

  // Connect to MetaMask
  async connectWallet(): Promise<string> {
    if (!this.isMetaMaskInstalled()) {
      throw new Error('MetaMask is not installed');
    }

    try {
      this.provider = new ethers.providers.Web3Provider(window.ethereum);
      
      // Request account access
      await this.provider.send("eth_requestAccounts", []);
      
      this.signer = this.provider.getSigner();
      const address = await this.signer.getAddress();
      
      // Check if on correct network
      await this.checkNetwork();
      
      // Initialize contract
      this.contract = new ethers.Contract(
        BLOCKCHAIN_CONFIG.CONTRACT_ADDRESS,
        BLOCKCHAIN_CONFIG.CONTRACT_ABI,
        this.signer
      );
      
      return address;
    } catch (error: any) {
      throw new Error(\`Failed to connect wallet: \${error.message}\`);
    }
  }

  // Check and switch to Sepolia network
  async checkNetwork(): Promise<void> {
    if (!this.provider) throw new Error('Provider not initialized');
    
    const network = await this.provider.getNetwork();
    
    if (network.chainId !== BLOCKCHAIN_CONFIG.CHAIN_ID) {
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: BLOCKCHAIN_CONFIG.CHAIN_ID_HEX }],
        });
      } catch (error: any) {
        // Chain not added to MetaMask
        if (error.code === 4902) {
          await this.addSepoliaNetwork();
        } else {
          throw error;
        }
      }
    }
  }

  // Add Sepolia network to MetaMask
  async addSepoliaNetwork(): Promise<void> {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [{
        chainId: BLOCKCHAIN_CONFIG.CHAIN_ID_HEX,
        chainName: BLOCKCHAIN_CONFIG.CHAIN_NAME,
        nativeCurrency: {
          name: 'Sepolia ETH',
          symbol: 'ETH',
          decimals: 18
        },
        rpcUrls: [BLOCKCHAIN_CONFIG.RPC_URL],
        blockExplorerUrls: [BLOCKCHAIN_CONFIG.BLOCK_EXPLORER]
      }]
    });
  }

  // Get wallet balance
  async getBalance(address: string): Promise<string> {
    if (!this.provider) throw new Error('Provider not initialized');
    
    const balance = await this.provider.getBalance(address);
    return ethers.utils.formatEther(balance);
  }

  // Create a campaign
  async createCampaign(
    studentName: string,
    courseName: string,
    collegeName: string,
    purpose: string,
    requiredAmount: string,
    description: string
  ): Promise<{ campaignId: number; txHash: string }> {
    if (!this.contract) throw new Error('Contract not initialized');
    
    try {
      const amountInWei = ethers.utils.parseEther(requiredAmount);
      
      const tx = await this.contract.createCampaign(
        studentName,
        courseName,
        collegeName,
        purpose,
        amountInWei,
        description
      );
      
      const receipt = await tx.wait();
      
      // Get campaign ID from event
      const event = receipt.events?.find((e: any) => e.event === 'CampaignCreated');
      const campaignId = event?.args?.campaignId.toNumber();
      
      return {
        campaignId,
        txHash: receipt.transactionHash
      };
    } catch (error: any) {
      throw new Error(\`Failed to create campaign: \${error.message}\`);
    }
  }

  // Donate to a campaign
  async donate(campaignId: number, amount: string): Promise<string> {
    if (!this.contract) throw new Error('Contract not initialized');
    
    try {
      const amountInWei = ethers.utils.parseEther(amount);
      
      const tx = await this.contract.donate(campaignId, {
        value: amountInWei
      });
      
      const receipt = await tx.wait();
      return receipt.transactionHash;
    } catch (error: any) {
      throw new Error(\`Failed to donate: \${error.message}\`);
    }
  }

  // Get campaign details
  async getCampaign(campaignId: number): Promise<any> {
    if (!this.contract) throw new Error('Contract not initialized');
    
    try {
      const campaign = await this.contract.getCampaign(campaignId);
      
      return {
        id: campaign.id.toNumber(),
        student: campaign.student,
        studentName: campaign.studentName,
        courseName: campaign.courseName,
        collegeName: campaign.collegeName,
        purpose: campaign.purpose,
        requiredAmount: ethers.utils.formatEther(campaign.requiredAmount),
        raisedAmount: ethers.utils.formatEther(campaign.raisedAmount),
        description: campaign.description,
        createdAt: new Date(campaign.createdAt.toNumber() * 1000),
        isActive: campaign.isActive,
        isCompleted: campaign.isCompleted
      };
    } catch (error: any) {
      throw new Error(\`Failed to get campaign: \${error.message}\`);
    }
  }

  // Get all active campaigns
  async getActiveCampaigns(): Promise<any[]> {
    if (!this.contract) throw new Error('Contract not initialized');
    
    try {
      const campaignIds = await this.contract.getActiveCampaigns();
      
      const campaigns = await Promise.all(
        campaignIds.map((id: any) => this.getCampaign(id.toNumber()))
      );
      
      return campaigns;
    } catch (error: any) {
      throw new Error(\`Failed to get campaigns: \${error.message}\`);
    }
  }

  // Withdraw funds
  async withdrawFunds(campaignId: number): Promise<string> {
    if (!this.contract) throw new Error('Contract not initialized');
    
    try {
      const tx = await this.contract.withdrawFunds(campaignId);
      const receipt = await tx.wait();
      return receipt.transactionHash;
    } catch (error: any) {
      throw new Error(\`Failed to withdraw: \${error.message}\`);
    }
  }

  // Get campaign donations
  async getCampaignDonations(campaignId: number): Promise<any[]> {
    if (!this.contract) throw new Error('Contract not initialized');
    
    try {
      const donations = await this.contract.getCampaignDonations(campaignId);
      
      return donations.map((d: any) => ({
        campaignId: d.campaignId.toNumber(),
        donor: d.donor,
        amount: ethers.utils.formatEther(d.amount),
        timestamp: new Date(d.timestamp.toNumber() * 1000)
      }));
    } catch (error: any) {
      throw new Error(\`Failed to get donations: \${error.message}\`);
    }
  }
}

export const blockchainService = new BlockchainService();
```

### 4. Update Login Component

Replace localStorage authentication with blockchain:

```typescript
// In Login.tsx
import { blockchainService } from '../services/blockchain';

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  try {
    // Connect to MetaMask
    const walletAddress = await blockchainService.connectWallet();
    
    localStorage.setItem('walletAddress', walletAddress);
    localStorage.setItem('userRole', formData.role);
    localStorage.setItem('userEmail', formData.email);
    
    navigate('/dashboard');
  } catch (error: any) {
    alert(error.message);
  }
};
```

### 5. Update Dashboard Components

Replace mock data with blockchain calls:

```typescript
// In DonorView.tsx
useEffect(() => {
  loadCampaigns();
}, []);

const loadCampaigns = async () => {
  try {
    const campaigns = await blockchainService.getActiveCampaigns();
    setCampaigns(campaigns);
  } catch (error: any) {
    console.error('Failed to load campaigns:', error);
  }
};
```

### 6. Update Donation Flow

Replace simulated transactions:

```typescript
// In DonationModal.tsx
const handleDonate = async () => {
  try {
    setIsProcessing(true);
    
    const txHash = await blockchainService.donate(
      campaign.id,
      amount
    );
    
    setTransactionHash(txHash);
    setIsSuccess(true);
    
    // Refresh campaign data
    setTimeout(() => {
      onDonate(parseFloat(amount));
    }, 2000);
  } catch (error: any) {
    alert(error.message);
  } finally {
    setIsProcessing(false);
  }
};
```

---

## Testing Real Blockchain Integration

1. **Get Sepolia Test ETH**
   - Visit https://sepoliafaucet.com
   - Enter your MetaMask wallet address
   - Request test ETH

2. **Deploy Smart Contract**
   - Follow `/smart-contract/DEPLOYMENT.md`
   - Copy deployed contract address
   - Update `BLOCKCHAIN_CONFIG.CONTRACT_ADDRESS`

3. **Test in Browser**
   - Make sure MetaMask is installed
   - Connect to Sepolia testnet
   - Try creating a campaign
   - Try donating to a campaign
   - Check transactions on Sepolia Etherscan

---

## MetaMask Event Listeners

Add event listeners for wallet changes:

```typescript
// In App.tsx or a global hook
useEffect(() => {
  if (window.ethereum) {
    // Account changed
    window.ethereum.on('accountsChanged', (accounts: string[]) => {
      if (accounts.length === 0) {
        // User disconnected wallet
        navigate('/');
      } else {
        // User switched account
        window.location.reload();
      }
    });
    
    // Network changed
    window.ethereum.on('chainChanged', () => {
      window.location.reload();
    });
  }
  
  return () => {
    if (window.ethereum) {
      window.ethereum.removeAllListeners();
    }
  };
}, []);
```

---

## Error Handling

Common errors and solutions:

1. **"User rejected transaction"**
   - User canceled MetaMask popup
   - Show friendly message

2. **"Insufficient funds"**
   - User doesn't have enough ETH
   - Show balance and guide to faucet

3. **"Network mismatch"**
   - Not on Sepolia testnet
   - Auto-prompt to switch network

4. **"Contract not deployed"**
   - Wrong contract address
   - Verify deployment

---

## Production Checklist

Before going live:

- [ ] Smart contract professionally audited
- [ ] Frontend connects to mainnet (or stay on testnet)
- [ ] Error handling for all blockchain operations
- [ ] Loading states during transaction processing
- [ ] Transaction confirmation UI
- [ ] Gas estimation and display
- [ ] Network detection and switching
- [ ] Wallet connection persistence
- [ ] Event listeners for wallet/network changes
- [ ] Proper TypeScript types
- [ ] Security best practices
- [ ] User education about gas fees
- [ ] Terms of service and disclaimers

---

## Resources

- **Ethers.js Documentation**: https://docs.ethers.org
- **MetaMask Documentation**: https://docs.metamask.io
- **Sepolia Faucet**: https://sepoliafaucet.com
- **Sepolia Explorer**: https://sepolia.etherscan.io
- **Hardhat Guide**: https://hardhat.org/tutorial

---

**Note**: The current implementation is fully functional as a demonstration. Follow this guide to connect it to real blockchain functionality when ready!

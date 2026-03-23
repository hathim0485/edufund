# EduFund Withdrawal Guide

## Overview

This guide explains how students can withdraw funds from their campaigns on the EduFund platform. The withdrawal functionality is available in both **Demo Mode** (frontend only) and **Blockchain Mode** (live smart contract).

---

## Table of Contents

1. [Understanding the Withdrawal Process](#understanding-the-withdrawal-process)
2. [Demo Mode Withdrawals](#demo-mode-withdrawals)
3. [Blockchain Mode Withdrawals](#blockchain-mode-withdrawals)
4. [Platform Fees](#platform-fees)
5. [Smart Contract Details](#smart-contract-details)
6. [Troubleshooting](#troubleshooting)

---

## Understanding the Withdrawal Process

### How It Works

1. **Students create campaigns** and receive donations from donors
2. **Funds accumulate** in the campaign (stored in the smart contract)
3. **Students can withdraw** at any time when funds are available
4. **Platform fee is deducted** (1% by default)
5. **Net amount is transferred** to the student's wallet

### Key Points

- ✅ **Only the campaign creator** (student) can withdraw funds
- ✅ **Withdrawals can be made at any time** - no need to wait for goal completion
- ✅ **Partial withdrawals are supported** - withdraw even if goal not reached
- ✅ **Campaign becomes inactive** after withdrawal (in blockchain mode)
- ✅ **Gas fees apply** (only in blockchain mode)

---

## Demo Mode Withdrawals

### How to Withdraw (Frontend Demo)

**Currently, the platform is running in Demo Mode**, which simulates blockchain transactions without requiring MetaMask or cryptocurrency.

#### Step-by-Step Process:

1. **Login as a Student**
   - Go to the login page
   - Select "Student" role
   - Sign in with any credentials

2. **Create a Campaign** (if you haven't already)
   - Click "Create New Campaign"
   - Fill in your educational details
   - Submit the campaign

3. **Receive Donations**
   - In demo mode, use the Donor view to donate to your campaign
   - Or have others donate to test the system

4. **Withdraw Your Funds**
   - Navigate to your Student Dashboard
   - Find the campaign with raised funds
   - Click the **"Withdraw Funds"** button
   - The button shows: `Withdraw Funds (X.XX ETH after 1% fee)`
   - Wait 2 seconds for the simulated transaction
   - Your campaign balance resets to 0

### Demo Mode Behavior

```typescript
// What happens in demo mode:
- Campaign raisedAmount is set to 0
- Data is updated in localStorage
- No real cryptocurrency is transferred
- No blockchain transaction occurs
- Instant completion (2 second delay for realism)
```

---

## Blockchain Mode Withdrawals

### Prerequisites

Before you can withdraw in blockchain mode, ensure:

1. ✅ **Smart contract is deployed** to Sepolia testnet
2. ✅ **MetaMask is installed** and configured
3. ✅ **Connected to Sepolia network**
4. ✅ **Have Sepolia ETH** for gas fees (get free from faucets)
5. ✅ **Wallet address matches** the campaign creator address

### How to Withdraw (Blockchain Mode)

#### Step 1: Enable Blockchain Integration

Uncomment the blockchain code in `/src/app/components/StudentView.tsx`:

```typescript
const handleWithdraw = async (campaignId: string) => {
  setWithdrawing(campaignId);
  
  try {
    const { ethers } = await import('ethers');
    
    // Connect to MetaMask
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    
    // Contract details
    const contractAddress = 'YOUR_DEPLOYED_CONTRACT_ADDRESS'; // Replace this
    const contractABI = [
      // Minimal ABI for withdrawFunds function
      "function withdrawFunds(uint256 _campaignId) external"
    ];
    
    // Create contract instance
    const contract = new ethers.Contract(contractAddress, contractABI, signer);
    
    // Call withdrawFunds
    const tx = await contract.withdrawFunds(campaignId);
    
    // Wait for transaction confirmation
    const receipt = await tx.wait();
    
    console.log('Withdrawal successful!', receipt);
    alert('Funds withdrawn successfully! Check your wallet.');
    
    // Reload campaigns to reflect new balance
    loadData();
  } catch (error) {
    console.error('Withdrawal failed:', error);
    
    // User-friendly error messages
    if (error.code === 4001) {
      alert('Transaction rejected by user.');
    } else if (error.message.includes('No funds to withdraw')) {
      alert('No funds available to withdraw.');
    } else if (error.message.includes('Only campaign owner')) {
      alert('You are not the owner of this campaign.');
    } else {
      alert('Withdrawal failed. Please try again.');
    }
  } finally {
    setWithdrawing(null);
  }
};
```

#### Step 2: Update Contract Address

Replace `YOUR_DEPLOYED_CONTRACT_ADDRESS` with your actual deployed contract address from the deployment process.

#### Step 3: Install ethers.js

```bash
npm install ethers
```

#### Step 4: Perform Withdrawal

1. **Login as Student** with the wallet that created the campaign
2. **Connect MetaMask** to Sepolia testnet
3. **Navigate to Student Dashboard**
4. **Click "Withdraw Funds"** on your campaign
5. **Approve the transaction** in MetaMask popup
6. **Wait for confirmation** (usually 10-30 seconds)
7. **Check your wallet** for the received ETH

### Transaction Details

When you withdraw, the smart contract:

```solidity
function withdrawFunds(uint256 _campaignId) public {
    // 1. Verify you are the campaign owner
    require(campaigns[_campaignId].student == msg.sender);
    
    // 2. Check funds are available
    require(campaign.raisedAmount > 0);
    
    // 3. Calculate platform fee (1%)
    uint256 fee = (amount * 100) / 10000;
    uint256 studentAmount = amount - fee;
    
    // 4. Reset campaign balance
    campaign.raisedAmount = 0;
    campaign.isActive = false;
    
    // 5. Transfer funds
    // - 99% to student
    // - 1% to platform
    
    // 6. Emit event
    emit FundsWithdrawn(campaignId, msg.sender, studentAmount, block.timestamp);
}
```

---

## Platform Fees

### Fee Structure

| Component | Percentage | Example (1 ETH raised) |
|-----------|-----------|------------------------|
| **Student receives** | 99% | 0.99 ETH |
| **Platform fee** | 1% | 0.01 ETH |
| **Total** | 100% | 1.00 ETH |

### Fee Breakdown

```
Raised Amount:     1.0000 ETH
Platform Fee (1%): 0.0100 ETH
Student Receives:  0.9900 ETH
```

### Why Platform Fees?

- Covers smart contract deployment costs
- Maintains platform infrastructure
- Ensures platform sustainability
- Protects against spam campaigns

### Fee Adjustments

Platform owner can adjust fees (max 5%):

```solidity
// Only platform owner can call this
function updatePlatformFee(uint256 _newFee) public onlyPlatformOwner {
    require(_newFee <= 500, "Fee cannot exceed 5%");
    platformFee = _newFee;
}
```

---

## Smart Contract Details

### Contract Function: `withdrawFunds`

**Location:** `/smart-contract/EduFundCrowdfunding.sol` (lines 201-227)

**Function Signature:**
```solidity
function withdrawFunds(uint256 _campaignId) 
    public 
    campaignExists(_campaignId) 
    onlyCampaignStudent(_campaignId)
```

**Parameters:**
- `_campaignId`: The ID of your campaign (uint256)

**Requirements:**
- Campaign must exist
- Caller must be the campaign creator
- Campaign must have funds (raisedAmount > 0)

**Effects:**
- Deducts 1% platform fee
- Transfers 99% to student wallet
- Transfers 1% to platform owner
- Sets campaign.raisedAmount to 0
- Sets campaign.isActive to false
- Emits `FundsWithdrawn` event

**Events Emitted:**
```solidity
event FundsWithdrawn(
    uint256 indexed campaignId,
    address indexed student,
    uint256 amount,
    uint256 timestamp
);
```

### Gas Costs (Estimated)

**Sepolia Testnet:**
- Withdrawal transaction: ~50,000-80,000 gas
- At 1 gwei gas price: ~0.00005-0.00008 ETH
- **Cost: Nearly free on testnets**

**Ethereum Mainnet (if deployed):**
- Withdrawal transaction: ~50,000-80,000 gas
- At 30 gwei gas price: ~0.0015-0.0024 ETH
- **Cost: $3-5 USD** (varies with ETH price and gas prices)

---

## Troubleshooting

### Common Issues

#### 1. "Only campaign owner can call this"

**Problem:** You're trying to withdraw from a campaign you didn't create.

**Solution:**
- Ensure you're connected with the same wallet that created the campaign
- Check the campaign's `student` address matches your wallet
- Switch MetaMask accounts if needed

```javascript
// Check campaign owner
const campaign = await contract.getCampaign(campaignId);
console.log('Campaign owner:', campaign.student);
console.log('Your address:', await signer.getAddress());
```

#### 2. "No funds to withdraw"

**Problem:** Campaign balance is 0.

**Solution:**
- Verify donations have been received
- Check if funds were already withdrawn
- View campaign details to confirm raisedAmount > 0

```javascript
// Check campaign balance
const campaign = await contract.getCampaign(campaignId);
console.log('Raised amount:', ethers.formatEther(campaign.raisedAmount), 'ETH');
```

#### 3. "Insufficient funds for gas"

**Problem:** Your wallet doesn't have enough ETH for gas fees.

**Solution:**
- Get free Sepolia ETH from faucets:
  - https://sepoliafaucet.com/
  - https://www.alchemy.com/faucets/ethereum-sepolia
  - https://faucet.quicknode.com/ethereum/sepolia
- Need ~0.001 ETH for gas

#### 4. "Transaction Reverted"

**Problem:** Transaction failed on-chain.

**Solutions:**
- Increase gas limit in MetaMask (try 100,000)
- Check you're on the correct network (Sepolia)
- Verify contract address is correct
- Wait a few blocks and try again

#### 5. "Campaign is not active"

**Problem:** Campaign was already closed or withdrawn.

**Solution:**
- Each campaign can only be withdrawn once
- After withdrawal, campaign.isActive becomes false
- Create a new campaign for additional fundraising

#### 6. MetaMask Not Detected

**Problem:** `window.ethereum` is undefined.

**Solution:**
```javascript
if (typeof window.ethereum === 'undefined') {
  alert('Please install MetaMask to withdraw funds');
  window.open('https://metamask.io/download/', '_blank');
  return;
}
```

### Debug Checklist

Before withdrawing, verify:

```javascript
// 1. Check MetaMask connection
const accounts = await window.ethereum.request({ method: 'eth_accounts' });
console.log('Connected accounts:', accounts);

// 2. Check network
const chainId = await window.ethereum.request({ method: 'eth_chainId' });
console.log('Chain ID:', chainId); // Should be 0xaa36a7 for Sepolia

// 3. Check contract deployment
const code = await provider.getCode(contractAddress);
console.log('Contract exists:', code !== '0x');

// 4. Check campaign details
const campaign = await contract.getCampaign(campaignId);
console.log('Campaign:', campaign);

// 5. Check your balance
const balance = await provider.getBalance(signer.getAddress());
console.log('Your balance:', ethers.formatEther(balance), 'ETH');
```

---

## Security Best Practices

### For Students

1. ✅ **Verify contract address** before interacting
2. ✅ **Check transaction details** in MetaMask before confirming
3. ✅ **Use hardware wallet** for large amounts (Ledger, Trezor)
4. ✅ **Keep private keys secure** - never share them
5. ✅ **Test on testnet first** before mainnet deployment
6. ✅ **Verify transaction on Etherscan** after completion

### Transaction Verification

After withdrawal, verify on Sepolia Etherscan:

```
https://sepolia.etherscan.io/tx/YOUR_TRANSACTION_HASH
```

Check:
- ✅ Transaction status: Success
- ✅ From: Your wallet address
- ✅ To: Contract address
- ✅ Value: 0 ETH (funds already in contract)
- ✅ Gas used
- ✅ Events emitted: FundsWithdrawn

---

## Example Scenarios

### Scenario 1: Successful Withdrawal

**Setup:**
- Campaign goal: 5 ETH
- Raised: 3 ETH
- Platform fee: 1% (0.03 ETH)

**Process:**
1. Student clicks "Withdraw Funds (2.97 ETH after 1% fee)"
2. MetaMask popup appears
3. Student confirms transaction
4. Transaction processes (~15 seconds)
5. **Student receives: 2.97 ETH**
6. **Platform receives: 0.03 ETH**
7. Campaign balance: 0 ETH
8. Campaign status: Inactive

### Scenario 2: Partial Withdrawal Before Goal

**Setup:**
- Campaign goal: 10 ETH
- Raised: 4 ETH (40% of goal)
- Student needs funds urgently

**Process:**
1. Student can withdraw even though goal not reached
2. Withdraws 4 ETH (receives 3.96 ETH after fee)
3. Campaign becomes inactive
4. Can create new campaign if needed

### Scenario 3: Multiple Small Donations

**Setup:**
- 20 donors contributed between 0.1 - 0.5 ETH each
- Total raised: 6.5 ETH

**Process:**
1. All donations are aggregated in contract
2. Single withdrawal transaction processes all funds
3. Gas cost is the same regardless of donation count
4. Student receives 6.435 ETH after 1% fee

---

## Advanced: Programmatic Withdrawals

For developers who want to automate withdrawals:

```javascript
import { ethers } from 'ethers';

async function withdrawCampaignFunds(campaignId) {
  // Setup provider and signer
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  
  // Contract setup
  const contractAddress = 'YOUR_CONTRACT_ADDRESS';
  const contractABI = [
    "function withdrawFunds(uint256 _campaignId) external",
    "function getCampaign(uint256 _campaignId) external view returns (tuple(uint256 id, address student, string studentName, string courseName, string collegeName, string purpose, uint256 requiredAmount, uint256 raisedAmount, string description, uint256 createdAt, bool isActive, bool isCompleted))",
    "event FundsWithdrawn(uint256 indexed campaignId, address indexed student, uint256 amount, uint256 timestamp)"
  ];
  
  const contract = new ethers.Contract(contractAddress, contractABI, signer);
  
  // Get campaign details
  const campaign = await contract.getCampaign(campaignId);
  const raisedAmount = ethers.formatEther(campaign.raisedAmount);
  
  console.log(`Withdrawing ${raisedAmount} ETH from campaign ${campaignId}...`);
  
  // Estimate gas
  const gasEstimate = await contract.withdrawFunds.estimateGas(campaignId);
  console.log(`Estimated gas: ${gasEstimate.toString()}`);
  
  // Execute withdrawal with extra gas buffer
  const tx = await contract.withdrawFunds(campaignId, {
    gasLimit: gasEstimate * 120n / 100n // 20% buffer
  });
  
  console.log(`Transaction sent: ${tx.hash}`);
  console.log(`View on Etherscan: https://sepolia.etherscan.io/tx/${tx.hash}`);
  
  // Wait for confirmation
  const receipt = await tx.wait();
  
  console.log(`Transaction confirmed in block ${receipt.blockNumber}`);
  
  // Parse events
  const event = receipt.logs
    .map(log => {
      try {
        return contract.interface.parseLog(log);
      } catch {
        return null;
      }
    })
    .find(log => log && log.name === 'FundsWithdrawn');
  
  if (event) {
    console.log('Withdrawal details:', {
      campaignId: event.args.campaignId.toString(),
      student: event.args.student,
      amount: ethers.formatEther(event.args.amount),
      timestamp: new Date(Number(event.args.timestamp) * 1000).toISOString()
    });
  }
  
  return receipt;
}

// Usage
withdrawCampaignFunds(1)
  .then(receipt => console.log('Success!', receipt))
  .catch(error => console.error('Failed:', error));
```

---

## FAQ

**Q: Can I withdraw funds before reaching my goal?**
A: Yes! You can withdraw at any time, regardless of whether you've reached your fundraising goal.

**Q: How long does withdrawal take?**
A: On Sepolia testnet, typically 10-30 seconds. On mainnet, similar times but depends on gas prices.

**Q: Can I withdraw multiple times?**
A: No, after withdrawal the campaign becomes inactive and balance resets to 0. You can create new campaigns though.

**Q: What if I lose access to my wallet?**
A: Unfortunately, funds cannot be recovered if you lose your private keys. Always backup your wallet securely.

**Q: Can I change the platform fee?**
A: Only the platform owner (contract deployer) can adjust fees, and only up to 5% maximum.

**Q: Do donors need to approve withdrawals?**
A: No, once donated, you have full control to withdraw. It's trustless - the smart contract enforces this.

**Q: Can someone else withdraw my funds?**
A: No, the smart contract enforces that only the campaign creator (student address) can withdraw.

**Q: What happens to remaining funds if I don't reach my goal?**
A: You can still withdraw all raised funds. There's no "all-or-nothing" requirement.

**Q: Is there a minimum withdrawal amount?**
A: Technically no, but consider gas costs. On mainnet, very small amounts might cost more in gas than the withdrawal value.

**Q: Can I see withdrawal history?**
A: Yes, all withdrawals are recorded on-chain. Check the `FundsWithdrawn` events on Etherscan.

---

## Support

### Need Help?

1. Check the [BLOCKCHAIN_INTEGRATION.md](/BLOCKCHAIN_INTEGRATION.md) guide
2. Review the [QUICKSTART.md](/QUICKSTART.md) for setup
3. Examine the smart contract: `/smart-contract/EduFundCrowdfunding.sol`
4. Test in demo mode first before blockchain mode

### Resources

- **Sepolia Etherscan:** https://sepolia.etherscan.io/
- **MetaMask Support:** https://support.metamask.io/
- **Sepolia Faucets:** 
  - https://sepoliafaucet.com/
  - https://www.alchemy.com/faucets/ethereum-sepolia
- **Ethers.js Docs:** https://docs.ethers.org/

---

## Summary

✅ **Demo Mode:** Click "Withdraw Funds" in Student Dashboard (instant simulation)

✅ **Blockchain Mode:** 
1. Deploy smart contract to Sepolia
2. Enable blockchain integration code
3. Connect MetaMask
4. Click "Withdraw Funds"
5. Approve transaction
6. Receive 99% of raised funds (1% platform fee)

✅ **Security:** Only campaign creators can withdraw their own funds

✅ **Flexibility:** Withdraw anytime, regardless of goal completion

---

**Last Updated:** March 2, 2026
**Platform Version:** 1.0
**Smart Contract:** EduFundCrowdfunding v1.0

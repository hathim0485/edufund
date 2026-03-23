# Smart Contract Deployment Guide

## Prerequisites

1. **Install Node.js and npm**
   ```bash
   node --version  # Should be v14 or higher
   npm --version
   ```

2. **Install Hardhat and dependencies**
   ```bash
   cd smart-contract
   npm init -y
   npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
   npm install dotenv
   ```

3. **Initialize Hardhat**
   ```bash
   npx hardhat init
   # Select "Create a JavaScript project"
   ```

## Setup

1. **Copy the smart contract**
   - Place `EduFundCrowdfunding.sol` in `contracts/` folder

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and fill in:
   - `SEPOLIA_RPC_URL`: Get from Alchemy or Infura
   - `PRIVATE_KEY`: Export from MetaMask (Settings > Security & Privacy > Show Private Key)
   - `ETHERSCAN_API_KEY`: Get from Etherscan.io

3. **Get Test ETH**
   - Visit [sepoliafaucet.com](https://sepoliafaucet.com)
   - Enter your wallet address
   - Request test ETH (free)
   - Wait for confirmation (~15 seconds)

## Compile Contract

```bash
npx hardhat compile
```

You should see:
```
Compiled 1 Solidity file successfully
```

## Deploy to Sepolia Testnet

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

Expected output:
```
Deploying EduFund Crowdfunding Contract to Sepolia Testnet...
✅ EduFundCrowdfunding deployed to: 0x1234...5678
📝 Save this address for frontend integration!
Waiting for block confirmations...
✅ Contract confirmed!
Verifying contract on Etherscan...
✅ Contract verified on Etherscan!
Platform Owner: 0xYourAddress...
Platform Fee: 1%
```

**🎉 Copy the deployed contract address!** You'll need it for frontend integration.

## Verify Contract on Etherscan

If auto-verification fails:
```bash
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
```

## Test Contract Locally

```bash
npx hardhat test
```

## Interact with Deployed Contract

### Using Hardhat Console
```bash
npx hardhat console --network sepolia
```

Then in console:
```javascript
const EduFund = await ethers.getContractFactory("EduFundCrowdfunding");
const eduFund = await EduFund.attach("YOUR_DEPLOYED_ADDRESS");

// Get campaign count
const count = await eduFund.campaignCount();
console.log("Campaign Count:", count.toString());

// Create a campaign (amount in wei: 1 ETH = 1000000000000000000 wei)
const tx = await eduFund.createCampaign(
  "John Doe",
  "B.Tech Computer Science",
  "MIT",
  "Tuition Fees",
  ethers.utils.parseEther("2.5"),
  "Need help with tuition fees"
);
await tx.wait();
console.log("Campaign created!");

// Donate to campaign
const donateTx = await eduFund.donate(1, { value: ethers.utils.parseEther("0.5") });
await donateTx.wait();
console.log("Donation successful!");
```

## Frontend Integration

Update your React app to use the deployed contract:

1. **Install ethers.js**
   ```bash
   npm install ethers
   ```

2. **Create contract config**
   ```javascript
   // src/config/contract.js
   export const CONTRACT_ADDRESS = "YOUR_DEPLOYED_ADDRESS";
   export const CONTRACT_ABI = [ /* paste ABI from artifacts/contracts/EduFundCrowdfunding.sol/EduFundCrowdfunding.json */ ];
   export const SEPOLIA_CHAIN_ID = "0xaa36a7"; // 11155111 in hex
   ```

3. **Connect to contract**
   ```javascript
   import { ethers } from 'ethers';
   import { CONTRACT_ADDRESS, CONTRACT_ABI } from './config/contract';
   
   // Connect to MetaMask
   const provider = new ethers.providers.Web3Provider(window.ethereum);
   await provider.send("eth_requestAccounts", []);
   const signer = provider.getSigner();
   
   // Create contract instance
   const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
   
   // Create campaign
   const tx = await contract.createCampaign(
     "Student Name",
     "Course",
     "College",
     "Purpose",
     ethers.utils.parseEther("2.5"),
     "Description"
   );
   await tx.wait();
   
   // Donate
   const donateTx = await contract.donate(campaignId, {
     value: ethers.utils.parseEther("0.5")
   });
   await donateTx.wait();
   ```

## Troubleshooting

### "Insufficient funds for gas"
- Make sure you have enough Sepolia ETH in your wallet
- Get more from faucet: [sepoliafaucet.com](https://sepoliafaucet.com)

### "Network mismatch"
- Make sure MetaMask is connected to Sepolia testnet
- Network name: Sepolia
- RPC URL: https://rpc.sepolia.org
- Chain ID: 11155111

### "Contract verification failed"
- Wait a few minutes and try manual verification
- Make sure Etherscan API key is correct
- Check that you're using the exact same compiler settings

### "Transaction failed"
- Check your wallet has enough ETH for gas
- Verify contract parameters are correct
- Check blockchain explorer for error details

## Security Checklist

- [ ] `.env` file is in `.gitignore`
- [ ] Using separate testnet wallet (not your main wallet)
- [ ] Private key never committed to git
- [ ] Contract audited before mainnet deployment
- [ ] Input validation in place
- [ ] Access controls properly implemented
- [ ] Emergency pause mechanism tested

## Resources

- Hardhat Documentation: https://hardhat.org/docs
- Sepolia Testnet Explorer: https://sepolia.etherscan.io
- Sepolia Faucet: https://sepoliafaucet.com
- MetaMask Guide: https://docs.metamask.io
- Ethers.js Documentation: https://docs.ethers.org

---

**⚠️ IMPORTANT:** This is for TESTNET ONLY. Never use mainnet with educational projects without proper security audits!

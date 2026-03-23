// deployment script for Hardhat
// Run: npx hardhat run scripts/deploy.js --network sepolia

const hre = require("hardhat");

async function main() {
  console.log("Deploying EduFund Crowdfunding Contract to Sepolia Testnet...");

  // Get the contract factory
  const EduFundCrowdfunding = await hre.ethers.getContractFactory("EduFundCrowdfunding");
  
  // Deploy the contract
  const eduFund = await EduFundCrowdfunding.deploy();
  
  await eduFund.deployed();

  console.log(`✅ EduFundCrowdfunding deployed to: ${eduFund.address}`);
  console.log(`📝 Save this address for frontend integration!`);
  
  // Wait for a few block confirmations
  console.log("Waiting for block confirmations...");
  await eduFund.deployTransaction.wait(6);
  
  console.log("✅ Contract confirmed!");
  
  // Verify contract on Etherscan
  console.log("Verifying contract on Etherscan...");
  try {
    await hre.run("verify:verify", {
      address: eduFund.address,
      constructorArguments: [],
    });
    console.log("✅ Contract verified on Etherscan!");
  } catch (error) {
    console.log("❌ Verification failed:", error.message);
  }
  
  // Get platform owner
  const platformOwner = await eduFund.platformOwner();
  console.log(`Platform Owner: ${platformOwner}`);
  
  // Get initial platform fee
  const platformFee = await eduFund.platformFee();
  console.log(`Platform Fee: ${platformFee / 100}%`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

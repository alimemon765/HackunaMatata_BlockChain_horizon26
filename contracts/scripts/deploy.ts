import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  // Deploy StockToken (example: AAPL)
  const StockTokenFactory = await ethers.getContractFactory("StockToken");
  const stockToken = await StockTokenFactory.deploy(
    "AAPL",
    "Apple Inc.",
    deployer.address
  );
  await stockToken.waitForDeployment();
  const stockTokenAddress = await stockToken.getAddress();
  console.log("StockToken deployed to:", stockTokenAddress);

  // Deploy SettlementEngine
  const SettlementEngineFactory = await ethers.getContractFactory("SettlementEngine");
  const settlementEngine = await SettlementEngineFactory.deploy(deployer.address);
  await settlementEngine.waitForDeployment();
  const settlementEngineAddress = await settlementEngine.getAddress();
  console.log("SettlementEngine deployed to:", settlementEngineAddress);

  // Deploy LiquidityPool
  const LiquidityPoolFactory = await ethers.getContractFactory("LiquidityPool");
  const liquidityPool = await LiquidityPoolFactory.deploy(deployer.address);
  await liquidityPool.waitForDeployment();
  const liquidityPoolAddress = await liquidityPool.getAddress();
  console.log("LiquidityPool deployed to:", liquidityPoolAddress);

  console.log("\n=== Deployment Summary ===");
  console.log("StockToken:", stockTokenAddress);
  console.log("SettlementEngine:", settlementEngineAddress);
  console.log("LiquidityPool:", liquidityPoolAddress);
  
  console.log("\nSave these addresses to your .env files!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

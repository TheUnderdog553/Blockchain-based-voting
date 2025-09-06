const { ethers } = require('hardhat');

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log('Deploying with:', deployer.address);

  const BallotManager = await ethers.getContractFactory('BallotManager');
  const contract = await BallotManager.deploy(deployer.address);
  await contract.waitForDeployment();
  const addr = await contract.getAddress();
  console.log('BallotManager deployed to:', addr);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});


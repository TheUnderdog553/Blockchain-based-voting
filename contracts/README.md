Contracts for the blockchain voting demo using Hardhat and OpenZeppelin.

Quick start

1) Copy `.env.example` to `.env` and fill values.
2) Install deps: `npm install`
3) Compile: `npx hardhat compile`
4) Run tests: `npx hardhat test`
5) Deploy: `npx hardhat run scripts/deploy.js --network amoy` (or another network)

Notes

- Solidity ^0.8.24; OpenZeppelin for Ownable/Pausable/Merkle.
- `BallotManager` supports open or Merkle-whitelisted elections.
- Deployment script prints the contract address for the frontend.


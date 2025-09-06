Blockchain Voting – Minimal to Scalable

This repo contains a minimal end-to-end example for a blockchain-based voting system:

- `contracts/` – Solidity `BallotManager` + Hardhat tests and deploy script
- `web/` – Next.js UI (ethers.js) for creating elections, voting, and viewing results

Tech stack

- Solidity ^0.8.24, OpenZeppelin (Ownable, Pausable, Merkle)
- Hardhat + Toolbox (compile/test/deploy)
- Next.js + ethers v6 (no server required)

Quick start

Contracts

1) cd `contracts`
2) Copy `.env.example` to `.env` and fill:
   - `PRIVATE_KEY` – deployer wallet private key
   - `AMOY_RPC_URL` – e.g. `https://rpc-amoy.polygon.technology`
3) Install deps: `npm install`
4) Compile: `npx hardhat compile`
5) Test: `npx hardhat test`
6) Deploy: `npm run deploy:amoy`
   - Note the printed contract address

Web

1) cd `web`
2) Install deps: `npm install`
3) Create `.env.local` with `NEXT_PUBLIC_CONTRACT_ADDRESS=0x...` (your deployed address)
4) Run: `npm run dev` and open http://localhost:3000

Merkle whitelist (optional)

- To restrict who can vote, create a Merkle root of eligible addresses (leaves as `keccak256(address)`).
- Set the root when creating the election. Voters must supply a matching Merkle proof in the UI (comma-separated hex nodes).

Scaling tips

- Deploy to a low-fee L2 like Polygon, Base, Arbitrum, or Optimism.
- Add gasless voting with a relayer (EIP-2771) if desired.
- Index `ElectionCreated` and `Voted` events with The Graph for reactive UIs.


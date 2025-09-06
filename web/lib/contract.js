import { Contract, Interface } from 'ethers';

// Minimal ABI required by the UI
export const BALLOT_ABI = [
  'function electionCount() view returns (uint256)',
  'function createElection(string name,uint64 start,uint64 end,string[] candidates,bytes32 merkleRoot) returns (uint256)',
  'function vote(uint256 id,uint256 candidateId,bytes32[] proof)',
  'function results(uint256 id) view returns (string[] memory names,uint256[] memory votes)',
  'function pause()',
  'function unpause()',
  'event ElectionCreated(uint256 indexed id, string name)',
  'event Voted(uint256 indexed id,uint256 indexed candidateId,address voter)'
];

export function getContract(address, signerOrProvider) {
  return new Contract(address, new Interface(BALLOT_ABI), signerOrProvider);
}


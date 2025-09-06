// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";

contract BallotManager is Ownable, Pausable {
    struct Election {
        string name;
        uint64 start;
        uint64 end;
        string[] candidates; // index = candidateId
        bytes32 merkleRoot;  // optional whitelist; 0x0 means open
        uint256[] votes;     // parallel to candidates
        mapping(address => bool) voted;
        bool exists;
    }

    mapping(uint256 => Election) private elections;
    uint256 public electionCount;

    event ElectionCreated(uint256 indexed id, string name);
    event Voted(uint256 indexed id, uint256 indexed candidateId, address voter);

    constructor(address owner_) Ownable(owner_) {}

    function createElection(
        string memory name,
        uint64 start,
        uint64 end,
        string[] memory candidates,
        bytes32 merkleRoot
    ) external onlyOwner whenNotPaused returns (uint256 id) {
        require(candidates.length >= 2, "Need >=2 candidates");
        require(start < end, "Bad window");
        id = ++electionCount;
        Election storage e = elections[id];
        e.name = name;
        e.start = start;
        e.end = end;
        e.exists = true;
        e.merkleRoot = merkleRoot;
        for (uint256 i = 0; i < candidates.length; i++) {
            e.candidates.push(candidates[i]);
        }
        e.votes = new uint256[](candidates.length);
        emit ElectionCreated(id, name);
    }

    function vote(uint256 id, uint256 candidateId, bytes32[] calldata proof) external whenNotPaused {
        Election storage e = elections[id];
        require(e.exists, "No election");
        require(block.timestamp >= e.start && block.timestamp <= e.end, "Not active");
        require(candidateId < e.candidates.length, "Bad candidate");
        require(!e.voted[msg.sender], "Already voted");
        if (e.merkleRoot != bytes32(0)) {
            bytes32 leaf = keccak256(abi.encodePacked(msg.sender));
            require(MerkleProof.verify(proof, e.merkleRoot, leaf), "Not eligible");
        }
        e.voted[msg.sender] = true;
        unchecked {
            e.votes[candidateId] += 1;
        }
        emit Voted(id, candidateId, msg.sender);
    }

    function results(uint256 id) external view returns (string[] memory, uint256[] memory) {
        Election storage e = elections[id];
        require(e.exists, "No election");
        return (e.candidates, e.votes);
    }

    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }
}


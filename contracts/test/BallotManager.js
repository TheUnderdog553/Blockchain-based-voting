const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('BallotManager', function () {
  async function deployFixture() {
    const [owner, voter1, voter2] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory('BallotManager');
    const c = await Factory.deploy(owner.address);
    await c.waitForDeployment();
    return { c, owner, voter1, voter2 };
  }

  it('creates an open election and votes', async function () {
    const { c, owner, voter1 } = await deployFixture();
    const now = Math.floor(Date.now() / 1000);
    const tx = await c.connect(owner).createElection(
      'Test Election',
      now - 10,
      now + 3600,
      ['Alice', 'Bob'],
      ethers.ZeroHash // open
    );
    await tx.wait();

    await expect(c.connect(voter1).vote(1, 0, []))
      .to.emit(c, 'Voted')
      .withArgs(1, 0, voter1.address);

    const [cands, totals] = await c.results(1);
    expect(cands[0]).to.equal('Alice');
    expect(totals[0]).to.equal(1n);
  });

  it('prevents double voting', async function () {
    const { c, owner, voter1 } = await deployFixture();
    const now = Math.floor(Date.now() / 1000);
    await c.connect(owner).createElection('Test', now - 10, now + 3600, ['A', 'B'], ethers.ZeroHash);
    await c.connect(voter1).vote(1, 1, []);
    await expect(c.connect(voter1).vote(1, 0, [])).to.be.revertedWith('Already voted');
  });
});


require('dotenv').config();
require('@nomicfoundation/hardhat-toolbox');

const { AMOY_RPC_URL, PRIVATE_KEY } = process.env;

const networks = {
  hardhat: {},
  localhost: { url: 'http://127.0.0.1:8545' }
};

if (AMOY_RPC_URL && PRIVATE_KEY) {
  networks.amoy = { url: AMOY_RPC_URL, accounts: [PRIVATE_KEY] };
}

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: '0.8.24',
    settings: {
      optimizer: { enabled: true, runs: 200 }
    }
  },
  networks,
  etherscan: {}
};

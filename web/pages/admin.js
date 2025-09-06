import { useEffect, useMemo, useState } from 'react';
import { BrowserProvider, ZeroHash } from 'ethers';
import { getContract } from '../lib/contract';

export default function Admin() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState('');
  const [address, setAddress] = useState(process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '');

  const [name, setName] = useState('My Election');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [candidates, setCandidates] = useState('Alice,Bob,Carol');
  const [merkleRoot, setMerkleRoot] = useState('');
  const [status, setStatus] = useState('');

  const contract = useMemo(() => {
    if (!address || !(signer || provider)) return null;
    return getContract(address, signer || provider);
  }, [address, signer, provider]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const p = new BrowserProvider(window.ethereum);
      setProvider(p);
    }
  }, []);

  const connect = async () => {
    if (!provider) return;
    const s = await provider.getSigner();
    setSigner(s);
    setAccount(await s.getAddress());
  };

  const create = async () => {
    if (!contract || !signer) return;
    try {
      setStatus('Creating election...');
      const startTs = start ? Math.floor(new Date(start).getTime() / 1000) : Math.floor(Date.now()/1000) - 60;
      const endTs = end ? Math.floor(new Date(end).getTime() / 1000) : Math.floor(Date.now()/1000) + 3600;
      const cands = candidates.split(',').map((s) => s.trim()).filter(Boolean);
      const root = merkleRoot && merkleRoot !== '' ? merkleRoot : ZeroHash;
      const tx = await contract.createElection(name, startTs, endTs, cands, root);
      await tx.wait();
      const id = await contract.electionCount();
      setStatus(`✅ Election created with id ${id.toString()}`);
    } catch (e) {
      console.error(e);
      setStatus(e.shortMessage || e.message || 'Failed to create election');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 text-white">
      <div className="container mx-auto px-6 py-8 max-w-3xl">
        <h1 className="text-3xl font-bold mb-6 text-center">Admin – Create Election</h1>

        <div className="grid gap-4 sm:grid-cols-2 mb-4">
          <div className="glass-morphism rounded-xl p-4">
            <label className="text-sm text-blue-200">Contract Address</label>
            <input className="mt-1 w-full px-3 py-2 rounded bg-white/10 border border-white/20 focus:outline-none" value={address} onChange={(e)=>setAddress(e.target.value)} />
          </div>
          <div className="flex items-end">
            <button onClick={connect} disabled={!provider}
              className="w-full bg-indigo-600 hover:bg-indigo-700 px-4 py-3 rounded-lg font-semibold transition">
              {account ? `Connected: ${account.slice(0,6)}...` : 'Connect Wallet'}
            </button>
          </div>
        </div>

        <div className="glass-morphism rounded-xl p-6 card-3d">
          <div className="grid gap-4">
            <div>
              <label className="text-sm text-blue-200">Name</label>
              <input className="mt-1 w-full px-3 py-2 rounded bg-white/10 border border-white/20 focus:outline-none" value={name} onChange={(e)=>setName(e.target.value)} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-blue-200">Start (ISO, optional)</label>
                <input className="mt-1 w-full px-3 py-2 rounded bg-white/10 border border-white/20 focus:outline-none" placeholder="2025-01-01T00:00:00Z" value={start} onChange={(e)=>setStart(e.target.value)} />
              </div>
              <div>
                <label className="text-sm text-blue-200">End (ISO, optional)</label>
                <input className="mt-1 w-full px-3 py-2 rounded bg-white/10 border border-white/20 focus:outline-none" placeholder="2025-01-01T01:00:00Z" value={end} onChange={(e)=>setEnd(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="text-sm text-blue-200">Candidates (comma-separated)</label>
              <input className="mt-1 w-full px-3 py-2 rounded bg-white/10 border border-white/20 focus:outline-none" value={candidates} onChange={(e)=>setCandidates(e.target.value)} />
            </div>
            <div>
              <label className="text-sm text-blue-200">Merkle root (optional)</label>
              <input className="mt-1 w-full px-3 py-2 rounded bg-white/10 border border-white/20 focus:outline-none" value={merkleRoot} onChange={(e)=>setMerkleRoot(e.target.value)} />
            </div>
            <button onClick={create} disabled={!signer || !contract}
              className="mt-2 w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 px-6 py-3 rounded-lg font-semibold transition disabled:opacity-50">
              Create Election
            </button>
            {status && <div className="text-sm text-blue-200">{status}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

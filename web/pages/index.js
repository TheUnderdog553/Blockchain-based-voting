import { useEffect, useMemo, useState } from 'react';
import { BrowserProvider } from 'ethers';
import { getContract } from '../lib/contract';

export default function Home() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState('');
  const [address, setAddress] = useState(process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '');

  const [electionId, setElectionId] = useState('1');
  const [proof, setProof] = useState('');
  const [results, setResults] = useState(null);
  const [selectedIdx, setSelectedIdx] = useState(null);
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

  const fetchResults = async () => {
    if (!contract) return;
    try {
      const [names, votes] = await contract.results(BigInt(electionId));
      setResults({ names, votes: votes.map((v) => v.toString()) });
    } catch (e) {
      console.error(e);
      setStatus('Failed to fetch results');
    }
  };

  const doVote = async () => {
    if (!contract || !signer || selectedIdx === null) return;
    setStatus('Submitting vote...');
    try {
      const parsedProof = proof
        ? proof.split(',').map((x) => x.trim()).filter(Boolean)
        : [];
      const tx = await contract.vote(
        BigInt(electionId),
        BigInt(selectedIdx),
        parsedProof
      );
      await tx.wait();
      setStatus('✅ Vote confirmed');
      await fetchResults();
    } catch (e) {
      console.error(e);
      setStatus(e.shortMessage || e.message || 'Vote failed');
    }
  };

  const totalVotes = results ? results.votes.map((x) => Number(x)).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 text-white">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-[60px] h-[60px] mx-auto mb-4 relative [transform-style:preserve-3d] animate-rotate3d">
            {['front','back','right','left','top','bottom'].map((face) => (
              <div key={face} className="absolute w-[60px] h-[60px] bg-gradient-to-br from-indigo-600 to-purple-600 border border-white/30 flex items-center justify-center text-2xl"
                style={{
                  transform:
                    face==='front' ? 'rotateY(0deg) translateZ(30px)'
                    : face==='back' ? 'rotateY(180deg) translateZ(30px)'
                    : face==='right' ? 'rotateY(90deg) translateZ(30px)'
                    : face==='left' ? 'rotateY(-90deg) translateZ(30px)'
                    : face==='top' ? 'rotateX(90deg) translateZ(30px)'
                    : 'rotateX(-90deg) translateZ(30px)'
                }}>
                {face==='front'?'🗳️':face==='back'?'⛓️':face==='right'?'🔐':face==='left'?'📊':face==='top'?'✅':'🔒'}
              </div>
            ))}
          </div>
          <h1 className="text-4xl font-bold mb-2 animate-float">Blockchain Voting System</h1>
          <p className="text-blue-200">Transparent, Secure, Immutable</p>
        </div>

        {/* Controls */}
        <div className="max-w-3xl mx-auto mb-6 grid gap-3 sm:grid-cols-2">
          <div className="glass-morphism rounded-xl p-4">
            <label className="text-sm text-blue-200">Contract Address</label>
            <input className="mt-1 w-full px-3 py-2 rounded bg-white/10 border border-white/20 focus:outline-none"
              value={address} onChange={(e)=>setAddress(e.target.value)} />
          </div>
          <div className="glass-morphism rounded-xl p-4">
            <label className="text-sm text-blue-200">Election ID</label>
            <input className="mt-1 w-full px-3 py-2 rounded bg-white/10 border border-white/20 focus:outline-none"
              value={electionId} onChange={(e)=>setElectionId(e.target.value)} />
          </div>
          <div className="flex items-center gap-3">
            <button onClick={connect} disabled={!provider}
              className="w-full bg-indigo-600 hover:bg-indigo-700 px-4 py-3 rounded-lg font-semibold transition">
              {account ? `Connected: ${account.slice(0,6)}...` : 'Connect Wallet'}
            </button>
            <button onClick={fetchResults} disabled={!contract}
              className="w-full bg-slate-700 hover:bg-slate-600 px-4 py-3 rounded-lg font-semibold transition">Refresh Results</button>
          </div>
          <div className="glass-morphism rounded-xl p-4">
            <label className="text-sm text-blue-200">Merkle Proof (optional, comma-separated hex)</label>
            <input className="mt-1 w-full px-3 py-2 rounded bg-white/10 border border-white/20 focus:outline-none"
              value={proof} onChange={(e)=>setProof(e.target.value)} />
          </div>
        </div>

        {/* Voting Section */}
        <div className="max-w-3xl mx-auto mb-8 card-3d glass-morphism rounded-xl p-6">
          <h2 className="text-2xl font-semibold mb-4">Cast Your Vote</h2>
          {!results ? (
            <p className="text-blue-200">Load results to view candidates.</p>
          ) : (
            <div>
              <p className="text-sm text-blue-200 mb-3">Choose a candidate (click a card). Index is shown for clarity.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {results.names.map((name, i) => (
                  <button key={i}
                    onClick={()=>setSelectedIdx(i)}
                    className={`candidate-btn bg-indigo-600 hover:bg-indigo-700 px-4 py-4 rounded-lg transition border-2 ${selectedIdx===i? 'border-yellow-400' : 'border-transparent'}`}>
                    <div className="text-left">
                      <div className="text-xs text-indigo-200">Index: {i}</div>
                      <div className="text-lg font-semibold">{name}</div>
                    </div>
                  </button>
                ))}
              </div>
              <button onClick={doVote} disabled={!signer || !contract || selectedIdx===null}
                className="mt-4 w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 px-6 py-3 rounded-lg font-semibold transition disabled:opacity-50">
                🔐 Cast Vote on Blockchain
              </button>
              {status && <div className="mt-3 text-sm text-blue-200">{status}</div>}
            </div>
          )}
        </div>

        {/* Results Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="glass-morphism rounded-xl p-6 card-3d">
            <h3 className="text-xl font-semibold mb-4">📊 Live Results</h3>
            {!results ? (
              <p className="text-blue-200">No results loaded.</p>
            ) : (
              <div className="space-y-4">
                {results.names.map((name, i) => {
                  const count = Number(results.votes[i] || '0');
                  const pct = totalVotes>0 ? Math.round((count/totalVotes)*100) : 0;
                  const color = i % 3 === 0 ? 'bg-green-500' : i % 3 === 1 ? 'bg-blue-500' : 'bg-purple-500';
                  return (
                    <div key={i} className="candidate-result">
                      <div className="flex justify-between items-center mb-2">
                        <span>{name} <span className="text-xs text-indigo-200">(index {i})</span></span>
                        <span className="font-bold">{count} votes ({pct}%)</span>
                      </div>
                      <div className="bg-white/20 rounded-full h-3 progress-bar-3d">
                        <div className={`${color} h-3 rounded-full transition-all`} style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  );
                })}
                <div className="mt-4 pt-4 border-t border-white/20 flex justify-between">
                  <span>Total Votes:</span>
                  <span className="font-bold">{totalVotes}</span>
                </div>
              </div>
            )}
          </div>

          <div className="glass-morphism rounded-xl p-6 card-3d">
            <h3 className="text-xl font-semibold mb-4">⛓️ System Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl mb-2">🟢</div>
                <div className="font-semibold">Network</div>
                <div className="text-sm text-green-400">Polygon Amoy</div>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-2">⛓️</div>
                <div className="font-semibold">Contract</div>
                <div className="text-sm text-blue-400 break-all">{address.slice(0,10)}…{address.slice(-6)}</div>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-2">🔐</div>
                <div className="font-semibold">Wallet</div>
                <div className="text-sm text-purple-400">{account ? account.slice(0,10)+'…'+account.slice(-6) : 'Not connected'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

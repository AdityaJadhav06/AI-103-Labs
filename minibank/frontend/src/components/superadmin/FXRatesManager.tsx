import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { FxRate } from '../../types';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Edit3,
  RefreshCw,
  X
} from 'lucide-react';

export const FXRatesManager: React.FC = () => {
  const [rates, setRates] = useState<FxRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingRate, setEditingRate] = useState<FxRate | null>(null);
  const [newRateVal, setNewRateVal] = useState<string>('');
  const [updating, setUpdating] = useState(false);

  const fetchRates = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/fx-rates');
      setRates(res.data.data || []);
    } catch (err) {
      console.error('Error fetching FX rates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRate) return;
    try {
      setUpdating(true);
      await api.put(`/admin/fx-rates/${editingRate.rate_id}`, {
        rate: parseFloat(newRateVal),
      });
      setEditingRate(null);
      fetchRates();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Rate update failed');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Global FX Treasury & Multi-Currency Pricing</h2>
          <p className="text-xs text-slate-400">Institutional wholesale spot FX rates utilized across interbank and cross-border settlement rails</p>
        </div>
        <button
          onClick={fetchRates}
          className="p-2 bg-[#141c2e] text-slate-400 hover:text-white rounded-lg border border-[#24314d] transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {rates.map((r) => {
          const isPos = r.is_positive;
          return (
            <div key={r.rate_id} className="banking-card p-5 rounded-xl relative group shadow-sm">
              <div className="flex justify-between items-start">
                <span className="font-semibold text-sm text-white font-mono">{r.pair}</span>
                <button
                  onClick={() => {
                    setEditingRate(r);
                    setNewRateVal(String(r.rate));
                  }}
                  className="p-1 text-slate-500 hover:text-blue-400 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="mt-3 text-2xl font-semibold font-mono text-white tabular-nums">
                {Number(r.rate).toFixed(4)}
              </div>

              <div className="mt-2 flex items-center space-x-2 text-xs font-mono">
                <span className={`flex items-center space-x-0.5 font-medium ${isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {isPos ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                  <span>{r.change_pct}</span>
                </span>
                <span className="text-slate-500 text-[10px] tabular-nums">({r.change_amount})</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Modal */}
      {editingRate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="banking-card border border-[#1c263a] rounded-xl w-full max-w-sm p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#1c263a] mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Update Benchmark Rate ({editingRate.pair})</h3>
                <p className="text-xs text-slate-400">Takes instantaneous effect across foreign exchange conversions</p>
              </div>
              <button onClick={() => setEditingRate(null)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1 font-mono">Current Spot: {editingRate.rate}</label>
                <input
                  type="number"
                  step="0.0001"
                  value={newRateVal}
                  onChange={(e) => setNewRateVal(e.target.value)}
                  required
                  className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-sm text-white font-mono font-semibold focus:outline-none focus:border-blue-500 tabular-nums"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRate(null)}
                  className="px-4 py-2 bg-[#141c2e] text-slate-300 rounded-lg text-xs hover:bg-[#1c263a] border border-[#24314d] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50 shadow-sm"
                >
                  {updating ? 'Publishing...' : 'Publish Rate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

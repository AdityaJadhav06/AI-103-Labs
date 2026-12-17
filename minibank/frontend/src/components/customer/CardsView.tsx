import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card } from '../../types';
import {
  CreditCard,
  Lock,
  Unlock,
  RotateCw,
  Globe,
  Radio,
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';

export const CardsView: React.FC = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [flipped, setFlipped] = useState(false);
  const [showCvv, setShowCvv] = useState(false);
  const [dailyLimit, setDailyLimit] = useState(50000);
  const [intlEnabled, setIntlEnabled] = useState(false);
  const [contactless, setContactless] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchCards = async () => {
    try {
      setLoading(true);
      const res = await api.get('/cards/my-cards');
      const cardList = res.data.data || [];
      setCards(cardList);
      if (cardList[0]) {
        setDailyLimit(Number(cardList[0].daily_limit) || 50000);
        setIntlEnabled(Boolean(cardList[0].international_enabled));
        setContactless(Boolean(cardList[0].contactless_enabled));
      }
    } catch (err) {
      console.error('Error loading cards:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const activeCard = cards[0];

  const handleToggleFreeze = async () => {
    if (!activeCard) return;
    try {
      setSaving(true);
      const isFrozen = activeCard.status === 'Blocked';
      const endpoint = isFrozen ? `/cards/${activeCard.card_id}/unfreeze` : `/cards/${activeCard.card_id}/freeze`;
      await api.patch(endpoint);
      setCards((prev) =>
        prev.map((c) => (c.card_id === activeCard.card_id ? { ...c, status: isFrozen ? 'Active' : 'Blocked' } : c))
      );
    } catch (err) {
      console.error('Freeze error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateLimits = async () => {
    if (!activeCard) return;
    try {
      setSaving(true);
      await api.patch(`/cards/${activeCard.card_id}/limits`, {
        dailyLimit,
        internationalEnabled: intlEnabled,
        contactlessEnabled: contactless,
      });
      alert('Card security controls and velocity parameters updated successfully.');
    } catch (err) {
      console.error('Update limits error:', err);
    } finally {
      setSaving(false);
    }
  };

  const isFrozen = activeCard?.status === 'Blocked';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h2 className="text-xl font-bold text-white">Commercial Cards & Token Management</h2>
        <p className="text-xs text-slate-400">Manage hardware debit tokens, transaction velocity limits, and real-time perimeter freezing</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Photorealistic 3D Titanium Metal Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="perspective-1000 w-full max-w-sm mx-auto">
            <div
              className={`relative w-full h-56 rounded-2xl cursor-pointer transition-transform duration-700 transform-style-3d shadow-2xl select-none ${
                flipped ? 'rotate-y-180' : ''
              }`}
              onClick={() => setFlipped(!flipped)}
            >
              {/* Card Front */}
              <div className="absolute inset-0 w-full h-full rounded-2xl metal-card-front p-6 flex flex-col justify-between backface-hidden text-white">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-[10px] tracking-widest text-slate-400 font-mono font-semibold uppercase">APEX COMMERCIAL BANK</div>
                    <div className="text-xs font-semibold text-slate-200 mt-0.5">Titanium Corporate Debit</div>
                  </div>
                  <Radio className="w-4 h-4 text-slate-400 transform rotate-90" />
                </div>

                {/* EMV Chip & Freeze Banner */}
                <div className="flex items-center space-x-3">
                  <div className="emv-chip w-10 h-7 rounded flex items-center justify-center">
                    <div className="w-8 h-5 border border-[#8c6d23]/50 rounded-sm"></div>
                  </div>
                  {isFrozen && (
                    <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded text-[10px] font-semibold tracking-wider uppercase font-mono">
                      Token Suspended
                    </span>
                  )}
                </div>

                {/* Card Number & Cardholder Info */}
                <div>
                  <div className="font-mono text-lg font-semibold tracking-widest text-slate-100 debossed-number">
                    {activeCard?.card_number || '4532 •••• •••• 9012'}
                  </div>
                  <div className="mt-3 flex justify-between items-end text-xs">
                    <div>
                      <div className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">Cardholder</div>
                      <div className="font-medium tracking-wide text-slate-200 uppercase">ADITYA SHARMA</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">Valid Thru</div>
                      <div className="font-mono text-slate-200 tabular-nums">{activeCard?.expiry_month || 12}/{activeCard?.expiry_year || 29}</div>
                    </div>
                    <div className="font-mono font-bold text-base tracking-widest text-slate-300">VISA</div>
                  </div>
                </div>
              </div>

              {/* Card Back */}
              <div className="absolute inset-0 w-full h-full rounded-2xl metal-card-back py-5 flex flex-col justify-between backface-hidden rotate-y-180 text-white">
                <div className="w-full h-10 bg-[#080c14] mt-1 border-y border-white/5"></div>
                <div className="px-6">
                  <div className="flex items-center justify-end space-x-2">
                    <span className="text-[10px] text-slate-400 font-mono uppercase">CVV2</span>
                    <div className="bg-slate-100 text-slate-950 font-mono font-bold text-xs px-2.5 py-1 rounded shadow-inner tabular-nums">
                      {showCvv ? '821' : '•••'}
                    </div>
                  </div>
                </div>
                <div className="px-6 text-[9px] text-slate-400 leading-relaxed font-mono">
                  Issued by Apex Commercial Bank, N.A. under license from Visa International. Return if found. Member FDIC. 24x7 Clearing Desk: +1 (800) 555-0199.
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center space-x-4 text-xs text-slate-400 pt-2">
            <button
              onClick={() => setFlipped(!flipped)}
              className="flex items-center space-x-1.5 hover:text-white transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Rotate Card</span>
            </button>
            <span className="text-slate-600">•</span>
            <button
              onClick={() => setShowCvv(!showCvv)}
              className="flex items-center space-x-1.5 hover:text-white transition-colors"
            >
              {showCvv ? <EyeOff className="w-3.5 h-3.5 text-amber-400" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showCvv ? 'Mask Security Code' : 'Display CVV2'}</span>
            </button>
          </div>
        </div>

        {/* Right Column: Institutional Security Controls */}
        <div className="lg:col-span-7 banking-card rounded-xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#1c263a]">
            <div>
              <h3 className="font-semibold text-white text-sm">Security & Perimeter Controls</h3>
              <p className="text-xs text-slate-400">Instantly isolate card network endpoints in case of suspect activity</p>
            </div>
            <button
              onClick={handleToggleFreeze}
              disabled={saving}
              className={`px-4 py-2 rounded-lg text-xs font-medium flex items-center space-x-2 transition-colors ${
                isFrozen
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-rose-600 hover:bg-rose-500 text-white'
              }`}
            >
              {isFrozen ? (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Unfreeze Token</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Freeze Token Instantly</span>
                </>
              )}
            </button>
          </div>

          {/* Daily Limit Slider */}
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 font-medium">Daily Point-of-Sale (POS) & E-Commerce Velocity Cap</span>
              <span className="font-mono text-white font-semibold text-sm tabular-nums">
                ₹{dailyLimit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <input
              type="range"
              min="5000"
              max="200000"
              step="5000"
              value={dailyLimit}
              disabled={isFrozen}
              onChange={(e) => setDailyLimit(Number(e.target.value))}
              className="w-full accent-blue-600 bg-[#141c2e] rounded-lg cursor-pointer disabled:opacity-40"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500">
              <span>Min: ₹5,000</span>
              <span>Default: ₹50,000</span>
              <span>Max: ₹2,00,000</span>
            </div>
          </div>

          {/* Feature Toggles */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between p-3.5 rounded-lg banking-subcard">
              <div className="flex items-center space-x-3">
                <Globe className="w-4 h-4 text-blue-400" />
                <div>
                  <div className="text-xs font-medium text-slate-200">Cross-Border FX Settlement</div>
                  <div className="text-[11px] text-slate-400">Authorize foreign currency transactions using spot wholesale treasury rates</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={intlEnabled}
                disabled={isFrozen}
                onChange={(e) => setIntlEnabled(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-lg banking-subcard">
              <div className="flex items-center space-x-3">
                <Radio className="w-4 h-4 text-emerald-400" />
                <div>
                  <div className="text-xs font-medium text-slate-200">Contactless EMV Tap & Pay</div>
                  <div className="text-[11px] text-slate-400">Permit low-value offline POS tap settlements up to ₹5,000 without PIN challenge</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={contactless}
                disabled={isFrozen}
                onChange={(e) => setContactless(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </div>

          <button
            onClick={handleUpdateLimits}
            disabled={saving || isFrozen}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
          >
            {saving ? 'Updating Ledger Parameters...' : 'Apply Security Configuration'}
          </button>
        </div>
      </div>
    </div>
  );
};

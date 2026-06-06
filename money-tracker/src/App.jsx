import React, { useState, useEffect } from 'react';
import { ChevronDown, Plus, Trash2, TrendingUp } from 'lucide-react';

const BudgetApp = () => {
  const CHARGES_FIXES = [
    { id: 1, name: 'Loyer', amount: 60600 },
    { id: 2, name: 'Connexion Internet', amount: 15000 },
    { id: 3, name: 'Vidange moto', amount: 5000 },
    { id: 4, name: 'Carburant', amount: 10000 },
    { id: 5, name: 'Eau et électricité', amount: 12000 },
    { id: 6, name: 'Popote Simi', amount: 50500 },
    { id: 7, name: 'Don à Mum', amount: 20000 },
    { id: 8, name: 'Dépenses personnelles', amount: 40000 },
  ];

  const MONTHLY_ALLOCATION = {
    charges: 213100,
    buffer: 20000,
    savingsUrgent: 40000,
    investment: 36900,
  };

  const [wallets, setWallets] = useState(() => {
    const saved = localStorage.getItem('wallets');
    return saved ? JSON.parse(saved) : {
      courant: 233100,
      savingsUrgent: 0,
      investment: 0,
    };
  });

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [showChargesModal, setShowChargesModal] = useState(false);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('wallets', JSON.stringify(wallets));
  }, [wallets]);

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Add monthly allocation
  const addMonthlyAllocation = () => {
    const monthTransactions = transactions.filter(t => t.month === month);
    const hasCharges = monthTransactions.some(t => t.type === 'charges_fixes');

    if (hasCharges) {
      alert('Charges déjà enregistrées pour ce mois');
      return;
    }

    const newTransactions = [
      ...transactions,
      {
        id: Date.now(),
        type: 'charges_fixes',
        amount: MONTHLY_ALLOCATION.charges,
        month,
        date: new Date().toISOString().split('T')[0],
        label: 'Charges fixes du mois',
      },
    ];
    setTransactions(newTransactions);

    setWallets(prev => ({
      ...prev,
      courant: prev.courant - MONTHLY_ALLOCATION.charges,
      savingsUrgent: prev.savingsUrgent + MONTHLY_ALLOCATION.savingsUrgent,
      investment: prev.investment + MONTHLY_ALLOCATION.investment,
    }));
  };

  // Add custom transaction
  const addTransaction = (type, amount, label) => {
    const newTransaction = {
      id: Date.now(),
      type,
      amount,
      month,
      date: new Date().toISOString().split('T')[0],
      label,
    };
    setTransactions([...transactions, newTransaction]);

    if (type === 'income') {
      setWallets(prev => ({ ...prev, courant: prev.courant + amount }));
    } else if (type === 'expense') {
      setWallets(prev => ({ ...prev, courant: prev.courant - amount }));
    }
  };

  // Delete transaction
  const deleteTransaction = (id) => {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) return;

    const newTransactions = transactions.filter(t => t.id !== id);
    setTransactions(newTransactions);

    if (transaction.type === 'income') {
      setWallets(prev => ({ ...prev, courant: prev.courant - transaction.amount }));
    } else if (transaction.type === 'expense') {
      setWallets(prev => ({ ...prev, courant: prev.courant + transaction.amount }));
    }
  };

  // Get month transactions
  const monthTransactions = transactions
    .filter(t => t.month === month)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  // Progress calculations
  const urgentProgress = (wallets.savingsUrgent / 200000) * 100;
  const investmentProgress = (wallets.investment / 150000) * 100;

  const formatCFA = (num) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(num);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-950 via-neutral-900 to-neutral-950 text-white font-sans">
      {/* Header */}
      <header className="sticky top-0 bg-black/40 backdrop-blur border-b border-amber-900/30 p-4 safe-area-inset-top">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-serif font-bold text-amber-100">Portefeuille</h1>
          <p className="text-xs text-amber-200/60">Suivi budgétaire {month}</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto p-4 pb-24">
        {/* Wallets Overview */}
        <div className="space-y-3 mb-6">
          {/* Compte Courant */}
          <div className="bg-gradient-to-br from-amber-900/40 to-amber-950/60 border border-amber-700/50 rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="text-xs text-amber-200/70 uppercase tracking-wide">Compte Courant</p>
                <p className="text-3xl font-serif font-bold text-amber-100 mt-1">
                  {formatCFA(wallets.courant)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-green-400">+{formatCFA(MONTHLY_ALLOCATION.buffer)}</p>
                <p className="text-xs text-amber-200/60">Buffer imprévus</p>
              </div>
            </div>
            <div className="text-xs text-amber-200/60 border-t border-amber-700/30 pt-2 mt-2">
              Charges: {formatCFA(MONTHLY_ALLOCATION.charges)} | Reste: {formatCFA(wallets.courant)}
            </div>
          </div>

          {/* Épargne Urgence */}
          <div className="bg-gradient-to-br from-green-900/40 to-green-950/60 border border-green-700/50 rounded-lg p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="text-xs text-green-200/70 uppercase tracking-wide">Épargne Urgence</p>
                <p className="text-3xl font-serif font-bold text-green-100 mt-1">
                  {formatCFA(wallets.savingsUrgent)}
                </p>
              </div>
              <div className="text-right text-xs">
                <p className="text-green-300 font-medium">Objectif: {formatCFA(200000)}</p>
                <p className="text-green-200/60">{Math.ceil(urgentProgress)}%</p>
              </div>
            </div>
            <div className="w-full bg-green-950/50 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-500 to-green-400 transition-all"
                style={{ width: `${Math.min(urgentProgress, 100)}%` }}
              />
            </div>
          </div>

          {/* Investissement */}
          <div className="bg-gradient-to-br from-blue-900/40 to-blue-950/60 border border-blue-700/50 rounded-lg p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="text-xs text-blue-200/70 uppercase tracking-wide">Investissement</p>
                <p className="text-3xl font-serif font-bold text-blue-100 mt-1">
                  {formatCFA(wallets.investment)}
                </p>
              </div>
              <div className="text-right text-xs">
                <p className="text-blue-300 font-medium">Objectif: {formatCFA(150000)}</p>
                <p className="text-blue-200/60">{Math.ceil(investmentProgress)}%</p>
              </div>
            </div>
            <div className="w-full bg-blue-950/50 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all"
                style={{ width: `${Math.min(investmentProgress, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            onClick={addMonthlyAllocation}
            className="bg-amber-700/50 hover:bg-amber-600/50 border border-amber-600/60 rounded-lg p-3 text-sm font-medium text-amber-100 transition"
          >
            + Charges du mois
          </button>
          <button
            onClick={() => setShowChargesModal(true)}
            className="bg-blue-700/50 hover:bg-blue-600/50 border border-blue-600/60 rounded-lg p-3 text-sm font-medium text-blue-100 transition"
          >
            + Transaction
          </button>
        </div>

        {/* Transactions */}
        <div className="bg-neutral-900/50 border border-amber-700/30 rounded-lg overflow-hidden">
          <div className="bg-black/40 px-4 py-3 border-b border-amber-700/30 flex items-center justify-between">
            <h2 className="font-serif font-bold text-amber-100">Transactions</h2>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="bg-black/60 border border-amber-700/40 rounded px-2 py-1 text-xs text-amber-100"
            />
          </div>

          <div className="divide-y divide-neutral-800/50">
            {monthTransactions.length === 0 ? (
              <div className="p-6 text-center text-neutral-500 text-sm">
                Aucune transaction ce mois
              </div>
            ) : (
              monthTransactions.map(t => (
                <div key={t.id} className="p-4 flex justify-between items-center hover:bg-black/20 transition">
                  <div>
                    <p className="font-medium text-white">{t.label}</p>
                    <p className="text-xs text-neutral-400">{t.date}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`text-right ${t.type === 'income' ? 'text-green-400' : t.type === 'charges_fixes' ? 'text-red-400' : 'text-orange-400'}`}>
                      <p className="font-bold">{t.type === 'income' ? '+' : '-'}{formatCFA(t.amount)}</p>
                    </div>
                    <button
                      onClick={() => deleteTransaction(t.id)}
                      className="text-neutral-500 hover:text-red-400 transition p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Modal - Add Transaction */}
      {showChargesModal && (
        <div className="fixed inset-0 bg-black/60 flex items-end z-50 safe-area-inset-bottom">
          <div className="w-full bg-neutral-900 border-t border-amber-700/30 rounded-t-lg max-h-[80vh] overflow-auto">
            <div className="p-4 border-b border-amber-700/30 flex justify-between items-center sticky top-0 bg-black/40 backdrop-blur">
              <h3 className="font-serif font-bold text-amber-100">Ajouter une transaction</h3>
              <button
                onClick={() => setShowChargesModal(false)}
                className="text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div>
                <label className="text-xs text-neutral-400 uppercase">Type</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button className="bg-green-700/40 border border-green-600/60 rounded p-2 text-sm text-green-100 font-medium">
                    Revenu
                  </button>
                  <button className="bg-red-700/40 border border-red-600/60 rounded p-2 text-sm text-red-100 font-medium">
                    Dépense
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs text-neutral-400 uppercase">Montant (F CFA)</label>
                <input
                  type="number"
                  placeholder="0"
                  className="w-full bg-black/40 border border-amber-700/40 rounded p-3 text-white mt-1"
                  id="amount"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-400 uppercase">Description</label>
                <input
                  type="text"
                  placeholder="Ex: Achat carburant"
                  className="w-full bg-black/40 border border-amber-700/40 rounded p-3 text-white mt-1"
                  id="label"
                />
              </div>

              <button
                onClick={() => {
                  const amount = parseFloat(document.getElementById('amount').value);
                  const label = document.getElementById('label').value;
                  if (amount && label) {
                    addTransaction('expense', amount, label);
                    setShowChargesModal(false);
                  }
                }}
                className="w-full bg-amber-600 hover:bg-amber-500 rounded p-3 font-bold text-neutral-900 transition mt-4"
              >
                Ajouter
              </button>
            </div>

            <div className="p-4 bg-black/20 border-t border-amber-700/30">
              <p className="text-xs text-neutral-400 mb-3">Charges fixes prédéfinies:</p>
              <div className="space-y-2 max-h-48 overflow-auto">
                {CHARGES_FIXES.map(charge => (
                  <button
                    key={charge.id}
                    onClick={() => {
                      addTransaction('expense', charge.amount, charge.name);
                      setShowChargesModal(false);
                    }}
                    className="w-full text-left bg-black/40 hover:bg-black/60 border border-amber-700/30 rounded p-2 text-xs transition"
                  >
                    <div className="flex justify-between">
                      <span className="text-amber-100">{charge.name}</span>
                      <span className="text-amber-300">{formatCFA(charge.amount)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetApp;

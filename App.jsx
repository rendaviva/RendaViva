import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  TrendingUp,
  Wallet,
  Calendar,
  PieChart,
  Plus,
  Download,
  Upload,
  RefreshCw,
  DollarSign,
  CheckCircle2,
  Clock,
  Sparkles,
  Trash2,
  ArrowUpRight,
  Calculator,
  Filter,
  X,
  FileText,
  Target,
  Copy,
  Check,
  Key
} from 'lucide-react';

const ASSET_CATEGORIES = [
  'FIIs',
  'Ações BR',
  'Stocks',
  'REITs',
  'ETF Exterior',
  'Cripto',
  'Tesouro Direto',
  'CDB',
  'LCI / LCA',
  'Time Deposit'
];

const FIXED_INCOME_CATEGORIES = ['Tesouro Direto', 'CDB', 'LCI / LCA', 'Time Deposit'];

const CATEGORY_COLORS = {
  'FIIs': { bg: 'bg-[#FF6B00]', hex: '#FF6B00' },
  'Ações BR': { bg: 'bg-emerald-500', hex: '#10B981' },
  'Stocks': { bg: 'bg-blue-500', hex: '#3B82F6' },
  'REITs': { bg: 'bg-sky-400', hex: '#38BDF8' },
  'ETF Exterior': { bg: 'bg-amber-400', hex: '#FBBF24' },
  'ETFs': { bg: 'bg-amber-400', hex: '#FBBF24' },
  'Cripto': { bg: 'bg-purple-500', hex: '#A855F7' },
  'Tesouro Direto': { bg: 'bg-teal-400', hex: '#2DD4BF' },
  'CDB': { bg: 'bg-indigo-400', hex: '#818CF8' },
  'LCI / LCA': { bg: 'bg-lime-400', hex: '#A3E635' },
  'Time Deposit': { bg: 'bg-rose-400', hex: '#FB7185' }
};

const INITIAL_ASSETS = [
  { id: 1, ticker: 'MXRF11', name: 'Maxi Renda FII', category: 'FIIs', currency: 'BRL', qty: 320, avgPrice: 9.85, currentPrice: 10.12, lastDiv: 0.10, payDay: 14 },
  { id: 2, ticker: 'HGLG11', name: 'CSHG Logística FII', category: 'FIIs', currency: 'BRL', qty: 25, avgPrice: 158.40, currentPrice: 162.90, lastDiv: 1.10, payDay: 14 },
  { id: 3, ticker: 'BBAS3', name: 'Banco do Brasil ON', category: 'Ações BR', currency: 'BRL', qty: 180, avgPrice: 25.10, currentPrice: 28.45, lastDiv: 0.24, payDay: 21 },
  { id: 4, ticker: 'AAPL', name: 'Apple Inc.', category: 'Stocks', currency: 'USD', qty: 10, avgPrice: 185.00, currentPrice: 228.50, lastDiv: 0.25, payDay: 15 },
  { id: 5, ticker: 'O', name: 'Realty Income Corp', category: 'REITs', currency: 'USD', qty: 22, avgPrice: 54.20, currentPrice: 58.10, lastDiv: 0.263, payDay: 15 },
  { id: 6, ticker: 'SCHD', name: 'Schwab US Dividend Equity', category: 'ETF Exterior', currency: 'USD', qty: 18, avgPrice: 76.50, currentPrice: 83.40, lastDiv: 0.25, payDay: 25 },
  { id: 7, ticker: 'BTC', name: 'Bitcoin', category: 'Cripto', currency: 'USD', qty: 0.04, avgPrice: 62000.00, currentPrice: 94500.00, lastDiv: 0, payDay: 1 },
  { id: 8, ticker: 'TESOURO SELIC', name: 'Tesouro Selic 2029', category: 'Tesouro Direto', currency: 'BRL', qty: 1, avgPrice: 5000.00, currentPrice: 5420.00, lastDiv: 45.00, payDay: 1 },
  { id: 9, ticker: 'CDB 110% CDI', name: 'CDB Liquidez Diária', category: 'CDB', currency: 'BRL', qty: 1, avgPrice: 3000.00, currentPrice: 3210.00, lastDiv: 28.50, payDay: 1 },
  { id: 10, ticker: 'LCA BANCO', name: 'LCA Isenta IR 94% CDI', category: 'LCI / LCA', currency: 'BRL', qty: 1, avgPrice: 4000.00, currentPrice: 4280.00, lastDiv: 34.00, payDay: 1 },
  { id: 11, ticker: 'TIME DEPOSIT', name: 'Time Deposit USD 5.1% a.a.', category: 'Time Deposit', currency: 'USD', qty: 1, avgPrice: 1000.00, currentPrice: 1042.00, lastDiv: 4.25, payDay: 1 },
];

const INITIAL_DIVIDENDS = [
  { id: 101, ticker: 'MXRF11', category: 'FIIs', currency: 'BRL', date: '2026-11-14', amount: 32.00, status: 'Recebido', type: 'Rendimento' },
  { id: 102, ticker: 'HGLG11', category: 'FIIs', currency: 'BRL', date: '2026-11-14', amount: 27.50, status: 'Recebido', type: 'Rendimento' },
  { id: 103, ticker: 'O', category: 'REITs', currency: 'USD', date: '2026-11-15', amount: 5.79, status: 'Recebido', type: 'Dividendo' },
  { id: 104, ticker: 'BBAS3', category: 'Ações BR', currency: 'BRL', date: '2026-11-21', amount: 43.20, status: 'Recebido', type: 'JCP' },
  { id: 105, ticker: 'SCHD', category: 'ETF Exterior', currency: 'USD', date: '2026-11-25', amount: 4.50, status: 'Recebido', type: 'Dividendo' },
  { id: 106, ticker: 'CDB 110% CDI', category: 'CDB', currency: 'BRL', date: '2026-11-30', amount: 28.50, status: 'Recebido', type: 'Juros Renda Fixa' },
  { id: 107, ticker: 'MXRF11', category: 'FIIs', currency: 'BRL', date: '2026-12-14', amount: 32.00, status: 'Provisionado', type: 'Rendimento' },
  { id: 108, ticker: 'HGLG11', category: 'FIIs', currency: 'BRL', date: '2026-12-14', amount: 27.50, status: 'Provisionado', type: 'Rendimento' },
  { id: 109, ticker: 'O', category: 'REITs', currency: 'USD', date: '2026-12-15', amount: 5.79, status: 'Provisionado', type: 'Dividendo' },
  { id: 110, ticker: 'BBAS3', category: 'Ações BR', currency: 'BRL', date: '2026-12-21', amount: 43.20, status: 'Provisionado', type: 'JCP' },
];

const HISTORICAL_MONTHS = [
  { month: 'Jan', recebido: 182.40, provisionado: 0 },
  { month: 'Fev', recebido: 194.80, provisionado: 0 },
  { month: 'Mar', recebido: 218.20, provisionado: 0 },
  { month: 'Abr', recebido: 201.50, provisionado: 0 },
  { month: 'Mai', recebido: 209.90, provisionado: 0 },
  { month: 'Jun', recebido: 238.40, provisionado: 0 },
  { month: 'Jul', recebido: 222.10, provisionado: 0 },
  { month: 'Ago', recebido: 231.30, provisionado: 0 },
  { month: 'Set', recebido: 254.70, provisionado: 0 },
  { month: 'Out', recebido: 246.20, provisionado: 0 },
];

function RendaVivaLogo() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF6B00] to-[#FF944D] p-[1px] shadow-lg shadow-[#FF6B00]/20 shrink-0">
        <div className="w-full h-full bg-[#161920] rounded-[11px] flex items-center justify-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 18H20" stroke="#3F4654" strokeWidth="2" strokeLinecap="round" />
            <path d="M6 15L10 11L13.5 13.5L19 7" stroke="#FF6B00" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M19 7C19 7 19.5 10.5 16.5 11.5C15.2 11.9 14.5 11.2 14.5 11.2C14.5 11.2 14.8 8.2 19 7Z" fill="#10B981" />
            <circle cx="19" cy="7" r="1.5" fill="#FF6B00" />
          </svg>
        </div>
      </div>
      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-xl font-bold tracking-tight text-white">
            Renda<span className="text-[#FF6B00]">Viva</span>
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/30">
            Pro
          </span>
        </div>
        <p className="text-xs text-zinc-400">Seu patrimônio gerando renda</p>
      </div>
    </div>
  );
}

function AllocationPieChart({ entries, totalBRL, formatBRL }) {
  const [hoveredCat, setHoveredCat] = useState(null);

  const slices = useMemo(() => {
    if (totalBRL <= 0) return [];
    let cumulativePct = 0;
    return entries
      .filter(([, val]) => val > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, val]) => {
        const pct = (val / totalBRL) * 100;
        const startPct = cumulativePct;
        cumulativePct += pct;
        const colorHex = CATEGORY_COLORS[cat]?.hex || '#FF6B00';
        return { cat, val, pct, startPct, colorHex };
      });
  }, [entries, totalBRL]);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const activeSlice = slices.find((s) => s.cat === hoveredCat) || slices[0];

  if (slices.length === 0) return null;

  return (
    <div className="flex flex-col items-center mb-5">
      <div className="relative w-44 h-44 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 144 144">
          <circle
            cx="72"
            cy="72"
            r={radius}
            fill="transparent"
            stroke="#27272A"
            strokeWidth="18"
          />
          {slices.map((slice) => {
            const dashLength = (slice.pct / 100) * circumference;
            const dashOffset = -((slice.startPct / 100) * circumference);
            const isHovered = hoveredCat === slice.cat;
            return (
              <circle
                key={slice.cat}
                cx="72"
                cy="72"
                r={radius}
                fill="transparent"
                stroke={slice.colorHex}
                strokeWidth={isHovered ? '22' : '18'}
                strokeDasharray={`${Math.max(0, dashLength - 1.5)} ${circumference}`}
                strokeDashoffset={dashOffset}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredCat(slice.cat)}
                onMouseLeave={() => setHoveredCat(null)}
                onClick={() => setHoveredCat(slice.cat)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
          <span className="text-[10px] font-medium text-zinc-400 truncate max-w-[96px]">
            {activeSlice?.cat}
          </span>
          <span className="text-base font-bold text-white">
            {activeSlice ? `${activeSlice.pct.toFixed(1)}%` : '0%'}
          </span>
          <span className="text-[10px] text-zinc-400 truncate max-w-[96px]">
            {activeSlice ? formatBRL(activeSlice.val) : ''}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [usdRate, setUsdRate] = useState(() => {
    const saved = localStorage.getItem('rendaviva_usd');
    return saved ? parseFloat(saved) : 5.75;
  });

  const [monthlyGoal, setMonthlyGoal] = useState(() => {
    const saved = localStorage.getItem('rendaviva_goal');
    return saved ? parseFloat(saved) : 1000;
  });
  const [editingGoal, setEditingGoal] = useState(false);

  const [brapiToken, setBrapiToken] = useState(() => localStorage.getItem('rendaviva_brapi_token') || '');
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [isSyncingQuotes, setIsSyncingQuotes] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  const [assets, setAssets] = useState(() => {
    const saved = localStorage.getItem('rendaviva_assets');
    if (!saved) return INITIAL_ASSETS;
    const parsed = JSON.parse(saved);
    return parsed.map((a) => (a.category === 'ETFs' ? { ...a, category: 'ETF Exterior' } : a));
  });

  const [dividends, setDividends] = useState(() => {
    const saved = localStorage.getItem('rendaviva_dividends');
    if (!saved) return INITIAL_DIVIDENDS;
    const parsed = JSON.parse(saved);
    return parsed.map((d) => (d.category === 'ETFs' ? { ...d, category: 'ETF Exterior' } : d));
  });

  const [categoryFilter, setCategoryFilter] = useState('Todos');
  const [showAddAssetModal, setShowAddAssetModal] = useState(false);
  const [aporteAsset, setAporteAsset] = useState(null);
  const [aporteQty, setAporteQty] = useState('');
  const [aportePrice, setAportePrice] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const fileInputRef = useRef(null);

  const [newAsset, setNewAsset] = useState({
    ticker: '',
    name: '',
    category: 'FIIs',
    currency: 'BRL',
    qty: '',
    avgPrice: '',
    currentPrice: '',
    lastDiv: '',
    payDay: '15'
  });

  const [selectedSimTicker, setSelectedSimTicker] = useState('MXRF11');
  const [monthlyContribution, setMonthlyContribution] = useState(500);
  const [yearsSim, setYearsSim] = useState(10);

  useEffect(() => {
    localStorage.setItem('rendaviva_assets', JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem('rendaviva_dividends', JSON.stringify(dividends));
  }, [dividends]);

  useEffect(() => {
    localStorage.setItem('rendaviva_usd', String(usdRate));
  }, [usdRate]);

  useEffect(() => {
    localStorage.setItem('rendaviva_goal', String(monthlyGoal));
  }, [monthlyGoal]);

  useEffect(() => {
    localStorage.setItem('rendaviva_brapi_token', brapiToken);
  }, [brapiToken]);

  const handleCategoryChangeInModal = (cat) => {
    const isUSD = ['Stocks', 'REITs', 'ETF Exterior', 'Time Deposit'].includes(cat);
    const isFixed = FIXED_INCOME_CATEGORIES.includes(cat);
    setNewAsset((prev) => ({
      ...prev,
      category: cat,
      currency: isUSD ? 'USD' : 'BRL',
      qty: isFixed && !prev.qty ? '1' : prev.qty
    }));
  };

  // Atualizar cotações reais da B3 via Brapi API (apenas FIIs e Ações BR)
  const syncB3Quotes = async () => {
    const brAssets = assets.filter((a) => a.category === 'FIIs' || a.category === 'Ações BR');
    if (brAssets.length === 0) {
      setSyncMessage('Nenhuma Ação BR ou FII para atualizar.');
      setTimeout(() => setSyncMessage(''), 4000);
      return;
    }

    setIsSyncingQuotes(true);
    setSyncMessage('');
    let updatedCount = 0;

    try {
      const updatedMap = {};
      for (const asset of brAssets) {
        const tokenParam = brapiToken.trim() ? `?token=${encodeURIComponent(brapiToken.trim())}` : '';
        const res = await fetch(`https://brapi.dev/api/quote/${encodeURIComponent(asset.ticker)}${tokenParam}`);
        if (res.ok) {
          const data = await res.json();
          const quote = data?.results?.[0];
          if (quote && typeof quote.regularMarketPrice === 'number') {
            updatedMap[asset.ticker] = {
              price: quote.regularMarketPrice,
              name: quote.shortName || quote.longName || asset.name
            };
            updatedCount++;
          }
        }
      }

      if (updatedCount > 0) {
        setAssets((prev) =>
          prev.map((a) =>
            updatedMap[a.ticker]
              ? { ...a, currentPrice: updatedMap[a.ticker].price, name: updatedMap[a.ticker].name }
              : a
          )
        );
        setSyncMessage(`${updatedCount} ativo(s) da B3 atualizado(s)!`);
      } else {
        setSyncMessage('Não foi possível obter cotações agora. Configure seu token gratuito Brapi ou tente mais tarde.');
      }
    } catch {
      setSyncMessage('Erro de conexão ao buscar cotações da B3.');
    } finally {
      setIsSyncingQuotes(false);
      setTimeout(() => setSyncMessage(''), 5000);
    }
  };

  // Backup JSON
  const exportBackupJSON = () => {
    const payload = {
      app: 'RendaViva',
      exportedAt: new Date().toISOString(),
      usdRate,
      monthlyGoal,
      assets,
      dividends
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rendaviva_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportBackupJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (Array.isArray(parsed.assets)) setAssets(parsed.assets);
        if (Array.isArray(parsed.dividends)) setDividends(parsed.dividends);
        if (typeof parsed.usdRate === 'number') setUsdRate(parsed.usdRate);
        if (typeof parsed.monthlyGoal === 'number') setMonthlyGoal(parsed.monthlyGoal);
        setSyncMessage('Backup restaurado com sucesso!');
        setTimeout(() => setSyncMessage(''), 4000);
      } catch {
        setSyncMessage('Arquivo de backup inválido.');
        setTimeout(() => setSyncMessage(''), 4000);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const metrics = useMemo(() => {
    let totalInvestedBRL = 0;
    let totalMarketBRL = 0;
    let projectedMonthlyBRL = 0;
    let totalBRLOnly = 0;
    let totalUSDInBRL = 0;

    const byCategory = {};

    assets.forEach((a) => {
      const mult = a.currency === 'USD' ? usdRate : 1;
      const invested = a.qty * a.avgPrice * mult;
      const market = a.qty * a.currentPrice * mult;
      const monthlyDiv = a.qty * a.lastDiv * mult;

      totalInvestedBRL += invested;
      totalMarketBRL += market;
      projectedMonthlyBRL += monthlyDiv;

      if (a.currency === 'USD') {
        totalUSDInBRL += market;
      } else {
        totalBRLOnly += market;
      }

      byCategory[a.category] = (byCategory[a.category] || 0) + market;
    });

    const gainBRL = totalMarketBRL - totalInvestedBRL;
    const gainPct = totalInvestedBRL > 0 ? (gainBRL / totalInvestedBRL) * 100 : 0;
    const portfolioYoC = totalInvestedBRL > 0 ? ((projectedMonthlyBRL * 12) / totalInvestedBRL) * 100 : 0;
    const portfolioDY = totalMarketBRL > 0 ? ((projectedMonthlyBRL * 12) / totalMarketBRL) * 100 : 0;

    const receivedCurrentMonth = dividends
      .filter((d) => d.date.startsWith('2026-12') && d.status === 'Recebido')
      .reduce((acc, d) => acc + d.amount * (d.currency === 'USD' ? usdRate : 1), 0);

    const provisionedCurrentMonth = dividends
      .filter((d) => d.date.startsWith('2026-12') && d.status === 'Provisionado')
      .reduce((acc, d) => acc + d.amount * (d.currency === 'USD' ? usdRate : 1), 0);

    const novTotal = dividends
      .filter((d) => d.date.startsWith('2026-11'))
      .reduce((acc, d) => acc + d.amount * (d.currency === 'USD' ? usdRate : 1), 0);

    // Consolidação Imposto de Renda
    const irExemptBRL = dividends
      .filter((d) => d.currency === 'BRL' && (d.category === 'FIIs' || d.category === 'Ações BR' || d.category === 'LCI / LCA') && d.type !== 'JCP' && d.status === 'Recebido')
      .reduce((acc, d) => acc + d.amount, 0);

    const irExclusiveBRL = dividends
      .filter((d) => d.currency === 'BRL' && (d.type === 'JCP' || d.category === 'CDB' || d.category === 'Tesouro Direto') && d.status === 'Recebido')
      .reduce((acc, d) => acc + d.amount, 0);

    const irForeignBRL = dividends
      .filter((d) => d.currency === 'USD' && d.status === 'Recebido')
      .reduce((acc, d) => acc + d.amount * usdRate, 0);

    return {
      totalInvestedBRL,
      totalMarketBRL,
      projectedMonthlyBRL,
      gainBRL,
      gainPct,
      portfolioYoC,
      portfolioDY,
      totalBRLOnly,
      totalUSDInBRL,
      byCategory,
      receivedCurrentMonth,
      provisionedCurrentMonth,
      novTotal,
      irExemptBRL,
      irExclusiveBRL,
      irForeignBRL
    };
  }, [assets, dividends, usdRate]);

  const chartData = useMemo(() => {
    return [
      ...HISTORICAL_MONTHS,
      { month: 'Nov', recebido: Number(metrics.novTotal.toFixed(2)), provisionado: 0 },
      {
        month: 'Dez',
        recebido: Number(metrics.receivedCurrentMonth.toFixed(2)),
        provisionado: Number(metrics.provisionedCurrentMonth.toFixed(2))
      }
    ];
  }, [metrics]);

  const maxChartVal = useMemo(() => {
    return Math.max(...chartData.map((m) => m.recebido + m.provisionado), 200);
  }, [chartData]);

  const handleAddAsset = (e) => {
    e.preventDefault();
    if (!newAsset.ticker || !newAsset.qty || !newAsset.avgPrice) return;
    const created = {
      id: Date.now(),
      ticker: newAsset.ticker.toUpperCase().trim(),
      name: newAsset.name.trim() || newAsset.ticker.toUpperCase().trim(),
      category: newAsset.category,
      currency: newAsset.currency,
      qty: Number(newAsset.qty),
      avgPrice: Number(newAsset.avgPrice),
      currentPrice: Number(newAsset.currentPrice || newAsset.avgPrice),
      lastDiv: Number(newAsset.lastDiv || 0),
      payDay: Number(newAsset.payDay || 15)
    };
    setAssets((prev) => [...prev, created]);
    setNewAsset({
      ticker: '',
      name: '',
      category: 'FIIs',
      currency: 'BRL',
      qty: '',
      avgPrice: '',
      currentPrice: '',
      lastDiv: '',
      payDay: '15'
    });
    setShowAddAssetModal(false);
  };

  const handleConfirmAporte = (e) => {
    e.preventDefault();
    const q = Number(aporteQty);
    const p = Number(aportePrice);
    if (!aporteAsset || q <= 0 || p <= 0) return;

    setAssets((prev) =>
      prev.map((a) => {
        if (a.id !== aporteAsset.id) return a;
        if (FIXED_INCOME_CATEGORIES.includes(a.category)) {
          return {
            ...a,
            avgPrice: Number((a.avgPrice + q * p).toFixed(2)),
            currentPrice: Number((a.currentPrice + q * p).toFixed(2))
          };
        }
        const totalOld = a.qty * a.avgPrice;
        const totalNew = q * p;
        const newQty = a.qty + q;
        const newAvg = (totalOld + totalNew) / newQty;
        return {
          ...a,
          qty: newQty,
          avgPrice: Number(newAvg.toFixed(4)),
          currentPrice: p
        };
      })
    );
    setAporteAsset(null);
    setAporteQty('');
    setAportePrice('');
  };

  const toggleDividendStatus = (id) => {
    setDividends((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: d.status === 'Recebido' ? 'Provisionado' : 'Recebido' } : d
      )
    );
  };

  const generateMonthlyDividends = () => {
    const today = new Date();
    const ym = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    const generated = assets
      .filter((a) => a.lastDiv > 0)
      .map((a, idx) => ({
        id: Date.now() + idx,
        ticker: a.ticker,
        category: a.category,
        currency: a.currency,
        date: `${ym}-${String(a.payDay).padStart(2, '0')}`,
        amount: Number((a.qty * a.lastDiv).toFixed(2)),
        status: 'Provisionado',
        type: FIXED_INCOME_CATEGORIES.includes(a.category)
          ? 'Juros Renda Fixa'
          : a.category === 'FIIs'
          ? 'Rendimento'
          : 'Dividendo'
      }));
    setDividends((prev) => [...generated, ...prev]);
  };

  const exportCSV = () => {
    const headers = ['Ticker,Nome,Classe,Moeda,Quantidade,Preco_Medio,Cotacao_Atual,Ultimo_Provento,YoC_Anual_%'];
    const rows = assets.map((a) => {
      const yoc = a.avgPrice > 0 ? (((a.lastDiv * 12) / a.avgPrice) * 100).toFixed(2) : '0.00';
      return `${a.ticker},"${a.name}",${a.category},${a.currency},${a.qty},${a.avgPrice.toFixed(2)},${a.currentPrice.toFixed(2)},${a.lastDiv.toFixed(4)},${yoc}`;
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rendaviva_carteira_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyIRText = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const resetDemoData = () => {
    setAssets(INITIAL_ASSETS);
    setDividends(INITIAL_DIVIDENDS);
    setUsdRate(5.75);
    setMonthlyGoal(1000);
  };

  const filteredAssets = categoryFilter === 'Todos'
    ? assets
    : assets.filter((a) => a.category === categoryFilter);

  // Simulador Magic Number & Bola de Neve
  const simAsset = assets.find((a) => a.ticker === selectedSimTicker) || assets[0];
  const magicNumber = simAsset && simAsset.lastDiv > 0
    ? Math.ceil(simAsset.currentPrice / simAsset.lastDiv)
    : 0;
  const magicInvestment = simAsset ? magicNumber * simAsset.currentPrice : 0;

  const snowballProjection = useMemo(() => {
    if (!simAsset || simAsset.currentPrice <= 0) return [];
    const monthlyYieldRate = simAsset.lastDiv / simAsset.currentPrice;
    let shares = simAsset.qty;
    const points = [];

    for (let y = 1; y <= yearsSim; y++) {
      for (let m = 1; m <= 12; m++) {
        const divEarned = shares * simAsset.lastDiv;
        const totalToBuy = monthlyContribution + divEarned;
        shares += totalToBuy / simAsset.currentPrice;
      }
      points.push({
        year: `Ano ${y}`,
        shares: Number(shares.toFixed(shares < 10 ? 4 : 0)),
        monthlyIncome: shares * simAsset.lastDiv,
        patrimony: shares * simAsset.currentPrice,
        yieldRate: monthlyYieldRate
      });
    }
    return points;
  }, [simAsset, monthlyContribution, yearsSim]);

  const formatBRL = (val) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const formatCurrency = (val, curr) =>
    val.toLocaleString(curr === 'USD' ? 'en-US' : 'pt-BR', {
      style: 'currency',
      currency: curr
    });

  const getIRGroupLabel = (cat) => {
    switch (cat) {
      case 'FIIs':
        return 'Grupo 07 - Código 03 (FII)';
      case 'Ações BR':
        return 'Grupo 03 - Código 01 (Ações)';
      case 'Stocks':
        return 'Grupo 03 - Código 01 (Stocks Exterior)';
      case 'REITs':
      case 'ETF Exterior':
        return 'Grupo 07 - Código 09 (Fundos/ETFs Exterior)';
      case 'Cripto':
        return 'Grupo 08 - Código 01/02 (Criptoativos)';
      case 'Tesouro Direto':
      case 'CDB':
        return 'Grupo 04 - Código 02 (Títulos Públicos e Privados)';
      case 'LCI / LCA':
        return 'Grupo 04 - Código 03 (LCI / LCA Isentos)';
      case 'Time Deposit':
        return 'Grupo 04 - Código 02 (Aplicação Exterior)';
      default:
        return 'Grupo 04 - Código 99 (Outros Bens)';
    }
  };

  const goalProgress = monthlyGoal > 0 ? Math.min(100, (metrics.projectedMonthlyBRL / monthlyGoal) * 100) : 0;
  const isFixedSelectedInModal = FIXED_INCOME_CATEGORIES.includes(newAsset.category);

  return (
    <div className="min-h-screen bg-[#0F1115] text-zinc-100 font-sans selection:bg-[#FF6B00] selection:text-white flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#0F1115]/95 backdrop-blur-md border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <RendaVivaLogo />

          {/* Ações Rápidas: Cotações B3, Backup & Câmbio */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={syncB3Quotes}
              disabled={isSyncingQuotes}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FF6B00]/15 hover:bg-[#FF6B00]/25 border border-[#FF6B00]/40 text-xs font-semibold text-[#FF6B00] transition-colors cursor-pointer disabled:opacity-50"
              title="Atualizar cotações da B3 via Brapi"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingQuotes ? 'animate-spin' : ''}`} />
              <span>{isSyncingQuotes ? 'Atualizando...' : 'Cotações B3'}</span>
            </button>

            <button
              onClick={() => setShowTokenModal(true)}
              className="p-1.5 rounded-xl bg-[#161920] border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
              title="Configurar Token Brapi"
            >
              <Key className="w-4 h-4" />
            </button>

            <button
              onClick={exportBackupJSON}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#161920] border border-zinc-800 text-xs text-zinc-300 hover:text-white cursor-pointer"
              title="Exportar Backup JSON"
            >
              <Download className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span className="hidden sm:inline">Backup</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#161920] border border-zinc-800 text-xs text-zinc-300 hover:text-white cursor-pointer"
              title="Restaurar Backup JSON"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Restaurar</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportBackupJSON}
              className="hidden"
            />

            <div className="flex items-center gap-1.5 bg-[#161920] px-2.5 py-1.5 rounded-xl border border-zinc-800">
              <DollarSign className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span className="text-[11px] text-zinc-400">USD:</span>
              <input
                type="number"
                step="0.01"
                value={usdRate}
                onChange={(e) => setUsdRate(Math.max(0.1, Number(e.target.value)))}
                className="w-14 bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 text-xs font-semibold text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>
        </div>

        {/* Navigation Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3">
          <nav className="flex items-center gap-1.5 bg-[#161920] p-1 rounded-xl border border-zinc-800/80 overflow-x-auto no-scrollbar">
            {[
              { id: 'overview', label: 'Visão Geral', icon: PieChart },
              { id: 'portfolio', label: 'Carteira', icon: Wallet },
              { id: 'dividends', label: 'Proventos', icon: Calendar },
              { id: 'simulator', label: 'Simulador', icon: Calculator },
              { id: 'irpf', label: 'Imposto de Renda', icon: FileText }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Banner de feedback */}
      {syncMessage && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-4">
          <div className="bg-[#161920] border border-[#FF6B00]/40 text-zinc-100 text-xs px-4 py-2.5 rounded-xl flex items-center justify-between">
            <span>{syncMessage}</span>
            <button onClick={() => setSyncMessage('')} className="text-zinc-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1">
        {/* TAB 1: VISÃO GERAL */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Barra de Meta de Renda Passiva Mensal */}
            <div className="bg-gradient-to-r from-[#161920] via-[#191d26] to-[#161920] border border-zinc-800/90 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#FF6B00]" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Meta de Renda Passiva Mensal
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-emerald-400 font-bold">{formatBRL(metrics.projectedMonthlyBRL)}</span>
                  <span className="text-zinc-500">/</span>
                  {editingGoal ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={monthlyGoal}
                        onChange={(e) => setMonthlyGoal(Math.max(1, Number(e.target.value)))}
                        className="w-24 bg-zinc-900 border border-[#FF6B00] rounded px-2 py-0.5 text-xs text-white"
                      />
                      <button
                        onClick={() => setEditingGoal(false)}
                        className="px-2 py-0.5 bg-[#FF6B00] text-white rounded text-[11px] font-semibold cursor-pointer"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setEditingGoal(true)}
                      className="text-zinc-200 font-semibold underline decoration-dotted hover:text-[#FF6B00] cursor-pointer"
                    >
                      {formatBRL(monthlyGoal)}
                    </button>
                  )}
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-[#FF6B00]/15 text-[#FF6B00] font-bold">
                    {goalProgress.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="w-full h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                <div
                  style={{ width: `${goalProgress}%` }}
                  className="h-full bg-gradient-to-r from-[#FF6B00] to-emerald-400 transition-all duration-500 rounded-full"
                />
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                <div className="flex items-center justify-between text-zinc-400 text-xs font-medium mb-2">
                  <span>PATRIMÔNIO CONSOLIDADO</span>
                  <Wallet className="w-4 h-4 text-[#FF6B00]" />
                </div>
                <div className="text-2xl font-bold text-white">{formatBRL(metrics.totalMarketBRL)}</div>
                <div className="mt-2 flex items-center gap-1.5 text-xs">
                  <span className={`inline-flex items-center font-semibold ${metrics.gainBRL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    {metrics.gainPct >= 0 ? '+' : ''}{metrics.gainPct.toFixed(2)}%
                  </span>
                  <span className="text-zinc-500">({formatBRL(metrics.gainBRL)})</span>
                </div>
              </div>

              <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                <div className="flex items-center justify-between text-zinc-400 text-xs font-medium mb-2">
                  <span>RENDA PASSIVA MENSAL (EST.)</span>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold text-emerald-400">{formatBRL(metrics.projectedMonthlyBRL)}</div>
                <div className="mt-2 text-xs text-zinc-400">
                  Projeção anual: <span className="text-zinc-200 font-medium">{formatBRL(metrics.projectedMonthlyBRL * 12)}</span>
                </div>
              </div>

              <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                <div className="flex items-center justify-between text-zinc-400 text-xs font-medium mb-2">
                  <span>YIELD ON COST (YoC)</span>
                  <Sparkles className="w-4 h-4 text-[#FF6B00]" />
                </div>
                <div className="text-2xl font-bold text-white">{metrics.portfolioYoC.toFixed(2)}% <span className="text-xs font-normal text-zinc-400">a.a.</span></div>
                <div className="mt-2 text-xs text-zinc-400">
                  DY de Mercado: <span className="text-zinc-200 font-medium">{metrics.portfolioDY.toFixed(2)}% a.a.</span>
                </div>
              </div>

              <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                <div className="flex items-center justify-between text-zinc-400 text-xs font-medium mb-2">
                  <span>PROVENTOS DO MÊS (DEZ)</span>
                  <Calendar className="w-4 h-4 text-[#FF6B00]" />
                </div>
                <div className="text-2xl font-bold text-white">
                  {formatBRL(metrics.receivedCurrentMonth + metrics.provisionedCurrentMonth)}
                </div>
                <div className="mt-2 flex items-center gap-3 text-xs">
                  <span className="text-emerald-400">Recebido: {formatBRL(metrics.receivedCurrentMonth)}</span>
                  <span className="text-[#FF6B00]">A receber: {formatBRL(metrics.provisionedCurrentMonth)}</span>
                </div>
              </div>
            </div>

            {/* Gráfico de Proventos + Alocação com Gráfico de Pizza */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-[#161920] border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                  <div>
                    <h2 className="text-base font-semibold text-white">Evolução de Proventos (12 Meses)</h2>
                    <p className="text-xs text-zinc-400">Valores consolidados em Real (R$)</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1.5 text-zinc-300">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Recebido
                    </span>
                    <span className="flex items-center gap-1.5 text-zinc-300">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#FF6B00] inline-block" /> Provisionado
                    </span>
                  </div>
                </div>

                <div className="h-72 flex items-end justify-between gap-1.5 sm:gap-2 pt-6 pb-2 px-1 border-b border-zinc-800">
                  {chartData.map((item) => {
                    const recH = (item.recebido / maxChartVal) * 210;
                    const provH = (item.provisionado / maxChartVal) * 210;
                    const total = item.recebido + item.provisionado;
                    return (
                      <div key={item.month} className="flex-1 flex flex-col items-center group relative">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-9 bg-zinc-900 border border-zinc-700 text-[11px] px-2 py-1 rounded shadow-lg whitespace-nowrap z-10 pointer-events-none">
                          {formatBRL(total)}
                        </div>
                        <div className="w-full max-w-[34px] flex flex-col justify-end rounded-t-md overflow-hidden">
                          {provH > 0 && (
                            <div
                              style={{ height: `${provH}px` }}
                              className="w-full bg-[#FF6B00] transition-all duration-300"
                            />
                          )}
                          {recH > 0 && (
                            <div
                              style={{ height: `${recH}px` }}
                              className="w-full bg-emerald-500 transition-all duration-300"
                            />
                          )}
                        </div>
                        <span className="text-[10px] sm:text-[11px] text-zinc-400 mt-2">{item.month}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between space-y-6">
                <div>
                  <h2 className="text-base font-semibold text-white mb-0.5">Alocação por Classe</h2>
                  <p className="text-xs text-zinc-400 mb-4">Toque ou passe o dedo no gráfico para detalhar</p>

                  {/* Gráfico de Pizza Interativo */}
                  <AllocationPieChart
                    entries={Object.entries(metrics.byCategory)}
                    totalBRL={metrics.totalMarketBRL}
                    formatBRL={formatBRL}
                  />

                  {/* Barras detalhadas */}
                  <div className="space-y-3">
                    {Object.entries(metrics.byCategory)
                      .sort((a, b) => b[1] - a[1])
                      .map(([cat, val]) => {
                        const pct = metrics.totalMarketBRL > 0 ? (val / metrics.totalMarketBRL) * 100 : 0;
                        const barClass = CATEGORY_COLORS[cat]?.bg || 'bg-[#FF6B00]';
                        return (
                          <div key={cat}>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="font-medium text-zinc-200 flex items-center gap-1.5">
                                <span className={`w-2 h-2 rounded-full ${barClass}`} />
                                {cat}
                              </span>
                              <span className="text-zinc-400">{pct.toFixed(1)}% ({formatBRL(val)})</span>
                            </div>
                            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${pct}%` }}
                                className={`h-full rounded-full ${barClass}`}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-800">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">Exposição Cambial</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-3">
                      <span className="text-[11px] text-zinc-400 block">Brasil (BRL)</span>
                      <span className="text-sm font-bold text-white">
                        {metrics.totalMarketBRL > 0 ? ((metrics.totalBRLOnly / metrics.totalMarketBRL) * 100).toFixed(1) : 0}%
                      </span>
                    </div>
                    <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-3">
                      <span className="text-[11px] text-zinc-400 block">Exterior (USD)</span>
                      <span className="text-sm font-bold text-[#FF6B00]">
                        {metrics.totalMarketBRL > 0 ? ((metrics.totalUSDInBRL / metrics.totalMarketBRL) * 100).toFixed(1) : 0}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MINHA CARTEIRA */}
        {activeTab === 'portfolio' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Filter className="w-4 h-4 text-zinc-400 mr-1" />
                {['Todos', ...ASSET_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-[#FF6B00] text-white'
                        : 'bg-[#161920] text-zinc-400 border border-zinc-800 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={exportCSV}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#161920] border border-zinc-800 text-xs font-medium text-zinc-200 hover:border-zinc-700 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#FF6B00]" />
                  Exportar CSV
                </button>
                <button
                  onClick={() => setShowAddAssetModal(true)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-semibold text-white shadow-lg shadow-[#FF6B00]/20 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Novo Ativo
                </button>
              </div>
            </div>

            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-400 bg-zinc-900/40">
                      <th className="py-3.5 px-4">Ativo</th>
                      <th className="py-3.5 px-4">Classe</th>
                      <th className="py-3.5 px-4 text-right">Qtd</th>
                      <th className="py-3.5 px-4 text-right">Preço / Aplicado</th>
                      <th className="py-3.5 px-4 text-right">Valor Atual</th>
                      <th className="py-3.5 px-4 text-right">Saldo Total</th>
                      <th className="py-3.5 px-4 text-right">YoC (Anual)</th>
                      <th className="py-3.5 px-4 text-right">Renda/Mês</th>
                      <th className="py-3.5 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 text-sm">
                    {filteredAssets.map((asset) => {
                      const total = asset.qty * asset.currentPrice;
                      const yoc = asset.avgPrice > 0 ? ((asset.lastDiv * 12) / asset.avgPrice) * 100 : 0;
                      const monthly = asset.qty * asset.lastDiv;
                      const gain = asset.avgPrice > 0 ? ((asset.currentPrice - asset.avgPrice) / asset.avgPrice) * 100 : 0;

                      return (
                        <tr key={asset.id} className="hover:bg-zinc-800/30 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{asset.ticker}</div>
                            <div className="text-xs text-zinc-400">{asset.name}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-800 text-zinc-300 whitespace-nowrap">
                              {asset.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right font-medium">{asset.qty}</td>
                          <td className="py-3.5 px-4 text-right text-zinc-300">
                            {formatCurrency(asset.avgPrice, asset.currency)}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="text-zinc-200">{formatCurrency(asset.currentPrice, asset.currency)}</div>
                            <div className={`text-[11px] ${gain >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {gain >= 0 ? '+' : ''}{gain.toFixed(1)}%
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right font-semibold text-white">
                            {formatCurrency(total, asset.currency)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-semibold text-[#FF6B00]">
                            {yoc.toFixed(2)}%
                          </td>
                          <td className="py-3.5 px-4 text-right font-semibold text-emerald-400">
                            {formatCurrency(monthly, asset.currency)}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => {
                                  setAporteAsset(asset);
                                  setAporteQty(FIXED_INCOME_CATEGORIES.includes(asset.category) ? '1' : '');
                                  setAportePrice(FIXED_INCOME_CATEGORIES.includes(asset.category) ? '' : String(asset.currentPrice));
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#FF6B00]/15 text-[#FF6B00] hover:bg-[#FF6B00] hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                              >
                                + Aporte
                              </button>
                              <button
                                onClick={() => setAssets((prev) => prev.filter((item) => item.id !== asset.id))}
                                className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition-colors cursor-pointer"
                                title="Remover ativo"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={resetDemoData}
                className="text-xs text-zinc-500 hover:text-zinc-300 underline cursor-pointer"
              >
                Restaurar carteira de exemplo
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: PROVENTOS & AGENDA */}
        {activeTab === 'dividends' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
              <div>
                <h2 className="text-base font-semibold text-white">Agenda & Histórico de Pagamentos</h2>
                <p className="text-xs text-zinc-400">Toque no status para alternar entre Provisionado e Recebido</p>
              </div>
              <button
                onClick={generateMonthlyDividends}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-semibold text-white shadow-lg shadow-[#FF6B00]/20 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Gerar Proventos do Mês
              </button>
            </div>

            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-400 bg-zinc-900/40">
                      <th className="py-3.5 px-4">Data Com / Pagto</th>
                      <th className="py-3.5 px-4">Ativo</th>
                      <th className="py-3.5 px-4">Tipo</th>
                      <th className="py-3.5 px-4 text-right">Valor Líquido</th>
                      <th className="py-3.5 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 text-sm">
                    {dividends.map((div) => (
                      <tr key={div.id} className="hover:bg-zinc-800/30 transition-colors">
                        <td className="py-3.5 px-4 text-zinc-300 font-mono text-xs">{div.date}</td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-white">{div.ticker}</span>
                          <span className="ml-2 text-xs text-zinc-500">{div.category}</span>
                        </td>
                        <td className="py-3.5 px-4 text-zinc-400 text-xs">{div.type}</td>
                        <td className="py-3.5 px-4 text-right font-semibold text-white">
                          {formatCurrency(div.amount, div.currency)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => toggleDividendStatus(div.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                              div.status === 'Recebido'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                : 'bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/30'
                            }`}
                          >
                            {div.status === 'Recebido' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                            {div.status}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SIMULADOR DE RENDA */}
        {activeTab === 'simulator' && simAsset && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white">Efeito Bola de Neve</h2>
                <p className="text-xs text-zinc-400">Simule o reinvestimento automático de rendimentos</p>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Ativo Base da Simulação</label>
                <select
                  value={selectedSimTicker}
                  onChange={(e) => setSelectedSimTicker(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.ticker}>
                      {a.ticker} — {a.category} ({formatCurrency(a.lastDiv, a.currency)}/mês)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Aporte Mensal Extra ({simAsset.currency})
                </label>
                <input
                  type="number"
                  value={monthlyContribution}
                  onChange={(e) => setMonthlyContribution(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-zinc-400">Horizonte de Tempo</span>
                  <span className="font-semibold text-[#FF6B00]">{yearsSim} anos</span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="25"
                  value={yearsSim}
                  onChange={(e) => setYearsSim(Number(e.target.value))}
                  className="w-full accent-[#FF6B00] cursor-pointer"
                />
              </div>

              <div className="bg-gradient-to-br from-[#FF6B00]/20 to-zinc-900 border border-[#FF6B00]/40 rounded-xl p-4">
                <div className="flex items-center gap-2 text-[#FF6B00] text-xs font-bold uppercase tracking-wider mb-1">
                  <Sparkles className="w-4 h-4" />
                  Número Mágico ({simAsset.ticker})
                </div>
                <div className="text-2xl font-bold text-white">
                  {magicNumber} <span className="text-sm font-normal text-zinc-300">cotas/unidades</span>
                </div>
                <p className="text-xs text-zinc-300 mt-1.5">
                  {magicNumber > 0 ? (
                    <>
                      Com <strong>{magicNumber}</strong> unidades ({formatCurrency(magicInvestment, simAsset.currency)}), os rendimentos mensais compram <strong>1 nova unidade sozinhos</strong> todo mês.
                    </>
                  ) : (
                    <>Cadastre um rendimento mensal para este ativo para calcular o Número Mágico.</>
                  )}
                </p>
                {magicNumber > 0 && (
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] text-zinc-300 mb-1">
                      <span>Seu progresso atual ({simAsset.qty})</span>
                      <span>{Math.min(100, (simAsset.qty / magicNumber) * 100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${Math.min(100, (simAsset.qty / magicNumber) * 100)}%` }}
                        className="h-full bg-[#FF6B00]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-2 bg-[#161920] border border-zinc-800/80 rounded-2xl p-6">
              <h3 className="text-base font-semibold text-white mb-1">Projeção de Crescimento Composto</h3>
              <p className="text-xs text-zinc-400 mb-4">
                Considerando valor unitário de {formatCurrency(simAsset.currentPrice, simAsset.currency)} e rendimento mensal de {formatCurrency(simAsset.lastDiv, simAsset.currency)}
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-400">
                      <th className="py-3 px-3">Período</th>
                      <th className="py-3 px-3 text-right">Unidades Acumuladas</th>
                      <th className="py-3 px-3 text-right">Patrimônio no Ativo</th>
                      <th className="py-3 px-3 text-right">Renda Mensal Gerada</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 text-sm">
                    {snowballProjection.map((row) => (
                      <tr key={row.year} className="hover:bg-zinc-800/30">
                        <td className="py-3 px-3 font-medium text-zinc-200">{row.year}</td>
                        <td className="py-3 px-3 text-right text-zinc-300">
                          {row.shares.toLocaleString('pt-BR')}
                          {row.shares >= magicNumber && magicNumber > 0 && (
                            <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-[#FF6B00]/20 text-[#FF6B00] font-semibold">
                              Bola de Neve
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-white">
                          {formatCurrency(row.patrimony, simAsset.currency)}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-emerald-400">
                          {formatCurrency(row.monthlyIncome, simAsset.currency)}/mês
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: IMPOSTO DE RENDA (IRPF) */}
        {activeTab === 'irpf' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                <span className="text-xs text-zinc-400 block mb-1">RENDIMENTOS ISENTOS (DIVIDENDOS / FIIs / LCI-LCA)</span>
                <span className="text-2xl font-bold text-emerald-400">{formatBRL(metrics.irExemptBRL)}</span>
                <span className="text-[11px] text-zinc-500 block mt-1">Ficha: Rendimentos Isentos e Não Tributáveis</span>
              </div>

              <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                <span className="text-xs text-zinc-400 block mb-1">TRIBUTAÇÃO EXCLUSIVA (JCP / CDB / TESOURO)</span>
                <span className="text-2xl font-bold text-[#FF6B00]">{formatBRL(metrics.irExclusiveBRL)}</span>
                <span className="text-[11px] text-zinc-500 block mt-1">Ficha: Rendimentos Sujeitos à Tributação Exclusiva</span>
              </div>

              <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                <span className="text-xs text-zinc-400 block mb-1">RENDIMENTOS NO EXTERIOR (USD → BRL)</span>
                <span className="text-2xl font-bold text-sky-400">{formatBRL(metrics.irForeignBRL)}</span>
                <span className="text-[11px] text-zinc-500 block mt-1">Ficha: Bens e Direitos / Rendimentos no Exterior</span>
              </div>
            </div>

            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-zinc-800">
                <h2 className="text-base font-semibold text-white">Bens e Direitos — Posição Consolidada (31/12)</h2>
                <p className="text-xs text-zinc-400">
                  Valores calculados pelo Custo de Aquisição para declaração no IRPF
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-400 bg-zinc-900/40">
                      <th className="py-3.5 px-4">Ativo</th>
                      <th className="py-3.5 px-4 text-right">Qtd</th>
                      <th className="py-3.5 px-4 text-right">Custo Unitário</th>
                      <th className="py-3.5 px-4 text-right">Custo Total (Situação 31/12)</th>
                      <th className="py-3.5 px-4">Discriminação Sugerida</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 text-sm">
                    {assets.map((asset) => {
                      const costTotal = asset.qty * asset.avgPrice;
                      const groupCode = getIRGroupLabel(asset.category);
                      const descText = `${asset.qty} unidade(s) de ${asset.ticker} - ${asset.name} (${asset.category}), custo de aquisição total de ${formatCurrency(costTotal, asset.currency)}.`;

                      return (
                        <tr key={asset.id} className="hover:bg-zinc-800/30">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{asset.ticker}</div>
                            <div className="text-[11px] text-zinc-400">{groupCode}</div>
                          </td>
                          <td className="py-3.5 px-4 text-right">{asset.qty}</td>
                          <td className="py-3.5 px-4 text-right text-zinc-300">
                            {formatCurrency(asset.avgPrice, asset.currency)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold text-white">
                            {formatCurrency(costTotal, asset.currency)}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-between gap-2 bg-zinc-900/80 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300">
                              <span className="line-clamp-2">{descText}</span>
                              <button
                                onClick={() => copyIRText(asset.id, descText)}
                                className="shrink-0 p-1.5 rounded-md bg-zinc-800 hover:bg-[#FF6B00] text-zinc-200 hover:text-white transition-colors cursor-pointer"
                                title="Copiar texto para IRPF"
                              >
                                {copiedId === asset.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* RODAPÉ OFICIAL */}
      <footer className="border-t border-zinc-800/80 bg-[#0B0D10] py-6 px-4 mt-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-400">
          <span>RendaViva — Gestão Inteligente de Patrimônio e Dividendos</span>
          <span className="text-zinc-300 font-medium">
            Desenvolvido por <strong className="text-white">Marcel Mello</strong>{' '}
            <a
              href="https://instagram.com/dentistaeinvestidor"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#FF6B00] hover:underline font-semibold"
            >
              @dentistaeinvestidor
            </a>
          </span>
        </div>
      </footer>

      {/* MODAL: TOKEN BRAPI */}
      {showTokenModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161920] border border-zinc-800 rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Token Gratuito Brapi (B3)</h3>
              <button onClick={() => setShowTokenModal(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Alguns tickers da B3 exigem uma chave gratuita da <strong>brapi.dev</strong>. Crie sua conta grátis em brapi.dev, copie o token e cole abaixo (opcional):
            </p>
            <input
              placeholder="Cole seu token Brapi aqui..."
              value={brapiToken}
              onChange={(e) => setBrapiToken(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowTokenModal(false)}
                className="px-4 py-2 rounded-xl bg-[#FF6B00] text-xs font-semibold text-white cursor-pointer"
              >
                Salvar Token
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NOVO ATIVO */}
      {showAddAssetModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161920] border border-zinc-800 rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Cadastrar Novo Ativo</h3>
              <button onClick={() => setShowAddAssetModal(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddAsset} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Classe do Ativo</label>
                  <select
                    value={newAsset.category}
                    onChange={(e) => handleCategoryChangeInModal(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  >
                    {ASSET_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Ticker / Sigla *</label>
                  <input
                    required
                    placeholder={isFixedSelectedInModal ? 'Ex: CDB INTER' : 'Ex: XPML11 / AAPL / BTC'}
                    value={newAsset.ticker}
                    onChange={(e) => setNewAsset({ ...newAsset, ticker: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white uppercase focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Nome / Instituição</label>
                  <input
                    placeholder={isFixedSelectedInModal ? 'Ex: CDB 115% CDI' : 'Ex: XP Malls / Apple'}
                    value={newAsset.name}
                    onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Moeda</label>
                  <select
                    value={newAsset.currency}
                    onChange={(e) => setNewAsset({ ...newAsset, currency: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  >
                    <option value="BRL">Real (BRL)</option>
                    <option value="USD">Dólar (USD)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    {isFixedSelectedInModal ? 'Qtd (1 = Total) *' : 'Quantidade *'}
                  </label>
                  <input
                    required
                    type="number"
                    step="any"
                    value={newAsset.qty}
                    onChange={(e) => setNewAsset({ ...newAsset, qty: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    {isFixedSelectedInModal ? 'Valor Aplicado *' : 'Preço Médio *'}
                  </label>
                  <input
                    required
                    type="number"
                    step="any"
                    value={newAsset.avgPrice}
                    onChange={(e) => setNewAsset({ ...newAsset, avgPrice: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    {isFixedSelectedInModal ? 'Saldo Atual' : 'Cotação Atual'}
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={newAsset.currentPrice}
                    onChange={(e) => setNewAsset({ ...newAsset, currentPrice: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    {isFixedSelectedInModal ? 'Rendimento Mensal Est.' : 'Provento/Cota (Mês)'}
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="0.00"
                    value={newAsset.lastDiv}
                    onChange={(e) => setNewAsset({ ...newAsset, lastDiv: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Dia Pagamento</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={newAsset.payDay}
                    onChange={(e) => setNewAsset({ ...newAsset, payDay: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAssetModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-semibold text-white cursor-pointer"
                >
                  Salvar Ativo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: NOVO APORTE */}
      {aporteAsset && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161920] border border-zinc-800 rounded-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Novo Aporte em {aporteAsset.ticker}</h3>
              <button onClick={() => setAporteAsset(null)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-zinc-400">
              Posição atual: <strong className="text-zinc-200">{aporteAsset.qty}</strong> unid. a custo médio de{' '}
              <strong className="text-zinc-200">{formatCurrency(aporteAsset.avgPrice, aporteAsset.currency)}</strong>.
            </p>

            <form onSubmit={handleConfirmAporte} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  {FIXED_INCOME_CATEGORIES.includes(aporteAsset.category) ? 'Multiplicador (1 = Valor Direto)' : 'Quantidade Comprada'}
                </label>
                <input
                  required
                  type="number"
                  step="any"
                  placeholder="Ex: 10"
                  value={aporteQty}
                  onChange={(e) => setAporteQty(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  {FIXED_INCOME_CATEGORIES.includes(aporteAsset.category)
                    ? `Valor Aportado (${aporteAsset.currency})`
                    : `Preço Pago (${aporteAsset.currency})`}
                </label>
                <input
                  required
                  type="number"
                  step="any"
                  value={aportePrice}
                  onChange={(e) => setAportePrice(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAporteAsset(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-semibold text-white cursor-pointer"
                >
                  Confirmar Aporte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

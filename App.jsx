import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  TrendingUp,
  TrendingDown,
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
  Copy,
  Check,
  Key,
  BarChart3,
  Activity,
  Lock,
  Zap,
  CheckCircle,
  Shield,
  CreditCard,
  Building,
  Target,
  Award,
  Edit3,
  ChevronDown,
  Bitcoin,
  Bell,
  Search,
  Eye,
  EyeOff,
  User,
  LogOut,
  Users,
  QrCode,
  ExternalLink,
  Cloud,
  Settings,
  CalendarClock,
  ArrowRight,
  Smartphone,
  Share,
  HelpCircle
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabaseClient.js';

const ASSET_CATEGORIES = [
  'FIIs',
  'FiAgro',
  'Ações BR',
  'ETF BR',
  'Stocks',
  'REITs',
  'ETF Exterior',
  'Cripto',
  'Tesouro Direto',
  'CDB',
  'LCI / LCA',
  'Fundos de Investimento',
  'Previdência Privada',
  'Poupança',
  'Time Deposit',
  'Bonds'
];

const FIXED_INCOME_CATEGORIES = [
  'Tesouro Direto',
  'CDB',
  'LCI / LCA',
  'Fundos de Investimento',
  'Previdência Privada',
  'Poupança',
  'Time Deposit',
  'Bonds'
];

const CATEGORY_COLORS = {
  'FIIs': { bg: 'bg-[#FF6B00]', hex: '#FF6B00' },
  'Ações BR': { bg: 'bg-emerald-500', hex: '#10B981' },
  'ETF BR': { bg: 'bg-orange-400', hex: '#FB923C' },
  'Stocks': { bg: 'bg-blue-500', hex: '#3B82F6' },
  'REITs': { bg: 'bg-sky-400', hex: '#38BDF8' },
  'ETF Exterior': { bg: 'bg-amber-400', hex: '#FBBF24' },
  'ETFs': { bg: 'bg-amber-400', hex: '#FBBF24' },
  'Cripto': { bg: 'bg-purple-500', hex: '#A855F7' },
  'Tesouro Direto': { bg: 'bg-teal-400', hex: '#2DD4BF' },
  'CDB': { bg: 'bg-indigo-400', hex: '#818CF8' },
  'FiAgro': { bg: 'bg-green-400', hex: '#4ADE80' },
  'LCI / LCA': { bg: 'bg-lime-400', hex: '#A3E635' },
  'Fundos de Investimento': { bg: 'bg-yellow-400', hex: '#FACC15' },
  'Previdência Privada': { bg: 'bg-pink-400', hex: '#F472B6' },
  'Poupança': { bg: 'bg-lime-500', hex: '#84CC16' },
  'Time Deposit': { bg: 'bg-rose-400', hex: '#FB7185' },
  'Bonds': { bg: 'bg-cyan-400', hex: '#22D3EE' }
};

const INITIAL_ASSETS = [
  { id: 1, ticker: 'MXRF11', name: 'Maxi Renda FII', category: 'FIIs', currency: 'BRL', qty: 320, avgPrice: 9.85, currentPrice: 10.12, dailyChangePct: 0.42, lastDiv: 0.10, payDay: 14 },
  { id: 2, ticker: 'HGLG11', name: 'CSHG Logística FII', category: 'FIIs', currency: 'BRL', qty: 25, avgPrice: 158.40, currentPrice: 162.90, dailyChangePct: 0.68, lastDiv: 1.10, payDay: 14 },
  { id: 3, ticker: 'BBAS3', name: 'Banco do Brasil ON', category: 'Ações BR', currency: 'BRL', qty: 180, avgPrice: 25.10, currentPrice: 15.66, dailyChangePct: -4.04, lastDiv: 0.14, payDay: 21 },
  { id: 4, ticker: 'AAPL', name: 'Apple Inc.', category: 'Stocks', currency: 'USD', qty: 10, avgPrice: 185.00, currentPrice: 228.50, dailyChangePct: 0.85, lastDiv: 0.25, payDay: 15 },
  { id: 5, ticker: 'O', name: 'Realty Income Corp', category: 'REITs', currency: 'USD', qty: 22, avgPrice: 54.20, currentPrice: 58.10, dailyChangePct: -0.24, lastDiv: 0.263, payDay: 15 },
  { id: 6, ticker: 'SCHD', name: 'Schwab US Dividend Equity', category: 'ETF Exterior', currency: 'USD', qty: 18, avgPrice: 76.50, currentPrice: 83.40, dailyChangePct: 0.51, lastDiv: 0.25, payDay: 25 },
  { id: 7, ticker: 'BTC', name: 'Bitcoin', category: 'Cripto', currency: 'USD', qty: 0.04, avgPrice: 62000.00, currentPrice: 94500.00, dailyChangePct: 1.92, lastDiv: 0, payDay: 1 },
  { id: 8, ticker: 'TESOURO SELIC', name: 'Tesouro Selic 2029', category: 'Tesouro Direto', currency: 'BRL', qty: 1, avgPrice: 5000.00, currentPrice: 5420.00, dailyChangePct: 0.04, lastDiv: 45.00, payDay: 1 },
  { id: 9, ticker: 'CDB 110% CDI', name: 'CDB Liquidez Diária', category: 'CDB', currency: 'BRL', qty: 1, avgPrice: 3000.00, currentPrice: 3210.00, dailyChangePct: 0.05, lastDiv: 28.50, payDay: 1 },
  { id: 10, ticker: 'LCA BANCO', name: 'LCA Isenta IR 94% CDI', category: 'LCI / LCA', currency: 'BRL', qty: 1, avgPrice: 4000.00, currentPrice: 4280.00, dailyChangePct: 0.04, lastDiv: 34.00, payDay: 1 },
  { id: 11, ticker: 'TIME DEPOSIT', name: 'Time Deposit USD 5.1% a.a.', category: 'Time Deposit', currency: 'USD', qty: 1, avgPrice: 1000.00, currentPrice: 1042.00, dailyChangePct: 0.02, lastDiv: 4.25, payDay: 1 },
  { id: 12, ticker: 'KNCA11', name: 'Kinea Crédito Agro FiAgro', category: 'FiAgro', currency: 'BRL', qty: 40, avgPrice: 98.50, currentPrice: 101.20, dailyChangePct: 0.35, lastDiv: 1.05, payDay: 14 },
  { id: 13, ticker: 'US TREASURY', name: 'US Treasury Bond 4.5% a.a.', category: 'Bonds', currency: 'USD', qty: 1, avgPrice: 1500.00, currentPrice: 1545.00, dailyChangePct: 0.03, lastDiv: 5.62, payDay: 15 },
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

const ALL_HISTORICAL_DIVIDENDS = [
  { month: 'Jan/25', shortLabel: 'Jan/25', recebido: 74.20, provisionado: 0 },
  { month: 'Fev/25', shortLabel: 'Fev/25', recebido: 81.50, provisionado: 0 },
  { month: 'Mar/25', shortLabel: 'Mar/25', recebido: 96.40, provisionado: 0 },
  { month: 'Abr/25', shortLabel: 'Abr/25', recebido: 89.10, provisionado: 0 },
  { month: 'Mai/25', shortLabel: 'Mai/25', recebido: 102.30, provisionado: 0 },
  { month: 'Jun/25', shortLabel: 'Jun/25', recebido: 121.80, provisionado: 0 },
  { month: 'Jul/25', shortLabel: 'Jul/25', recebido: 115.40, provisionado: 0 },
  { month: 'Ago/25', shortLabel: 'Ago/25', recebido: 128.90, provisionado: 0 },
  { month: 'Set/25', shortLabel: 'Set/25', recebido: 142.60, provisionado: 0 },
  { month: 'Out/25', shortLabel: 'Out/25', recebido: 138.20, provisionado: 0 },
  { month: 'Nov/25', shortLabel: 'Nov/25', recebido: 151.70, provisionado: 0 },
  { month: 'Dez/25', shortLabel: 'Dez/25', recebido: 174.90, provisionado: 0 },
  { month: 'Jan/26', shortLabel: 'Jan', recebido: 182.40, provisionado: 0 },
  { month: 'Fev/26', shortLabel: 'Fev', recebido: 194.80, provisionado: 0 },
  { month: 'Mar/26', shortLabel: 'Mar', recebido: 218.20, provisionado: 0 },
  { month: 'Abr/26', shortLabel: 'Abr', recebido: 201.50, provisionado: 0 },
  { month: 'Mai/26', shortLabel: 'Mai', recebido: 209.90, provisionado: 0 },
  { month: 'Jun/26', shortLabel: 'Jun', recebido: 238.40, provisionado: 0 },
  { month: 'Jul/26', shortLabel: 'Jul', recebido: 222.10, provisionado: 0 },
  { month: 'Ago/26', shortLabel: 'Ago', recebido: 231.30, provisionado: 0 },
  { month: 'Set/26', shortLabel: 'Set', recebido: 254.70, provisionado: 0 },
  { month: 'Out/26', shortLabel: 'Out', recebido: 246.20, provisionado: 0 },
];

const ALL_MONTH_LABELS = [
  'Jan/25', 'Fev/25', 'Mar/25', 'Abr/25', 'Mai/25', 'Jun/25',
  'Jul/25', 'Ago/25', 'Set/25', 'Out/25', 'Nov/25', 'Dez/25',
  'Jan/26', 'Fev/26', 'Mar/26', 'Abr/26', 'Mai/26', 'Jun/26',
  'Jul/26', 'Ago/26', 'Set/26', 'Out/26', 'Nov/26', 'Dez/26'
];

const INITIAL_BENCHMARKS = [
  { id: 'ibov', name: 'IBOV', label: 'Ibovespa', changePct: 0.64 },
  { id: 'ifix', name: 'IFIX', label: 'Índice FIIs', changePct: 0.31 },
  { id: 'cdi', name: 'CDI', label: 'Taxa CDI (Dia)', changePct: 0.04 },
  { id: 'sp500', name: 'S&P 500', label: 'Bolsa EUA', changePct: 0.52 },
  { id: 'btc', name: 'BTC', label: 'Bitcoin', changePct: 1.92 },
];

function RendaMetaLogo({ isPro }) {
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
            Renda<span className="text-[#FF6B00]">Meta</span>
          </span>
          <span className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded border transition-all duration-300 ${
            isPro 
              ? 'bg-[#FF6B00] text-white border-transparent shadow shadow-[#FF6B00]/20' 
              : 'bg-[#FF6B00]/15 text-[#FF6B00] border-[#FF6B00]/30'
          }`}>
            {isPro ? 'Pro Active' : 'Free'}
          </span>
        </div>
        <p className="text-xs text-zinc-400">Seu patrimônio gerando renda</p>
      </div>
    </div>
  );
}

function TimeframeSelector({ value, onChange }) {
  const options = [
    { id: '6m', label: '6M' },
    { id: '12m', label: '12M' },
    { id: 'all', label: 'Tudo' },
  ];

  return (
    <div className="inline-flex items-center gap-1 bg-zinc-900/90 p-1 rounded-xl border border-zinc-800">
      {options.map((opt) => (
        <button
          key={opt.id}
          onClick={() => onChange(opt.id)}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
            value === opt.id
              ? 'bg-zinc-700 text-white'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {opt.label}
        </button>
      ))}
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

function PatrimonyEvolutionChart({ history, formatBRL }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  useEffect(() => {
    setHoverIdx(null);
  }, [history.length]);

  if (!history || history.length === 0) return null;

  const maxVal = Math.max(...history.map((h) => Math.max(h.patrimonio, h.investido)), 1000);
  const minVal = Math.min(...history.map((h) => Math.min(h.patrimonio, h.investido))) * 0.85;
  const range = Math.max(maxVal - minVal, 1);

  const width = 640;
  const height = 220;
  const padX = 28;
  const padY = 24;

  const getX = (idx) =>
    padX + (idx / Math.max(1, history.length - 1)) * (width - padX * 2);
  const getY = (val) =>
    height - padY - ((val - minVal) / range) * (height - padY * 2);

  const patPoints = history.map((h, i) => `${getX(i)},${getY(h.patrimonio)}`).join(' ');
  const invPoints = history.map((h, i) => `${getX(i)},${getY(h.investido)}`).join(' ');
  const areaPoints = `${getX(0)},${height - padY} ${patPoints} ${getX(history.length - 1)},${height - padY}`;

  const safeIdx = hoverIdx !== null && hoverIdx < history.length ? hoverIdx : history.length - 1;
  const activeItem = history[safeIdx];
  const labelStep = history.length > 14 ? 3 : 1;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-zinc-900/70 border border-zinc-800/80 rounded-xl px-3.5 py-2 text-xs">
        <span className="font-semibold text-zinc-200">
          {activeItem.month}
        </span>
        <div className="flex items-center gap-4">
          <span className="text-[#FF6B00] font-bold">
            Patrimônio: {formatBRL(activeItem.patrimonio)}
          </span>
          <span className="text-zinc-400">
            Investido: <strong className="text-zinc-200">{formatBRL(activeItem.investido)}</strong>
          </span>
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height + 24}`} className="w-full h-64 overflow-visible">
          <defs>
            <linearGradient id="patGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#FF6B00" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((t, idx) => {
            const y = padY + t * (height - padY * 2);
            return (
              <line
                key={idx}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#27272A"
                strokeDasharray="4 4"
              />
            );
          })}

          <polygon points={areaPoints} fill="url(#patGrad)" />

          <polyline
            fill="none"
            stroke="#71717A"
            strokeWidth="2"
            strokeDasharray="5 5"
            points={invPoints}
          />

          <polyline
            fill="none"
            stroke="#FF6B00"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={patPoints}
          />

          {history.map((item, idx) => {
            const cx = getX(idx);
            const cy = getY(item.patrimonio);
            const isSelected = safeIdx === idx;
            const showTickLabel = idx % labelStep === 0 || idx === history.length - 1;
            return (
              <g
                key={item.month}
                className="cursor-pointer"
                onMouseEnter={() => setHoverIdx(idx)}
                onClick={() => setHoverIdx(idx)}
              >
                <rect
                  x={cx - 14}
                  y={0}
                  width="28"
                  height={height + 20}
                  fill="transparent"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 5.5 : history.length > 14 ? 2.5 : 3.5}
                  fill={isSelected ? '#FF6B00' : '#161920'}
                  stroke="#FF6B00"
                  strokeWidth="2"
                />
                {showTickLabel && (
                  <text
                    x={cx}
                    y={height + 14}
                    textAnchor="middle"
                    fill={isSelected ? '#FFFFFF' : '#A1A1AA'}
                    fontSize="10"
                    fontWeight={isSelected ? '700' : '400'}
                  >
                    {history.length <= 12 ? item.month.replace('/26', '') : item.month}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// COMPONENTE DE BLOQUEIO DO PLANO PAGO (PAYWALL)
function PaywallOverlay({ onUnlock, price = 'R$ 19,90' }) {
  return (
    <div className="absolute inset-0 bg-[#0F1115]/85 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center text-center px-6 py-8 z-10">
      <div className="w-12 h-12 rounded-full bg-[#FF6B00]/10 flex items-center justify-center mb-3.5 border border-[#FF6B00]/30 animate-pulse">
        <Lock className="w-5 h-5 text-[#FF6B00]"/>
      </div>
      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF6B00] px-2 py-0.5 bg-[#FF6B00]/10 rounded border border-[#FF6B00]/20 mb-2">
        Aba Exclusiva Pro
      </span>
      <h3 className="text-lg font-bold text-white mb-1.5">Desbloqueie o RendaMeta Pro</h3>
      <p className="text-xs text-zinc-300 max-w-sm leading-relaxed mb-4">
        Acesse o detalhamento histórico completo, relatórios automatizados, imposto de renda simplificado, atualização inteligente de cotações e mais.
      </p>
      
      <button
        onClick={onUnlock}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-bold text-white shadow-lg shadow-[#FF6B00]/30 transition-all cursor-pointer transform hover:scale-105"
      >
        <Zap className="w-4 h-4 fill-current"/>
        Assinar Pro por {price}/mês
      </button>
      <p className="text-[10px] text-zinc-500 mt-2">Cancele quando quiser • Ativação imediata</p>
    </div>
  );
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || 'Erro inesperado na renderização.' };
  }

  componentDidCatch() {
    // evita tela preta silenciosa
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0F1115] text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#161920] border border-zinc-800 rounded-2xl p-6 text-center space-y-4">
            <h2 className="text-lg font-bold text-white">Atualização do RendaMeta</h2>
            <p className="text-xs text-zinc-400">
              Ocorreu uma falha temporária ao carregar a tela ({this.state.errorMsg}). Clique abaixo para recarregar.
            </p>
            <button
              type="button"
              onClick={() => {
                if ('caches' in window) {
                  caches.keys().then((keys) => keys.forEach((k) => caches.delete(k)));
                }
                window.location.reload();
              }}
              className="px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-bold text-white cursor-pointer"
            >
              Limpar Cache e Recarregar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');

  // Garante tags apple-touch-icon, favicon e manifest atualizados no <head> para instalação como App no iOS/Android
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const ensureLink = (rel, href, sizes = null, type = null) => {
      const selector = sizes
        ? `link[rel="${rel}"][sizes="${sizes}"]`
        : `link[rel="${rel}"]`;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('link');
        el.rel = rel;
        if (sizes) el.sizes = sizes;
        if (type) el.type = type;
        document.head.appendChild(el);
      }
      el.href = href;
    };
    const ensureMeta = (name, content) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.name = name;
        document.head.appendChild(el);
      }
      el.content = content;
    };

    ensureLink('apple-touch-icon', '/icon-180.png?v=44', '180x180');
    ensureLink('apple-touch-icon', '/icon-192.png?v=44', '192x192');
    ensureLink('icon', '/icon-192.png?v=44', '192x192', 'image/png');
    ensureLink('manifest', '/manifest.json?v=44');
    ensureMeta('apple-mobile-web-app-capable', 'yes');
    ensureMeta('apple-mobile-web-app-status-bar-style', 'black-translucent');
    ensureMeta('apple-mobile-web-app-title', 'RendaMeta');
    ensureMeta('theme-color', '#0F1115');
  }, []);



  // Evita auto-zoom do iOS Safari ao focar inputs/selects e restaura o enquadramento ao sair do campo
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const vp = document.querySelector('meta[name="viewport"]');
    if (vp) {
      vp.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0');
    }

    const styleId = 'rendaviva-ios-no-zoom-style';
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement('style');
      styleEl.id = styleId;
      styleEl.textContent = `
        @media (max-width: 768px) {
          input, select, textarea {
            font-size: 16px !important;
          }
        }
      `;
      document.head.appendChild(styleEl);
    }

    const handleFocusOut = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
        setTimeout(() => {
          if (window.scrollX !== 0) {
            window.scrollTo({ left: 0, top: window.scrollY, behavior: 'instant' });
          }
        }, 50);
      }
    };

    document.addEventListener('focusout', handleFocusOut);
    return () => {
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [isAppStandalone, setIsAppStandalone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  });
  const [showInstallBanner, setShowInstallBanner] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('rendaviva_install_banner_dismissed') !== 'true';
  });
  const [showIosInstallGuide, setShowIosInstallGuide] = useState(false);

  const isIosDevice = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    return /iphone|ipad|ipod/i.test(navigator.userAgent || '');
  }, []);

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsAppStandalone(true);
      setDeferredInstallPrompt(null);
      setShowInstallBanner(false);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallAppClick = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice?.outcome === 'accepted') {
        setShowInstallBanner(false);
      }
      setDeferredInstallPrompt(null);
      return;
    }
    setShowIosInstallGuide((prev) => !prev);
  };

  const dismissInstallBanner = () => {
    setShowInstallBanner(false);
    localStorage.setItem('rendaviva_install_banner_dismissed', 'true');
  };

  // TOUR GUIADO INTERATIVO
  const GUIDED_TOUR_STEPS = [
    {
      tab: 'overview',
      badge: 'Passo 1 de 8 • Visão Geral',
      title: 'Bem-vindo ao RendaMeta!',
      description:
        'Aqui você acompanha seu Patrimônio Consolidado (Brasil, Exterior e Cripto), a Renda Passiva Mensal estimada, seu Yield on Cost e a evolução dos proventos.',
      tip: 'Toque no card de Patrimônio Consolidado para abrir o gráfico de alocação ou em Proventos do Mês para ver os próximos pagamentos.'
    },
    {
      tab: 'portfolio',
      badge: 'Passo 2 de 8 • Carteira',
      title: 'Cadastre seus Ativos e Aportes',
      description:
        'Na aba Carteira você filtra por classe (FIIs, Ações BR, ETF BR, Stocks, REITs, Cripto e Renda Fixa) e cadastra seus investimentos pelo botão "+ Novo Ativo".',
      tip: 'Use "+ Aporte" em cada linha para registrar novas compras e recalcular o preço médio automaticamente, e "Atualizar Cotações" para puxar preços atualizados.'
    },
    {
      tab: 'dividends',
      badge: 'Passo 3 de 8 • Proventos',
      title: 'Controle sua Agenda de Dividendos',
      description:
        'Acompanhe o histórico mensal de recebimentos e os pagamentos provisionados. Basta tocar no status de qualquer provento para marcar como "Recebido".',
      tip: 'Use "Gerar Proventos do Mês" para lançar automaticamente os rendimentos previstos dos seus ativos cadastrados.'
    },
    {
      tab: 'goals',
      badge: 'Passo 4 de 8 • Metas',
      title: 'Defina suas Metas de Liberdade Financeira',
      description:
        'Configure sua Meta de Renda Passiva mensal e sua Meta de Patrimônio alvo, acompanhando os marcos de 25%, 50%, 75% e 100%.',
      tip: 'Informe seu aporte mensal planejado no topo da aba para calcular o tempo estimado até atingir cada objetivo.'
    },
    {
      tab: 'simulator',
      badge: 'Passo 5 de 8 • Ferramentas Pro',
      title: 'Simulador de FIIs & Análise de Ações',
      description:
        'Calcule o Número Mágico e o efeito bola de neve nos FIIs, e avalie ações pelo Preço Justo de Benjamin Graham e Preço Teto de Décio Bazin.',
      tip: 'Na aba Análise de Ações, digite qualquer ticker (ex: PETR4, BBAS3, VALE3, B3SA3) e clique em "Atualizar & Analisar".'
    },
    {
      tab: 'comparison',
      badge: 'Passo 6 de 8 • Comparação',
      title: 'Compare Ativos, Classes e Índices',
      description:
        'Na aba Comparação você coloca lado a lado Ações, FIIs, FiAgros, ETFs BR e Exterior, REITs, Stocks, Fundos, Previdência, Poupança e índices como CDI, IFIX, IBOV e IVVB11.',
      tip: 'Simule quanto teria hoje se tivesse investido R$ 1.000, R$ 5.000 ou R$ 10.000 em períodos de 3 meses até 10 anos e toque no gráfico para inspecionar cada ponto.'
    },
    {
      tab: 'watchlist',
      badge: 'Passo 7 de 8 • Lista de Interesses',
      title: 'Monitore até 8 Ativos e Alertas de Preço',
      description:
        'Na aba Lista de Interesses você salva até 8 ativos favoritos, acompanha a variação diária e cria alertas de preço alvo (maior ou menor) para ser avisado.',
      tip: 'Defina um preço alvo acima ou abaixo da cotação atual para receber avisos quando surgir uma oportunidade de compra ou venda.'
    },
    {
      tab: 'irpf',
      badge: 'Passo 8 de 8 • IRPF & App',
      title: 'Imposto de Renda e App no Celular',
      description:
        'Na aba Imposto de Renda você encontra os totais separados por ficha e textos prontos de Bens e Direitos com botão de copiar com um toque.',
      tip: 'Para usar em tela cheia como aplicativo, adicione o RendaMeta à Tela de Início pelo navegador do seu iPhone ou Android.'
    }
  ];

  const [showGuidedTour, setShowGuidedTour] = useState(false);
  const [guidedTourStep, setGuidedTourStep] = useState(0);

  const startGuidedTour = () => {
    setGuidedTourStep(0);
    setActiveTab(GUIDED_TOUR_STEPS[0].tab);
    setShowGuidedTour(true);
  };

  const closeGuidedTour = () => {
    setShowGuidedTour(false);
    localStorage.setItem('rendaviva_tour_completed', 'true');
  };

  const goToGuidedTourStep = (nextIdx) => {
    if (nextIdx < 0) return;
    if (nextIdx >= GUIDED_TOUR_STEPS.length) {
      closeGuidedTour();
      return;
    }
    setGuidedTourStep(nextIdx);
    setActiveTab(GUIDED_TOUR_STEPS[nextIdx].tab);
  };

  const [overviewChartMode, setOverviewChartMode] = useState('dividends'); // 'dividends' | 'patrimony'
  const [dividendsRange, setDividendsRange] = useState('12m'); // '6m' | '12m' | 'all'
  const [patrimonyRange, setPatrimonyRange] = useState('12m'); // '6m' | '12m' | 'all'
  const [selectedDividendMonth, setSelectedDividendMonth] = useState(null);
  
  // ESTADO DO PLANO DO USUÁRIO (FREE vs PRO)
  const [isPro, setIsPro] = useState(() => {
    const saved = localStorage.getItem('rendaviva_is_pro');
    return saved === 'true';
  });

  // MODAL DE OFERTA DE ASSINATURA + PIX MERCADO PAGO + KIWIFY
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [billingPeriod, setBillingPeriod] = useState('monthly'); // 'monthly' | 'yearly'
  const [pixCheckoutData, setPixCheckoutData] = useState(null);
  const [isGeneratingPix, setIsGeneratingPix] = useState(false);
  const [pixCopied, setPixCopied] = useState(false);

  // AUTENTICAÇÃO DE CLIENTES (SUPABASE AUTH + PERFIL)
  const ADMIN_EMAIL = String(import.meta.env.VITE_ADMIN_EMAIL || 'consultoriodrmarcelmello@gmail.com').toLowerCase().trim();
  const KIWIFY_MONTHLY_URL = import.meta.env.VITE_KIWIFY_MONTHLY_URL || 'https://kiwify.com.br';
  const KIWIFY_YEARLY_URL = import.meta.env.VITE_KIWIFY_YEARLY_URL || 'https://kiwify.com.br';
  const BRAPI_TOKEN = String(import.meta.env.VITE_BRAPI_TOKEN || '').trim();

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('rendaviva_local_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [userProfile, setUserProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('rendaviva_local_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (showPlanModal && userProfile?.payment_provider === 'mentoria_5m') {
      setBillingPeriod('yearly');
    }
  }, [showPlanModal, userProfile?.payment_provider]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [accountNameDraft, setAccountNameDraft] = useState('');
  const [accountPhoneDraft, setAccountPhoneDraft] = useState('');
  const [newPasswordDraft, setNewPasswordDraft] = useState('');
  const [confirmPasswordDraft, setConfirmPasswordDraft] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [accountSaving, setAccountSaving] = useState(false);
  const [passwordResetSent, setPasswordResetSent] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [authFullName, setAuthFullName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [cloudSyncStatus, setCloudSyncStatus] = useState('idle'); // 'idle' | 'syncing' | 'saved'

  // PAINEL ADMIN DE CLIENTES
  const [adminUsersList, setAdminUsersList] = useState([]);
  const [adminLoadingUsers, setAdminLoadingUsers] = useState(false);
  const [adminFilterPlan, setAdminFilterPlan] = useState('all'); // 'all' | 'pro' | 'free'

  const isAdminUser = Boolean(
    currentUser?.email && String(currentUser.email).toLowerCase().trim() === ADMIN_EMAIL
  );

  // METAS EXCLUSIVAS PRO (RENDA PASSIVA & PATRIMÔNIO)
  const [incomeGoal, setIncomeGoal] = useState(() => {
    const saved = localStorage.getItem('rendaviva_income_goal');
    return saved ? parseFloat(saved) : 1500;
  });
  const [patrimonyGoal, setPatrimonyGoal] = useState(() => {
    const saved = localStorage.getItem('rendaviva_patrimony_goal');
    return saved ? parseFloat(saved) : 150000;
  });
  const [editingIncomeGoal, setEditingIncomeGoal] = useState(false);
  const [incomeGoalDraft, setIncomeGoalDraft] = useState('');
  const [editingPatrimonyGoal, setEditingPatrimonyGoal] = useState(false);
  const [patrimonyGoalDraft, setPatrimonyGoalDraft] = useState('');
  const [goalMonthlyAporte, setGoalMonthlyAporte] = useState(() => {
    const saved = localStorage.getItem('rendaviva_goal_aporte');
    return saved ? parseFloat(saved) : 1000;
  });
  const [goalMonthlyAporteInput, setGoalMonthlyAporteInput] = useState(() => {
    const saved = localStorage.getItem('rendaviva_goal_aporte');
    return saved ? String(parseFloat(saved)) : '1000';
  });

  const [usdRate, setUsdRate] = useState(() => {
    const saved = localStorage.getItem('rendaviva_usd');
    return saved ? parseFloat(saved) : 5.75;
  });
  const [usdChangePct, setUsdChangePct] = useState(() => {
    const saved = localStorage.getItem('rendaviva_usd_pct');
    return saved ? parseFloat(saved) : 0.0;
  });
  const [ibovPoints, setIbovPoints] = useState(() => {
    const saved = localStorage.getItem('rendaviva_ibov_pts');
    const parsed = saved ? parseFloat(saved) : NaN;
    return !isNaN(parsed) && parsed !== 128450 ? parsed : 172000;
  });
  const [ibovChangePct, setIbovChangePct] = useState(() => {
    const saved = localStorage.getItem('rendaviva_ibov_pct');
    return saved ? parseFloat(saved) : 0.64;
  });
  const [btcPriceUSD, setBtcPriceUSD] = useState(() => {
    const saved = localStorage.getItem('rendaviva_btc_usd');
    return saved ? parseFloat(saved) : 94500;
  });
  const [btcChangePct, setBtcChangePct] = useState(() => {
    const saved = localStorage.getItem('rendaviva_btc_pct');
    return saved ? parseFloat(saved) : 1.92;
  });
  const [btcLiveConnected, setBtcLiveConnected] = useState(false);
  const [sp500Points, setSp500Points] = useState(() => {
    const saved = localStorage.getItem('rendaviva_sp500_pts');
    return saved ? parseFloat(saved) : 6050;
  });
  const [sp500ChangePct, setSp500ChangePct] = useState(() => {
    const saved = localStorage.getItem('rendaviva_sp500_pct');
    return saved ? parseFloat(saved) : 0.52;
  });

  const [showMarketIndicators, setShowMarketIndicators] = useState(() => {
    const saved = localStorage.getItem('rendaviva_show_market_bar');
    return saved === null ? true : saved === 'true';
  });

  useEffect(() => {
    localStorage.setItem('rendaviva_show_market_bar', String(showMarketIndicators));
  }, [showMarketIndicators]);

  const [isSyncingQuotes, setIsSyncingQuotes] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  // Integração Oficial Área do Investidor B3 (Exclusivo Pro)
  const [showB3OfficialModal, setShowB3OfficialModal] = useState(false);
  const [b3Connection, setB3Connection] = useState(() => {
    try {
      const saved = localStorage.getItem('rendaviva_b3_official');
      return saved
        ? JSON.parse(saved)
        : {
            status: 'disconnected', // 'disconnected' | 'pending_consent' | 'connected'
            cpfMasked: '',
            consentId: '',
            lastSyncAt: null,
            environment: 'sandbox'
          };
    } catch {
      return {
        status: 'disconnected',
        cpfMasked: '',
        consentId: '',
        lastSyncAt: null,
        environment: 'sandbox'
      };
    }
  });
  const [b3CpfInput, setB3CpfInput] = useState('');
  const [b3IsConnecting, setB3IsConnecting] = useState(false);

  useEffect(() => {
    localStorage.setItem('rendaviva_b3_official', JSON.stringify(b3Connection));
  }, [b3Connection]);

  const [benchmarks, setBenchmarks] = useState(() => {
    const saved = localStorage.getItem('rendaviva_benchmarks');
    return saved ? JSON.parse(saved) : INITIAL_BENCHMARKS;
  });

  const [assets, setAssets] = useState(() => {
    try {
      let raw = localStorage.getItem('rendaviva_assets');
      let parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith('rendaviva_assets_')) {
            const candidate = JSON.parse(localStorage.getItem(k) || '[]');
            if (Array.isArray(candidate) && candidate.length > 0) {
              parsed = candidate;
              break;
            }
          }
        }
      }
      if (!Array.isArray(parsed)) return [];
      return parsed.map((a) => {
        const t = String(a.ticker || '').toUpperCase();
        const isCsmg = t === 'CSMG' || t === 'CSMG3';
        return {
          ...a,
          ticker: t === 'CSMG' ? 'CSMG3' : t,
          currentPrice: isCsmg ? 64.39 : a.currentPrice,
          category: a.category === 'ETFs' ? 'ETF Exterior' : a.category,
          dailyChangePct: typeof a.dailyChangePct === 'number' ? a.dailyChangePct : 0.35
        };
      });
    } catch {
      return [];
    }
  });

  const [dividends, setDividends] = useState(() => {
    const saved = localStorage.getItem('rendaviva_dividends');
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    const seen = new Set();
    return parsed
      .map((d) => (d.category === 'ETFs' ? { ...d, category: 'ETF Exterior' } : d))
      .filter((d) => {
        const key = `${d.ticker}|${d.date}|${Number(d.amount).toFixed(2)}|${d.status}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  });

  const [categoryFilter, setCategoryFilter] = useState('Todos');
  const [showAddAssetModal, setShowAddAssetModal] = useState(false);
  const [aporteAsset, setAporteAsset] = useState(null);
  const [editingAsset, setEditingAsset] = useState(null);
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
    dailyChangePct: '0',
    lastDiv: '',
    payDay: ''
  });

  const [hideConsolidatedPatrimony, setHideConsolidatedPatrimony] = useState(() => {
    try {
      return localStorage.getItem('rendaviva_hide_consolidated_patrimony') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('rendaviva_hide_consolidated_patrimony', String(hideConsolidatedPatrimony));
    } catch {
      // ignora erro de armazenamento
    }
  }, [hideConsolidatedPatrimony]);

  const [showPatrimonyAllocation, setShowPatrimonyAllocation] = useState(false);
  const [expandedAllocationCat, setExpandedAllocationCat] = useState(null);
  const [portfolioCleared, setPortfolioCleared] = useState(() => {
    return localStorage.getItem('rendaviva_portfolio_cleared') === 'true';
  });
  const [showUpcomingDividends, setShowUpcomingDividends] = useState(false);
  const [showGainBreakdownDrawer, setShowGainBreakdownDrawer] = useState(false);
  const [dividendToast, setDividendToast] = useState(null);
  const [notifiedDividendIds, setNotifiedDividendIds] = useState(() => {
    try {
      const saved = localStorage.getItem('rendaviva_notified_divs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [selectedSimTicker, setSelectedSimTicker] = useState('MXRF11');
  const [selectedAnalysisTicker, setSelectedAnalysisTicker] = useState('BBAS3');
  const [tickerSearchInput, setTickerSearchInput] = useState('PETR4');
  const [isFetchingStockTicker, setIsFetchingStockTicker] = useState(false);
  const [customStockData, setCustomStockData] = useState({
    ticker: 'PETR4',
    name: 'Petrobras PN',
    price: 38.50,
    lpa: 5.40,
    vpa: 31.20,
    dps12m: 4.10,
    minYieldPct: 6.0,
    roe: 24.5,
    netMargin: 18.2,
    dy: 10.6,
    p_l: 7.1,
    p_vp: 1.23,
    netDebtEbitda: 1.15,
    payout: 55.0,
    summary:
      'Geração de caixa robusta, forte distribuição de proventos e múltiplos descontados em relação à média histórica, sujeita a ciclos de commodities e governança.'
  });

  const STOCK_CATALOG_BR = {
    PETR4: {
      name: 'Petrobras PN',
      price: 38.50,
      lpa: 5.40,
      vpa: 31.20,
      dps12m: 4.10,
      roe: 24.5,
      netMargin: 18.2,
      dy: 10.65,
      p_l: 7.13,
      p_vp: 1.23,
      netDebtEbitda: 1.15,
      payout: 55.0,
      summary:
        'Forte geração de caixa operacional no pré-sal, política de dividendos recorrente e múltiplos historicamente descontados, com sensibilidade ao preço do barril de petróleo e decisões de governança.'
    },
    VALE3: {
      name: 'Vale ON',
      price: 58.20,
      lpa: 8.90,
      vpa: 46.50,
      dps12m: 4.80,
      roe: 21.8,
      netMargin: 22.4,
      dy: 8.25,
      p_l: 6.54,
      p_vp: 1.25,
      netDebtEbitda: 0.85,
      payout: 52.0,
      summary:
        'Líder global em minério de ferro de alto teor e níquel, com balanço sólido, geração de caixa livre elevada e boa distribuição de proventos, exposta à demanda da siderurgia chinesa.'
    },
    BBAS3: {
      name: 'Banco do Brasil ON',
      price: 15.66,
      lpa: 2.18,
      vpa: 31.63,
      dps12m: 1.45,
      roe: 14.2,
      netMargin: 16.5,
      dy: 9.26,
      p_l: 7.18,
      p_vp: 0.50,
      netDebtEbitda: 0.0,
      payout: 45.0,
      summary:
        'Atuação relevante no crédito rural e varejo bancário, negociando com desconto sobre o patrimônio líquido (P/VP baixo) e sensível a provisões do agronegócio e cenário de juros.'
    },
    ITUB4: {
      name: 'Itaú Unibanco PN',
      price: 34.80,
      lpa: 3.95,
      vpa: 19.60,
      dps12m: 1.65,
      roe: 22.1,
      netMargin: 24.8,
      dy: 4.74,
      p_l: 8.81,
      p_vp: 1.78,
      netDebtEbitda: 0.0,
      payout: 42.0,
      summary:
        'Referência em eficiência operacional, qualidade da carteira de crédito e retorno sobre patrimônio consistente acima de 21%, combinando crescimento de lucro e proventos previsíveis.'
    },
    WEGE3: {
      name: 'WEG ON',
      price: 52.40,
      lpa: 1.48,
      vpa: 4.95,
      dps12m: 0.72,
      roe: 31.2,
      netMargin: 17.6,
      dy: 1.37,
      p_l: 35.41,
      p_vp: 10.59,
      netDebtEbitda: -0.25,
      payout: 48.0,
      summary:
        'Empresa de crescimento global em motores, automação, energia renovável e mobilidade elétrica, com ROIC/ROE de excelência e caixa líquido, porém com múltiplos elevados (P/L e P/VP altos).'
    },
    TAEE11: {
      name: 'Taesa UNT',
      price: 35.10,
      lpa: 3.60,
      vpa: 21.80,
      dps12m: 3.15,
      roe: 17.4,
      netMargin: 42.0,
      dy: 8.97,
      p_l: 9.75,
      p_vp: 1.61,
      netDebtEbitda: 3.40,
      payout: 85.0,
      summary:
        'Transmissão de energia elétrica com receitas previsíveis corrigidas pela inflação (RAP) e alto payout, exigindo atenção ao nível de endividamento e ao custo da dívida em juros elevados.'
    },
    CSMG3: {
      name: 'Copasa ON',
      price: 64.39,
      lpa: 4.12,
      vpa: 38.90,
      dps12m: 3.45,
      roe: 10.6,
      netMargin: 19.8,
      dy: 5.36,
      p_l: 15.63,
      p_vp: 1.66,
      netDebtEbitda: 1.45,
      payout: 50.0,
      summary:
        'Saneamento básico em Minas Gerais com receita previsível ligada ao fornecimento de água e esgoto, sujeita a revisões tarifárias, metas de universalização e regulação setorial.'
    },
    B3SA3: {
      name: 'B3 S.A. - Brasil, Bolsa, Balcão ON',
      price: 11.45,
      lpa: 0.86,
      vpa: 3.68,
      dps12m: 0.54,
      roe: 23.4,
      netMargin: 41.2,
      dy: 4.72,
      p_l: 13.31,
      p_vp: 3.11,
      netDebtEbitda: 0.42,
      payout: 72.0,
      summary:
        'Operadora da infraestrutura de mercado de capitais no Brasil com posição dominante em listagem, negociação, compensação e registro, alta margem líquida e distribuição recorrente de proventos.'
    }
  };

  const isAllowedStockTicker = (ticker) => {
    const clean = String(ticker || '').trim().toUpperCase();
    if (!clean) return false;
    const inPortfolio = assets.find((a) => a.ticker.toUpperCase() === clean);
    if (inPortfolio && inPortfolio.category !== 'Ações BR' && inPortfolio.category !== 'Stocks') {
      return false;
    }
    const allowedUnits11 = new Set([
      'TAEE11', 'SANB11', 'KLBN11', 'ALUP11', 'ENGI11', 'BPAC11', 'IGTI11', 'TIET11', 'SAPR11', 'CPLE11'
    ]);
    if (/^[A-Z0-9]{4,6}(11|12|13|14|15|39)$/.test(clean) && !allowedUnits11.has(clean)) {
      return false;
    }
    const blockedKeywords = ['BTC', 'ETH', 'SOL', 'USDT', 'USDC', 'TESOURO', 'CDB', 'LCI', 'LCA', 'SELIC', 'BOND', 'DEPOSIT'];
    if (blockedKeywords.some((kw) => clean === kw || clean.includes(kw))) {
      return false;
    }
    const isB3Stock = /^[A-Z0-9]{3,6}(3|4|5|6)$/.test(clean) || allowedUnits11.has(clean);
    const isUSStock = /^[A-Z]{1,5}(\.[A-Z]{1,2})?$/.test(clean);
    return isB3Stock || isUSStock;
  };

  const fetchLiveStockPriceAnywhere = async (symbol) => {
    const upper = String(symbol || '').trim().toUpperCase();
    if (!upper) return null;

    // Fonte 1: brapi.dev
    try {
      const res = await fetch(`https://brapi.dev/api/quote/${encodeURIComponent(upper)}`);
      if (res.ok) {
        const data = await res.json();
        const q = data?.results?.[0];
        if (q && typeof q.regularMarketPrice === 'number' && q.regularMarketPrice > 0) {
          return {
            price: Number(q.regularMarketPrice.toFixed(2)),
            name: q.longName || q.shortName || null,
            source: 'Brapi'
          };
        }
      }
    } catch {
      // tenta próxima fonte
    }

    // Fonte 2: Yahoo Finance Chart API (via proxy allorigins) — funciona para qualquer ação B3 (.SA) ou EUA
    try {
      const yahooTicker = /^[A-Z]{4,5}(3|4|5|6|11)$/.test(upper) ? `${upper}.SA` : upper;
      const yUrl = encodeURIComponent(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooTicker)}?interval=1d&range=5d&_=${Date.now()}`
      );
      const proxyRes = await fetch(`https://api.allorigins.win/get?url=${yUrl}`);
      if (proxyRes.ok) {
        const wrapper = await proxyRes.json();
        const parsed = JSON.parse(wrapper.contents);
        const meta = parsed?.chart?.result?.[0]?.meta;
        const p = meta?.regularMarketPrice;
        if (typeof p === 'number' && p > 0) {
          return {
            price: Number(p.toFixed(2)),
            name: meta?.shortName || meta?.longName || null,
            source: 'Yahoo Finance'
          };
        }
      }
    } catch {
      // tenta próxima fonte
    }

    // Fonte 3: Stooq CSV (via proxy allorigins) — ex: csmg3.sa
    try {
      const stooqSym = /^[A-Z]{4,5}(3|4|5|6|11)$/.test(upper)
        ? `${upper.toLowerCase()}.sa`
        : `${upper.toLowerCase()}.us`;
      const sUrl = encodeURIComponent(`https://stooq.com/q/l/?s=${encodeURIComponent(stooqSym)}&f=sd2t2ohlcv&h&e=csv`);
      const sRes = await fetch(`https://api.allorigins.win/get?url=${sUrl}`);
      if (sRes.ok) {
        const sWrapper = await sRes.json();
        const lines = String(sWrapper.contents || '').trim().split(/\r?\n/);
        if (lines.length >= 2) {
          const cols = lines[1].split(',');
          const closePrice = parseFloat(cols[6]);
          if (!isNaN(closePrice) && closePrice > 0) {
            return {
              price: Number(closePrice.toFixed(2)),
              name: null,
              source: 'Stooq'
            };
          }
        }
      }
    } catch {
      // sem fonte disponível no momento
    }

    return null;
  };

  const COMP_PALETTE = ['#FF6B00', '#38BDF8', '#10B981', '#FBBF24', '#A855F7', '#F43F5E', '#22D3EE', '#A3E635'];

  const COMP_PRESET_CATALOG = [
    { ticker: 'CDI', name: 'Taxa CDI (100% CDI)', category: 'Índice / Renda Fixa', annualRatePct: 10.8, isBenchmark: true },
    { ticker: 'IPCA', name: 'Inflação Oficial (IPCA)', category: 'Índice / Inflação', annualRatePct: 4.8, isBenchmark: true },
    { ticker: 'IFIX', name: 'Índice de Fundos Imobiliários', category: 'Índice B3', annualRatePct: 8.9, isBenchmark: true },
    { ticker: 'IBOV', name: 'Índice Bovespa', category: 'Índice B3', annualRatePct: 10.2, isBenchmark: true },
    { ticker: 'IVVB11', name: 'iShares S&P 500 BRL', category: 'ETF Exterior', annualRatePct: 19.4, isBenchmark: false },
    { ticker: 'BOVA11', name: 'iShares Ibovespa Fundo de Índice', category: 'ETF BR', annualRatePct: 10.2, isBenchmark: false },
    { ticker: 'SMAL11', name: 'iShares Small Cap', category: 'ETF BR', annualRatePct: 9.1, isBenchmark: false },
    { ticker: 'POUPANÇA', name: 'Caderneta de Poupança', category: 'Poupança', annualRatePct: 7.4, isBenchmark: true },
    { ticker: 'TESOURO SELIC', name: 'Tesouro Selic LFT', category: 'Tesouro Direto', annualRatePct: 10.9, isBenchmark: false },
    { ticker: 'CDB 110% CDI', name: 'CDB Liquidez Diária 110% CDI', category: 'CDB', annualRatePct: 11.88, isBenchmark: false },
    { ticker: 'LCI / LCA 92%', name: 'LCI/LCA Isenta IR 92% CDI', category: 'LCI / LCA', annualRatePct: 11.6, isBenchmark: false },
    { ticker: 'FUNDO DI', name: 'Fundo de Investimento Referenciado DI', category: 'Fundos de Investimento', annualRatePct: 10.3, isBenchmark: false },
    { ticker: 'PREVIDÊNCIA', name: 'Previdência Privada Renda Fixa/Multi', category: 'Previdência Privada', annualRatePct: 10.5, isBenchmark: false },
    { ticker: 'BTLG11', name: 'BTG Pactual Logística FII', category: 'FIIs', annualRatePct: 14.2, isBenchmark: false },
    { ticker: 'KNCR11', name: 'Kinea Rendimentos Imobiliários FII', category: 'FIIs', annualRatePct: 13.6, isBenchmark: false },
    { ticker: 'ALZR11', name: 'Alianza Trust Renda Imobiliária FII', category: 'FIIs', annualRatePct: 12.8, isBenchmark: false },
    { ticker: 'MXRF11', name: 'Maxi Renda FII', category: 'FIIs', annualRatePct: 13.1, isBenchmark: false },
    { ticker: 'HGLG11', name: 'CSHG Logística FII', category: 'FIIs', annualRatePct: 12.4, isBenchmark: false },
    { ticker: 'KNCA11', name: 'Kinea Crédito Agro FiAgro', category: 'FiAgro', annualRatePct: 14.8, isBenchmark: false },
    { ticker: 'VGIA11', name: 'Valora CRA FiAgro', category: 'FiAgro', annualRatePct: 15.1, isBenchmark: false },
    { ticker: 'PETR4', name: 'Petrobras PN', category: 'Ações BR', annualRatePct: 18.5, isBenchmark: false },
    { ticker: 'VALE3', name: 'Vale ON', category: 'Ações BR', annualRatePct: 15.2, isBenchmark: false },
    { ticker: 'BBAS3', name: 'Banco do Brasil ON', category: 'Ações BR', annualRatePct: 16.4, isBenchmark: false },
    { ticker: 'B3SA3', name: 'B3 S.A. - Brasil, Bolsa, Balcão', category: 'Ações BR', annualRatePct: 12.1, isBenchmark: false },
    { ticker: 'ITUB4', name: 'Itaú Unibanco PN', category: 'Ações BR', annualRatePct: 14.9, isBenchmark: false },
    { ticker: 'WEGE3', name: 'WEG ON', category: 'Ações BR', annualRatePct: 21.5, isBenchmark: false },
    { ticker: 'VOO', name: 'Vanguard S&P 500 ETF (USD+Câmbio)', category: 'ETF Exterior', annualRatePct: 19.6, isBenchmark: false },
    { ticker: 'SCHD', name: 'Schwab US Dividend Equity ETF', category: 'ETF Exterior', annualRatePct: 16.8, isBenchmark: false },
    { ticker: 'O', name: 'Realty Income Corp (REIT)', category: 'REITs', annualRatePct: 14.5, isBenchmark: false },
    { ticker: 'AAPL', name: 'Apple Inc. (Stock EUA)', category: 'Stocks', annualRatePct: 22.4, isBenchmark: false },
    { ticker: 'BTC', name: 'Bitcoin (Cripto)', category: 'Cripto', annualRatePct: 34.0, isBenchmark: false }
  ];

  const handleAddComparisonItem = async (rawSymbol, forcedCategory = null) => {
    const clean = String(rawSymbol || '').trim().toUpperCase();
    if (!clean) return;

    if (compItems.some((item) => item.ticker === clean)) {
      setSyncMessage(`"${clean}" já está na comparação.`);
      setTimeout(() => setSyncMessage(''), 3000);
      return;
    }

    if (compItems.length >= 8) {
      setSyncMessage('Limite de 8 ativos/índices simultâneos na comparação. Remova um para adicionar outro.');
      setTimeout(() => setSyncMessage(''), 4000);
      return;
    }

    setIsAddingCompAsset(true);
    const usedColors = new Set(compItems.map((c) => c.color));
    const nextColor = COMP_PALETTE.find((col) => !usedColors.has(col)) || COMP_PALETTE[compItems.length % COMP_PALETTE.length];

    const preset = COMP_PRESET_CATALOG.find((p) => p.ticker === clean);
    const fromPort = assets.find((a) => a.ticker.toUpperCase() === clean);

    let resolvedName = preset?.name || fromPort?.name || clean;
    let resolvedCategory =
      forcedCategory && forcedCategory !== 'Todos'
        ? forcedCategory
        : preset?.category ||
          fromPort?.category ||
          (/^[A-Z]{4}11$/.test(clean) ? 'FIIs' : /^[A-Z0-9]{3,6}(3|4|5|6)$/.test(clean) ? 'Ações BR' : 'Stocks');
    let resolvedAnnualRate = preset?.annualRatePct ?? 12.5;
    let isBench = Boolean(preset?.isBenchmark);

    if (fromPort && fromPort.avgPrice > 0 && fromPort.lastDiv > 0) {
      const yocPct = ((fromPort.lastDiv * 12) / fromPort.avgPrice) * 100;
      resolvedAnnualRate = Number(Math.min(38, Math.max(6, yocPct + 4.5)).toFixed(2));
    }

    if (!isBench && !FIXED_INCOME_CATEGORIES.includes(resolvedCategory)) {
      try {
        const live = await fetchUniversalAssetQuote({
          ticker: clean,
          category: resolvedCategory,
          currency: ['Stocks', 'REITs', 'ETF Exterior'].includes(resolvedCategory) ? 'USD' : 'BRL',
          name: resolvedName,
          lastDiv: 0,
          dailyChangePct: 0
        });
        if (live && live.price > 0) {
          if (live.name) resolvedName = live.name;
          if (live.lastDiv > 0) {
            const dyLive = ((live.lastDiv * 12) / live.price) * 100;
            resolvedAnnualRate = Number(Math.min(38, Math.max(6, dyLive + 4.8)).toFixed(2));
          }
        }
      } catch {
        // mantém estimativa
      }
    }

    setCompSelectedItems((prev) => [
      ...prev,
      {
        id: `${clean}-${Date.now()}`,
        ticker: clean,
        name: resolvedName,
        category: resolvedCategory,
        annualRatePct: resolvedAnnualRate,
        color: nextColor,
        isBenchmark: isBench
      }
    ]);
    setCompSearchQuery('');
    setIsAddingCompAsset(false);
  };

  const handleAnalyzeTickerLookup = async (rawTicker) => {
    let clean = String(rawTicker || '').trim().toUpperCase();
    if (clean === 'CSMG') clean = 'CSMG3';
    if (!clean) return;
    if (!isAllowedStockTicker(clean)) {
      setSyncMessage(`O ticker "${clean}" não é uma ação. Esta análise aceita somente Ações (ex: PETR4, VALE3, BBAS3, CSMG3, B3SA3, AAPL) — FIIs e outros ativos não são aceitos.`);
      setTimeout(() => setSyncMessage(''), 5500);
      return;
    }
    setIsFetchingStockTicker(true);
    setSyncMessage('');

    const fromPortfolio = assets.find((a) => a.ticker.toUpperCase() === clean);
    const fromCatalog = STOCK_CATALOG_BR[clean];

    let price = fromCatalog?.price ?? (fromPortfolio ? Number(fromPortfolio.currentPrice) : 32.0);
    let name = fromCatalog?.name ?? (fromPortfolio ? fromPortfolio.name : `${clean} S.A.`);
    let lpa = fromCatalog?.lpa ?? Number((price / 8.5).toFixed(2));
    let vpa = fromCatalog?.vpa ?? Number((price * 0.9).toFixed(2));
    let dps12m =
      fromCatalog?.dps12m ??
      (fromPortfolio && fromPortfolio.lastDiv > 0
        ? Number((fromPortfolio.lastDiv * 12).toFixed(2))
        : Number((price * 0.065).toFixed(2)));
    let roe = fromCatalog?.roe ?? 18.0;
    let netMargin = fromCatalog?.netMargin ?? 16.5;
    let debtEbitda = fromCatalog?.netDebtEbitda ?? 1.1;
    let payout = fromCatalog?.payout ?? 50.0;
    let summary =
      fromCatalog?.summary ??
      `Análise fundamentalista gerada para ${name} (${clean}). Avalie o lucro por ação (LPA), patrimônio líquido (VPA), previsibilidade de dividendos e alavancagem financeira antes de investir.`;

    let liveQuoteInfo = null;
    let liveFundamentalsFetched = false;

    // 1. Consulta rota serverless /api/quotes para puxar cotação atualizada (BR ou EUA)
    const isB3Sym = /^[A-Z0-9]{3,6}(3|4|5|6|11)$/.test(clean);
    try {
      const apiRes = await fetch(
        `/api/quotes?symbol=${encodeURIComponent(clean)}&market=${isB3Sym ? 'BR' : 'US'}&_=${Date.now()}`
      );
      if (apiRes.ok) {
        const qData = await apiRes.json();
        if (qData && typeof qData.price === 'number' && qData.price > 0) {
          price = Number(qData.price.toFixed(2));
          if (qData.name) name = qData.name;
          if (typeof qData.lastDiv === 'number' && qData.lastDiv > 0) {
            dps12m = Number((qData.lastDiv * 12).toFixed(2));
          }
          liveQuoteInfo = { price, source: qData.source || 'Mercado ao vivo' };
        }
      }
    } catch {
      // prossegue para fontes públicas diretas
    }

    // 2. Se ainda não obteve cotação ao vivo, tenta fontes públicas diretas (Brapi / Yahoo / Stooq)
    if (!liveQuoteInfo) {
      liveQuoteInfo = await fetchLiveStockPriceAnywhere(clean);
      if (liveQuoteInfo && liveQuoteInfo.price > 0) {
        price = liveQuoteInfo.price;
        if (liveQuoteInfo.name) name = liveQuoteInfo.name;
      }
    }

    // 3. Se veio cotação ao vivo de ticker fora do catálogo fixo, recalcula premissas proporcionais à cotação atual
    if (liveQuoteInfo && liveQuoteInfo.price > 0 && !fromCatalog) {
      lpa = Number((price / 8.5).toFixed(2));
      vpa = Number((price * 0.9).toFixed(2));
      dps12m = Number((price * 0.065).toFixed(2));
    }

    // 4. Consulta brapi.dev com módulos fundamentalistas (e token se disponível)
    try {
      const tokenParam = BRAPI_TOKEN ? `&token=${encodeURIComponent(BRAPI_TOKEN)}` : '';
      const res = await fetch(
        `https://brapi.dev/api/quote/${encodeURIComponent(clean)}?fundamental=true&modules=summaryProfile,financialData,defaultKeyStatistics${tokenParam}`
      );
      if (res.ok) {
        const data = await res.json();
        const q = data?.results?.[0];
        if (q) {
          const longOrShort = `${q.longName || ''} ${q.shortName || ''}`.toUpperCase();
          if (
            longOrShort.includes('FII ') ||
            longOrShort.includes('FDO INV IMOB') ||
            longOrShort.includes('FUNDO DE INVESTIMENTO IMOBILIARIO') ||
            longOrShort.includes('FIAGRO') ||
            longOrShort.includes('ETF') ||
            longOrShort.includes('REIT')
          ) {
            setIsFetchingStockTicker(false);
            setSyncMessage(`"${clean}" é um FII/ETF/REIT. Nesta aba só são aceitas Ações!`);
            setTimeout(() => setSyncMessage(''), 5500);
            return;
          }
          if (typeof q.regularMarketPrice === 'number' && q.regularMarketPrice > 0) {
            price = Number(q.regularMarketPrice.toFixed(2));
            liveQuoteInfo = { price, source: 'Brapi' };
          }
          name = q.longName || q.shortName || name;

          const fData = q.financialData || {};
          const kStats = q.defaultKeyStatistics || {};
          const sProf = q.summaryProfile || {};

          const apiLpa =
            typeof kStats.trailingEps === 'number' && kStats.trailingEps !== 0
              ? kStats.trailingEps
              : typeof q.earningsPerShare === 'number' && q.earningsPerShare !== 0
              ? q.earningsPerShare
              : null;

          const apiVpa =
            typeof kStats.bookValue === 'number' && kStats.bookValue !== 0
              ? kStats.bookValue
              : typeof q.bookValue === 'number' && q.bookValue !== 0
              ? q.bookValue
              : null;

          const apiRoe =
            typeof fData.returnOnEquity === 'number'
              ? Number((fData.returnOnEquity * 100).toFixed(1))
              : null;

          const apiMargin =
            typeof fData.profitMargins === 'number'
              ? Number((fData.profitMargins * 100).toFixed(1))
              : null;

          const apiDebtToEq =
            typeof fData.debtToEquity === 'number'
              ? Number((fData.debtToEquity / 100).toFixed(2))
              : null;

          const apiPayout =
            typeof kStats.payoutRatio === 'number'
              ? Number((kStats.payoutRatio * 100).toFixed(0))
              : null;

          if (apiLpa !== null || apiVpa !== null || apiRoe !== null || apiMargin !== null) {
            liveFundamentalsFetched = true;
          }
          if (apiLpa !== null) lpa = Number(apiLpa.toFixed(2));
          if (apiVpa !== null) vpa = Number(apiVpa.toFixed(2));
          if (apiRoe !== null) roe = apiRoe;
          if (apiMargin !== null) netMargin = apiMargin;
          if (apiDebtToEq !== null) debtEbitda = apiDebtToEq;
          if (apiPayout !== null) payout = apiPayout;

          if (typeof sProf.longBusinessSummary === 'string' && sProf.longBusinessSummary.trim().length > 20) {
            summary = sProf.longBusinessSummary.trim();
          }
        }
      }
    } catch {
      // mantém cotação já obtida
    }

    const p_l = lpa > 0 ? Number((price / lpa).toFixed(2)) : 0;
    const p_vp = vpa > 0 ? Number((price / vpa).toFixed(2)) : 0;
    const dy = price > 0 ? Number(((dps12m / price) * 100).toFixed(2)) : 0;

    setCustomStockData((prev) => ({
      ...prev,
      ticker: clean,
      name,
      price,
      lpa,
      vpa,
      dps12m,
      roe,
      netMargin,
      dy,
      p_l,
      p_vp,
      netDebtEbitda: debtEbitda,
      payout,
      summary
    }));
    setSelectedAnalysisTicker('CUSTOM');
    setIsFetchingStockTicker(false);
    setSyncMessage(
      liveQuoteInfo
        ? `Cotação de ${clean} atualizada (${liveQuoteInfo.source}: R$ ${price.toFixed(2).replace('.', ',')}) e análise recalculada!`
        : `Cotação de referência para ${clean} carregada (R$ ${price.toFixed(2).replace('.', ',')}). Você pode ajustar qualquer indicador abaixo.`
    );
    setTimeout(() => setSyncMessage(''), 4500);
  };

  // ESTADOS DA ABA COMPARAÇÃO (MÚLTIPLOS ATIVOS E BENCHMARKS)
  const [compPeriod, setCompPeriod] = useState('10a'); // '3m' | '1a' | '2a' | '5a' | '10a'
  const [compAmount, setCompAmount] = useState(1000);
  const [compAmountInput, setCompAmountInput] = useState('1000');
  const [compSearchQuery, setCompSearchQuery] = useState('');
  const [compSelectedCategory, setCompSelectedCategory] = useState('Todos');
  const [compItems, setCompSelectedItems] = useState([
    { id: 'BTLG11', ticker: 'BTLG11', name: 'BTG Pactual Logística', category: 'FIIs', annualRatePct: 14.2, color: '#FF6B00', isBenchmark: false },
    { id: 'CDI', ticker: 'CDI', name: 'Certificado de Depósito Interbancário', category: 'Renda Fixa / Índice', annualRatePct: 10.8, color: '#38BDF8', isBenchmark: true },
    { id: 'IFIX', ticker: 'IFIX', name: 'Índice de Fundos Imobiliários', category: 'Índice B3', annualRatePct: 8.9, color: '#10B981', isBenchmark: true },
    { id: 'IBOV', ticker: 'IBOV', name: 'Ibovespa', category: 'Índice B3', annualRatePct: 10.2, color: '#FBBF24', isBenchmark: true },
    { id: 'IVVB11', ticker: 'IVVB11', name: 'iShares S&P 500 FIC FIA', category: 'ETF Exterior', annualRatePct: 19.4, color: '#A855F7', isBenchmark: false }
  ]);
  const [isAddingCompAsset, setIsAddingCompAsset] = useState(false);
  const [compHoverStep, setCompHoverStep] = useState(null);

  // ESTADOS DA ABA LISTA DE INTERESSES (WATCHLIST ATÉ 8 ATIVOS + ALERTAS DE PREÇO MAIOR/MENOR)
  const [watchlistItems, setWatchlistItems] = useState(() => {
    try {
      const saved = localStorage.getItem('rendaviva_watchlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [watchlistSearchQuery, setWatchlistSearchQuery] = useState('');
  const [watchlistSelectedCategory, setWatchlistSelectedCategory] = useState('Ações BR');
  const [watchlistAlertCondition, setWatchlistAlertCondition] = useState('below'); // 'below' | 'above'
  const [watchlistAlertTargetInput, setWatchlistAlertTargetInput] = useState('');
  const [isAddingWatchlistItem, setIsAddingWatchlistItem] = useState(false);
  const [isRefreshingWatchlist, setIsRefreshingWatchlist] = useState(false);

  const saveWatchlistImmediate = (nextList) => {
    try {
      localStorage.setItem('rendaviva_watchlist', JSON.stringify(nextList));
    } catch {
      // ignora erro de quota
    }
    if (currentUser && isSupabaseConfigured && supabase) {
      supabase
        .from('user_portfolios')
        .upsert(
          {
            user_id: currentUser.id,
            assets,
            dividends,
            income_goal: incomeGoal,
            patrimony_goal: patrimonyGoal,
            goal_monthly_aporte: goalMonthlyAporte,
            watchlist: nextList,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'user_id' }
        )
        .then(() => {})
        .catch(() => {});
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('rendaviva_watchlist', JSON.stringify(watchlistItems));
    } catch {
      // ignora erro de quota
    }
  }, [watchlistItems]);

  const evaluateWatchlistAlertsPure = (itemsToCheck) => {
    const triggeredMessages = [];
    const updated = itemsToCheck.map((item) => {
      if (
        item.alertManuallyDisabled ||
        !item.alertEnabled ||
        item.alertTriggered ||
        !item.alertPrice ||
        item.alertPrice <= 0 ||
        !item.currentPrice ||
        item.currentPrice <= 0
      ) {
        return item;
      }
      const hitBelow = item.alertCondition === 'below' && item.currentPrice <= item.alertPrice;
      const hitAbove = item.alertCondition === 'above' && item.currentPrice >= item.alertPrice;
      if (hitBelow || hitAbove) {
        const currSym = item.currency === 'USD' ? 'US$' : 'R$';
        const condText = hitBelow ? 'atingiu ou caiu abaixo de' : 'atingiu ou superou';
        triggeredMessages.push(
          `Alerta de Preço (${item.ticker}): cotação atual ${currSym} ${item.currentPrice.toFixed(2).replace('.', ',')} ${condText} ${currSym} ${Number(item.alertPrice).toFixed(2).replace('.', ',')}!`
        );
        return { ...item, alertTriggered: true };
      }
      return item;
    });
    return { updated, triggeredMessages };
  };

  const checkWatchlistAlerts = (itemsToCheck) => {
    const { updated, triggeredMessages } = evaluateWatchlistAlertsPure(itemsToCheck);
    if (triggeredMessages.length > 0) {
      const msg = triggeredMessages[0];
      setSyncMessage(msg);
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification('RendaMeta — Alerta de Preço Atingido!', { body: msg });
        } catch {
          // ignora em navegadores sem suporte
        }
      }
    }
    return updated;
  };

  const refreshWatchlistQuotes = async (silent = false) => {
    if (watchlistItems.length === 0) {
      if (!silent) {
        setSyncMessage('Adicione ativos à sua Lista de Interesses para atualizar cotações.');
        setTimeout(() => setSyncMessage(''), 3500);
      }
      return;
    }
    if (!silent) setIsRefreshingWatchlist(true);
    try {
      const refreshed = await Promise.all(
        watchlistItems.map(async (item) => {
          const live = await fetchUniversalAssetQuote({
            ticker: item.ticker,
            category: item.category,
            currency: item.currency,
            name: item.name,
            lastDiv: 0,
            dailyChangePct: item.dailyChangePct || 0
          });
          if (live && live.price > 0) {
            return {
              ...item,
              name: live.name || item.name,
              currentPrice: live.price,
              dailyChangePct: typeof live.changePct === 'number' ? live.changePct : item.dailyChangePct,
              updatedAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
            };
          }
          return item;
        })
      );
      const checked = checkWatchlistAlerts(refreshed);
      setWatchlistItems(checked);
      saveWatchlistImmediate(checked);
      if (!silent) {
        setSyncMessage('Cotações e alertas da Lista de Interesses atualizados!');
        setTimeout(() => setSyncMessage(''), 3500);
      }
    } finally {
      if (!silent) setIsRefreshingWatchlist(false);
    }
  };

  useEffect(() => {
    if (watchlistItems.length === 0) return;
    const timer = setInterval(() => {
      refreshWatchlistQuotes(true);
    }, 60000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchlistItems.length]);

  const handleAddWatchlistItem = async (e) => {
    e.preventDefault();
    if (!isPro) {
      setShowPlanModal(true);
      return;
    }
    const clean = String(watchlistSearchQuery || '').trim().toUpperCase();
    if (!clean) return;

    if (watchlistItems.some((item) => item.ticker === clean)) {
      setSyncMessage(`O ativo "${clean}" já está na sua Lista de Interesses.`);
      setTimeout(() => setSyncMessage(''), 3500);
      return;
    }

    if (watchlistItems.length >= 8) {
      setSyncMessage('Limite máximo de 8 ativos na Lista de Interesses atingido. Remova um ativo para adicionar outro.');
      setTimeout(() => setSyncMessage(''), 4500);
      return;
    }

    setIsAddingWatchlistItem(true);
    const isUSD = ['Stocks', 'REITs', 'ETF Exterior', 'Time Deposit', 'Bonds'].includes(watchlistSelectedCategory);
    const currency = isUSD ? 'USD' : 'BRL';
    const preset = COMP_PRESET_CATALOG.find((p) => p.ticker === clean);
    const fromPort = assets.find((a) => a.ticker.toUpperCase() === clean);

    let resolvedName = preset?.name || fromPort?.name || clean;
    let resolvedPrice = fromPort?.currentPrice || 0;
    let resolvedDayPct = typeof fromPort?.dailyChangePct === 'number' ? fromPort.dailyChangePct : 0;

    try {
      const live = await fetchUniversalAssetQuote({
        ticker: clean,
        category: watchlistSelectedCategory,
        currency,
        name: resolvedName,
        lastDiv: 0,
        dailyChangePct: resolvedDayPct
      });
      if (live && live.price > 0) {
        resolvedPrice = live.price;
        resolvedDayPct = typeof live.changePct === 'number' ? live.changePct : resolvedDayPct;
        if (live.name) resolvedName = live.name;
      }
    } catch {
      // mantém fallback se offline
    }

    const parsedTarget = parseFlexibleDecimal(watchlistAlertTargetInput);
    const hasAlert = Number.isFinite(parsedTarget) && parsedTarget > 0;

    const newItem = {
      id: `watch-${clean}-${Date.now()}`,
      ticker: clean,
      name: resolvedName,
      category: watchlistSelectedCategory,
      currency,
      currentPrice: resolvedPrice,
      dailyChangePct: resolvedDayPct,
      alertEnabled: hasAlert,
      alertCondition: watchlistAlertCondition,
      alertPrice: hasAlert ? Number(parsedTarget.toFixed(2)) : null,
      alertTriggered: false,
      updatedAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    const nextList = checkWatchlistAlerts([...watchlistItems, newItem]);
    setWatchlistItems(nextList);
    setWatchlistSearchQuery('');
    setWatchlistAlertTargetInput('');
    setIsAddingWatchlistItem(false);
    setSyncMessage(`${clean} adicionado à Lista de Interesses (${nextList.length}/8)!`);
    setTimeout(() => setSyncMessage(''), 3500);
  };

  const [monthlyContribution, setMonthlyContribution] = useState(500);
  const [monthlyContributionInput, setMonthlyContributionInput] = useState('500');
  const [yearsSim, setYearsSim] = useState(10);
  const FII_FALLBACK_DIVS = {
    ALZR11: { price: 9.75, lastDiv: 0.085, name: 'Alianza Trust Renda Imobiliária FII' },
    KNCR11: { price: 104.61, lastDiv: 1.00, name: 'Kinea Rendimentos Imobiliários FII' },
    BTLG11: { price: 98.50, lastDiv: 0.81, name: 'BTG Pactual Logística FII' },
    MXRF11: { price: 10.12, lastDiv: 0.10, name: 'Maxi Renda FII' },
    HGLG11: { price: 162.90, lastDiv: 1.10, name: 'CSHG Logística FII' },
    XPML11: { price: 108.50, lastDiv: 0.92, name: 'XP Malls FII' },
    XPLG11: { price: 104.20, lastDiv: 0.78, name: 'XP Log FII' },
    HGBS11: { price: 224.00, lastDiv: 1.85, name: 'Hedge Brasil Shopping FII' },
    VISC11: { price: 118.60, lastDiv: 0.96, name: 'Vinci Shopping Centers FII' }
  };

  const [simCustomOverride, setSimCustomOverride] = useState({
    ticker: 'MXRF11',
    price: '10.12',
    lastDiv: '0.10',
    qty: '320'
  });
  const [simUserEditedDiv, setSimUserEditedDiv] = useState(false);

  const fiiAssets = useMemo(
    () => assets.filter((a) => a.category === 'FIIs'),
    [assets]
  );

  const fetchAutoFiiDividend = async (fiiTicker, fallbackPrice, fallbackDiv, forceDiv = false) => {
    const clean = String(fiiTicker || '').trim().toUpperCase();
    if (!clean) return;
    let resolvedPrice = fallbackPrice;
    let resolvedDiv = fallbackDiv;

    try {
      const res = await fetch(
        `https://brapi.dev/api/quote/${encodeURIComponent(clean)}?dividends=true`
      );
      if (res.ok) {
        const data = await res.json();
        const q = data?.results?.[0];
        if (q) {
          if (typeof q.regularMarketPrice === 'number' && q.regularMarketPrice > 0) {
            resolvedPrice = Number(q.regularMarketPrice.toFixed(2));
          }
          const cashDivs = q?.dividendsData?.cashDividends;
          if (Array.isArray(cashDivs) && cashDivs.length > 0) {
            const latestDiv = cashDivs[0]?.rate ?? cashDivs[0]?.value;
            if (typeof latestDiv === 'number' && latestDiv > 0) {
              resolvedDiv = Number(latestDiv.toFixed(4));
            }
          }
        }
      }
    } catch {
      // mantém valor automático disponível
    }

    setSimCustomOverride((prev) => {
      if (prev.ticker !== clean) return prev;
      return {
        ...prev,
        price: resolvedPrice > 0 ? String(resolvedPrice) : prev.price,
        lastDiv:
          forceDiv || !simUserEditedDiv
            ? resolvedDiv > 0
              ? String(resolvedDiv)
              : prev.lastDiv
            : prev.lastDiv
      };
    });
  };

  useEffect(() => {
    const found =
      fiiAssets.find((a) => a.ticker === selectedSimTicker) ||
      fiiAssets[0] || {
        ticker: 'MXRF11',
        currentPrice: FII_FALLBACK_DIVS.MXRF11.price,
        lastDiv: FII_FALLBACK_DIVS.MXRF11.lastDiv,
        qty: 100
      };

    const preset = FII_FALLBACK_DIVS[found.ticker];
    const hasCustomRealDiv = found.lastDiv > 0 && !(found.lastDiv === 0.10 && found.ticker !== 'MXRF11');
    const autoDiv = hasCustomRealDiv ? found.lastDiv : (preset?.lastDiv ?? 0.085);
    const autoPrice = found.currentPrice > 0 ? found.currentPrice : (preset?.price ?? 10.0);

    setSimUserEditedDiv(false);
    setSimCustomOverride({
      ticker: found.ticker,
      price: String(autoPrice),
      lastDiv: String(autoDiv),
      qty: String(found.qty || 100)
    });

    fetchAutoFiiDividend(found.ticker, autoPrice, autoDiv, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSimTicker]);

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
    localStorage.setItem('rendaviva_usd_pct', String(usdChangePct));
  }, [usdChangePct]);

  useEffect(() => {
    localStorage.setItem('rendaviva_ibov_pts', String(ibovPoints));
  }, [ibovPoints]);

  useEffect(() => {
    localStorage.setItem('rendaviva_ibov_pct', String(ibovChangePct));
  }, [ibovChangePct]);

  useEffect(() => {
    localStorage.setItem('rendaviva_btc_usd', String(btcPriceUSD));
  }, [btcPriceUSD]);

  useEffect(() => {
    localStorage.setItem('rendaviva_btc_pct', String(btcChangePct));
  }, [btcChangePct]);

  useEffect(() => {
    localStorage.setItem('rendaviva_sp500_pts', String(sp500Points));
  }, [sp500Points]);

  useEffect(() => {
    localStorage.setItem('rendaviva_sp500_pct', String(sp500ChangePct));
  }, [sp500ChangePct]);

  const fetchMarketHeaderIndicators = async (silent = true) => {
    let usdOk = false;
    let ibovOk = false;
    let btcOk = false;
    let sp500Ok = false;

    try {
      const usdRes = await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL');
      if (usdRes.ok) {
        const usdData = await usdRes.json();
        const bid = parseFloat(usdData?.USDBRL?.bid);
        const pct = parseFloat(usdData?.USDBRL?.pctChange);
        if (!isNaN(bid) && bid > 0) {
          setUsdRate(Number(bid.toFixed(2)));
          usdOk = true;
        }
        if (!isNaN(pct)) {
          setUsdChangePct(Number(pct.toFixed(2)));
        }
      }
    } catch {
      // mantém valor salvo se offline
    }

    if (!silent) {
      try {
        const ibovRes = await fetch(`https://brapi.dev/api/quote/%5EBVSP`);
        if (ibovRes.ok) {
          const ibovData = await ibovRes.json();
          const q = ibovData?.results?.[0];
          if (q && typeof q.regularMarketPrice === 'number') {
            setIbovPoints(Math.round(q.regularMarketPrice));
            ibovOk = true;
          }
          if (q && typeof q.regularMarketChangePercent === 'number') {
            const pct = Number(q.regularMarketChangePercent.toFixed(2));
            setIbovChangePct(pct);
            setBenchmarks((prev) =>
              prev.map((b) => (b.id === 'ibov' ? { ...b, changePct: pct } : b))
            );
            ibovOk = true;
          }
        }
      } catch {
        // fallback abaixo
      }

      if (!ibovOk) {
        try {
          const yahooUrl = encodeURIComponent(`https://query1.finance.yahoo.com/v8/finance/chart/%5EBVSP?interval=1m&range=1d&_=${Date.now()}`);
          const proxyRes = await fetch(`https://api.allorigins.win/get?url=${yahooUrl}`);
          if (proxyRes.ok) {
            const wrapper = await proxyRes.json();
            const parsed = JSON.parse(wrapper.contents);
            const meta = parsed?.chart?.result?.[0]?.meta;
            const price = meta?.regularMarketPrice;
            const prevClose = meta?.chartPreviousClose || meta?.previousClose;
            if (typeof price === 'number' && price > 0) {
              setIbovPoints(Math.round(price));
              ibovOk = true;
              if (typeof prevClose === 'number' && prevClose > 0) {
                const pct = Number((((price - prevClose) / prevClose) * 100).toFixed(2));
                setIbovChangePct(pct);
                setBenchmarks((prev) =>
                  prev.map((b) => (b.id === 'ibov' ? { ...b, changePct: pct } : b))
                );
              }
            }
          }
        } catch {
          // mantém valor atual se indisponível
        }
      }
    }

    // BTC via Binance REST (rápido e em tempo real) + fallback AwesomeAPI
    try {
      const binanceRes = await fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT');
      if (binanceRes.ok) {
        const bData = await binanceRes.json();
        const lastPrice = parseFloat(bData?.lastPrice);
        const pct = parseFloat(bData?.priceChangePercent);
        if (!isNaN(lastPrice) && lastPrice > 0) {
          setBtcPriceUSD(lastPrice);
          btcOk = true;
          const fixedPct = !isNaN(pct) ? Number(pct.toFixed(2)) : btcChangePct;
          if (!isNaN(pct)) {
            setBtcChangePct(fixedPct);
            setBenchmarks((prev) =>
              prev.map((b) => (b.id === 'btc' ? { ...b, changePct: fixedPct } : b))
            );
          }
          setAssets((prev) =>
            prev.map((a) =>
              a.ticker === 'BTC'
                ? { ...a, currentPrice: lastPrice, dailyChangePct: fixedPct }
                : a
            )
          );
        }
      }
    } catch {
      // fallback abaixo
    }

    if (!btcOk) {
      try {
        const btcRes = await fetch('https://economia.awesomeapi.com.br/json/last/BTC-USD');
        if (btcRes.ok) {
          const btcData = await btcRes.json();
          const bid = parseFloat(btcData?.BTCUSD?.bid);
          const pct = parseFloat(btcData?.BTCUSD?.pctChange);
          if (!isNaN(bid) && bid > 0) {
            setBtcPriceUSD(bid);
            btcOk = true;
            const fixedPct = !isNaN(pct) ? Number(pct.toFixed(2)) : btcChangePct;
            if (!isNaN(pct)) {
              setBtcChangePct(fixedPct);
              setBenchmarks((prev) =>
                prev.map((b) => (b.id === 'btc' ? { ...b, changePct: fixedPct } : b))
              );
            }
            setAssets((prev) =>
              prev.map((a) =>
                a.ticker === 'BTC'
                  ? { ...a, currentPrice: bid, dailyChangePct: fixedPct }
                  : a
              )
            );
          }
        }
      } catch {
        // mantém valor salvo se indisponível
      }
    }

    // S&P 500 (^GSPC) em tempo real via Yahoo Finance (intraday 1m) + fallback Brapi
    try {
      const spUrl = encodeURIComponent(`https://query1.finance.yahoo.com/v8/finance/chart/%5EGSPC?interval=1m&range=1d&_=${Date.now()}`);
      const spProxyRes = await fetch(`https://api.allorigins.win/get?url=${spUrl}`);
      if (spProxyRes.ok) {
        const wrapper = await spProxyRes.json();
        const parsed = JSON.parse(wrapper.contents);
        const meta = parsed?.chart?.result?.[0]?.meta;
        const price = meta?.regularMarketPrice;
        const prevClose = meta?.chartPreviousClose || meta?.previousClose;
        if (typeof price === 'number' && price > 0) {
          setSp500Points(Number(price.toFixed(2)));
          sp500Ok = true;
          if (typeof prevClose === 'number' && prevClose > 0) {
            const pct = Number((((price - prevClose) / prevClose) * 100).toFixed(2));
            setSp500ChangePct(pct);
            setBenchmarks((prev) =>
              prev.map((b) => (b.id === 'sp500' ? { ...b, changePct: pct } : b))
            );
          }
        }
      }
    } catch {
      // fallback Brapi abaixo
    }

    if (!sp500Ok) {
      try {
          const spBrapi = await fetch(`https://brapi.dev/api/quote/%5EGSPC`);
        if (spBrapi.ok) {
          const spData = await spBrapi.json();
          const q = spData?.results?.[0];
          if (q && typeof q.regularMarketPrice === 'number') {
            setSp500Points(Number(q.regularMarketPrice.toFixed(2)));
            sp500Ok = true;
          }
          if (q && typeof q.regularMarketChangePercent === 'number') {
            const pct = Number(q.regularMarketChangePercent.toFixed(2));
            setSp500ChangePct(pct);
            setBenchmarks((prev) =>
              prev.map((b) => (b.id === 'sp500' ? { ...b, changePct: pct } : b))
            );
            sp500Ok = true;
          }
        }
      } catch {
        // mantém valor atual se indisponível
      }
    }

    if (!silent && (usdOk || ibovOk || btcOk || sp500Ok)) {
      setSyncMessage('USD, IBOV, Bitcoin (BTC) e S&P 500 atualizados em tempo real!');
      setTimeout(() => setSyncMessage(''), 4000);
    }
  };

  // Stream em tempo real (tick-a-tick) do Bitcoin via Binance WebSocket
  useEffect(() => {
    let ws = null;
    let reconnectTimer = null;
    let isMounted = true;

    const connectBtcStream = () => {
      try {
        ws = new WebSocket('wss://stream.binance.com:9443/ws/btcusdt@ticker');
        ws.onopen = () => {
          if (isMounted) setBtcLiveConnected(true);
        };
        ws.onmessage = (event) => {
          if (!isMounted) return;
          try {
            const data = JSON.parse(event.data);
            const livePrice = parseFloat(data?.c);
            const livePct = parseFloat(data?.P);
            if (!isNaN(livePrice) && livePrice > 0) {
              setBtcPriceUSD(livePrice);
              const fixedPct = !isNaN(livePct) ? Number(livePct.toFixed(2)) : null;
              if (fixedPct !== null) {
                setBtcChangePct(fixedPct);
                setBenchmarks((prev) =>
                  prev.map((b) => (b.id === 'btc' ? { ...b, changePct: fixedPct } : b))
                );
              }
              setAssets((prev) =>
                prev.map((a) =>
                  a.ticker === 'BTC'
                    ? {
                        ...a,
                        currentPrice: livePrice,
                        dailyChangePct: fixedPct !== null ? fixedPct : a.dailyChangePct
                      }
                    : a
                )
              );
            }
          } catch {
            // ignora pacote malformado
          }
        };
        ws.onclose = () => {
          if (isMounted) {
            setBtcLiveConnected(false);
            reconnectTimer = setTimeout(connectBtcStream, 5000);
          }
        };
        ws.onerror = () => {
          if (ws) ws.close();
        };
      } catch {
        if (isMounted) setBtcLiveConnected(false);
      }
    };

    connectBtcStream();

    return () => {
      isMounted = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, []);

  // Atualização contínua dos índices (S&P 500, IBOV, USD) a cada 25 segundos para reduzir carga em APIs
  useEffect(() => {
    fetchMarketHeaderIndicators(true);
    const interval = setInterval(() => {
      fetchMarketHeaderIndicators(true);
    }, 25000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    localStorage.setItem('rendaviva_benchmarks', JSON.stringify(benchmarks));
  }, [benchmarks]);
  
  useEffect(() => {
    localStorage.setItem('rendaviva_is_pro', String(isPro));
  }, [isPro]);

  useEffect(() => {
    localStorage.setItem('rendaviva_income_goal', String(incomeGoal));
  }, [incomeGoal]);

  useEffect(() => {
    localStorage.setItem('rendaviva_patrimony_goal', String(patrimonyGoal));
  }, [patrimonyGoal]);

  useEffect(() => {
    localStorage.setItem('rendaviva_goal_aporte', String(goalMonthlyAporte));
  }, [goalMonthlyAporte]);

  useEffect(() => {
    localStorage.setItem('rendaviva_portfolio_cleared', String(portfolioCleared));
  }, [portfolioCleared]);

  const writePortfolioBackupStorage = (nextAssets, nextDividends, userId = null) => {
    try {
      const safeAssets = Array.isArray(nextAssets) ? nextAssets : [];
      const safeDivs = Array.isArray(nextDividends) ? nextDividends : [];
      const aStr = JSON.stringify(safeAssets);
      const dStr = JSON.stringify(safeDivs);
      localStorage.setItem('rendaviva_assets', aStr);
      localStorage.setItem('rendaviva_assets_backup', aStr);
      localStorage.setItem('rendaviva_dividends', dStr);
      localStorage.setItem('rendaviva_dividends_backup', dStr);
      const uid = userId || currentUser?.id;
      if (uid) {
        localStorage.setItem(`rendaviva_assets_${uid}`, aStr);
        localStorage.setItem(`rendaviva_dividends_${uid}`, dStr);
      }
      if (safeAssets.length > 0) {
        localStorage.setItem('rendaviva_portfolio_cleared', 'false');
      }
      if (typeof window !== 'undefined') {
        try {
          const prevWin = window.name ? JSON.parse(window.name) : {};
          if (prevWin && typeof prevWin === 'object') {
            window.name = JSON.stringify({
              ...prevWin,
              rendaviva_assets: safeAssets,
              rendaviva_dividends: safeDivs
            });
          }
        } catch {
          // ignora erro de window.name
        }
      }
    } catch {
      // ignora erro de quota
    }
  };

  const readPortfolioBackupStorage = (userId = null) => {
    try {
      const uid = userId || currentUser?.id;
      const candidateKeys = [
        ...(uid ? [`rendaviva_assets_${uid}`] : []),
        'rendaviva_assets',
        'rendaviva_assets_backup'
      ];
      for (const key of candidateKeys) {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      }
      if (typeof window !== 'undefined' && window.name) {
        const winData = JSON.parse(window.name);
        if (Array.isArray(winData?.rendaviva_assets) && winData.rendaviva_assets.length > 0) {
          return winData.rendaviva_assets;
        }
      }
    } catch {
      // ignora erro de leitura
    }
    return [];
  };

  const latestPortfolioRef = useRef({
    assets: [],
    dividends: [],
    incomeGoal,
    patrimonyGoal,
    goalMonthlyAporte,
    user: null
  });

  useEffect(() => {
    latestPortfolioRef.current = {
      assets,
      dividends,
      incomeGoal,
      patrimonyGoal,
      goalMonthlyAporte,
      user: currentUser
    };
  }, [assets, dividends, incomeGoal, patrimonyGoal, goalMonthlyAporte, currentUser]);

  // Carrega perfil e carteira da nuvem quando o cliente entra
  const loadCloudUserData = async (user) => {
    if (!user || !isSupabaseConfigured || !supabase) return;
    try {
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (prof) {
        const mergedProf = {
          ...prof,
          phone: prof.phone || user.user_metadata?.phone || ''
        };
        setUserProfile(mergedProf);
        const proActive =
          prof.plan === 'pro' &&
          (!prof.plan_expires_at || new Date(prof.plan_expires_at) > new Date());
        setIsPro(proActive);
      } else {
        setUserProfile((prev) => ({
          ...(prev || {}),
          id: user.id,
          email: user.email,
          full_name: user.user_metadata?.full_name || '',
          phone: user.user_metadata?.phone || ''
        }));
      }

      const { data: port, error: portErr } = await supabase
        .from('user_portfolios')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      const localSavedAssets = readPortfolioBackupStorage(user.id);

      if (!portErr && port && Array.isArray(port.assets) && port.assets.length > 0) {
        setAssets(port.assets);
        setDividends(Array.isArray(port.dividends) ? port.dividends : []);
        setPortfolioCleared(false);
        writePortfolioBackupStorage(
          port.assets,
          Array.isArray(port.dividends) ? port.dividends : [],
          user.id
        );
        if (typeof port.income_goal === 'number') setIncomeGoal(port.income_goal);
        if (typeof port.patrimony_goal === 'number') setPatrimonyGoal(port.patrimony_goal);
        if (typeof port.goal_monthly_aporte === 'number') {
          setGoalMonthlyAporte(port.goal_monthly_aporte);
          setGoalMonthlyAporteInput(String(port.goal_monthly_aporte));
        }
        if (Array.isArray(port.watchlist) && port.watchlist.length > 0) {
          setWatchlistItems(port.watchlist);
          localStorage.setItem('rendaviva_watchlist', JSON.stringify(port.watchlist));
        }
      } else if (localSavedAssets.length > 0) {
        setAssets(localSavedAssets);
        setPortfolioCleared(false);
        writePortfolioBackupStorage(localSavedAssets, dividends, user.id);
      }
    } catch {
      // mantém dados locais se offline
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data?.session?.user || null;
      setCurrentUser(sessionUser);
      if (sessionUser) {
        loadCloudUserData(sessionUser);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      const sessionUser = session?.user || null;
      setCurrentUser(sessionUser);
      if (sessionUser) {
        if (event === 'SIGNED_IN') {
          loadCloudUserData(sessionUser);
        }
      } else {
        setUserProfile(null);
        setIsPro(false);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistPortfolioToCloud = async (nextAssets, nextDividends = dividends) => {
    writePortfolioBackupStorage(nextAssets, nextDividends, currentUser?.id);
    if (!currentUser || !isSupabaseConfigured || !supabase) return;
    try {
      setCloudSyncStatus('syncing');
      const fullPayload = {
        user_id: currentUser.id,
        assets: nextAssets,
        dividends: nextDividends,
        income_goal: incomeGoal,
        patrimony_goal: patrimonyGoal,
        goal_monthly_aporte: goalMonthlyAporte,
        updated_at: new Date().toISOString()
      };
      const { error } = await supabase
        .from('user_portfolios')
        .upsert(fullPayload, { onConflict: 'user_id' });

      if (error) {
        const fallbackPayload = {
          user_id: currentUser.id,
          assets: nextAssets,
          dividends: nextDividends,
          income_goal: incomeGoal,
          patrimony_goal: patrimonyGoal,
          updated_at: new Date().toISOString()
        };
        const { error: fallbackErr } = await supabase
          .from('user_portfolios')
          .upsert(fallbackPayload, { onConflict: 'user_id' });
        if (fallbackErr) {
          setCloudSyncStatus('idle');
          return;
        }
      }
      setCloudSyncStatus('saved');
    } catch {
      setCloudSyncStatus('idle');
    }
  };

  // Salva alterações da carteira imediatamente no localStorage e sincroniza na nuvem
  useEffect(() => {
    writePortfolioBackupStorage(assets, dividends, currentUser?.id);
    if (!currentUser || !isSupabaseConfigured || !supabase) return;
    persistPortfolioToCloud(assets, dividends);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, assets, dividends, incomeGoal, patrimonyGoal, goalMonthlyAporte]);

  // Garante gravação local e na nuvem quando o usuário sai do app ou troca de aba no celular
  useEffect(() => {
    const flushOnLeave = () => {
      const snap = latestPortfolioRef.current;
      try {
        localStorage.setItem('rendaviva_assets', JSON.stringify(snap.assets));
        localStorage.setItem('rendaviva_dividends', JSON.stringify(snap.dividends));
        if (Array.isArray(snap.assets) && snap.assets.length > 0) {
          localStorage.setItem('rendaviva_portfolio_cleared', 'false');
        }
      } catch {
        // ignora erro de quota
      }
      if (snap.user && isSupabaseConfigured && supabase) {
        supabase
          .from('user_portfolios')
          .upsert(
            {
              user_id: snap.user.id,
              assets: snap.assets,
              dividends: snap.dividends,
              income_goal: snap.incomeGoal,
              patrimony_goal: snap.patrimonyGoal,
              updated_at: new Date().toISOString()
            },
            { onConflict: 'user_id' }
          )
          .then(() => {})
          .catch(() => {});
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushOnLeave();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', flushOnLeave);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', flushOnLeave);
    };
  }, []);

  // Polling automático de aprovação do Pix Mercado Pago quando o QR Code está aberto
  useEffect(() => {
    if (!pixCheckoutData?.paymentId || isPro) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/billing/mp-webhook?paymentId=${encodeURIComponent(pixCheckoutData.paymentId)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.status === 'approved') {
            setIsPro(true);
            setPixCheckoutData(null);
            setShowPlanModal(false);
            if (currentUser) loadCloudUserData(currentUser);
            setSyncMessage('Pagamento Pix aprovado! Seu plano RendaMeta Pro foi liberado automaticamente.');
            setTimeout(() => setSyncMessage(''), 7000);
          }
        }
      } catch {
        // tenta novamente no próximo ciclo
      }
    }, 5000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pixCheckoutData, isPro, currentUser]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const cleanEmail = authEmail.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      try {
        if (authMode === 'signup') {
          const cleanPhone = authPhone.trim();
          const { data, error } = await supabase.auth.signUp({
            email: cleanEmail,
            password: authPassword,
            options: {
              data: {
                full_name: authFullName.trim() || cleanEmail.split('@')[0],
                phone: cleanPhone
              }
            }
          });
          if (error) throw error;
          if (data?.user) {
            const fullNameClean = authFullName.trim() || cleanEmail.split('@')[0];
            await supabase.from('profiles').upsert(
              {
                id: data.user.id,
                email: cleanEmail,
                full_name: fullNameClean,
                phone: cleanPhone || null,
                updated_at: new Date().toISOString()
              },
              { onConflict: 'id' }
            );
            setUserProfile({
              id: data.user.id,
              email: cleanEmail,
              full_name: fullNameClean,
              phone: cleanPhone,
              plan: 'free',
              subscription_status: 'inactive'
            });
            setAssets([]);
            setDividends([]);
            setPortfolioCleared(true);
            setCurrentUser(data.user);
            setShowAuthModal(false);
            if (localStorage.getItem('rendaviva_tour_completed') !== 'true') {
              setGuidedTourStep(0);
              setActiveTab('overview');
              setShowGuidedTour(true);
            }
            setSyncMessage('Conta gratuita criada com sucesso! Sua carteira começou zerada para você montar do seu jeito.');
            setTimeout(() => setSyncMessage(''), 5000);
          }
        } else {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password: authPassword
          });
          if (error) throw error;
          if (data?.user) {
            setCurrentUser(data.user);
            await loadCloudUserData(data.user);
            setShowAuthModal(false);
            setSyncMessage(`Bem-vindo(a) de volta, ${data.user.user_metadata?.full_name || cleanEmail}!`);
            setTimeout(() => setSyncMessage(''), 4500);
          }
        }
      } catch (err) {
        setAuthError(err.message || 'Erro ao autenticar cliente.');
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    // Modo local (quando variáveis do Supabase ainda não foram configuradas na Vercel)
    const cleanPhone = authPhone.trim();
    const localUser = {
      id: `local-${cleanEmail}`,
      email: cleanEmail,
      user_metadata: {
        full_name: authFullName.trim() || cleanEmail.split('@')[0],
        phone: cleanPhone
      }
    };
    const localProf = {
      id: localUser.id,
      email: cleanEmail,
      full_name: localUser.user_metadata.full_name,
      phone: cleanPhone,
      plan: isPro ? 'pro' : 'free',
      subscription_status: isPro ? 'active' : 'inactive'
    };
    if (authMode === 'signup') {
      setAssets([]);
      setDividends([]);
      setPortfolioCleared(true);
    }
    localStorage.setItem('rendaviva_local_user', JSON.stringify(localUser));
    localStorage.setItem('rendaviva_local_profile', JSON.stringify(localProf));
    setCurrentUser(localUser);
    setUserProfile(localProf);
    setAuthLoading(false);
    setShowAuthModal(false);
    if (authMode === 'signup' && localStorage.getItem('rendaviva_tour_completed') !== 'true') {
      setGuidedTourStep(0);
      setActiveTab('overview');
      setShowGuidedTour(true);
    }
    setSyncMessage(
      authMode === 'signup'
        ? 'Cadastro local criado! Conecte o Supabase na Vercel para sincronizar na nuvem.'
        : 'Sessão iniciada! Conecte o Supabase na Vercel para sincronizar na nuvem.'
    );
    setTimeout(() => setSyncMessage(''), 5500);
  };

  const handleSignOutClient = () => {
    const snap = latestPortfolioRef.current;
    const activeUid = currentUser?.id;
    writePortfolioBackupStorage(snap.assets, snap.dividends, activeUid);

    // Atualiza a interface imediatamente sem aguardar chamadas de rede externas
    localStorage.removeItem('rendaviva_local_user');
    localStorage.removeItem('rendaviva_local_profile');
    localStorage.removeItem('rendaviva_notified_divs');
    setCurrentUser(null);
    setUserProfile(null);
    setIsPro(false);
    setShowAccountModal(false);
    if (activeTab === 'admin') setActiveTab('overview');
    setSyncMessage('Você saiu da sua conta com segurança. Sua carteira continua salva!');
    setTimeout(() => setSyncMessage(''), 3500);

    // Sincroniza e encerra sessão no Supabase em segundo plano
    if (isSupabaseConfigured && supabase) {
      const cloudPromise = activeUid
        ? supabase.from('user_portfolios').upsert(
            {
              user_id: activeUid,
              assets: snap.assets,
              dividends: snap.dividends,
              income_goal: snap.incomeGoal,
              patrimony_goal: snap.patrimonyGoal,
              updated_at: new Date().toISOString()
            },
            { onConflict: 'user_id' }
          )
        : Promise.resolve();

      Promise.resolve(cloudPromise)
        .catch(() => {})
        .finally(() => {
          supabase.auth.signOut().catch(() => {});
        });
    }
  };

  const handleSaveAccountProfile = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    const trimmedName = accountNameDraft.trim();
    const trimmedPhone = accountPhoneDraft.trim();
    if (!trimmedName) return;
    setAccountSaving(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { error: authUpdErr } = await supabase.auth.updateUser({
          data: { full_name: trimmedName, phone: trimmedPhone }
        });
        if (authUpdErr) throw authUpdErr;

        await supabase.from('profiles').upsert(
          {
            id: currentUser.id,
            email: currentUser.email,
            full_name: trimmedName,
            phone: trimmedPhone,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'id' }
        );
      }
      const updatedUser = {
        ...currentUser,
        user_metadata: {
          ...(currentUser.user_metadata || {}),
          full_name: trimmedName,
          phone: trimmedPhone
        }
      };
      const updatedProfile = {
        ...(userProfile || { id: currentUser.id, email: currentUser.email }),
        full_name: trimmedName,
        phone: trimmedPhone
      };
      setCurrentUser(updatedUser);
      setUserProfile(updatedProfile);
      localStorage.setItem('rendaviva_local_user', JSON.stringify(updatedUser));
      localStorage.setItem('rendaviva_local_profile', JSON.stringify(updatedProfile));
      setSyncMessage('Nome e telefone atualizados com sucesso!');
      setTimeout(() => setSyncMessage(''), 4000);
    } catch {
      setSyncMessage('Não foi possível atualizar os dados agora.');
      setTimeout(() => setSyncMessage(''), 4000);
    } finally {
      setAccountSaving(false);
    }
  };

  const handleChangePasswordDirect = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    if (newPasswordDraft.length < 6) {
      setSyncMessage('A nova senha deve ter pelo menos 6 caracteres.');
      setTimeout(() => setSyncMessage(''), 4000);
      return;
    }
    if (newPasswordDraft !== confirmPasswordDraft) {
      setSyncMessage('A confirmação de senha não confere.');
      setTimeout(() => setSyncMessage(''), 4000);
      return;
    }
    setPasswordSaving(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.auth.updateUser({ password: newPasswordDraft });
        if (error) throw error;
      }
      setNewPasswordDraft('');
      setConfirmPasswordDraft('');
      setSyncMessage('Senha alterada com sucesso!');
      setTimeout(() => setSyncMessage(''), 4500);
    } catch (err) {
      setSyncMessage(err.message || 'Não foi possível alterar a senha agora.');
      setTimeout(() => setSyncMessage(''), 4500);
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleRequestPasswordReset = async () => {
    if (!currentUser?.email) return;
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.resetPasswordForEmail(currentUser.email, {
          redirectTo: window.location.origin
        });
        setPasswordResetSent(true);
        setSyncMessage(`Link de redefinição de senha enviado para ${currentUser.email}!`);
        setTimeout(() => setSyncMessage(''), 5000);
      } catch {
        setSyncMessage('Erro ao enviar e-mail de redefinição de senha.');
        setTimeout(() => setSyncMessage(''), 4000);
      }
    } else {
      setPasswordResetSent(true);
      setSyncMessage('Conecte o Supabase na Vercel para habilitar envio de e-mail de redefinição.');
      setTimeout(() => setSyncMessage(''), 4500);
    }
  };

  const proExpirationInfo = useMemo(() => {
    if (!isPro) return null;
    const rawExp = userProfile?.plan_expires_at;
    if (!rawExp) {
      return {
        hasDate: false,
        formattedDate: 'Sem expiração definida',
        daysRemaining: null,
        isAnnual: false,
        providerLabel: userProfile?.payment_provider || 'Ativo'
      };
    }
    const expDate = new Date(rawExp);
    const now = new Date();
    const diffMs = expDate.getTime() - now.getTime();
    const daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    return {
      hasDate: true,
      formattedDate: expDate.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }),
      daysRemaining,
      isAnnual: daysRemaining > 45,
      providerLabel:
        userProfile?.payment_provider === 'kiwify'
          ? 'Kiwify'
          : userProfile?.payment_provider === 'mercadopago'
          ? 'Mercado Pago Pix'
          : userProfile?.payment_provider === 'mentoria_5m'
          ? 'Bônus Mentoria (5 Meses)'
          : userProfile?.payment_provider === 'manual_admin'
          ? 'Liberação Admin'
          : 'RendaMeta Pro'
    };
  }, [isPro, userProfile]);

  const handleGenerateMercadoPagoPix = async () => {
  
  // Redefinir senha na tela inicial de login e ao retornar pelo link do e-mail
  const [showForgotPasswordScreen, setShowForgotPasswordScreen] = useState(false);
  const [forgotEmailInput, setForgotEmailInput] = useState('');
  const [forgotSending, setForgotSending] = useState(false);
  const [forgotMessage, setForgotMessage] = useState({ type: '', text: '' });
  const [isPasswordRecoveryMode, setIsPasswordRecoveryMode] = useState(false);
  const [recoveryNewPass, setRecoveryNewPass] = useState('');
  const [recoveryConfirmPass, setRecoveryConfirmPass] = useState('');
  const [recoverySavingPass, setRecoverySavingPass] = useState(false);
  const [showRecoveryNewPass, setShowRecoveryNewPass] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const { data: recSub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecoveryMode(true);
        setShowForgotPasswordScreen(false);
        setForgotMessage({ type: '', text: '' });
      }
    });
    return () => {
      recSub?.subscription?.unsubscribe();
    };
  }, []);

  const handleInitialPasswordResetRequest = async (e) => {
    e.preventDefault();
    const targetEmail = String(forgotEmailInput || authEmail || '').trim().toLowerCase();
    if (!targetEmail) {
      setForgotMessage({
        type: 'error',
        text: 'Informe o e-mail cadastrado para receber o link de redefinição de senha.'
      });
      return;
    }
    setForgotSending(true);
    setForgotMessage({ type: '', text: '' });
    try {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.auth.resetPasswordForEmail(targetEmail, {
          redirectTo: `${window.location.origin}/`
        });
        if (error) throw error;
      }
      setForgotMessage({
        type: 'success',
        text: `Enviamos o link para redefinir sua senha para ${targetEmail}. Confira também a caixa de spam ou promoções.`
      });
    } catch (err) {
      setForgotMessage({
        type: 'error',
        text: err?.message || 'Não foi possível enviar o link de redefinição agora.'
      });
    } finally {
      setForgotSending(false);
    }
  };

  const handleInitialNewPasswordSave = async (e) => {
    e.preventDefault();
    setForgotMessage({ type: '', text: '' });
    if (recoveryNewPass.length < 6) {
      setForgotMessage({
        type: 'error',
        text: 'A nova senha deve ter pelo menos 6 caracteres.'
      });
      return;
    }
    if (recoveryNewPass !== recoveryConfirmPass) {
      setForgotMessage({
        type: 'error',
        text: 'A confirmação da nova senha não confere.'
      });
      return;
    }
    setRecoverySavingPass(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.auth.updateUser({ password: recoveryNewPass });
        if (error) throw error;
      }
      setRecoveryNewPass('');
      setRecoveryConfirmPass('');
      setIsPasswordRecoveryMode(false);
      setShowForgotPasswordScreen(false);
      setSyncMessage('Senha redefinida com sucesso! Agora faça login com sua nova senha.');
      setTimeout(() => setSyncMessage(''), 5000);
    } catch (err) {
      setForgotMessage({
        type: 'error',
        text: err?.message || 'Não foi possível salvar a nova senha.'
      });
    } finally {
      setRecoverySavingPass(false);
    }
  };

  if (!currentUser) {
      setShowPlanModal(false);
      setAuthMode('signup');
      setShowAuthModal(true);
      setSyncMessage('Crie sua conta ou faça login antes de gerar o Pix do plano Pro.');
      setTimeout(() => setSyncMessage(''), 5000);
      return;
    }

    setIsGeneratingPix(true);
    setPixCheckoutData(null);
    try {
      const res = await fetch('/api/billing/mp-pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          email: currentUser.email,
          fullName: userProfile?.full_name || currentUser.user_metadata?.full_name || '',
          period: billingPeriod
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setSyncMessage(data.error || 'Não foi possível gerar o Pix agora.');
        setTimeout(() => setSyncMessage(''), 5500);
      } else {
        setPixCheckoutData(data);
      }
    } catch {
      setSyncMessage('Erro de conexão ao gerar cobrança Pix no Mercado Pago.');
      setTimeout(() => setSyncMessage(''), 5000);
    } finally {
      setIsGeneratingPix(false);
    }
  };

  const loadAdminUsers = async () => {
    if (!isAdminUser) return;
    setAdminLoadingUsers(true);
    try {
      const res = await fetch('/api/admin/users', {
        headers: { 'x-admin-email': currentUser.email }
      });
      if (res.ok) {
        const data = await res.json();
        setAdminUsersList(data.users || []);
      }
    } catch {
      // ignora se sem backend
    } finally {
      setAdminLoadingUsers(false);
    }
  };

  const handleAdminToggleUserPlan = async (targetUserId, newPlan, durationDays = null, labelSuffix = '') => {
    if (!isAdminUser) return;
    const expiresAt =
      newPlan === 'pro' && typeof durationDays === 'number' && durationDays > 0
        ? new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString()
        : null;
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': currentUser.email
        },
        body: JSON.stringify({
          userId: targetUserId,
          plan: newPlan,
          ...(durationDays ? { days: durationDays, plan_expires_at: expiresAt } : {})
        })
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        const resolvedExpiry = data?.user?.plan_expires_at || data?.plan_expires_at || expiresAt;
        setAdminUsersList((prev) =>
          prev.map((u) =>
            u.id === targetUserId
              ? {
                  ...u,
                  plan: newPlan,
                  subscription_status: newPlan === 'pro' ? 'active' : 'inactive',
                  payment_provider: newPlan === 'pro' ? (durationDays === 150 ? 'mentoria_5m' : 'manual_admin') : null,
                  plan_expires_at: newPlan === 'pro' ? resolvedExpiry : null
                }
              : u
          )
        );
        if (currentUser?.id === targetUserId) {
          setIsPro(newPlan === 'pro');
        }
        setSyncMessage(
          labelSuffix
            ? `Acesso Pro (${labelSuffix}) liberado com sucesso!`
            : `Plano do cliente atualizado para ${newPlan.toUpperCase()}!`
        );
        setTimeout(() => setSyncMessage(''), 4500);
      }
    } catch {
      setSyncMessage('Erro ao atualizar plano do cliente.');
      setTimeout(() => setSyncMessage(''), 4000);
    }
  };

  useEffect(() => {
    if (activeTab === 'admin' && isAdminUser) {
      loadAdminUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, isAdminUser]);

  const handleCategoryChangeInModal = (cat) => {
    const isUSD = ['Stocks', 'REITs', 'ETF Exterior', 'Time Deposit', 'Bonds'].includes(cat);
    const isFixed = FIXED_INCOME_CATEGORIES.includes(cat);
    setNewAsset((prev) => ({
      ...prev,
      category: cat,
      currency: isUSD ? 'USD' : 'BRL',
      qty: isFixed && !prev.qty ? '1' : prev.qty
    }));
  };

  const formatCpfMask = (val) => {
    const digits = String(val || '').replace(/\D/g, '').slice(0, 11);
    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  };

  const handleStartB3OfficialConsent = async (e) => {
    e.preventDefault();
    if (!isPro) {
      setShowB3OfficialModal(false);
      setShowPlanModal(true);
      return;
    }
    const digits = b3CpfInput.replace(/\D/g, '');
    if (digits.length !== 11) {
      setSyncMessage('Informe um CPF válido com 11 dígitos para iniciar o consentimento oficial na B3.');
      setTimeout(() => setSyncMessage(''), 4500);
      return;
    }

    setB3IsConnecting(true);
    const masked = `${digits.slice(0, 3)}.***.***-${digits.slice(9, 11)}`;

    try {
      const res = await fetch('/api/b3/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cpf: digits, isPro: true })
      });
      if (res.ok) {
        const data = await res.json();
        setB3Connection({
          status: data.status || 'connected',
          cpfMasked: masked,
          consentId: data.consentId || `B3-CONSENT-${Date.now().toString().slice(-6)}`,
          lastSyncAt: new Date().toLocaleString('pt-BR'),
          environment: data.environment || 'sandbox'
        });
        setB3IsConnecting(false);
        setSyncMessage('Autorização oficial da Área do Investidor B3 vinculada com sucesso!');
        setTimeout(() => setSyncMessage(''), 5000);
        return;
      }
    } catch {
      // Fallback local quando rodando sem backend serverless ativo
    }

    setB3Connection({
      status: 'connected',
      cpfMasked: masked,
      consentId: `B3-SANDBOX-${Date.now().toString().slice(-6)}`,
      lastSyncAt: new Date().toLocaleString('pt-BR'),
      environment: 'sandbox'
    });
    setB3IsConnecting(false);
    setSyncMessage('Consentimento B3 registrado! Agora clique em "Sincronizar Posição & Proventos B3".');
    setTimeout(() => setSyncMessage(''), 5000);
  };

  const handleRevokeB3Official = async () => {
    try {
      await fetch('/api/b3/auth', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consentId: b3Connection.consentId })
      });
    } catch {
      // ignora se offline
    }
    setB3Connection({
      status: 'disconnected',
      cpfMasked: '',
      consentId: '',
      lastSyncAt: null,
      environment: 'sandbox'
    });
    setB3CpfInput('');
    setSyncMessage('Vínculo com a Área do Investidor B3 revogado.');
    setTimeout(() => setSyncMessage(''), 4000);
  };

  // Busca cotação atualizada de qualquer ativo (B3 com VITE_BRAPI_TOKEN, EUA via Yahoo Finance, Cripto via Binance)
  const fetchUniversalAssetQuote = async (asset) => {
    const rawTicker = String(asset.ticker || '').trim().toUpperCase();
    if (!rawTicker || FIXED_INCOME_CATEGORIES.includes(asset.category)) return null;

    // Cripto via Binance + fallback CoinGecko
    if (asset.category === 'Cripto' || rawTicker === 'BTC' || rawTicker === 'ETH' || rawTicker === 'SOL') {
      const pair = rawTicker.endsWith('USDT') ? rawTicker : `${rawTicker}USDT`;
      try {
        const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${encodeURIComponent(pair)}`);
        if (res.ok) {
          const data = await res.json();
          const p = parseFloat(data?.lastPrice);
          const pct = parseFloat(data?.priceChangePercent);
          if (!isNaN(p) && p > 0) {
            return {
              price: p,
              changePct: !isNaN(pct) ? Number(pct.toFixed(2)) : asset.dailyChangePct,
              lastDiv: asset.lastDiv,
              name: asset.name
            };
          }
        }
      } catch {
        // tenta CoinGecko
      }

      const cgMap = { BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana' };
      const cgId = cgMap[rawTicker.replace('USDT', '')] || 'bitcoin';
      try {
        const cgRes = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(cgId)}&vs_currencies=usd&include_24hr_change=true`);
        if (cgRes.ok) {
          const cgData = await cgRes.json();
          const p = parseFloat(cgData?.[cgId]?.usd);
          const pct = parseFloat(cgData?.[cgId]?.usd_24h_change);
          if (!isNaN(p) && p > 0) {
            return {
              price: p,
              changePct: !isNaN(pct) ? Number(pct.toFixed(2)) : asset.dailyChangePct,
              lastDiv: asset.lastDiv,
              name: asset.name
            };
          }
        }
      } catch {
        // tenta próxima fonte
      }
    }

    const isBrazilian =
      asset.currency === 'BRL' ||
      ['FIIs', 'FiAgro', 'Ações BR', 'ETF BR'].includes(asset.category) ||
      /^[A-Z]{4}(3|4|5|6|11|12|13|14|39)$/.test(rawTicker);

    // Fonte Principal (Servidor Vercel /api/quotes — sem bloqueio de CORS e ultra-rápido para EUA e BR)
    try {
      const marketParam = isBrazilian ? 'BR' : 'US';
      const apiRes = await fetch(
        `/api/quotes?symbol=${encodeURIComponent(rawTicker)}&market=${marketParam}`
      );
      if (apiRes.ok) {
        const qData = await apiRes.json();
        if (qData && typeof qData.price === 'number' && qData.price > 0) {
          return {
            price: Number(qData.price.toFixed(2)),
            changePct: typeof qData.changePct === 'number' ? qData.changePct : asset.dailyChangePct,
            lastDiv: typeof qData.lastDiv === 'number' && qData.lastDiv > 0 ? qData.lastDiv : asset.lastDiv,
            name: qData.name || asset.name
          };
        }
      }
    } catch {
      // fallback direto abaixo se estiver rodando apenas Vite local
    }

    // Fonte 1: Brapi (para ativos brasileiros, usando VITE_BRAPI_TOKEN se configurado)
    if (isBrazilian) {
      try {
        const tokenParam = BRAPI_TOKEN ? `&token=${encodeURIComponent(BRAPI_TOKEN)}` : '';
        const res = await fetch(
          `https://brapi.dev/api/quote/${encodeURIComponent(rawTicker)}?dividends=true${tokenParam}`
        );
        if (res.ok) {
          const data = await res.json();
          const q = data?.results?.[0];
          if (q && typeof q.regularMarketPrice === 'number' && q.regularMarketPrice > 0) {
            let latestDiv = asset.lastDiv;
            const cashDivs = q?.dividendsData?.cashDividends;
            if (Array.isArray(cashDivs) && cashDivs.length > 0) {
              const candidate = cashDivs[0]?.rate ?? cashDivs[0]?.value;
              if (typeof candidate === 'number' && candidate > 0) {
                latestDiv = Number(candidate.toFixed(4));
              }
            }
            return {
              price: Number(q.regularMarketPrice.toFixed(2)),
              changePct:
                typeof q.regularMarketChangePercent === 'number'
                  ? Number(q.regularMarketChangePercent.toFixed(2))
                  : asset.dailyChangePct,
              lastDiv: latestDiv,
              name: q.shortName || q.longName || asset.name
            };
          }
        }
      } catch {
        // fallback Yahoo Finance abaixo
      }
    }

    // Fonte 2: Yahoo Finance Chart API (cobre 100% da B3 com .SA e 100% dos EUA)
    try {
      const yahooSym = isBrazilian && !rawTicker.endsWith('.SA') ? `${rawTicker}.SA` : rawTicker;
      const yUrl = encodeURIComponent(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSym)}?interval=1d&range=5d&_=${Date.now()}`
      );
      const proxyRes = await fetch(`https://api.allorigins.win/get?url=${yUrl}`);
      if (proxyRes.ok) {
        const wrapper = await proxyRes.json();
        const parsed = JSON.parse(wrapper.contents);
        const meta = parsed?.chart?.result?.[0]?.meta;
        const p = meta?.regularMarketPrice;
        const prevClose = meta?.chartPreviousClose || meta?.previousClose;
        if (typeof p === 'number' && p > 0) {
          const pct =
            typeof prevClose === 'number' && prevClose > 0
              ? Number((((p - prevClose) / prevClose) * 100).toFixed(2))
              : asset.dailyChangePct;
          return {
            price: Number(p.toFixed(2)),
            changePct: pct,
            lastDiv: asset.lastDiv,
            name: meta?.shortName || meta?.longName || asset.name
          };
        }
      }
    } catch {
      // sem cotação disponível no momento
    }

    return null;
  };

  const isB3Asset = (asset) => {
    const t = String(asset?.ticker || '').trim().toUpperCase();
    return (
      ['FIIs', 'FiAgro', 'Ações BR', 'ETF BR'].includes(asset?.category) ||
      /^[A-Z]{4}(3|4|5|6|11|12|13|14|39)$/.test(t)
    );
  };

  // Atualiza automaticamente as cotações de todos os ativos da carteira (Brasil + Exterior + Cripto)
  const refreshAllPortfolioQuotes = async (silent = false) => {
    const quotableAssets = assets.filter((a) => {
      if (FIXED_INCOME_CATEGORIES.includes(a.category)) return false;
      if (silent && isB3Asset(a)) return false;
      return true;
    });
    if (quotableAssets.length === 0) {
      if (!silent) {
        setSyncMessage('Cadastre um ativo de renda variável para atualizar a cotação.');
        setTimeout(() => setSyncMessage(''), 3500);
      }
      return;
    }

    if (!silent) setIsSyncingQuotes(true);
    try {
      // Deduplica consultas por ticker + classe + moeda para evitar chamadas repetidas
      const uniqueKeyMap = new Map();
      quotableAssets.forEach((asset) => {
        const key = `${String(asset.ticker || '').trim().toUpperCase()}|${asset.category}|${asset.currency}`;
        if (!uniqueKeyMap.has(key)) {
          uniqueKeyMap.set(key, asset);
        }
      });

      const uniqueEntries = Array.from(uniqueKeyMap.entries());
      const fetchedQuotes = await Promise.all(
        uniqueEntries.map(async ([key, sampleAsset]) => {
          const quote = await fetchUniversalAssetQuote(sampleAsset);
          return { key, quote };
        })
      );

      const quoteByKey = new Map();
      fetchedQuotes.forEach(({ key, quote }) => {
        if (quote && quote.price > 0) {
          quoteByKey.set(key, quote);
        }
      });

      const updatesById = new Map();
      quotableAssets.forEach((asset) => {
        const key = `${String(asset.ticker || '').trim().toUpperCase()}|${asset.category}|${asset.currency}`;
        const q = quoteByKey.get(key);
        if (q) {
          updatesById.set(asset.id, q);
        }
      });

      if (updatesById.size > 0) {
        setAssets((prev) =>
          prev.map((a) => {
            const upd = updatesById.get(a.id);
            if (!upd) return a;
            return {
              ...a,
              currentPrice: upd.price,
              dailyChangePct: upd.changePct,
              lastDiv: upd.lastDiv > 0 ? upd.lastDiv : a.lastDiv,
              name: upd.name || a.name
            };
          })
        );
        if (!silent) {
          setSyncMessage(`${updatesById.size} cotação(ões) atualizada(s) com sucesso!`);
          setTimeout(() => setSyncMessage(''), 4000);
        }
      } else if (!silent) {
        setSyncMessage('Não foi possível puxar novas cotações agora. Tente novamente em instantes.');
        setTimeout(() => setSyncMessage(''), 4000);
      }
    } finally {
      if (!silent) setIsSyncingQuotes(false);
    }
  };

  // Dispara atualização automática das cotações ao entrar na conta e a cada 60 segundos
  useEffect(() => {
    if (!currentUser || assets.length === 0) return;
    refreshAllPortfolioQuotes(true);
    const timer = setInterval(() => {
      refreshAllPortfolioQuotes(true);
    }, 60000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id, assets.length]);

  // Integração B3 (RendaMeta: cotações + proventos + endpoint oficial /api/b3/sync) — Exclusivo para assinantes Pro
  const syncB3Quotes = async () => {
    if (!isPro) {
      setShowPlanModal(true);
      return;
    }

    const brAssets = assets.filter((a) => a.category === 'FIIs' || a.category === 'FiAgro' || a.category === 'Ações BR' || a.category === 'ETF BR');
    setIsSyncingQuotes(true);
    setSyncMessage('');
    let updatedCount = 0;
    let dividendsSynced = 0;

    try {
      // Se houver consentimento oficial B3 ativo, consulta primeiro o backend /api/b3/sync
      if (b3Connection.status === 'connected' && b3Connection.consentId) {
        try {
          const officialRes = await fetch('/api/b3/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              consentId: b3Connection.consentId,
              isPro: true
            })
          });
          if (officialRes.ok) {
            const officialPayload = await officialRes.json();
            if (Array.isArray(officialPayload.positions) && officialPayload.positions.length > 0) {
              setAssets((prev) => {
                const mapByTicker = new Map(prev.map((a) => [a.ticker.toUpperCase(), a]));
                officialPayload.positions.forEach((pos, idx) => {
                  const t = String(pos.ticker || '').toUpperCase();
                  if (!t) return;
                  const existing = mapByTicker.get(t);
                  if (existing) {
                    mapByTicker.set(t, {
                      ...existing,
                      qty: typeof pos.qty === 'number' ? pos.qty : existing.qty,
                      avgPrice: typeof pos.avgPrice === 'number' && pos.avgPrice > 0 ? pos.avgPrice : existing.avgPrice,
                      currentPrice: typeof pos.currentPrice === 'number' && pos.currentPrice > 0 ? pos.currentPrice : existing.currentPrice,
                      lastDiv: typeof pos.lastDiv === 'number' && pos.lastDiv > 0 ? pos.lastDiv : existing.lastDiv
                    });
                  } else {
                    mapByTicker.set(t, {
                      id: Date.now() + idx,
                      ticker: t,
                      name: pos.name || t,
                      category: pos.category || 'Ações BR',
                      currency: pos.currency || 'BRL',
                      qty: Number(pos.qty) || 0,
                      avgPrice: Number(pos.avgPrice) || Number(pos.currentPrice) || 0,
                      currentPrice: Number(pos.currentPrice) || 0,
                      dailyChangePct: Number(pos.dailyChangePct) || 0,
                      lastDiv: Number(pos.lastDiv) || 0,
                      payDay: Number(pos.payDay) || 15
                    });
                  }
                });
                return Array.from(mapByTicker.values());
              });
            }
            if (Array.isArray(officialPayload.dividends) && officialPayload.dividends.length > 0) {
              setDividends((prev) => {
                const keys = new Set(prev.map((d) => `${d.ticker}|${d.date}|${Number(d.amount).toFixed(2)}`));
                const fresh = officialPayload.dividends.filter(
                  (d) => !keys.has(`${d.ticker}|${d.date}|${Number(d.amount).toFixed(2)}`)
                );
                return fresh.length > 0 ? [...fresh, ...prev] : prev;
              });
            }
            setB3Connection((prev) => ({
              ...prev,
              lastSyncAt: new Date().toLocaleString('pt-BR')
            }));
          }
        } catch {
          // Segue para sincronização de mercado caso o backend oficial ainda esteja em configuração
        }
      }

      const updatedMap = {};
      const newProvisionedDivs = [];

      for (const asset of brAssets) {
        let gotQuote = false;
        try {
          const tokenParam = BRAPI_TOKEN ? `&token=${encodeURIComponent(BRAPI_TOKEN)}` : '';
          const res = await fetch(`https://brapi.dev/api/quote/${encodeURIComponent(asset.ticker)}?dividends=true${tokenParam}`);
          if (res.ok) {
            const data = await res.json();
            const quote = data?.results?.[0];
            if (quote && typeof quote.regularMarketPrice === 'number' && quote.regularMarketPrice > 0) {
              let latestDivPerShare = asset.lastDiv;
              const cashDivs = quote?.dividendsData?.cashDividends;
              if (Array.isArray(cashDivs) && cashDivs.length > 0) {
                const candidateDiv = cashDivs[0]?.rate ?? cashDivs[0]?.value;
                if (typeof candidateDiv === 'number' && candidateDiv > 0) {
                  latestDivPerShare = Number(candidateDiv.toFixed(4));
                  const payRaw = String(cashDivs[0]?.paymentDate || cashDivs[0]?.lastDate || '');
                  const cleanDate = /^\d{4}-\d{2}-\d{2}/.test(payRaw)
                    ? payRaw.slice(0, 10)
                    : `2026-12-${String(asset.payDay || 15).padStart(2, '0')}`;
                  const totalDivAmount = Number((asset.qty * latestDivPerShare).toFixed(2));
                  if (totalDivAmount > 0) {
                    newProvisionedDivs.push({
                      id: Date.now() + dividendsSynced + Math.floor(Math.random() * 1000),
                      ticker: asset.ticker,
                      category: asset.category,
                      currency: asset.currency || 'BRL',
                      date: cleanDate,
                      amount: totalDivAmount,
                      status: 'Provisionado',
                      type:
                        asset.category === 'FIIs' || asset.category === 'FiAgro'
                          ? 'Rendimento'
                          : String(cashDivs[0]?.label || '').toUpperCase().includes('JCP')
                          ? 'JCP'
                          : 'Dividendo'
                    });
                    dividendsSynced++;
                  }
                }
              }

              updatedMap[asset.ticker] = {
                price: Number(quote.regularMarketPrice.toFixed(2)),
                changePct: typeof quote.regularMarketChangePercent === 'number'
                  ? Number(quote.regularMarketChangePercent.toFixed(2))
                  : asset.dailyChangePct,
                lastDiv: latestDivPerShare,
                name: quote.shortName || quote.longName || asset.name
              };
              updatedCount++;
              gotQuote = true;
            }
          }
        } catch {
          // tenta fallback abaixo
        }

        if (!gotQuote) {
          try {
            const sym = `${encodeURIComponent(asset.ticker)}.SA`;
            const yahooUrl = encodeURIComponent(`https://query1.finance.yahoo.com/v8/finance/chart/${sym}?interval=1d&range=1d&_=${Date.now()}`);
            const proxyRes = await fetch(`https://api.allorigins.win/get?url=${yahooUrl}`);
            if (proxyRes.ok) {
              const wrapper = await proxyRes.json();
              const parsed = JSON.parse(wrapper.contents);
              const meta = parsed?.chart?.result?.[0]?.meta;
              const price = meta?.regularMarketPrice;
              const prevClose = meta?.chartPreviousClose || meta?.previousClose;
              if (typeof price === 'number' && price > 0) {
                const pct =
                  typeof prevClose === 'number' && prevClose > 0
                    ? Number((((price - prevClose) / prevClose) * 100).toFixed(2))
                    : asset.dailyChangePct;
                updatedMap[asset.ticker] = {
                  price: Number(price.toFixed(2)),
                  changePct: pct,
                  lastDiv: asset.lastDiv,
                  name: meta?.shortName || asset.name
                };
                updatedCount++;
              }
            }
          } catch {
            // mantém cotação atual se indisponível
          }
        }
      }

      await fetchMarketHeaderIndicators(true);

      try {
        const btcRes = await fetch('https://economia.awesomeapi.com.br/json/last/BTC-USD');
        if (btcRes.ok) {
          const btcData = await btcRes.json();
          const pct = parseFloat(btcData?.BTCUSD?.pctChange);
          const bid = parseFloat(btcData?.BTCUSD?.bid);
          if (!isNaN(pct)) {
            setBenchmarks((prev) =>
              prev.map((b) => (b.id === 'btc' ? { ...b, changePct: Number(pct.toFixed(2)) } : b))
            );
            if (!isNaN(bid)) {
              updatedMap['BTC'] = {
                price: bid,
                changePct: Number(pct.toFixed(2)),
                lastDiv: 0,
                name: 'Bitcoin'
              };
            }
          }
        }
      } catch {
        // mantém valor atual se indisponível
      }

      if (updatedCount > 0 || updatedMap['BTC']) {
        setAssets((prev) =>
          prev.map((a) =>
            updatedMap[a.ticker]
              ? {
                  ...a,
                  currentPrice: updatedMap[a.ticker].price,
                  dailyChangePct: updatedMap[a.ticker].changePct,
                  lastDiv:
                    typeof updatedMap[a.ticker].lastDiv === 'number' && updatedMap[a.ticker].lastDiv > 0
                      ? updatedMap[a.ticker].lastDiv
                      : a.lastDiv,
                  name: updatedMap[a.ticker].name
                }
              : a
          )
        );
      }

      if (newProvisionedDivs.length > 0) {
        setDividends((prev) => {
          const existingKeys = new Set(prev.map((d) => `${d.ticker}|${d.date}|${Number(d.amount).toFixed(2)}`));
          const uniqueNew = newProvisionedDivs.filter(
            (item) => !existingKeys.has(`${item.ticker}|${item.date}|${Number(item.amount).toFixed(2)}`)
          );
          return uniqueNew.length > 0 ? [...uniqueNew, ...prev] : prev;
        });
      }

      if (updatedCount > 0 || updatedMap['BTC']) {
        setSyncMessage(
          `RendaMeta B3 sincronizada (${updatedCount} ativo(s) e ${dividendsSynced} provento(s) atualizado(s))!`
        );
      } else {
        setSyncMessage('Não foi possível obter dados da B3 agora. Tente novamente em instantes.');
      }
    } catch {
      setSyncMessage('Erro de conexão ao sincronizar com a B3.');
    } finally {
      setIsSyncingQuotes(false);
      setTimeout(() => setSyncMessage(''), 5000);
    }
  };

  // Backup JSON
  const exportBackupJSON = () => {
    const payload = {
      app: 'RendaMeta',
      exportedAt: new Date().toISOString(),
      usdRate,
      incomeGoal,
      patrimonyGoal,
      goalMonthlyAporte,
      assets,
      dividends,
      benchmarks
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
        if (Array.isArray(parsed.benchmarks)) setBenchmarks(parsed.benchmarks);
        if (typeof parsed.usdRate === 'number') setUsdRate(parsed.usdRate);
        if (typeof parsed.incomeGoal === 'number') setIncomeGoal(parsed.incomeGoal);
        if (typeof parsed.patrimonyGoal === 'number') setPatrimonyGoal(parsed.patrimonyGoal);
        if (typeof parsed.goalMonthlyAporte === 'number') {
          setGoalMonthlyAporte(parsed.goalMonthlyAporte);
          setGoalMonthlyAporteInput(String(parsed.goalMonthlyAporte));
        }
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
    let totalUSDOnly = 0;
    let totalUSDInBRL = 0;
    let totalCryptoBRL = 0;
    let weightedDailyGainBRL = 0;

    const byCategory = {};

    assets.forEach((a) => {
      const mult = a.currency === 'USD' ? usdRate : 1;
      const invested = a.qty * a.avgPrice * mult;
      const market = a.qty * a.currentPrice * mult;
      const monthlyDiv = a.qty * a.lastDiv * mult;
      const dayPct = typeof a.dailyChangePct === 'number' ? a.dailyChangePct : 0;

      totalInvestedBRL += invested;
      totalMarketBRL += market;
      projectedMonthlyBRL += monthlyDiv;
      weightedDailyGainBRL += market * (dayPct / 100);

      if (a.category === 'Cripto') {
        totalCryptoBRL += market;
        if (a.currency === 'USD') {
          totalUSDInBRL += market;
        } else {
          totalBRLOnly += market;
        }
      } else if (a.currency === 'USD') {
        totalUSDOnly += a.qty * a.currentPrice;
        totalUSDInBRL += market;
      } else {
        totalBRLOnly += market;
      }

      byCategory[a.category] = (byCategory[a.category] || 0) + market;
    });

    const dailyPortfolioPct = totalMarketBRL > 0 ? (weightedDailyGainBRL / totalMarketBRL) * 100 : 0;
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

    const irExemptBRL = dividends
      .filter((d) => d.currency === 'BRL' && (d.category === 'FIIs' || d.category === 'FiAgro' || d.category === 'Ações BR' || d.category === 'LCI / LCA') && d.type !== 'JCP' && d.status === 'Recebido')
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
      weightedDailyGainBRL,
      dailyPortfolioPct,
      gainBRL,
      gainPct,
      portfolioYoC,
      portfolioDY,
      totalBRLOnly,
      totalUSDOnly,
      totalUSDInBRL,
      totalCryptoBRL,
      byCategory,
      receivedCurrentMonth,
      provisionedCurrentMonth,
      novTotal,
      irExemptBRL,
      irExclusiveBRL,
      irForeignBRL
    };
  }, [assets, dividends, usdRate]);

  // Série completa de 24 meses da Evolução do Patrimônio
  const fullPatrimonyHistory = useMemo(() => {
    if (portfolioCleared && assets.length === 0) {
      return ALL_MONTH_LABELS.map((label) => ({
        month: label,
        patrimonio: 0,
        investido: 0
      }));
    }
    const endPat = metrics.totalMarketBRL;
    const endInv = metrics.totalInvestedBRL;
    const totalLen = ALL_MONTH_LABELS.length;

    return ALL_MONTH_LABELS.map((label, idx) => {
      const progress = (idx + 1) / totalLen;
      const curve = 0.36 + 0.64 * Math.pow(progress, 0.92);
      const invCurve = 0.42 + 0.58 * progress;
      return {
        month: label,
        patrimonio: Number((endPat * curve).toFixed(2)),
        investido: Number((endInv * invCurve).toFixed(2))
      };
    });
  }, [metrics.totalMarketBRL, metrics.totalInvestedBRL, portfolioCleared, assets.length]);

  const filteredPatrimonyHistory = useMemo(() => {
    if (patrimonyRange === '6m') return fullPatrimonyHistory.slice(-6);
    if (patrimonyRange === '12m') return fullPatrimonyHistory.slice(-12);
    return fullPatrimonyHistory;
  }, [fullPatrimonyHistory, patrimonyRange]);

  // Série dinâmica de Proventos baseada nos meses reais cadastrados pelo usuário + projeção dos ativos
  const fullDividendsHistory = useMemo(() => {
    const MONTH_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const groupedByYM = {};

    dividends.forEach((d) => {
      const ym = String(d.date || '').slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(ym)) return;
      const valBRL = Number(d.amount || 0) * (d.currency === 'USD' ? usdRate : 1);
      if (!groupedByYM[ym]) {
        groupedByYM[ym] = { recebido: 0, provisionado: 0 };
      }
      if (d.status === 'Recebido') {
        groupedByYM[ym].recebido += valBRL;
      } else {
        groupedByYM[ym].provisionado += valBRL;
      }
    });

    const ymKeys = Object.keys(groupedByYM).sort();
    const now = new Date();
    const currentYM = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const parseYM = (ym) => {
      const [y, m] = ym.split('-').map(Number);
      return { y, m };
    };
    const formatYM = ({ y, m }) => `${y}-${String(m).padStart(2, '0')}`;
    const addMonths = ({ y, m }, delta) => {
      const total = y * 12 + (m - 1) + delta;
      return { y: Math.floor(total / 12), m: (total % 12) + 1 };
    };

    const endYM = ymKeys.length > 0 && ymKeys[ymKeys.length - 1] > currentYM ? ymKeys[ymKeys.length - 1] : currentYM;
    const endObj = parseYM(endYM);

    // Quando "Tudo" está ativo, começa exatamente no primeiro mês em que há provento cadastrado (mínimo 6 meses até o fim)
    let startObj = addMonths(endObj, -11);
    if (ymKeys.length > 0) {
      const firstObj = parseYM(ymKeys[0]);
      const diffFromFirst = (endObj.y - firstObj.y) * 12 + (endObj.m - firstObj.m);
      if (diffFromFirst >= 5) {
        startObj = firstObj;
      } else {
        startObj = addMonths(endObj, -5);
      }
    }

    const totalMonths = Math.max(6, (endObj.y - startObj.y) * 12 + (endObj.m - startObj.m) + 1);
    const series = [];

    for (let i = 0; i < totalMonths; i++) {
      const cur = addMonths(startObj, i);
      const ym = formatYM(cur);
      const shortYear = String(cur.y).slice(-2);
      const label = `${MONTH_PT[cur.m - 1]}/${shortYear}`;
      const existing = groupedByYM[ym];

      let rec = existing ? existing.recebido : 0;
      let prov = existing ? existing.provisionado : 0;

      // Se o mês atual ainda não tem proventos lançados, mas a carteira possui renda passiva estimada, exibe como provisionado
      if (!existing && ym === currentYM && metrics.projectedMonthlyBRL > 0) {
        prov = metrics.projectedMonthlyBRL;
      }

      series.push({
        ym,
        month: label,
        shortLabel: `${MONTH_PT[cur.m - 1]}/${shortYear}`,
        recebido: Number(rec.toFixed(2)),
        provisionado: Number(prov.toFixed(2))
      });
    }

    return series;
  }, [dividends, usdRate, metrics.projectedMonthlyBRL]);

  const filteredDividendsHistory = useMemo(() => {
    if (dividendsRange === '6m') return fullDividendsHistory.slice(-6);
    if (dividendsRange === '12m') return fullDividendsHistory.slice(-12);
    return fullDividendsHistory;
  }, [fullDividendsHistory, dividendsRange]);

  const maxChartVal = useMemo(() => {
    const peak = Math.max(...filteredDividendsHistory.map((m) => m.recebido + m.provisionado), 0);
    return peak > 0 ? peak : 100;
  }, [filteredDividendsHistory]);

  const parseFlexibleDecimal = (raw) => {
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : NaN;
    const str = String(raw ?? '').trim().replace(/\s+/g, '');
    if (!str) return NaN;
    if (str.includes(',') && str.includes('.')) {
      return parseFloat(str.replace(/\./g, '').replace(',', '.'));
    }
    return parseFloat(str.replace(',', '.'));
  };

  const tickerInputRef = useRef(null);
  const [modalAddedToast, setModalAddedToast] = useState('');

  const submitNewAsset = (keepOpen = false) => {
    const cleanTicker = String(newAsset.ticker || '').toUpperCase().trim();
    const parsedQty = parseFlexibleDecimal(newAsset.qty);
    const parsedAvg = parseFlexibleDecimal(newAsset.avgPrice);
    const parsedCurrent = parseFlexibleDecimal(newAsset.currentPrice);
    const parsedDayPct = parseFlexibleDecimal(newAsset.dailyChangePct);
    const parsedLastDiv = parseFlexibleDecimal(newAsset.lastDiv);

    if (!cleanTicker || !Number.isFinite(parsedQty) || parsedQty <= 0 || !Number.isFinite(parsedAvg) || parsedAvg <= 0) {
      setModalAddedToast('Preencha Ticker, Quantidade e Preço Médio válidos.');
      setTimeout(() => setModalAddedToast(''), 3500);
      return;
    }

    if (!isPro && assets.length >= 6) {
      setShowAddAssetModal(false);
      setSyncMessage('Você atingiu o limite de 6 ativos do plano Gratuito. Assine o Pro para cadastrar ativos ilimitados!');
      setShowPlanModal(true);
      return;
    }

    const created = {
      id: Date.now() + Math.floor(Math.random() * 10000),
      ticker: cleanTicker,
      name: String(newAsset.name || '').trim() || cleanTicker,
      category: newAsset.category,
      currency: newAsset.currency,
      qty: parsedQty,
      avgPrice: parsedAvg,
      currentPrice: Number.isFinite(parsedCurrent) && parsedCurrent > 0 ? parsedCurrent : parsedAvg,
      dailyChangePct: Number.isFinite(parsedDayPct) ? parsedDayPct : 0,
      lastDiv: Number.isFinite(parsedLastDiv) && parsedLastDiv >= 0 ? parsedLastDiv : 0,
      payDay: newAsset.payDay === '' || newAsset.payDay === null || newAsset.payDay === undefined ? '' : Number(newAsset.payDay)
    };

    const nextAssets = [...assets, created];
    setPortfolioCleared(false);
    localStorage.setItem('rendaviva_portfolio_cleared', 'false');
    setAssets(nextAssets);
    persistPortfolioToCloud(nextAssets, dividends);
    setCategoryFilter('Todos');

    setNewAsset((prev) => ({
      ticker: '',
      name: '',
      category: prev.category,
      currency: prev.currency,
      qty: FIXED_INCOME_CATEGORIES.includes(prev.category) ? '1' : '',
      avgPrice: '',
      currentPrice: '',
      dailyChangePct: '0',
      lastDiv: '',
      payDay: ''
    }));

    if (keepOpen) {
      setModalAddedToast(`✓ ${created.ticker} (${created.category}) salvo! Pode lançar o próximo.`);
      setTimeout(() => setModalAddedToast(''), 3000);
      setTimeout(() => {
        if (tickerInputRef.current) tickerInputRef.current.focus();
      }, 60);
    } else {
      setModalAddedToast('');
      setShowAddAssetModal(false);
      setSyncMessage(`Ativo ${created.ticker} (${created.category}) adicionado à carteira!`);
      setTimeout(() => setSyncMessage(''), 3500);
    }
  };

  const handleAddAsset = (e) => {
    e.preventDefault();
    submitNewAsset(false);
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

  const handleSaveEditedAsset = (e) => {
    e.preventDefault();
    if (!editingAsset || !editingAsset.ticker) return;
    setAssets((prev) =>
      prev.map((a) =>
        a.id === editingAsset.id
          ? {
              ...a,
              ticker: String(editingAsset.ticker).toUpperCase().trim(),
              name: String(editingAsset.name || editingAsset.ticker).trim(),
              category: editingAsset.category,
              currency: editingAsset.currency,
              qty: Number(editingAsset.qty) || 0,
              avgPrice: Number(editingAsset.avgPrice) || 0,
              currentPrice: Number(editingAsset.currentPrice) || 0,
              dailyChangePct: Number(editingAsset.dailyChangePct) || 0,
              lastDiv: Number(editingAsset.lastDiv) || 0,
              payDay: editingAsset.payDay === '' || editingAsset.payDay === null || editingAsset.payDay === undefined ? '' : Number(editingAsset.payDay)
            }
          : a
      )
    );
    setEditingAsset(null);
    setSyncMessage('Ativo atualizado com sucesso!');
    setTimeout(() => setSyncMessage(''), 4000);
  };

  useEffect(() => {
    localStorage.setItem('rendaviva_notified_divs', JSON.stringify(notifiedDividendIds));
  }, [notifiedDividendIds]);

  const triggerDividendCelebration = (divItem) => {
    const formattedVal = divItem.amount.toLocaleString(divItem.currency === 'USD' ? 'en-US' : 'pt-BR', {
      style: 'currency',
      currency: divItem.currency
    });
    const brlInfo =
      divItem.currency === 'USD'
        ? ` (~${(divItem.amount * usdRate).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })})`
        : '';
    const msg = `Oba! Você recebeu dividendos do ativo ${divItem.ticker} no valor de ${formattedVal}${brlInfo}!`;

    setDividendToast({
      id: Date.now(),
      ticker: divItem.ticker,
      amountText: `${formattedVal}${brlInfo}`,
      message: msg
    });

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification('RendaMeta — Dividendo na Conta!', {
          body: msg
        });
      } catch {
        // ignora em navegadores sem suporte a construtor direto
      }
    }
  };

  useEffect(() => {
    if (!dividendToast) return;
    const timer = setTimeout(() => setDividendToast(null), 7000);
    return () => clearTimeout(timer);
  }, [dividendToast]);

  // Dispara a notificação automaticamente no dia do pagamento (d.date === todayStr), sem precisar clicar
  useEffect(() => {
    const checkPaydayNotifications = () => {
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const payDayDivs = dividends.filter(
        (d) => d.date === todayStr && !notifiedDividendIds.includes(d.id)
      );
      if (payDayDivs.length > 0) {
        const payDayIds = payDayDivs.map((d) => d.id);
        setNotifiedDividendIds((prev) => [...prev, ...payDayIds]);
        triggerDividendCelebration(payDayDivs[0]);
      }
    };

    checkPaydayNotifications();
    const timer = setInterval(checkPaydayNotifications, 30000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dividends, notifiedDividendIds]);

  const toggleDividendStatus = (id) => {
    setDividends((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: d.status === 'Recebido' ? 'Provisionado' : 'Recebido' } : d
      )
    );
  };

  const requestPushNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setSyncMessage('Seu navegador exibe notificações diretamente aqui na tela do app!');
      setTimeout(() => setSyncMessage(''), 4000);
      return;
    }
    if (Notification.permission === 'granted') {
      const sample = dividends.find((d) => d.status === 'Provisionado') || dividends[0];
      if (sample) triggerDividendCelebration(sample);
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      setSyncMessage('Notificações de dividendos ativadas no aparelho!');
      setTimeout(() => setSyncMessage(''), 4000);
    } else {
      setSyncMessage('Avisos visuais ativos dentro do aplicativo.');
      setTimeout(() => setSyncMessage(''), 4000);
    }
  };

  const generateMonthlyDividends = () => {
    const today = new Date();
    const ym = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    setDividends((prev) => {
      const existingKeys = new Set(prev.map((d) => `${d.ticker}|${d.date}`));
      const generated = assets
        .filter((a) => a.lastDiv > 0)
        .map((a, idx) => ({
          id: Date.now() + idx,
          ticker: a.ticker,
          category: a.category,
          currency: a.currency,
          date: `${ym}-${String(a.payDay || 15).padStart(2, '0')}`,
          amount: Number((a.qty * a.lastDiv).toFixed(2)),
          status: 'Provisionado',
          type: FIXED_INCOME_CATEGORIES.includes(a.category)
            ? 'Juros Renda Fixa'
            : (a.category === 'FIIs' || a.category === 'FiAgro')
            ? 'Rendimento'
            : 'Dividendo'
        }))
        .filter((item) => !existingKeys.has(`${item.ticker}|${item.date}`));

      if (generated.length === 0) {
        setSyncMessage('Os proventos deste mês já estão lançados!');
        setTimeout(() => setSyncMessage(''), 4000);
        return prev;
      }
      setSyncMessage(`${generated.length} provento(s) do mês gerado(s) com sucesso!`);
      setTimeout(() => setSyncMessage(''), 4000);
      return [...generated, ...prev];
    });
  };

  const exportCSV = () => {
    const headers = ['Ticker,Nome,Classe,Moeda,Quantidade,Preco_Medio,Cotacao_Atual,Var_Dia_%,Ultimo_Provento,YoC_Anual_%'];
    const rows = assets.map((a) => {
      const yoc = a.avgPrice > 0 ? (((a.lastDiv * 12) / a.avgPrice) * 100).toFixed(2) : '0.00';
      return `${a.ticker},"${a.name}",${a.category},${a.currency},${a.qty},${a.avgPrice.toFixed(2)},${a.currentPrice.toFixed(2)},${(a.dailyChangePct || 0).toFixed(2)},${a.lastDiv.toFixed(4)},${yoc}`;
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
    setPortfolioCleared(false);
    localStorage.setItem('rendaviva_portfolio_cleared', 'false');
    setAssets(INITIAL_ASSETS);
    setDividends(INITIAL_DIVIDENDS);
    setBenchmarks(INITIAL_BENCHMARKS);
    setUsdRate(5.75);
  };

  const clearPortfolioData = () => {
    setPortfolioCleared(true);
    setAssets([]);
    setDividends([]);
    setNotifiedDividendIds([]);
    localStorage.setItem('rendaviva_portfolio_cleared', 'true');
    localStorage.setItem('rendaviva_assets', JSON.stringify([]));
    localStorage.setItem('rendaviva_dividends', JSON.stringify([]));
    localStorage.setItem('rendaviva_notified_divs', JSON.stringify([]));
    setSyncMessage('Carteira e gráficos zerados! Agora você pode iniciar do zero.');
    setTimeout(() => setSyncMessage(''), 4500);
  };

  const filteredAssets = categoryFilter === 'Todos'
    ? assets
    : assets.filter((a) => a.category === categoryFilter);

  // Simulador Magic Number & Bola de Neve — Exclusivo para FIIs com dividendo automático
  const baseSimAsset = (() => {
    const found = fiiAssets.find((a) => a.ticker === selectedSimTicker) || fiiAssets[0];
    if (found) {
      const preset = FII_FALLBACK_DIVS[found.ticker];
      const hasCustomRealDiv = found.lastDiv > 0 && !(found.lastDiv === 0.10 && found.ticker !== 'MXRF11');
      return {
        ...found,
        currentPrice: found.currentPrice > 0 ? found.currentPrice : (preset?.price ?? 10.0),
        lastDiv: hasCustomRealDiv ? found.lastDiv : (preset?.lastDiv ?? 0.085)
      };
    }
    return {
      ticker: 'ALZR11',
      name: 'Alianza Trust Renda Imobiliária FII',
      category: 'FIIs',
      currency: 'BRL',
      qty: 100,
      avgPrice: 9.75,
      currentPrice: 9.75,
      lastDiv: 0.085,
      payDay: 25
    };
  })();

  const simAsset = useMemo(() => {
    const parsedPrice = parseFloat(String(simCustomOverride.price).replace(',', '.'));
    const parsedDiv = parseFloat(String(simCustomOverride.lastDiv).replace(',', '.'));
    const parsedQty = parseFloat(String(simCustomOverride.qty).replace(',', '.'));
    const cleanTicker = String(simCustomOverride.ticker || baseSimAsset.ticker || 'ATIVO').trim().toUpperCase();

    return {
      ...baseSimAsset,
      ticker: cleanTicker || 'ATIVO',
      currentPrice: !isNaN(parsedPrice) && parsedPrice >= 0 ? parsedPrice : baseSimAsset.currentPrice,
      lastDiv: !isNaN(parsedDiv) && parsedDiv >= 0 ? parsedDiv : baseSimAsset.lastDiv,
      qty: !isNaN(parsedQty) && parsedQty >= 0 ? parsedQty : baseSimAsset.qty
    };
  }, [baseSimAsset, simCustomOverride]);

  const isSimTickerValidFii = useMemo(() => {
    const t = String(simCustomOverride.ticker || '').trim().toUpperCase();
    if (!t) return true;
    const inPortfolio = assets.find((a) => a.ticker.toUpperCase() === t);
    if (inPortfolio) return inPortfolio.category === 'FIIs';
    return /^[A-Z]{4}11$/.test(t);
  }, [simCustomOverride.ticker, assets]);

  const magicNumber = isSimTickerValidFii && simAsset && simAsset.lastDiv > 0 && simAsset.currentPrice > 0
    ? Math.ceil(simAsset.currentPrice / simAsset.lastDiv)
    : 0;
  const magicInvestment = simAsset ? magicNumber * simAsset.currentPrice : 0;

  const snowballProjection = useMemo(() => {
    if (!isSimTickerValidFii || !simAsset || simAsset.currentPrice <= 0) return [];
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
      case 'FiAgro':
        return 'Grupo 07 - Código 03 (FiAgro)';
      case 'Ações BR':
        return 'Grupo 03 - Código 01 (Ações)';
      case 'ETF BR':
        return 'Grupo 07 - Código 09 (ETFs Brasil)';
      case 'Stocks':
        return 'Grupo 03 - Código 01 (Stocks Exterior)';
      case 'REITs':
      case 'ETF Exterior':
        return 'Grupo 07 - Código 09 (Fundos/ETFs Exterior)';
      case 'Cripto':
        return 'Grupo 08 - Código 01/02 (Criptoativos)';
      case 'Tesouro Direto':
      case 'CDB':
      case 'Fundos de Investimento':
        return 'Grupo 04 - Código 02 (Títulos Públicos, Privados e Fundos)';
      case 'Previdência Privada':
        return 'Grupo 04 - Código 06 (VGBL / Previdência Complementar)';
      case 'Poupança':
        return 'Grupo 04 - Código 01 (Caderneta de Poupança)';
      case 'LCI / LCA':
        return 'Grupo 04 - Código 03 (LCI / LCA Isentos)';
      case 'Time Deposit':
      case 'Bonds':
        return 'Grupo 04 - Código 02 (Títulos / Aplicação Exterior)';
      default:
        return 'Grupo 04 - Código 99 (Outros Bens)';
    }
  };

  const isFixedSelectedInModal = FIXED_INCOME_CATEGORIES.includes(newAsset.category);
  const currentRange = overviewChartMode === 'dividends' ? dividendsRange : patrimonyRange;
  const handleRangeChange = (newRange) => {
    if (overviewChartMode === 'dividends') {
      setDividendsRange(newRange);
    } else {
      setPatrimonyRange(newRange);
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#0F1115] text-zinc-100 font-sans selection:bg-[#FF6B00] selection:text-white flex flex-col justify-between px-4 py-8">
        <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
          <RendaMetaLogo isPro={false} />
          <span className="text-[11px] font-semibold text-zinc-400 bg-[#161920] border border-zinc-800 px-3 py-1.5 rounded-xl">
            Acesso Exclusivo para Cadastrados
          </span>
        </div>

        <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto py-8">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FF6B00]/15 text-zinc-200 border border-[#FF6B00]/30">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Plataforma Oficial •</span>
              <a
                href="https://instagram.com/dentistaeinvestidor"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FF6B00] hover:underline font-extrabold"
              >
                @dentistaeinvestidor
              </a>
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
              Controle seus dividendos, patrimônio e metas em um só lugar.
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Crie sua conta gratuita agora para montar sua carteira individual do zero, acompanhar proventos no Brasil e no exterior e evoluir rumo à sua liberdade financeira.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
              <div className="bg-[#161920] border border-zinc-800/80 rounded-xl p-3.5 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Carteira Individual na Nuvem</strong>
                  <span className="text-zinc-400">Seus ativos e proventos salvos só na sua conta.</span>
                </div>
              </div>
              <div className="bg-[#161920] border border-zinc-800/80 rounded-xl p-3.5 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Comece Grátis</strong>
                  <span className="text-zinc-400">Cadastre até 6 ativos gratuitamente ou libere o Pro.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-[#161920] border border-zinc-800 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
              <div className="grid grid-cols-2 gap-1 bg-[#0F1115] p-1 rounded-xl border border-zinc-800 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                  }}
                  className={`py-2.5 rounded-lg font-bold transition-colors cursor-pointer ${
                    authMode === 'login' ? 'bg-[#FF6B00] text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Já tenho conta
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthError('');
                  }}
                  className={`py-2.5 rounded-lg font-bold transition-colors cursor-pointer ${
                    authMode === 'signup' ? 'bg-[#FF6B00] text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Criar Conta Gratuita
                </button>
              </div>

              {(showForgotPasswordScreen || isPasswordRecoveryMode) ? (
                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-white">
                      {isPasswordRecoveryMode ? 'Definir Nova Senha' : 'Redefinir Senha'}
                    </h2>
                    <p className="text-xs text-zinc-400">
                      {isPasswordRecoveryMode
                        ? 'Digite sua nova senha abaixo para recuperar o acesso à sua carteira.'
                        : 'Enviaremos um link de redefinição para o seu e-mail cadastrado.'}
                    </p>
                  </div>

                  {forgotMessage.text && (
                    <div
                      className={`text-xs px-3.5 py-2.5 rounded-xl border ${
                        forgotMessage.type === 'success'
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                          : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                      }`}
                    >
                      {forgotMessage.text}
                    </div>
                  )}

                  {isPasswordRecoveryMode ? (
                    <form onSubmit={handleInitialNewPasswordSave} className="space-y-3">
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Nova senha *</label>
                        <div className="relative">
                          <input
                            type={showRecoveryNewPass ? 'text' : 'password'}
                            required
                            minLength={6}
                            placeholder="Mínimo 6 caracteres"
                            value={recoveryNewPass}
                            onChange={(e) => setRecoveryNewPass(e.target.value)}
                            className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowRecoveryNewPass((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                            title={showRecoveryNewPass ? 'Ocultar senha' : 'Mostrar senha'}
                          >
                            {showRecoveryNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Confirmar nova senha *</label>
                        <input
                          type={showRecoveryNewPass ? 'text' : 'password'}
                          required
                          minLength={6}
                          placeholder="Repita a nova senha"
                          value={recoveryConfirmPass}
                          onChange={(e) => setRecoveryConfirmPass(e.target.value)}
                          className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={recoverySavingPass}
                        className="w-full py-3 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs sm:text-sm font-extrabold text-white cursor-pointer disabled:opacity-50"
                      >
                        {recoverySavingPass ? 'Salvando nova senha...' : 'Salvar Nova Senha'}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleInitialPasswordResetRequest} className="space-y-3">
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">E-mail cadastrado *</label>
                        <input
                          type="email"
                          required
                          placeholder="seuemail@exemplo.com"
                          value={forgotEmailInput}
                          onChange={(e) => setForgotEmailInput(e.target.value)}
                          className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={forgotSending}
                        className="w-full py-3 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs sm:text-sm font-extrabold text-white cursor-pointer disabled:opacity-50"
                      >
                        {forgotSending ? 'Enviando link...' : 'Enviar Link de Redefinição'}
                      </button>
                    </form>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotPasswordScreen(false);
                      setIsPasswordRecoveryMode(false);
                      setForgotMessage({ type: '', text: '' });
                    }}
                    className="w-full text-xs text-zinc-400 hover:text-white py-1 cursor-pointer"
                  >
                    Voltar para o login
                  </button>
                </div>
              ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                {authMode === 'signup' && (
                  <>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Nome completo *</label>
                      <input
                        type="text"
                        required
                        placeholder="Como deseja ser chamado(a)"
                        value={authFullName}
                        onChange={(e) => setAuthFullName(e.target.value)}
                        className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Telefone / WhatsApp *</label>
                      <input
                        type="tel"
                        required
                        placeholder="(00) 90000-0000"
                        value={authPhone}
                        onChange={(e) => setAuthPhone(e.target.value)}
                        className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">E-mail *</label>
                  <input
                    type="email"
                    required
                    placeholder="seuemail@exemplo.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Senha *</label>
                  <div className="relative">
                    <input
                      type={showAuthPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      placeholder="Mínimo 6 caracteres"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                      title={showAuthPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      aria-label={showAuthPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    >
                      {showAuthPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                {authMode === 'login' && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmailInput(authEmail);
                        setForgotMessage({ type: '', text: '' });
                        setShowForgotPasswordScreen(true);
                      }}
                      className="text-xs font-semibold text-[#FF6B00] hover:underline cursor-pointer"
                    >
                      Redefinir senha
                    </button>
                  </div>
                )}

                {authError && (
                  <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs px-3 py-2 rounded-xl">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#FF6B00] to-amber-500 hover:brightness-110 text-sm font-extrabold text-white shadow-lg shadow-[#FF6B00]/20 cursor-pointer disabled:opacity-50"
                >
                  <span>
                    {authLoading
                      ? 'Preparando sua carteira...'
                      : authMode === 'signup'
                      ? 'Criar Conta Gratuita e Entrar'
                      : 'Entrar na Minha Carteira'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
              )}

              <p className="pt-2 border-t border-zinc-800/80 text-center text-[11px] text-zinc-400">
                Cadastro 100% gratuito • Sua carteira inicia zerada e privada na sua conta.
              </p>
            </div>
          </div>
        </div>

        <footer className="max-w-5xl w-full mx-auto text-center text-xs text-zinc-500">
          RendaMeta — Desenvolvido por <strong className="text-zinc-300">Marcel Mello</strong>{' '}
          <a
            href="https://instagram.com/dentistaeinvestidor"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#FF6B00] hover:underline font-semibold"
          >
            @dentistaeinvestidor
          </a>
        </footer>
      </div>
    );
  }

  return (
    <AppErrorBoundary>
    <div className="min-h-screen bg-[#0F1115] text-zinc-100 font-sans selection:bg-[#FF6B00] selection:text-white flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#0F1115]/95 backdrop-blur-md border-b border-zinc-800/80 pt-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <RendaMetaLogo isPro={isPro} />

          {/* Ações Rápidas: Conta do Cliente, Plano Pro, B3 & Índices */}
          <div className="flex items-center gap-2 flex-wrap">
            {currentUser ? (
              <div className="flex items-center gap-1.5 bg-[#161920] border border-zinc-800 rounded-xl px-2.5 py-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setAccountNameDraft(
                      userProfile?.full_name || currentUser.user_metadata?.full_name || ''
                    );
                    setAccountPhoneDraft(
                      userProfile?.phone || currentUser.user_metadata?.phone || ''
                    );
                    setNewPasswordDraft('');
                    setConfirmPasswordDraft('');
                    setShowNewPassword(false);
                    setShowConfirmPassword(false);
                    setPasswordResetSent(false);
                    setShowAccountModal(true);
                  }}
                  className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                  title="Configurações da Conta e Validade do Plano"
                >
                  <User className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
                  <span className="font-semibold text-zinc-200 max-w-[200px] sm:max-w-[260px] truncate">
                    {userProfile?.full_name || currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0]}
                  </span>
                  <Settings className="w-3.5 h-3.5 text-zinc-400 hover:text-[#FF6B00] shrink-0" />
                </button>
                {isSupabaseConfigured && (
                  <Cloud
                    className={`w-3.5 h-3.5 ${
                      cloudSyncStatus === 'syncing' ? 'text-amber-400 animate-pulse' : 'text-emerald-400'
                    }`}
                    title="Carteira sincronizada na nuvem"
                  />
                )}
                <button
                  type="button"
                  onClick={handleSignOutClient}
                  className="text-zinc-400 hover:text-rose-400 ml-1 cursor-pointer"
                  title="Sair da conta"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                  setShowAuthModal(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#161920] hover:bg-zinc-900 border border-zinc-700 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-[#FF6B00]" />
                <span>Entrar / Criar Conta</span>
              </button>
            )}

            {!isPro ? (
              <button
                onClick={() => setShowPlanModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6B00] to-amber-500 text-white font-extrabold text-xs shadow-lg shadow-[#FF6B00]/15 hover:brightness-110 transition-all cursor-pointer transform hover:scale-[1.02]"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                Seja Pro
              </button>
            ) : (
              <button
                onClick={() => setShowPlanModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800/80 text-emerald-400 border border-zinc-700/80 font-semibold text-xs transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                Pro Ativo
              </button>
            )}

            <button
              onClick={() => {
                if (!isPro) {
                  setShowPlanModal(true);
                  return;
                }
                setShowB3OfficialModal(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FF6B00]/15 hover:bg-[#FF6B00]/25 border border-[#FF6B00]/40 text-xs font-semibold text-[#FF6B00] transition-colors cursor-pointer"
              title={isPro ? 'Gerenciar integração oficial com a Área do Investidor B3' : 'Recurso exclusivo RendaMeta Pro'}
            >
              {isPro ? (
                <Building className="w-3.5 h-3.5" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              <span>{b3Connection.status === 'connected' && isPro ? 'B3 Conectada' : 'RendaMeta B3'}</span>
              {b3Connection.status === 'connected' && isPro && (
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              )}
              {(!isPro || userProfile?.payment_provider === 'mentoria_5m') && (
                <span className="text-[9px] bg-gradient-to-r from-amber-500 to-[#FF6B00] text-white font-extrabold px-1.5 py-0.2 rounded-full">
                  Pro
                </span>
              )}
            </button>



            {/* Botão para abrir o Tour Guiado */}
            <button
              type="button"
              onClick={startGuidedTour}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#161920] hover:bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
              title="Abrir guia passo a passo de como usar o RendaMeta"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span className="text-[11px]">Tour</span>
            </button>

            {/* Botão para Ocultar / Exibir Cotações (USD, IBOV, BTC, S&P 500) */}
            <button
              type="button"
              onClick={() => setShowMarketIndicators((prev) => !prev)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#161920] hover:bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
              title={showMarketIndicators ? 'Ocultar USD, IBOV, BTC e S&P 500' : 'Mostrar USD, IBOV, BTC e S&P 500'}
              aria-label={showMarketIndicators ? 'Ocultar cotações' : 'Mostrar cotações'}
            >
              {showMarketIndicators ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="hidden sm:inline text-[11px]">Ocultar Índices</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-[#FF6B00]" />
                  <span className="text-[11px]">Índices</span>
                </>
              )}
            </button>

            {/* Cotações em 2 linhas: Linha 1 (USD + IBOV) em cima e Linha 2 (BTC + S&P 500) em baixo */}
            {showMarketIndicators && (
              <div className="w-full flex flex-col gap-1.5">
                {/* Linha de cima: USD e IBOV lado a lado */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => fetchMarketHeaderIndicators(false)}
                    className="min-w-0 flex items-center justify-between gap-1 bg-[#161920] hover:bg-zinc-900 px-2 sm:px-2.5 py-1.5 rounded-xl border border-zinc-800 transition-colors cursor-pointer"
                    title="Cotação automática USD/BRL (clique para atualizar)"
                  >
                    <div className="flex items-center gap-1 min-w-0">
                      <DollarSign className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FF6B00] shrink-0" />
                      <span className="text-[10px] sm:text-[11px] text-zinc-400 shrink-0">USD:</span>
                      <span className="text-[11px] sm:text-xs font-bold text-white tabular-nums truncate">
                        R$ {usdRate.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                    <span
                      className={`text-[9px] sm:text-[10px] font-semibold tabular-nums shrink-0 ${
                        usdChangePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {usdChangePct >= 0 ? '+' : ''}
                      {usdChangePct.toFixed(1)}%
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fetchMarketHeaderIndicators(false)}
                    className="min-w-0 flex items-center justify-between gap-1 bg-[#161920] hover:bg-zinc-900 px-2 sm:px-2.5 py-1.5 rounded-xl border border-zinc-800 transition-colors cursor-pointer"
                    title="Ibovespa (clique para atualizar cotações agora)"
                  >
                    <div className="flex items-center gap-1 min-w-0">
                      <Activity className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400 shrink-0" />
                      <span className="text-[10px] sm:text-[11px] text-zinc-400 shrink-0">IBOV:</span>
                      <span className="text-[11px] sm:text-xs font-bold text-white tabular-nums truncate">
                        {ibovPoints.toLocaleString('pt-BR')}
                      </span>
                    </div>
                    <span
                      className={`text-[9px] sm:text-[10px] font-semibold tabular-nums shrink-0 ${
                        ibovChangePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {ibovChangePct >= 0 ? '+' : ''}
                      {ibovChangePct.toFixed(1)}%
                    </span>
                  </button>
                </div>

                {/* Linha de baixo: BTC e S&P 500 lado a lado */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => fetchMarketHeaderIndicators(false)}
                    className="min-w-0 flex items-center justify-between gap-1 bg-[#161920] hover:bg-zinc-900 px-2 sm:px-2.5 py-1.5 rounded-xl border border-zinc-800 transition-colors cursor-pointer"
                    title={btcLiveConnected ? 'Bitcoin ao vivo (stream tick-a-tick ativo)' : 'Bitcoin em tempo real (clique para atualizar)'}
                  >
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="relative flex h-2 w-2 shrink-0">
                        {btcLiveConnected && (
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        )}
                        <span className={`relative inline-flex rounded-full h-2 w-2 ${btcLiveConnected ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                      </span>
                      <Bitcoin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 shrink-0" />
                      <span className="text-[10px] sm:text-[11px] text-zinc-400 shrink-0">BTC:</span>
                      <span className="text-[11px] sm:text-xs font-bold text-white tabular-nums truncate">
                        ${btcPriceUSD.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </span>
                    </div>
                    <span
                      className={`text-[9px] sm:text-[10px] font-semibold tabular-nums shrink-0 ${
                        btcChangePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {btcChangePct >= 0 ? '+' : ''}
                      {btcChangePct.toFixed(1)}%
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fetchMarketHeaderIndicators(false)}
                    className="min-w-0 flex items-center justify-between gap-1 bg-[#161920] hover:bg-zinc-900 px-2 sm:px-2.5 py-1.5 rounded-xl border border-zinc-800 transition-colors cursor-pointer"
                    title="S&P 500 em tempo real (atualiza automaticamente a cada 10s ou ao clicar)"
                  >
                    <div className="flex items-center gap-1 min-w-0">
                      <TrendingUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-400 shrink-0" />
                      <span className="text-[10px] sm:text-[11px] text-zinc-400 shrink-0">S&P:</span>
                      <span className="text-[11px] sm:text-xs font-bold text-white tabular-nums truncate">
                        {sp500Points.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </span>
                    </div>
                    <span
                      className={`text-[9px] sm:text-[10px] font-semibold tabular-nums shrink-0 ${
                        sp500ChangePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {sp500ChangePct >= 0 ? '+' : ''}
                      {sp500ChangePct.toFixed(1)}%
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3">
          <nav className="flex items-center gap-1.5 bg-[#161920] p-1 rounded-xl border border-zinc-800/80 overflow-x-auto no-scrollbar">
            {[
              { id: 'overview', label: 'Visão Geral', icon: PieChart },
              { id: 'portfolio', label: 'Carteira', icon: Wallet },
              { id: 'dividends', label: 'Proventos', icon: Calendar, badge: !isPro && 'Pro' },
              { id: 'patrimony', label: 'Patrimônio', icon: BarChart3, badge: !isPro && 'Pro' },
              { id: 'goals', label: 'Metas', icon: Target, badge: !isPro && 'Pro' },
              { id: 'simulator', label: 'Simulador de FIIs', icon: Calculator, badge: !isPro && 'Pro' },
              { id: 'valuation', label: 'Análise de Ações', icon: Search, badge: !isPro && 'Pro' },
              { id: 'comparison', label: 'Comparação', icon: Activity, badge: !isPro && 'Pro' },
              { id: 'watchlist', label: 'Lista de Interesses', icon: Bell, badge: !isPro && 'Pro' },
              { id: 'irpf', label: 'Imposto de Renda', icon: FileText, badge: !isPro && 'Pro' },
              ...(isAdminUser ? [{ id: 'admin', label: 'Clientes (Admin)', icon: Users }] : [])
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === 'valuation') {
                      const targetSym =
                        selectedAnalysisTicker === 'CUSTOM'
                          ? customStockData.ticker || tickerSearchInput
                          : selectedAnalysisTicker || tickerSearchInput;
                      if (targetSym) {
                        setTickerSearchInput(String(targetSym).toUpperCase());
                        handleAnalyzeTickerLookup(targetSym);
                      }
                    }
                  }}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer relative ${
                    active
                      ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {tab.label}
                  {tab.badge && (
                    <span className="ml-1 text-[9px] bg-gradient-to-r from-amber-500 to-[#FF6B00] text-white font-extrabold px-1.5 py-0.2 rounded-full border border-[#0F1115]">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Notificação comemorativa de dividendo recebido */}
      {dividendToast && (
        <div className="fixed bottom-5 right-4 left-4 sm:left-auto sm:max-w-md z-50 animate-bounce">
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-2xl p-4 shadow-2xl shadow-emerald-950/60 border border-emerald-300/40 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-100">
                Dividendo na Conta!
              </div>
              <p className="text-sm font-bold leading-snug mt-0.5">
                {dividendToast.message}
              </p>
            </div>
            <button
              onClick={() => setDividendToast(null)}
              className="text-white/80 hover:text-white p-1 cursor-pointer shrink-0"
              title="Fechar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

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
        {/* Banner discreto para instalar o RendaMeta como App no celular */}
        {!isAppStandalone && showInstallBanner && (
          <div className="mb-5 bg-gradient-to-r from-[#161920] via-[#1B1F28] to-[#161920] border border-[#FF6B00]/35 rounded-2xl px-4 py-3 shadow-lg shadow-black/20">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/30 flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4 text-[#FF6B00]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-white truncate">
                    Instale o RendaMeta na tela inicial do seu celular
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    Acesso rápido em tela cheia como aplicativo, sem precisar abrir o navegador.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleInstallAppClick}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-bold text-white shadow shadow-[#FF6B00]/25 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{deferredInstallPrompt ? 'Instalar App' : 'Como Instalar'}</span>
                </button>
                <button
                  type="button"
                  onClick={dismissInstallBanner}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/70 transition-colors cursor-pointer"
                  title="Fechar aviso"
                  aria-label="Fechar aviso de instalação"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showIosInstallGuide && (
              <div className="mt-3 pt-3 border-t border-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-zinc-300">
                <div className={`rounded-xl p-2.5 border ${isIosDevice ? 'bg-[#FF6B00]/10 border-[#FF6B00]/40' : 'bg-zinc-900/70 border-zinc-800'}`}>
                  <strong className="text-white block mb-0.5">No iPhone / iPad (Safari):</strong>
                  <span>
                    Toque no botão <strong className="text-[#FF6B00]">Compartilhar</strong> (quadrado com seta para cima) na barra inferior e escolha <strong className="text-white">&quot;Adicionar à Tela de Início&quot;</strong>.
                  </span>
                </div>
                <div className={`rounded-xl p-2.5 border ${!isIosDevice ? 'bg-[#FF6B00]/10 border-[#FF6B00]/40' : 'bg-zinc-900/70 border-zinc-800'}`}>
                  <strong className="text-white block mb-0.5">No Android (Chrome):</strong>
                  <span>
                    Toque nos <strong className="text-[#FF6B00]">3 pontinhos</strong> no canto superior direito e selecione <strong className="text-white">&quot;Instalar aplicativo&quot;</strong> ou <strong className="text-white">&quot;Adicionar à tela inicial&quot;</strong>.
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 1: VISÃO GERAL */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* 1º BLOCO: KPI CARDS (PATRIMÔNIO CONSOLIDADO PRIMEIRO + ALOCAÇÃO DESLIZANDO LOGO ABAIXO DELE) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
              {/* Coluna 1: Patrimônio Consolidado + Gaveta de Alocação logo abaixo */}
              <div className={`flex flex-col ${showPatrimonyAllocation ? 'sm:col-span-2 lg:col-span-4' : ''}`}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setShowPatrimonyAllocation((prev) => !prev)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setShowPatrimonyAllocation((prev) => !prev);
                    }
                  }}
                  className={`w-full text-left bg-[#161920] rounded-2xl p-5 shadow-lg shadow-black/20 transition-all cursor-pointer border ${
                    showPatrimonyAllocation
                      ? 'border-[#FF6B00] ring-2 ring-[#FF6B00]/20 rounded-b-none border-b-0'
                      : 'border-[#FF6B00]/40 hover:border-[#FF6B00]/80'
                  }`}
                  title="Clique para abrir ou recolher a alocação de ativos"
                >
                  <div className="flex items-center justify-between text-zinc-400 text-xs font-medium mb-2">
                    <span>PATRIMÔNIO CONSOLIDADO</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setHideConsolidatedPatrimony((prev) => !prev);
                        }}
                        className="p-1.5 rounded-lg bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-300 hover:text-[#FF6B00] transition-colors cursor-pointer"
                        title={hideConsolidatedPatrimony ? 'Mostrar valores do patrimônio consolidado' : 'Esconder valores do patrimônio consolidado'}
                        aria-label={hideConsolidatedPatrimony ? 'Mostrar patrimônio consolidado' : 'Esconder patrimônio consolidado'}
                      >
                        {hideConsolidatedPatrimony ? (
                          <EyeOff className="w-3.5 h-3.5 text-[#FF6B00]" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 text-zinc-300" />
                        )}
                      </button>
                      <Wallet className="w-4 h-4 text-[#FF6B00]" />
                      <ChevronDown
                        className={`w-4 h-4 text-[#FF6B00] transition-transform duration-300 ${
                          showPatrimonyAllocation ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white tabular-nums">
                    {hideConsolidatedPatrimony ? '••••••' : formatBRL(metrics.totalMarketBRL)}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-1.5 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className={`inline-flex items-center font-semibold ${metrics.gainBRL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        {hideConsolidatedPatrimony ? '•••%' : `${metrics.gainPct >= 0 ? '+' : ''}${metrics.gainPct.toFixed(2)}%`}
                      </span>
                      <span className="text-zinc-500">
                        ({hideConsolidatedPatrimony ? '••••' : formatBRL(metrics.gainBRL)})
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold text-[#FF6B00]">
                      {showPatrimonyAllocation ? 'Ocultar Alocação' : 'Ver Alocação'}
                    </span>
                  </div>

                  {/* Resumo abaixo do Patrimônio Consolidado: Carteira BR e Carteira Exterior */}
                  <div className="mt-3 pt-2.5 border-t border-zinc-800/80 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-zinc-300 font-medium">
                        <span>Carteira BR</span>
                        <span role="img" aria-label="Bandeira do Brasil">🇧🇷</span>
                      </span>
                      <span className="font-bold text-white tabular-nums">
                        {hideConsolidatedPatrimony ? '••••••' : formatBRL(metrics.totalBRLOnly)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-zinc-300 font-medium">
                        <span>Carteira Exterior</span>
                        <span role="img" aria-label="Bandeira dos EUA">🇺🇸</span>
                      </span>
                      <span className="font-bold text-[#FF6B00] tabular-nums">
                        {hideConsolidatedPatrimony ? '••••••' : formatCurrency(metrics.totalUSDOnly, 'USD')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-zinc-300 font-medium">
                        <span>Carteira Cripto</span>
                        <Bitcoin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      </span>
                      <span className="font-bold text-amber-400 tabular-nums">
                        {hideConsolidatedPatrimony ? '••••••' : formatBRL(metrics.totalCryptoBRL)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* PAINEL DESLIZANTE DE ALOCAÇÃO COLADO LOGO ABAIXO DO PATRIMÔNIO CONSOLIDADO */}
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    showPatrimonyAllocation
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="bg-[#161920] border border-t-zinc-800 border-[#FF6B00] rounded-b-2xl p-6 shadow-xl shadow-black/30">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                        <div>
                          <h2 className="text-base font-bold text-white flex items-center gap-2">
                            <PieChart className="w-4 h-4 text-[#FF6B00]" />
                            Alocação de Ativos por Classe
                          </h2>
                          <p className="text-xs text-zinc-400">
                            Distribuição atualizada do seu patrimônio consolidado
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowPatrimonyAllocation(false)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Fechar
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                        <div className="flex flex-col items-center justify-center">
                          <AllocationPieChart
                            entries={Object.entries(metrics.byCategory)}
                            totalBRL={metrics.totalMarketBRL}
                            formatBRL={formatBRL}
                          />
                          <div className="grid grid-cols-2 gap-2.5 w-full mt-1">
                            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-2.5 text-center">
                              <span className="text-[10px] text-zinc-400 block">Brasil (BRL)</span>
                              <span className="text-xs font-bold text-white">
                                {metrics.totalMarketBRL > 0 ? ((metrics.totalBRLOnly / metrics.totalMarketBRL) * 100).toFixed(1) : 0}%
                              </span>
                            </div>
                            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-2.5 text-center">
                              <span className="text-[10px] text-zinc-400 block">Exterior (USD)</span>
                              <span className="text-xs font-bold text-[#FF6B00]">
                                {metrics.totalMarketBRL > 0 ? ((metrics.totalUSDInBRL / metrics.totalMarketBRL) * 100).toFixed(1) : 0}%
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 items-start">
                          {Object.entries(metrics.byCategory)
                            .sort((a, b) => b[1] - a[1])
                            .map(([cat, val]) => {
                              const pct = metrics.totalMarketBRL > 0 ? (val / metrics.totalMarketBRL) * 100 : 0;
                              const barClass = CATEGORY_COLORS[cat]?.bg || 'bg-[#FF6B00]';
                              const catAssets = assets
                                .filter((a) => a.category === cat)
                                .sort((a, b) => {
                                  const valA = a.qty * a.currentPrice * (a.currency === 'USD' ? usdRate : 1);
                                  const valB = b.qty * b.currentPrice * (b.currency === 'USD' ? usdRate : 1);
                                  return valB - valA;
                                });
                              const catInvestedBRL = catAssets.reduce(
                                (sum, item) =>
                                  sum +
                                  (Number(item.qty) || 0) *
                                    (Number(item.avgPrice) || 0) *
                                    (item.currency === 'USD' ? usdRate : 1),
                                0
                              );
                              const catVarPct =
                                catInvestedBRL > 0 ? ((val - catInvestedBRL) / catInvestedBRL) * 100 : 0;
                              const isSubOpen = expandedAllocationCat === cat;

                              return (
                                <div
                                  key={cat}
                                  className={`rounded-xl border transition-all overflow-hidden ${
                                    isSubOpen
                                      ? 'bg-zinc-900/90 border-[#FF6B00]/60 shadow-lg shadow-black/30'
                                      : 'bg-zinc-900/50 border-zinc-800/70 hover:border-zinc-700'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedAllocationCat((prev) => (prev === cat ? null : cat))
                                    }
                                    className="w-full text-left p-3.5 cursor-pointer"
                                    title={`Clique para ${isSubOpen ? 'recolher' : 'ver'} os ativos de ${cat}`}
                                  >
                                    <div className="flex items-center justify-between text-xs mb-1.5">
                                      <span className="font-semibold text-zinc-200 flex items-center gap-1.5">
                                        <span className={`w-2.5 h-2.5 rounded-full ${barClass}`} />
                                        {cat}
                                      </span>
                                      <div className="flex items-center gap-2">
                                        <span
                                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                            catVarPct >= 0
                                              ? 'bg-emerald-500/15 text-emerald-400'
                                              : 'bg-rose-500/15 text-rose-400'
                                          }`}
                                        >
                                          {catVarPct >= 0 ? '+' : ''}
                                          {catVarPct.toFixed(1)}%
                                        </span>
                                        <span className="font-bold text-white">{pct.toFixed(1)}%</span>
                                        <ChevronDown
                                          className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-300 ${
                                            isSubOpen ? 'rotate-180 text-[#FF6B00]' : ''
                                          }`}
                                        />
                                      </div>
                                    </div>
                                    <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mb-1.5">
                                      <div
                                        style={{ width: `${pct}%` }}
                                        className={`h-full rounded-full ${barClass}`}
                                      />
                                    </div>
                                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                                      <span className="inline-flex items-center gap-1">
                                        {catAssets.length} ativo(s)
                                        <span className="text-[10px] text-[#FF6B00] font-medium">
                                          • {isSubOpen ? 'Ocultar' : 'Ver ativos'}
                                        </span>
                                      </span>
                                      <span className="font-semibold text-zinc-200">{formatBRL(val)}</span>
                                    </div>
                                  </button>

                                  {/* SUB-GAVETA DESLIZANTE COM OS ATIVOS DA CLASSE */}
                                  <div
                                    className={`grid transition-all duration-300 ease-out ${
                                      isSubOpen
                                        ? 'grid-rows-[1fr] opacity-100'
                                        : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                                    }`}
                                  >
                                    <div className="overflow-hidden">
                                      <div className="border-t border-zinc-800/90 bg-zinc-950/75 px-3 py-2.5 space-y-2">
                                        {catAssets.map((item) => {
                                          const mult = item.currency === 'USD' ? usdRate : 1;
                                          const itemMarketBRL = item.qty * item.currentPrice * mult;
                                          const itemPortfolioPct =
                                            metrics.totalMarketBRL > 0
                                              ? (itemMarketBRL / metrics.totalMarketBRL) * 100
                                              : 0;
                                          const dayVar =
                                            typeof item.dailyChangePct === 'number'
                                              ? item.dailyChangePct
                                              : 0;

                                          return (
                                            <div
                                              key={item.id}
                                              className="flex items-center justify-between gap-2 bg-zinc-900/90 border border-zinc-800/80 rounded-lg px-2.5 py-2 text-xs"
                                            >
                                              <div className="min-w-0">
                                                <div className="font-bold text-white truncate">
                                                  {item.ticker}
                                                </div>
                                                <div className="text-[10px] text-zinc-400 truncate">
                                                  {item.qty} unid. • {formatBRL(itemMarketBRL)}
                                                </div>
                                              </div>

                                              <div className="flex items-center gap-2 shrink-0">
                                                <div className="text-right">
                                                  <span className="text-[9px] uppercase tracking-wider text-zinc-500 block">
                                                    Dia
                                                  </span>
                                                  <span
                                                    className={`text-[11px] font-bold tabular-nums ${
                                                      dayVar >= 0
                                                        ? 'text-emerald-400'
                                                        : 'text-rose-400'
                                                    }`}
                                                  >
                                                    {dayVar >= 0 ? '+' : ''}
                                                    {dayVar.toFixed(2)}%
                                                  </span>
                                                </div>

                                                <div className="text-right border-l border-zinc-800 pl-2">
                                                  <span className="text-[9px] uppercase tracking-wider text-zinc-500 block">
                                                    Carteira
                                                  </span>
                                                  <span className="text-[11px] font-extrabold text-[#FF6B00] tabular-nums">
                                                    {itemPortfolioPct.toFixed(1)}%
                                                  </span>
                                                </div>
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    </div>
                  </div>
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

              <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5 relative overflow-hidden">
                <div className="flex items-center justify-between text-zinc-400 text-xs font-medium mb-2">
                  <span>YIELD ON COST (YoC)</span>
                  <Sparkles className="w-4 h-4 text-[#FF6B00]" />
                </div>
                <div className="text-2xl font-bold text-white">{metrics.portfolioYoC.toFixed(2)}% <span className="text-xs font-normal text-zinc-400">a.a.</span></div>
                <div className="mt-2 text-xs text-zinc-400">
                  DY de Mercado: <span className="text-zinc-200 font-medium">{metrics.portfolioDY.toFixed(2)}% a.a.</span>
                </div>
              </div>

              {/* Coluna 4: Proventos do Mês + Gaveta deslizante de Próximos Dividendos (A Receber) logo abaixo */}
              <div className={`flex flex-col ${showUpcomingDividends ? 'sm:col-span-2 lg:col-span-4' : ''}`}>
                <button
                  type="button"
                  onClick={() => setShowUpcomingDividends((prev) => !prev)}
                  className={`w-full text-left bg-[#161920] rounded-2xl p-5 transition-all cursor-pointer border ${
                    showUpcomingDividends
                      ? 'border-[#FF6B00] ring-2 ring-[#FF6B00]/20 rounded-b-none border-b-0'
                      : 'border-zinc-800/80 hover:border-[#FF6B00]/60'
                  }`}
                  title="Clique para ver os próximos dividendos a receber"
                >
                  <div className="flex items-center justify-between text-zinc-400 text-xs font-medium mb-2">
                    <span>PROVENTOS DO MÊS ({new Date().toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase()})</span>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#FF6B00]" />
                      <ChevronDown
                        className={`w-4 h-4 text-[#FF6B00] transition-transform duration-300 ${
                          showUpcomingDividends ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {formatBRL(metrics.receivedCurrentMonth + metrics.provisionedCurrentMonth)}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-emerald-400">Recebido: {formatBRL(metrics.receivedCurrentMonth)}</span>
                      <span className="text-[#FF6B00]">A receber: {formatBRL(metrics.provisionedCurrentMonth)}</span>
                    </div>
                    <span className="text-[10px] font-semibold text-[#FF6B00] shrink-0">
                      {showUpcomingDividends ? 'Ocultar' : 'Próximos'}
                    </span>
                  </div>
                </button>

                {/* PAINEL DESLIZANTE DE PRÓXIMOS DIVIDENDOS (A RECEBER) LOGO ABAIXO */}
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    showUpcomingDividends
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="bg-[#161920] border border-t-zinc-800 border-[#FF6B00] rounded-b-2xl p-5 sm:p-6 shadow-xl shadow-black/30">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <div>
                          <h3 className="text-base font-bold text-white flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[#FF6B00]" />
                            Próximos Dividendos (A Receber)
                          </h3>
                          <p className="text-xs text-zinc-400">
                            Toque em &quot;Recebi&quot; quando o pagamento cair na corretora
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={requestPushNotificationPermission}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FF6B00]/15 hover:bg-[#FF6B00]/25 border border-[#FF6B00]/40 text-xs font-semibold text-[#FF6B00] cursor-pointer"
                            title="Ativar ou testar notificação de dividendo recebido"
                          >
                            <Bell className="w-3.5 h-3.5" />
                            <span>Avisar quando cair</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowUpcomingDividends(false)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            Fechar
                          </button>
                        </div>
                      </div>

                      {(() => {
                        const seenUpcoming = new Set();
                        const upcomingList = dividends
                          .filter((d) => d.status === 'Provisionado')
                          .sort((a, b) => a.date.localeCompare(b.date))
                          .filter((d) => {
                            const key = `${d.ticker}|${d.date}|${Number(d.amount).toFixed(2)}`;
                            if (seenUpcoming.has(key)) return false;
                            seenUpcoming.add(key);
                            return true;
                          });

                        if (upcomingList.length === 0) {
                          return (
                            <div className="text-center py-6 bg-zinc-900/50 border border-zinc-800/80 rounded-xl text-xs text-zinc-400">
                              Todos os proventos provisionados já foram recebidos!
                            </div>
                          );
                        }

                        return (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="border-b border-zinc-800 text-[10px] sm:text-[11px] uppercase tracking-wider text-zinc-400">
                                  <th className="py-2.5 px-2 sm:px-3">Ativo</th>
                                  <th className="py-2.5 px-2 sm:px-3">Data</th>
                                  <th className="py-2.5 px-2 sm:px-3 text-right">Valor</th>
                                  <th className="py-2.5 px-2 sm:px-3 text-right">Ação</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-zinc-800/60 text-xs sm:text-sm">
                                {upcomingList.map((item) => {
                                  const [yyyy, mm, dd] = item.date.split('-');
                                  const brDate = dd && mm && yyyy ? `${dd}/${mm}/${yyyy}` : item.date;
                                  return (
                                    <tr key={item.id} className="hover:bg-zinc-800/30 transition-colors">
                                      <td className="py-2.5 px-2 sm:px-3">
                                        <span className="font-bold text-white block sm:inline">{item.ticker}</span>
                                        <span className="sm:ml-2 text-[10px] sm:text-[11px] text-zinc-400 block sm:inline">{item.category}</span>
                                      </td>
                                      <td className="py-2.5 px-2 sm:px-3 text-[11px] sm:text-xs font-mono text-zinc-300 whitespace-nowrap">
                                        {brDate}
                                      </td>
                                      <td className="py-2.5 px-2 sm:px-3 text-right font-bold text-[#FF6B00] whitespace-nowrap">
                                        {formatCurrency(item.amount, item.currency)}
                                        {item.currency === 'USD' && (
                                          <span className="block text-[10px] font-normal text-zinc-400">
                                            ({formatBRL(item.amount * usdRate)})
                                          </span>
                                        )}
                                      </td>
                                      <td className="py-2.5 px-2 sm:px-3 text-right whitespace-nowrap">
                                        <button
                                          type="button"
                                          onClick={() => toggleDividendStatus(item.id)}
                                          className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/30 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer"
                                        >
                                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                          Recebi
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2º BLOCO: PERFORMANCE DIÁRIA VS. MAIORES ÍNDICES */}
            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#FF6B00]" />
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Performance Diária vs. Principais Índices
                  </h2>
                </div>
                <span className="text-[11px] text-zinc-500">Variação no dia (24h)</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="bg-gradient-to-br from-[#FF6B00]/15 to-zinc-900 border border-[#FF6B00]/40 rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">Minha Carteira</span>
                    {metrics.dailyPortfolioPct >= 0 ? (
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                    )}
                  </div>
                  <div className={`text-base font-bold ${metrics.dailyPortfolioPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {metrics.dailyPortfolioPct >= 0 ? '+' : ''}{metrics.dailyPortfolioPct.toFixed(2)}%
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    {metrics.weightedDailyGainBRL >= 0 ? '+' : ''}{formatBRL(metrics.weightedDailyGainBRL)}
                  </div>
                </div>

                {benchmarks.map((idx) => {
                  const isPos = idx.changePct >= 0;
                  const beatIndex = metrics.dailyPortfolioPct >= idx.changePct;
                  return (
                    <div
                      key={idx.id}
                      className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-3.5 flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-zinc-200">{idx.name}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                            beatIndex
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {beatIndex ? 'Acima' : 'Abaixo'}
                        </span>
                      </div>
                      <div className={`text-base font-bold ${isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isPos ? '+' : ''}{idx.changePct.toFixed(2)}%
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-0.5">{idx.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3º BLOCO: GRÁFICO PRINCIPAL (PROVENTOS / PATRIMÔNIO COM 6M, 12M, TUDO) */}
            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between relative">
              
              {/* BLOQUEIO DE TELA SE O MODO FOR PATRIMÔNIO E NÃO FOR PRO */}
              {!isPro && overviewChartMode === 'patrimony' && (
                <PaywallOverlay onUnlock={() => setShowPlanModal(true)} />
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {overviewChartMode === 'dividends'
                      ? 'Evolução de Proventos'
                      : 'Evolução do Patrimônio'}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    {overviewChartMode === 'dividends'
                      ? 'Valores consolidados em Real (R$)'
                      : 'Patrimônio de mercado vs. Custo investido (R$)'}
                  </p>
                </div>

                {/* Controles: Período (6M / 12M / Tudo) + Tipo (Proventos / Patrimônio) */}
                <div className="flex flex-wrap items-center gap-2">
                  <TimeframeSelector value={currentRange} onChange={handleRangeChange} />

                  <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                    <button
                      onClick={() => setOverviewChartMode('dividends')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        overviewChartMode === 'dividends'
                          ? 'bg-[#FF6B00] text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Proventos
                    </button>
                    <button
                      onClick={() => setOverviewChartMode('patrimony')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer relative ${
                        overviewChartMode === 'patrimony'
                          ? 'bg-[#FF6B00] text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Patrimônio
                      {!isPro && (
                        <span className="absolute -top-1 -right-1 flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {overviewChartMode === 'dividends' ? (
                <>
                  <div className="flex items-center gap-4 text-xs mb-2">
                    <span className="flex items-center gap-1.5 text-zinc-300">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Recebido
                    </span>
                    <span className="flex items-center gap-1.5 text-zinc-300">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#FF6B00] inline-block" /> Provisionado
                    </span>
                  </div>

                  <div className="relative h-64 flex items-end justify-between gap-1.5 sm:gap-2 pt-8 pb-2 px-1 border-b border-zinc-800">
                    {filteredDividendsHistory.every((m) => m.recebido === 0 && m.provisionado === 0) && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4 text-center">
                        <span className="text-xs text-zinc-400 bg-zinc-900/90 border border-zinc-800 px-3.5 py-2 rounded-xl">
                          Nenhum provento registrado neste período. Gere os proventos na aba <strong>Proventos</strong>.
                        </span>
                      </div>
                    )}
                    {filteredDividendsHistory.map((item, idx) => {
                      const recH = item.recebido > 0 ? Math.max(8, (item.recebido / maxChartVal) * 185) : 0;
                      const provH = item.provisionado > 0 ? Math.max(8, (item.provisionado / maxChartVal) * 185) : 0;
                      const total = item.recebido + item.provisionado;
                      const totalBars = filteredDividendsHistory.length;
                      const step = totalBars > 14 ? 3 : totalBars > 8 ? 2 : 1;
                      const isLast = idx === totalBars - 1;
                      const nearEnd = idx >= totalBars - step && !isLast;
                      const showLabel = step === 1 || (idx % step === 0 && !nearEnd) || isLast;
                      const isSelected = selectedDividendMonth === item.month;
                      const tooltipAlignClass =
                        idx <= 1
                          ? 'left-0'
                          : idx >= totalBars - 2
                          ? 'right-0'
                          : 'left-1/2 -translate-x-1/2';
                      return (
                        <div
                          key={item.ym || item.month}
                          onClick={() =>
                            setSelectedDividendMonth((prev) => (prev === item.month ? null : item.month))
                          }
                          className="flex-1 min-w-0 flex flex-col items-center group relative cursor-pointer"
                        >
                          <div
                            className={`${
                              isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            } ${tooltipAlignClass} transition-opacity absolute -top-9 bg-zinc-950 border border-zinc-700 text-[11px] px-2.5 py-1 rounded-lg shadow-lg whitespace-nowrap z-20 pointer-events-none`}
                          >
                            <span className="text-zinc-400 mr-1">{item.month}:</span>
                            <strong className="text-white">{formatBRL(total)}</strong>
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
                          <span className="text-[10px] text-zinc-400 mt-2 h-4 whitespace-nowrap tracking-tight">
                            {showLabel ? item.shortLabel : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <PatrimonyEvolutionChart history={filteredPatrimonyHistory} formatBRL={formatBRL} />
              )}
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

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  disabled={isSyncingQuotes}
                  onClick={() => refreshAllPortfolioQuotes(false)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#161920] border border-zinc-800 text-xs font-medium text-zinc-200 hover:border-[#FF6B00]/50 cursor-pointer disabled:opacity-50"
                  title="Puxar últimas cotações dos ativos da carteira"
                >
                  <RefreshCw className={`w-4 h-4 text-[#FF6B00] ${isSyncingQuotes ? 'animate-spin' : ''}`} />
                  <span>{isSyncingQuotes ? 'Atualizando...' : 'Atualizar Cotações'}</span>
                </button>
                <button
                  onClick={exportCSV}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#161920] border border-zinc-800 text-xs font-medium text-zinc-200 hover:border-zinc-700 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#FF6B00]" />
                  Exportar CSV
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isPro && assets.length >= 6) {
                      setSyncMessage('Você atingiu o limite de 6 ativos do plano Gratuito. Assine o Pro para cadastrar ativos ilimitados!');
                      setShowPlanModal(true);
                      return;
                    }
                    setShowAddAssetModal(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-semibold text-white shadow-lg shadow-[#FF6B00]/20 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Novo Ativo
                  {!isPro && (
                    <span className="text-[10px] bg-black/30 font-bold px-1.5 py-0.5 rounded-md">
                      {assets.length}/6
                    </span>
                  )}
                </button>
              </div>
            </div>

            {!isPro && assets.length > 6 && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="text-amber-200">
                  <strong>Atenção:</strong> Sua carteira atual tem <strong>{assets.length} ativos</strong> (acima do limite de 6 ativos do plano Gratuito). Para cadastrar seus próprios ativos gratuitamente, zere a carteira ou assine o Pro.
                </div>
                <button
                  type="button"
                  onClick={clearPortfolioData}
                  className="px-3.5 py-1.5 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-white font-bold cursor-pointer shrink-0"
                >
                  Zerar Carteira Agora
                </button>
              </div>
            )}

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
                      <th className="py-3.5 px-4 text-right">Var. Dia</th>
                      <th className="py-3.5 px-4 text-right">Saldo Total</th>
                      <th className="py-3.5 px-4 text-right">YoC (Anual)</th>
                      <th className="py-3.5 px-4 text-right">Renda/Mês</th>
                      <th className="py-3.5 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 text-sm">
                    {filteredAssets.length === 0 && (
                      <tr>
                        <td colSpan="10" className="py-10 px-4 text-center text-zinc-400 text-xs">
                          Nenhum ativo nesta carteira ainda. Clique em <strong className="text-white">+ Novo Ativo</strong> para começar uma nova carteira do zero.
                        </td>
                      </tr>
                    )}
                    {filteredAssets.map((asset) => {
                      const total = asset.qty * asset.currentPrice;
                      const yoc = asset.avgPrice > 0 ? ((asset.lastDiv * 12) / asset.avgPrice) * 100 : 0;
                      const monthly = asset.qty * asset.lastDiv;
                      const gain = asset.avgPrice > 0 ? ((asset.currentPrice - asset.avgPrice) / asset.avgPrice) * 100 : 0;
                      const dayVar = typeof asset.dailyChangePct === 'number' ? asset.dailyChangePct : 0;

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
                          <td className="py-3.5 px-4 text-right">
                            <span className={`text-xs font-semibold ${dayVar >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {dayVar >= 0 ? '+' : ''}{dayVar.toFixed(2)}%
                            </span>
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
                                onClick={() => setEditingAsset({ ...asset })}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-[#FF6B00] hover:bg-zinc-800 transition-colors cursor-pointer"
                                title="Editar ativo"
                              >
                                <Edit3 className="w-4 h-4" />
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

            <div className="flex flex-wrap items-center justify-end gap-4">
              <button
                onClick={clearPortfolioData}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-400 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Zerar Carteira
              </button>
              <button
                onClick={resetDemoData}
                className="text-xs text-zinc-500 hover:text-zinc-300 underline cursor-pointer"
              >
                Restaurar carteira de exemplo
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: PROVENTOS & AGENDA (COM PAYWALL PRO E SELETOR 6M / 12M / TUDO) */}
        {activeTab === 'dividends' && (
          <div className="space-y-6 relative min-h-[500px]">
            {!isPro && <PaywallOverlay onUnlock={() => setShowPlanModal(true)} />}
            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-white">Histórico de Proventos Recebidos</h2>
                  <p className="text-xs text-zinc-400">Escolha o horizonte de tempo para visualizar os recebimentos</p>
                </div>
                <TimeframeSelector value={dividendsRange} onChange={setDividendsRange} />
              </div>

              <div className="relative h-56 flex items-end justify-between gap-1 sm:gap-2 pt-8 pb-2 px-1 border-b border-zinc-800">
                {filteredDividendsHistory.every((m) => m.recebido === 0 && m.provisionado === 0) && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4 text-center">
                    <span className="text-xs text-zinc-500 bg-zinc-900/80 border border-zinc-800/80 px-3.5 py-2 rounded-xl">
                      Sem proventos registados neste período. Use &quot;Gerar Proventos do Mês&quot; abaixo.
                    </span>
                  </div>
                )}
                {filteredDividendsHistory.map((item, idx) => {
                  const recH = item.recebido > 0 ? Math.max(8, (item.recebido / maxChartVal) * 155) : 0;
                  const provH = item.provisionado > 0 ? Math.max(8, (item.provisionado / maxChartVal) * 155) : 0;
                  const total = item.recebido + item.provisionado;
                  const totalBars = filteredDividendsHistory.length;
                  const step = totalBars > 14 ? 3 : totalBars > 8 ? 2 : 1;
                  const isLast = idx === totalBars - 1;
                  const nearEnd = idx >= totalBars - step && !isLast;
                  const showLabel = step === 1 || (idx % step === 0 && !nearEnd) || isLast;
                  const isSelected = selectedDividendMonth === item.month;
                  const tooltipAlignClass =
                    idx <= 1
                      ? 'left-0'
                      : idx >= totalBars - 2
                      ? 'right-0'
                      : 'left-1/2 -translate-x-1/2';
                  return (
                    <div
                      key={item.ym || item.month}
                      onClick={() =>
                        setSelectedDividendMonth((prev) => (prev === item.month ? null : item.month))
                      }
                      className="flex-1 min-w-0 flex flex-col items-center group relative cursor-pointer"
                    >
                      <div
                        className={`${
                          isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        } ${tooltipAlignClass} transition-opacity absolute -top-9 bg-zinc-950 border border-zinc-700 text-[11px] px-2.5 py-1 rounded-lg shadow-lg whitespace-nowrap z-20 pointer-events-none`}
                      >
                        <span className="text-zinc-400 mr-1">{item.month}:</span>
                        <strong className="text-white">{formatBRL(total)}</strong>
                      </div>
                      <div className="w-full max-w-[34px] flex flex-col justify-end rounded-t-md overflow-hidden">
                        {provH > 0 && (
                          <div style={{ height: `${provH}px` }} className="w-full bg-[#FF6B00]" />
                        )}
                        {recH > 0 && (
                          <div style={{ height: `${recH}px` }} className="w-full bg-emerald-500" />
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-400 mt-2 h-4 whitespace-nowrap tracking-tight">
                        {showLabel ? item.shortLabel : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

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

        {/* TAB 4: EVOLUÇÃO DO PATRIMÔNIO (COM PAYWALL PRO) */}
        {activeTab === 'patrimony' && (
          <div className="space-y-6 relative min-h-[500px]">
            {!isPro && <PaywallOverlay onUnlock={() => setShowPlanModal(true)} />}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                <span className="text-xs text-zinc-400 block mb-1">TOTAL INVESTIDO (CUSTO)</span>
                <span className="text-2xl font-bold text-white">{formatBRL(metrics.totalInvestedBRL)}</span>
                <span className="text-[11px] text-zinc-500 block mt-1">Soma dos aportes realizados</span>
              </div>

              <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                <span className="text-xs text-zinc-400 block mb-1">PATRIMÔNIO ATUAL DE MERCADO</span>
                <span className="text-2xl font-bold text-[#FF6B00]">{formatBRL(metrics.totalMarketBRL)}</span>
                <span className="text-[11px] text-zinc-500 block mt-1">Consolidado em BRL (USD {usdRate.toFixed(2)})</span>
              </div>

              {(() => {
                const totalDividendsReceivedBRL = dividends
                  .filter((d) => d.status === 'Recebido')
                  .reduce(
                    (acc, d) =>
                      acc + (Number(d.amount) || 0) * (d.currency === 'USD' ? usdRate : 1),
                    0
                  );
                const totalDividendsProvisionedBRL = dividends
                  .filter((d) => d.status !== 'Recebido')
                  .reduce(
                    (acc, d) =>
                      acc + (Number(d.amount) || 0) * (d.currency === 'USD' ? usdRate : 1),
                    0
                  );
                const totalDividendsAllBRL = Number(
                  (totalDividendsReceivedBRL + totalDividendsProvisionedBRL).toFixed(2)
                );
                const appreciationOnlyBRL = Number(metrics.gainBRL.toFixed(2));
                const accumulatedTotalGainBRL = Number(
                  (appreciationOnlyBRL + totalDividendsAllBRL).toFixed(2)
                );
                const accumulatedTotalGainPct =
                  metrics.totalInvestedBRL > 0
                    ? (accumulatedTotalGainBRL / metrics.totalInvestedBRL) * 100
                    : 0;

                return (
                  <div className={`flex flex-col ${showGainBreakdownDrawer ? 'sm:col-span-3' : ''}`}>
                    <button
                      type="button"
                      onClick={() => setShowGainBreakdownDrawer((prev) => !prev)}
                      className={`w-full text-left bg-[#161920] rounded-2xl p-5 transition-all cursor-pointer border ${
                        showGainBreakdownDrawer
                          ? 'border-[#FF6B00] ring-2 ring-[#FF6B00]/20 rounded-b-none border-b-0'
                          : 'border-zinc-800/80 hover:border-[#FF6B00]/60'
                      }`}
                      title="Clique para abrir ou recolher o detalhamento de Valorização e Dividendos"
                    >
                      <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
                        <span>VALORIZAÇÃO ACUMULADA</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-semibold text-[#FF6B00]">
                            {showGainBreakdownDrawer ? 'Ocultar Detalhes' : 'Detalhar'}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#FF6B00] transition-transform duration-300 ${
                              showGainBreakdownDrawer ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </div>
                      <span
                        className={`text-2xl font-bold block tabular-nums ${
                          accumulatedTotalGainBRL >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {accumulatedTotalGainBRL >= 0 ? '+' : ''}
                        {formatBRL(accumulatedTotalGainBRL)}
                      </span>
                      <span className="text-[11px] text-zinc-400 block mt-1">
                        Rentabilidade total (cotação + proventos):{' '}
                        <strong>
                          {accumulatedTotalGainPct >= 0 ? '+' : ''}
                          {accumulatedTotalGainPct.toFixed(2)}%
                        </strong>
                      </span>
                    </button>

                    <div
                      className={`grid transition-all duration-300 ease-out ${
                        showGainBreakdownDrawer
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="bg-[#161920] border border-t-zinc-800 border-[#FF6B00] rounded-b-2xl p-5 shadow-xl shadow-black/30 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-[#FF6B00]" />
                                Composição do Ganho: Valorização vs. Dividendos
                              </h3>
                              <p className="text-xs text-zinc-400">
                                Separação entre variação de preço dos ativos e proventos gerados
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowGainBreakdownDrawer(false)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-400 hover:text-white cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              Fechar
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-zinc-900/75 border border-zinc-800 rounded-xl p-4">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 block mb-1">
                                QUANTO FOI DE VALORIZAÇÃO (COTAÇÃO)
                              </span>
                              <span
                                className={`text-xl font-extrabold block tabular-nums ${
                                  appreciationOnlyBRL >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                }`}
                              >
                                {appreciationOnlyBRL >= 0 ? '+' : ''}
                                {formatBRL(appreciationOnlyBRL)}
                              </span>
                              <span className="text-[11px] text-zinc-400 block mt-1">
                                Patrimônio atual ({formatBRL(metrics.totalMarketBRL)}) menos custo ({formatBRL(metrics.totalInvestedBRL)})
                              </span>
                            </div>

                            <div className="bg-zinc-900/75 border border-zinc-800 rounded-xl p-4">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 block mb-1">
                                QUANTO FOI DE DIVIDENDO (PROVENTOS)
                              </span>
                              <span className="text-xl font-extrabold text-[#FF6B00] block tabular-nums">
                                +{formatBRL(totalDividendsAllBRL)}
                              </span>
                              <span className="text-[11px] text-zinc-400 block mt-1">
                                Recebidos: <strong className="text-emerald-400">{formatBRL(totalDividendsReceivedBRL)}</strong> • Provisionados:{' '}
                                <strong className="text-zinc-200">{formatBRL(totalDividendsProvisionedBRL)}</strong>
                              </span>
                            </div>
                          </div>

                          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-zinc-400">
                              Total acumulado (Valorização + Dividendos):
                            </span>
                            <strong className="text-white font-extrabold tabular-nums">
                              {accumulatedTotalGainBRL >= 0 ? '+' : ''}
                              {formatBRL(accumulatedTotalGainBRL)}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-white">Curva de Crescimento Patrimonial</h2>
                  <p className="text-xs text-zinc-400">Linha laranja: Patrimônio de Mercado | Linha tracejada: Capital Investido</p>
                </div>
                <TimeframeSelector value={patrimonyRange} onChange={setPatrimonyRange} />
              </div>
              <PatrimonyEvolutionChart history={filteredPatrimonyHistory} formatBRL={formatBRL} />
            </div>

            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-white">Detalhamento Mensal do Patrimônio</h3>
                <span className="text-xs text-zinc-400">{filteredPatrimonyHistory.length} meses exibidos</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-400 bg-zinc-900/40">
                      <th className="py-3 px-4">Mês</th>
                      <th className="py-3 px-4 text-right">Capital Investido</th>
                      <th className="py-3 px-4 text-right">Patrimônio de Mercado</th>
                      <th className="py-3 px-4 text-right">Ganho de Capital</th>
                      <th className="py-3 px-4 text-right">Rentabilidade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 text-sm">
                    {filteredPatrimonyHistory.map((row) => {
                      const diff = row.patrimonio - row.investido;
                      const pct = row.investido > 0 ? (diff / row.investido) * 100 : 0;
                      return (
                        <tr key={row.month} className="hover:bg-zinc-800/30">
                          <td className="py-3 px-4 font-semibold text-zinc-200">{row.month}</td>
                          <td className="py-3 px-4 text-right text-zinc-400">{formatBRL(row.investido)}</td>
                          <td className="py-3 px-4 text-right font-bold text-white">{formatBRL(row.patrimonio)}</td>
                          <td className={`py-3 px-4 text-right font-semibold ${diff >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {diff >= 0 ? '+' : ''}{formatBRL(diff)}
                          </td>
                          <td className={`py-3 px-4 text-right font-semibold ${pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {pct >= 0 ? '+' : ''}{pct.toFixed(2)}%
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

        {/* TAB METAS (EXCLUSIVA PRO: META DE RENDA PASSIVA + META DE PATRIMÔNIO) */}
        {activeTab === 'goals' && (
          <div className="space-y-6 relative min-h-[540px]">
            {!isPro && <PaywallOverlay onUnlock={() => setShowPlanModal(true)} />}

            {/* Cabeçalho da Aba Metas + Aporte Mensal Planejado */}
            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/30 flex items-center justify-center shrink-0">
                  <Target className="w-5 h-5 text-[#FF6B00]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-white">Painel de Metas Financeiras</h2>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FF6B00] text-white">
                      Pro
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Acompanhe o progresso rumo à sua liberdade financeira e patrimônio alvo
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-zinc-900/90 border border-zinc-800 rounded-xl px-3.5 py-2">
                <span className="text-xs text-zinc-400">Aporte Mensal Planejado (R$):</span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0"
                  value={goalMonthlyAporteInput}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9.,]/g, '');
                    setGoalMonthlyAporteInput(raw);
                    const parsed = parseFloat(raw.replace(',', '.'));
                    setGoalMonthlyAporte(!isNaN(parsed) && parsed >= 0 ? parsed : 0);
                  }}
                  onBlur={() => {
                    const parsed = parseFloat(String(goalMonthlyAporteInput).replace(',', '.'));
                    const finalVal = !isNaN(parsed) && parsed >= 0 ? parsed : 0;
                    setGoalMonthlyAporte(finalVal);
                    setGoalMonthlyAporteInput(String(finalVal));
                  }}
                  className="w-28 bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs font-bold text-white focus:outline-none focus:border-[#FF6B00]"
                />
              </div>
            </div>

            {/* Cards Principais das Duas Metas */}
            {(() => {
              const currentPassive = metrics.projectedMonthlyBRL;
              const incomePct = incomeGoal > 0 ? Math.min(100, (currentPassive / incomeGoal) * 100) : 0;
              const incomeMissing = Math.max(0, incomeGoal - currentPassive);

              const currentPatrimony = metrics.totalMarketBRL;
              const patrimonyPct = patrimonyGoal > 0 ? Math.min(100, (currentPatrimony / patrimonyGoal) * 100) : 0;
              const patrimonyMissing = Math.max(0, patrimonyGoal - currentPatrimony);

              // Estimativa de tempo (meses) considerando reinvestimento + aporte mensal + YoC atual (mínimo 8% a.a.)
              const annualRate = Math.max(metrics.portfolioDY, 8) / 100;
              const monthlyRate = Math.pow(1 + annualRate, 1 / 12) - 1;

              const estimateMonthsToTarget = (startVal, targetVal) => {
                if (startVal >= targetVal) return 0;
                if (goalMonthlyAporte <= 0 && monthlyRate <= 0) return null;
                let val = startVal;
                let months = 0;
                while (val < targetVal && months < 600) {
                  val = val * (1 + monthlyRate) + goalMonthlyAporte;
                  months++;
                }
                return months >= 600 ? null : months;
              };

              // Patrimônio necessário para gerar a meta de renda passiva no DY atual
              const requiredPatrimonyForIncome = annualRate > 0 ? (incomeGoal * 12) / annualRate : 0;
              const monthsToIncome = estimateMonthsToTarget(currentPatrimony, requiredPatrimonyForIncome);
              const monthsToPatrimony = estimateMonthsToTarget(currentPatrimony, patrimonyGoal);

              const formatETA = (m) => {
                if (m === 0) return 'Meta atingida!';
                if (m === null) return 'Aumente o aporte mensal';
                const yrs = Math.floor(m / 12);
                const rem = m % 12;
                if (yrs === 0) return `~${rem} ${rem === 1 ? 'mês' : 'meses'}`;
                if (rem === 0) return `~${yrs} ${yrs === 1 ? 'ano' : 'anos'}`;
                return `~${yrs}a e ${rem}m`;
              };

              const milestones = [25, 50, 75, 100];

              return (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* CARD 1: META DE RENDA PASSIVA */}
                  <div className="bg-[#161920] border border-zinc-800/90 rounded-2xl p-6 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5" />
                            Meta 01 • Fluxo Mensal
                          </span>
                          <h3 className="text-lg font-bold text-white mt-0.5">Meta de Renda Passiva</h3>
                        </div>

                        {editingIncomeGoal ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              inputMode="decimal"
                              autoFocus
                              placeholder="Ex: 3000"
                              value={incomeGoalDraft}
                              onChange={(e) => setIncomeGoalDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  const val = parseFloat(String(incomeGoalDraft).replace(',', '.'));
                                  if (!isNaN(val) && val > 0) setIncomeGoal(val);
                                  setEditingIncomeGoal(false);
                                }
                                if (e.key === 'Escape') setEditingIncomeGoal(false);
                              }}
                              className="w-28 bg-zinc-950 border border-[#FF6B00] rounded-lg px-2.5 py-1 text-xs font-bold text-white focus:outline-none"
                            />
                            <button
                              onClick={() => {
                                const val = parseFloat(String(incomeGoalDraft).replace(',', '.'));
                                if (!isNaN(val) && val > 0) setIncomeGoal(val);
                                setEditingIncomeGoal(false);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#FF6B00] text-white text-xs font-bold cursor-pointer"
                            >
                              OK
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setIncomeGoalDraft(String(incomeGoal));
                              setEditingIncomeGoal(true);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[#FF6B00]" />
                            Editar Meta
                          </button>
                        )}
                      </div>

                      {/* Valores Atual vs Alvo */}
                      <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-xl p-4 flex flex-wrap items-end justify-between gap-2">
                        <div>
                          <span className="text-[11px] text-zinc-400 block">Renda Mensal Atual (Est.)</span>
                          <span className="text-2xl font-extrabold text-emerald-400">{formatBRL(currentPassive)}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] text-zinc-400 block">Objetivo Mensal</span>
                          <span className="text-lg font-bold text-white">{formatBRL(incomeGoal)}</span>
                        </div>
                      </div>

                      {/* Barra de Progresso */}
                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-zinc-400">Progresso concluído</span>
                          <span className="font-extrabold text-emerald-400">{incomePct.toFixed(1)}%</span>
                        </div>
                        <div className="w-full h-3.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 p-0.5">
                          <div
                            style={{ width: `${incomePct}%` }}
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 rounded-full transition-all duration-500"
                          />
                        </div>
                      </div>

                      {/* Marcos (25%, 50%, 75%, 100%) */}
                      <div className="grid grid-cols-4 gap-2">
                        {milestones.map((m) => {
                          const reached = incomePct >= m;
                          return (
                            <div
                              key={m}
                              className={`rounded-xl p-2 text-center border text-xs ${
                                reached
                                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                  : 'bg-zinc-900/60 border-zinc-800 text-zinc-500'
                              }`}
                            >
                              <div className="font-bold">{m}%</div>
                              <div className="text-[10px] truncate">{formatBRL((incomeGoal * m) / 100)}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Resumo e Previsão */}
                    <div className="pt-4 border-t border-zinc-800 grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-zinc-900/70 rounded-xl p-3 border border-zinc-800/80">
                        <span className="text-zinc-400 block text-[11px]">Falta alcançar</span>
                        <strong className="text-white text-sm">
                          {incomeMissing === 0 ? 'Concluído!' : `${formatBRL(incomeMissing)}/mês`}
                        </strong>
                      </div>
                      <div className="bg-zinc-900/70 rounded-xl p-3 border border-zinc-800/80">
                        <span className="text-zinc-400 block text-[11px]">Previsão estimada</span>
                        <strong className="text-[#FF6B00] text-sm">{formatETA(monthsToIncome)}</strong>
                      </div>
                    </div>
                  </div>

                  {/* CARD 2: META DE PATRIMÔNIO */}
                  <div className="bg-[#161920] border border-zinc-800/90 rounded-2xl p-6 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF6B00] flex items-center gap-1.5">
                            <Award className="w-3.5 h-3.5" />
                            Meta 02 • Acúmulo Total
                          </span>
                          <h3 className="text-lg font-bold text-white mt-0.5">Meta de Patrimônio</h3>
                        </div>

                        {editingPatrimonyGoal ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              inputMode="decimal"
                              autoFocus
                              placeholder="Ex: 250000"
                              value={patrimonyGoalDraft}
                              onChange={(e) => setPatrimonyGoalDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  const val = parseFloat(String(patrimonyGoalDraft).replace(',', '.'));
                                  if (!isNaN(val) && val > 0) setPatrimonyGoal(val);
                                  setEditingPatrimonyGoal(false);
                                }
                                if (e.key === 'Escape') setEditingPatrimonyGoal(false);
                              }}
                              className="w-32 bg-zinc-950 border border-[#FF6B00] rounded-lg px-2.5 py-1 text-xs font-bold text-white focus:outline-none"
                            />
                            <button
                              onClick={() => {
                                const val = parseFloat(String(patrimonyGoalDraft).replace(',', '.'));
                                if (!isNaN(val) && val > 0) setPatrimonyGoal(val);
                                setEditingPatrimonyGoal(false);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#FF6B00] text-white text-xs font-bold cursor-pointer"
                            >
                              OK
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setPatrimonyGoalDraft(String(patrimonyGoal));
                              setEditingPatrimonyGoal(true);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[#FF6B00]" />
                            Editar Meta
                          </button>
                        )}
                      </div>

                      {/* Valores Atual vs Alvo */}
                      <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-xl p-4 flex flex-wrap items-end justify-between gap-2">
                        <div>
                          <span className="text-[11px] text-zinc-400 block">Patrimônio Consolidado</span>
                          <span className="text-2xl font-extrabold text-[#FF6B00]">{formatBRL(currentPatrimony)}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] text-zinc-400 block">Patrimônio Alvo</span>
                          <span className="text-lg font-bold text-white">{formatBRL(patrimonyGoal)}</span>
                        </div>
                      </div>

                      {/* Barra de Progresso */}
                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-zinc-400">Progresso concluído</span>
                          <span className="font-extrabold text-[#FF6B00]">{patrimonyPct.toFixed(1)}%</span>
                        </div>
                        <div className="w-full h-3.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 p-0.5">
                          <div
                            style={{ width: `${patrimonyPct}%` }}
                            className="h-full bg-gradient-to-r from-[#FF6B00] to-amber-400 rounded-full transition-all duration-500"
                          />
                        </div>
                      </div>

                      {/* Marcos (25%, 50%, 75%, 100%) */}
                      <div className="grid grid-cols-4 gap-2">
                        {milestones.map((m) => {
                          const reached = patrimonyPct >= m;
                          return (
                            <div
                              key={m}
                              className={`rounded-xl p-2 text-center border text-xs ${
                                reached
                                  ? 'bg-[#FF6B00]/15 border-[#FF6B00]/40 text-amber-300'
                                  : 'bg-zinc-900/60 border-zinc-800 text-zinc-500'
                              }`}
                            >
                              <div className="font-bold">{m}%</div>
                              <div className="text-[10px] truncate">{formatBRL((patrimonyGoal * m) / 100)}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Resumo e Previsão */}
                    <div className="pt-4 border-t border-zinc-800 grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-zinc-900/70 rounded-xl p-3 border border-zinc-800/80">
                        <span className="text-zinc-400 block text-[11px]">Falta acumular</span>
                        <strong className="text-white text-sm">
                          {patrimonyMissing === 0 ? 'Concluído!' : formatBRL(patrimonyMissing)}
                        </strong>
                      </div>
                      <div className="bg-zinc-900/70 rounded-xl p-3 border border-zinc-800/80">
                        <span className="text-zinc-400 block text-[11px]">Previsão estimada</span>
                        <strong className="text-emerald-400 text-sm">{formatETA(monthsToPatrimony)}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 5: SIMULADOR DE RENDA (SOMENTE PRO) */}
        {activeTab === 'simulator' && simAsset && (
          <div className="relative min-h-[500px]">
            {!isPro && <PaywallOverlay onUnlock={() => setShowPlanModal(true)} />}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white">Efeito Bola de Neve</h2>
                <p className="text-xs text-zinc-400">Simule o reinvestimento automático de rendimentos</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs text-zinc-400">Selecionar FII e Dividendo/Cota</label>
                  <span className="text-[10px] font-semibold text-[#FF6B00] bg-[#FF6B00]/10 px-2 py-0.5 rounded">
                    Exclusivo FIIs
                  </span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <select
                    value={selectedSimTicker}
                    onChange={(e) => setSelectedSimTicker(e.target.value)}
                    className="col-span-7 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  >
                    {(fiiAssets.length > 0
                      ? fiiAssets
                      : [
                          { id: 'alzr11', ticker: 'ALZR11', lastDiv: 0.085, currency: 'BRL' },
                          { id: 'kncr11', ticker: 'KNCR11', lastDiv: 1.00, currency: 'BRL' },
                          { id: 'btlg11', ticker: 'BTLG11', lastDiv: 0.81, currency: 'BRL' }
                        ]
                    ).map((a) => {
                      const preset = FII_FALLBACK_DIVS[a.ticker];
                      const hasReal = a.lastDiv > 0 && !(a.lastDiv === 0.10 && a.ticker !== 'MXRF11');
                      const baseDiv = hasReal ? a.lastDiv : (preset?.lastDiv ?? 0.085);
                      const displayDiv = a.ticker === simAsset.ticker ? simAsset.lastDiv : baseDiv;
                      return (
                        <option key={a.id} value={a.ticker}>
                          {a.ticker} — FII ({displayDiv.toLocaleString('pt-BR', { style: 'currency', currency: a.currency || 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 4 })}/cota)
                        </option>
                      );
                    })}
                  </select>

                  <div className="col-span-5 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-zinc-400 pointer-events-none">
                      R$
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      aria-label="Dividendo por cota"
                      placeholder="0,085"
                      value={simCustomOverride.lastDiv}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^0-9.,]/g, '');
                        setSimUserEditedDiv(true);
                        setSimCustomOverride((prev) => ({
                          ...prev,
                          lastDiv: raw
                        }));
                      }}
                      onBlur={() => {
                        const parsed = parseFloat(String(simCustomOverride.lastDiv).replace(',', '.'));
                        const validVal = !isNaN(parsed) && parsed >= 0 ? parsed : baseSimAsset.lastDiv;
                        setSimCustomOverride((prev) => ({
                          ...prev,
                          lastDiv: String(validVal)
                        }));
                      }}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-xl pl-8 pr-2.5 py-2.5 text-sm font-semibold text-[#FF6B00] focus:outline-none focus:border-[#FF6B00]"
                    />
                  </div>
                </div>

                {simUserEditedDiv && (
                  <div className="flex justify-end mt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSimUserEditedDiv(false);
                        setSimCustomOverride((prev) => ({
                          ...prev,
                          lastDiv: String(baseSimAsset.lastDiv)
                        }));
                      }}
                      className="text-[11px] text-[#FF6B00] hover:underline"
                    >
                      Restaurar padrão ({simAsset.ticker}: {baseSimAsset.lastDiv.toLocaleString('pt-BR', { style: 'currency', currency: simAsset.currency || 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 4 })}/cota)
                    </button>
                  </div>
                )}
              </div>



              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Aporte Mensal Extra ({simAsset.currency})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0"
                  value={monthlyContributionInput}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9.,]/g, '');
                    setMonthlyContributionInput(raw);
                    const parsed = parseFloat(raw.replace(',', '.'));
                    setMonthlyContribution(!isNaN(parsed) && parsed >= 0 ? parsed : 0);
                  }}
                  onBlur={() => {
                    const parsed = parseFloat(String(monthlyContributionInput).replace(',', '.'));
                    const finalVal = !isNaN(parsed) && parsed >= 0 ? parsed : 0;
                    setMonthlyContribution(finalVal);
                    setMonthlyContributionInput(String(finalVal));
                  }}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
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
              <h3 className="text-base font-semibold text-white mb-1">Projeção de Crescimento Composto (FIIs)</h3>
              <p className="text-xs text-zinc-400 mb-4">
                Considerando cotação de {formatCurrency(simAsset.currentPrice, simAsset.currency)} e dividendo de {simAsset.lastDiv.toLocaleString(simAsset.currency === 'USD' ? 'en-US' : 'pt-BR', { style: 'currency', currency: simAsset.currency, minimumFractionDigits: 2, maximumFractionDigits: 4 })}/cota
              </p>
              {!isSimTickerValidFii && (
                <div className="mb-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                  O simulador aceita <strong>somente FIIs</strong> (tickers terminados em 11, como MXRF11, HGLG11, XPML11). Informe um FII para simular a bola de neve.
                </div>
              )}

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
          </div>
        )}

        {/* TAB 6: ANÁLISE DE AÇÕES (GRAHAM + BAZIN + FUNDAMENTALISTA RESUMIDA - SOMENTE PRO) */}
        {activeTab === 'valuation' && (
          <div className="space-y-6 relative min-h-[540px]">
            {!isPro && <PaywallOverlay onUnlock={() => setShowPlanModal(true)} />}

            {(() => {
              const stockAssets = assets.filter(
                (a) => a.category === 'Ações BR' || a.category === 'Stocks'
              );
              const matchedAsset =
                stockAssets.find((a) => a.ticker === selectedAnalysisTicker) ||
                stockAssets[0] ||
                null;

              const isCustomMode = selectedAnalysisTicker === 'CUSTOM';

              const activePrice = isCustomMode
                ? Number(customStockData.price) || 0
                : matchedAsset
                ? Number(matchedAsset.currentPrice) || 0
                : 0;

              const activeCurrency = isCustomMode
                ? 'BRL'
                : matchedAsset?.currency || 'BRL';

              const lpa = isCustomMode
                ? Number(customStockData.lpa) || 0
                : matchedAsset
                ? Number((matchedAsset.currentPrice / 8.5).toFixed(2))
                : 0;

              const vpa = isCustomMode
                ? Number(customStockData.vpa) || 0
                : matchedAsset
                ? Number((matchedAsset.currentPrice * 0.88).toFixed(2))
                : 0;

              const dps12m = isCustomMode
                ? Number(customStockData.dps12m) || 0
                : matchedAsset
                ? Number((matchedAsset.lastDiv * 12).toFixed(2))
                : 0;

              const minYieldPct = isCustomMode
                ? Math.max(0.5, Number(customStockData.minYieldPct) || 6)
                : 6.0;

              // Fórmula de Preço Justo de Benjamin Graham: sqrt(22.5 * LPA * VPA)
              const grahamFairPrice =
                lpa > 0 && vpa > 0 ? Math.sqrt(22.5 * lpa * vpa) : 0;

              // Fórmula de Preço Teto de Décio Bazin: Dividendo Anual por Ação / Yield Mínimo Desejado (padrão 6% a.a.)
              const bazinCeilingPrice =
                dps12m > 0 ? dps12m / (minYieldPct / 100) : 0;

              const grahamMarginPct =
                grahamFairPrice > 0 && activePrice > 0
                  ? ((grahamFairPrice - activePrice) / activePrice) * 100
                  : 0;

              const bazinMarginPct =
                bazinCeilingPrice > 0 && activePrice > 0
                  ? ((bazinCeilingPrice - activePrice) / activePrice) * 100
                  : 0;

              const p_l =
                isCustomMode
                  ? Number(customStockData.p_l) || (lpa > 0 ? activePrice / lpa : 0)
                  : lpa > 0
                  ? activePrice / lpa
                  : 0;

              const p_vp =
                isCustomMode
                  ? Number(customStockData.p_vp) || (vpa > 0 ? activePrice / vpa : 0)
                  : vpa > 0
                  ? activePrice / vpa
                  : 0;

              const dyEst =
                isCustomMode
                  ? Number(customStockData.dy) || (activePrice > 0 ? (dps12m / activePrice) * 100 : 0)
                  : activePrice > 0
                  ? (dps12m / activePrice) * 100
                  : 0;

              const roeEst = isCustomMode ? Number(customStockData.roe) || 18.5 : 19.4;
              const netMarginEst = isCustomMode ? Number(customStockData.netMargin) || 16.0 : 17.8;
              const debtEbitdaEst = isCustomMode ? Number(customStockData.netDebtEbitda) || 1.2 : 0.9;
              const payoutEst = isCustomMode ? Number(customStockData.payout) || 55.0 : 62.0;

              const fundamentalSummary = isCustomMode
                ? customStockData.summary
                : matchedAsset
                ? `${matchedAsset.name} (${matchedAsset.ticker}) apresenta perfil focado em geração de caixa e distribuição recorrente de proventos. Avalie a consistência dos lucros (LPA), patrimônio líquido (VPA) e alavancagem antes de novos aportes.`
                : 'Selecione ou informe uma ação para visualizar o resumo fundamentalista.';

              const fmtVal = (n) =>
                n.toLocaleString(activeCurrency === 'USD' ? 'en-US' : 'pt-BR', {
                  style: 'currency',
                  currency: activeCurrency
                });

              return (
                <>
                  {/* Barra Superior de Seleção de Ativo */}
                  <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/30 flex items-center justify-center shrink-0">
                        <Search className="w-5 h-5 text-[#FF6B00]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-bold text-white">
                            Análise de Ações — Graham, Décio Bazin & Fundamentos
                          </h2>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FF6B00] text-white">
                            Pro
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400">
                          Preço justo por valor intrínseco, preço teto por dividendos e leitura fundamentalista resumida
                        </p>
                      </div>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAnalyzeTickerLookup(tickerSearchInput);
                      }}
                      className="flex flex-wrap items-center gap-2 w-full sm:w-auto"
                    >
                      <div className="relative flex-1 sm:w-44">
                        <input
                          type="text"
                          value={tickerSearchInput}
                          onChange={(e) => setTickerSearchInput(e.target.value.toUpperCase())}
                          placeholder="Somente Ações (ex: PETR4, BBAS3)"
                          className="w-full bg-zinc-950 border border-zinc-700 focus:border-[#FF6B00] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-white uppercase focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isFetchingStockTicker}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#FF6B00]/20 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Search className="w-4 h-4" />
                        <span>{isFetchingStockTicker ? 'Atualizando...' : 'Atualizar & Analisar'}</span>
                      </button>
                    </form>
                  </div>

                  {/* Cards Principais: Cotação Atual, Preço Justo de Graham e Preço Teto de Décio Bazin */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 block mb-1">
                        COTAÇÃO ATUAL ({isCustomMode ? customStockData.ticker : matchedAsset?.ticker || 'AÇÃO'})
                      </span>
                      <div className="text-2xl font-bold text-white">{fmtVal(activePrice)}</div>
                      <div className="mt-2 text-xs text-zinc-400">
                        LPA: <strong className="text-zinc-200">{fmtVal(lpa)}</strong> • VPA:{' '}
                        <strong className="text-zinc-200">{fmtVal(vpa)}</strong>
                      </div>
                    </div>

                    <div className="bg-[#161920] border border-[#FF6B00]/40 rounded-2xl p-5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00]">
                          PREÇO JUSTO DE GRAHAM
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            grahamMarginPct >= 0
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-rose-500/15 text-rose-400'
                          }`}
                        >
                          {grahamMarginPct >= 0 ? 'Margem +' : ''}
                          {grahamMarginPct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-white">{fmtVal(grahamFairPrice)}</div>
                      <div className="mt-2 text-[11px] text-zinc-400 font-mono">
                        √(22,5 × LPA × VPA)
                      </div>
                    </div>

                    <div className="bg-[#161920] border border-emerald-500/40 rounded-2xl p-5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                          PREÇO TETO DE DÉCIO BAZIN
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            bazinMarginPct >= 0
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-rose-500/15 text-rose-400'
                          }`}
                        >
                          {bazinMarginPct >= 0 ? 'Abaixo do teto +' : 'Acima do teto '}
                          {bazinMarginPct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-emerald-400">{fmtVal(bazinCeilingPrice)}</div>
                      <div className="mt-2 text-[11px] text-zinc-400">
                        Div. 12m: <strong className="text-zinc-200">{fmtVal(dps12m)}</strong> • Yield alvo:{' '}
                        <strong className="text-zinc-200">{minYieldPct.toFixed(1)}%</strong>
                      </div>
                    </div>
                  </div>

                  {/* Parâmetros Editáveis para Ajuste Fino (Graham & Bazin) */}
                  <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-white">
                          Premissas de Valuation (Graham & Bazin)
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Ajuste LPA, VPA, Dividendos anuais e Yield mínimo para simular qualquer ação na hora
                        </p>
                      </div>
                      {!isCustomMode && (
                        <button
                          type="button"
                          onClick={() => setSelectedAnalysisTicker('CUSTOM')}
                          className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-[#FF6B00] cursor-pointer"
                        >
                          Editar Premissas Manualmente
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                      <div>
                        <label className="block text-zinc-400 mb-1">Ticker</label>
                        <input
                          value={isCustomMode ? customStockData.ticker : matchedAsset?.ticker || ''}
                          onChange={(e) => {
                            setSelectedAnalysisTicker('CUSTOM');
                            setCustomStockData((prev) => ({ ...prev, ticker: e.target.value.toUpperCase() }));
                          }}
                          className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-2.5 py-2 text-white uppercase focus:outline-none focus:border-[#FF6B00]"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-400 mb-1">Cotação Atual</label>
                        <input
                          type="number"
                          step="any"
                          value={activePrice}
                          onChange={(e) => {
                            setSelectedAnalysisTicker('CUSTOM');
                            setCustomStockData((prev) => ({ ...prev, price: e.target.value }));
                          }}
                          className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-[#FF6B00]"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-400 mb-1">LPA (Lucro/Ação)</label>
                        <input
                          type="number"
                          step="any"
                          value={lpa}
                          onChange={(e) => {
                            setSelectedAnalysisTicker('CUSTOM');
                            setCustomStockData((prev) => ({ ...prev, lpa: e.target.value }));
                          }}
                          className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-[#FF6B00]"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-400 mb-1">VPA (Patrim./Ação)</label>
                        <input
                          type="number"
                          step="any"
                          value={vpa}
                          onChange={(e) => {
                            setSelectedAnalysisTicker('CUSTOM');
                            setCustomStockData((prev) => ({ ...prev, vpa: e.target.value }));
                          }}
                          className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-[#FF6B00]"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-400 mb-1">Dividendo 12m</label>
                        <input
                          type="number"
                          step="any"
                          value={dps12m}
                          onChange={(e) => {
                            setSelectedAnalysisTicker('CUSTOM');
                            setCustomStockData((prev) => ({ ...prev, dps12m: e.target.value }));
                          }}
                          className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-[#FF6B00]"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-400 mb-1">Yield Mín. Bazin (%)</label>
                        <input
                          type="number"
                          step="any"
                          value={minYieldPct}
                          onChange={(e) => {
                            setSelectedAnalysisTicker('CUSTOM');
                            setCustomStockData((prev) => ({ ...prev, minYieldPct: e.target.value }));
                          }}
                          className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-[#FF6B00]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Análise Fundamentalista Resumida + Indicadores Chave */}
                  <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-6 space-y-5">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        Análise Fundamentalista Resumida
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Indicadores essenciais de eficiência, valuation, endividamento e proventos
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3">
                        <span className="text-[11px] text-zinc-400 block">P/L</span>
                        <strong className="text-base font-bold text-white">{p_l.toFixed(1)}x</strong>
                      </div>
                      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3">
                        <span className="text-[11px] text-zinc-400 block">P/VP</span>
                        <strong className="text-base font-bold text-white">{p_vp.toFixed(2)}x</strong>
                      </div>
                      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3">
                        <span className="text-[11px] text-zinc-400 block">Dividend Yield</span>
                        <strong className="text-base font-bold text-emerald-400">{dyEst.toFixed(2)}%</strong>
                      </div>
                      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3">
                        <span className="text-[11px] text-zinc-400 block">ROE</span>
                        <strong className="text-base font-bold text-[#FF6B00]">{roeEst.toFixed(1)}%</strong>
                      </div>
                      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3">
                        <span className="text-[11px] text-zinc-400 block">Margem Líquida</span>
                        <strong className="text-base font-bold text-white">{netMarginEst.toFixed(1)}%</strong>
                      </div>
                      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3">
                        <span className="text-[11px] text-zinc-400 block">Dív. Líq. / EBITDA</span>
                        <strong className="text-base font-bold text-zinc-200">{debtEbitdaEst.toFixed(2)}x</strong>
                      </div>
                    </div>

                    <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white">Leitura Fundamentalista do Ativo</span>
                        <span className="text-zinc-400">Payout est.: <strong className="text-zinc-200">{payoutEst.toFixed(0)}%</strong></span>
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                        {fundamentalSummary}
                      </p>
                    </div>
                  </div>

                  {/* Rentabilidade Nominal e Rentabilidade Real (estilo Investidor10) */}
                  {(() => {
                    const activeSym = isCustomMode ? customStockData.ticker : matchedAsset?.ticker || 'AÇÃO';
                    const annualYield = Math.max(0.02, dyEst / 100);
                    const monthlyYield = Math.pow(1 + annualYield, 1 / 12) - 1;
                    const priceDriftMonthly =
                      p_l > 0 && p_l < 12 ? 0.008 : p_l > 25 ? 0.004 : 0.006;
                    const totalMonthlyRate = monthlyYield + priceDriftMonthly;

                    const periods = [
                      { label: '1 mês', months: 1, inflPct: 0.38 },
                      { label: '3 meses', months: 3, inflPct: 1.15 },
                      { label: '1 ano', months: 12, inflPct: 4.50 },
                      { label: '2 anos', months: 24, inflPct: 9.20 },
                      { label: '5 anos', months: 60, inflPct: 24.50 },
                      { label: '10 anos', months: 120, inflPct: 55.00 }
                    ];

                    const calcSeries = (isReal) =>
                      periods.map((p) => {
                        const nominalPct = (Math.pow(1 + totalMonthlyRate, p.months) - 1) * 100;
                        const realPct =
                          ((1 + nominalPct / 100) / (1 + p.inflPct / 100) - 1) * 100;
                        return {
                          label: p.label,
                          value: Number((isReal ? realPct : nominalPct).toFixed(2))
                        };
                      });

                    const nominalSeries = calcSeries(false);
                    const realSeries = calcSeries(true);

                    return (
                      <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-6 space-y-5">
                        <div>
                          <h3 className="text-base font-bold text-white">
                            Rentabilidade de {activeSym}
                          </h3>
                          <p className="text-xs text-zinc-400">
                            Projeção com reinvestimento de proventos e comparação com a inflação estimada
                          </p>
                        </div>

                        <div className="space-y-2.5">
                          <div className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
                            Rentabilidade
                          </div>
                          <div className="grid grid-cols-3 border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950/60">
                            {nominalSeries.map((item, i) => (
                              <div
                                key={item.label}
                                className={`p-3.5 text-center border-zinc-800 ${
                                  i % 3 !== 2 ? 'border-r' : ''
                                } ${i < 3 ? 'border-b' : ''}`}
                              >
                                <div className="text-[11px] text-zinc-400 mb-1">{item.label}</div>
                                <div
                                  className={`text-sm font-extrabold tabular-nums ${
                                    item.value >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                  }`}
                                >
                                  {item.value.toFixed(2).replace('.', ',')}%
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          <div>
                            <div className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
                              Rentabilidade Real
                            </div>
                            <p className="text-[11px] text-zinc-400">
                              Rentabilidade menos a inflação
                            </p>
                          </div>
                          <div className="grid grid-cols-3 border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950/60">
                            {realSeries.map((item, i) => (
                              <div
                                key={item.label}
                                className={`p-3.5 text-center border-zinc-800 ${
                                  i % 3 !== 2 ? 'border-r' : ''
                                } ${i < 3 ? 'border-b' : ''}`}
                              >
                                <div className="text-[11px] text-zinc-400 mb-1">{item.label}</div>
                                <div
                                  className={`text-sm font-extrabold tabular-nums ${
                                    item.value >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                  }`}
                                >
                                  {item.value.toFixed(2).replace('.', ',')}%
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </>
              );
            })()}
          </div>
        )}

        {/* TAB COMPARAÇÃO (MÚLTIPLOS ATIVOS, CLASSES E BENCHMARKS) */}
        {activeTab === 'comparison' && (
          <div className="space-y-6 relative min-h-[540px]">
            {!isPro && <PaywallOverlay onUnlock={() => setShowPlanModal(true)} />}

            {(() => {
              const periodMap = {
                '3m': { label: '3 meses', years: 0.25, steps: 6 },
                '1a': { label: '1 ano', years: 1, steps: 12 },
                '2a': { label: '2 anos', years: 2, steps: 12 },
                '5a': { label: '5 anos', years: 5, steps: 15 },
                '10a': { label: '10 anos', years: 10, steps: 20 }
              };
              const activeP = periodMap[compPeriod] || periodMap['10a'];

              // Gera curvas comparativas determinísticas com base na taxa anual composta + oscilação realista por classe
              const seriesList = compItems.map((item, sIdx) => {
                const rAnnual = (Number(item.annualRatePct) || 10) / 100;
                const points = [];
                for (let i = 0; i <= activeP.steps; i++) {
                  const t = (i / activeP.steps) * activeP.years;
                  const baseGrowth = (Math.pow(1 + rAnnual, t) - 1) * 100;
                  const vol =
                    item.isBenchmark && (item.ticker === 'CDI' || item.ticker === 'IPCA' || item.ticker === 'POUPANÇA')
                      ? 0
                      : item.category === 'Cripto'
                      ? 14
                      : ['FIIs', 'FiAgro'].includes(item.category)
                      ? 4.5
                      : 7.5;
                  const wave =
                    i === 0
                      ? 0
                      : Math.sin(i * 1.15 + sIdx * 1.7) * vol * Math.min(1, t + 0.35) +
                        Math.cos(i * 0.65 + sIdx) * (vol * 0.45);
                  const pct = i === 0 ? 0 : Number(Math.max(-35, baseGrowth + wave).toFixed(2));
                  points.push(pct);
                }
                const finalPct = points[points.length - 1] ?? 0;
                const finalAmount = compAmount * (1 + finalPct / 100);
                return {
                  ...item,
                  points,
                  finalPct,
                  finalAmount
                };
              });

              const allValues = seriesList.flatMap((s) => s.points);
              const maxPct = Math.max(...allValues, 20);
              const minPct = Math.min(...allValues, 0);
              const rangePct = Math.max(maxPct - minPct, 10);

              const svgW = 520;
              const svgH = 280;
              const padL = 46;
              const padR = 22;
              const padT = 22;
              const padB = 34;
              const stepsCount = activeP.steps;

              const getX = (idx) => padL + (idx / Math.max(1, stepsCount)) * (svgW - padL - padR);
              const getY = (val) => svgH - padB - ((val - minPct) / rangePct) * (svgH - padT - padB);

              const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minPct + t * rangePct);
              const activeStepIdx =
                compHoverStep !== null && compHoverStep <= stepsCount ? compHoverStep : stepsCount;

              const quickSuggestions = COMP_PRESET_CATALOG.filter((p) => {
                const matchCat =
                  compSelectedCategory === 'Todos' ||
                  p.category.toLowerCase().includes(compSelectedCategory.toLowerCase());
                const matchQuery =
                  !compSearchQuery.trim() ||
                  p.ticker.includes(compSearchQuery.trim().toUpperCase()) ||
                  p.name.toLowerCase().includes(compSearchQuery.trim().toLowerCase());
                return matchCat && matchQuery;
              }).slice(0, 10);

              return (
                <>
                  {/* Cabeçalho e Seletor de Período */}
                  <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5 sm:p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/30 flex items-center justify-center shrink-0">
                          <Activity className="w-5 h-5 text-[#FF6B00]" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-base sm:text-lg font-bold text-white">
                              Comparação Múltipla de Ativos & Índices
                            </h2>
                            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FF6B00] text-white">
                              Pro
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400">
                            Compare Ações, FIIs, FiAgros, ETFs BR/Exterior, REITs, Stocks, Fundos, Previdência, Poupança e Índices
                          </p>
                        </div>
                      </div>

                      {/* Seletor de Horizonte (3M, 1A, 2A, 5A, 10A) */}
                      <div className="inline-flex items-center gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                        {[
                          { id: '3m', label: '3M' },
                          { id: '1a', label: '1A' },
                          { id: '2a', label: '2A' },
                          { id: '5a', label: '5A' },
                          { id: '10a', label: '10A' }
                        ].map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setCompPeriod(p.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              compPeriod === p.id
                                ? 'bg-[#FF6B00] text-white'
                                : 'text-zinc-400 hover:text-white'
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Campo de Busca + Filtro de Classe para Adicionar Qualquer Ativo */}
                    <div className="space-y-3">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleAddComparisonItem(compSearchQuery, compSelectedCategory);
                        }}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2.5"
                      >
                        <div className="sm:col-span-4">
                          <select
                            value={compSelectedCategory}
                            onChange={(e) => setCompSelectedCategory(e.target.value)}
                            className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                          >
                            <option value="Todos">Todas as Classes</option>
                            {[...ASSET_CATEGORIES, 'Índice / Renda Fixa', 'Índice B3'].map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-5 relative">
                          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={compSearchQuery}
                            onChange={(e) => setCompSearchQuery(e.target.value.toUpperCase())}
                            placeholder="Buscar ativo ou índice (ex: PETR4, BTLG11, IVVB11, VOO, CDI)"
                            className="w-full bg-[#0F1115] border border-zinc-700 focus:border-[#FF6B00] rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-white uppercase focus:outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={isAddingCompAsset}
                          className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#FF6B00]/20 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Plus className="w-4 h-4" />
                          <span>{isAddingCompAsset ? 'Buscando...' : 'Adicionar à Comparação'}</span>
                        </button>
                      </form>

                      {/* Sugestões Rápidas Clicáveis */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] text-zinc-400 mr-1">Sugestões rápidas:</span>
                        {quickSuggestions.map((sug) => {
                          const alreadyAdded = compItems.some((c) => c.ticker === sug.ticker);
                          return (
                            <button
                              key={sug.ticker}
                              type="button"
                              disabled={alreadyAdded}
                              onClick={() => handleAddComparisonItem(sug.ticker, sug.category)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                                alreadyAdded
                                  ? 'bg-zinc-900/50 border-zinc-800 text-zinc-600 cursor-default'
                                  : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-200 hover:border-[#FF6B00]/60'
                              }`}
                            >
                              + {sug.ticker}
                            </button>
                          );
                        })}
                      </div>

                      {/* Chips dos Ativos / Índices Ativos na Comparação */}
                      <div className="flex items-center gap-2 flex-wrap pt-1">
                        {compItems.map((item) => (
                          <span
                            key={item.id}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-700/90 text-xs font-bold text-white"
                          >
                            <span
                              style={{ backgroundColor: item.color }}
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                            />
                            <span>{item.ticker}</span>
                            <span className="text-[10px] font-normal text-zinc-400">
                              ({item.category})
                            </span>
                            {compItems.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setCompSelectedItems((prev) => prev.filter((c) => c.id !== item.id))
                                }
                                className="text-zinc-400 hover:text-rose-400 ml-0.5 cursor-pointer"
                                title={`Remover ${item.ticker}`}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Gráfico Multi-Linha de Rentabilidade Acumulada (%) */}
                    <div className="bg-[#0B0D11] border border-zinc-800 rounded-2xl p-3.5 sm:p-5 space-y-3">
                      {/* Painel resumo interativo do ponto selecionado (toque no gráfico para inspecionar) */}
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-zinc-900/90 border border-zinc-800 rounded-xl px-3 py-2 text-xs">
                        <span className="font-bold text-zinc-200">
                          {activeStepIdx === stepsCount
                            ? `Acumulado em ${activeP.label} (Hoje):`
                            : `Evolução no ponto ${activeStepIdx}/${stepsCount}:`}
                        </span>
                        <div className="flex items-center gap-3 flex-wrap">
                          {seriesList.map((s) => {
                            const valAtStep = s.points[activeStepIdx] ?? s.finalPct;
                            return (
                              <span key={s.id} className="inline-flex items-center gap-1 font-bold tabular-nums">
                                <span
                                  style={{ backgroundColor: s.color }}
                                  className="w-2.5 h-2.5 rounded-full inline-block"
                                />
                                <span className="text-zinc-300">{s.ticker}:</span>
                                <span style={{ color: s.color }}>
                                  {valAtStep >= 0 ? '+' : ''}
                                  {valAtStep.toFixed(1).replace('.', ',')}%
                                </span>
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="w-full overflow-hidden">
                        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-72 sm:h-80">
                          {/* Linha base 0% em destaque */}
                          {minPct <= 0 && maxPct >= 0 && (
                            <line
                              x1={padL}
                              y1={getY(0)}
                              x2={svgW - padR}
                              y2={getY(0)}
                              stroke="#52525B"
                              strokeWidth="1.2"
                            />
                          )}

                          {yTicks.map((val, idx) => {
                            const y = getY(val);
                            return (
                              <g key={idx}>
                                <line
                                  x1={padL}
                                  y1={y}
                                  x2={svgW - padR}
                                  y2={y}
                                  stroke="#27272A"
                                  strokeWidth="1"
                                  strokeDasharray="4 4"
                                />
                                <text
                                  x={padL - 8}
                                  y={y + 4}
                                  textAnchor="end"
                                  fill="#D4D4D8"
                                  fontSize="12"
                                  fontWeight="600"
                                >
                                  {Math.round(val)}%
                                </text>
                              </g>
                            );
                          })}

                          {/* Linha guia vertical do ponto selecionado */}
                          <line
                            x1={getX(activeStepIdx)}
                            y1={padT}
                            x2={getX(activeStepIdx)}
                            y2={svgH - padB}
                            stroke="#71717A"
                            strokeWidth="1.2"
                            strokeDasharray="3 3"
                          />

                          {seriesList.map((serie) => {
                            const pts = serie.points
                              .map((val, idx) => `${getX(idx)},${getY(val)}`)
                              .join(' ');
                            const cy = getY(serie.points[activeStepIdx] ?? serie.finalPct);
                            return (
                              <g key={serie.id}>
                                <polyline
                                  fill="none"
                                  stroke={serie.color}
                                  strokeWidth="3.6"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  points={pts}
                                />
                                <circle
                                  cx={getX(activeStepIdx)}
                                  cy={cy}
                                  r="5"
                                  fill={serie.color}
                                  stroke="#0B0D11"
                                  strokeWidth="2"
                                />
                              </g>
                            );
                          })}

                          {/* Áreas clicáveis/sensíveis ao toque ao longo do gráfico */}
                          {Array.from({ length: stepsCount + 1 }).map((_, stepIdx) => {
                            const sliceW = (svgW - padL - padR) / Math.max(1, stepsCount);
                            return (
                              <rect
                                key={stepIdx}
                                x={getX(stepIdx) - sliceW / 2}
                                y={padT}
                                width={sliceW}
                                height={svgH - padT - padB}
                                fill="transparent"
                                className="cursor-pointer"
                                onMouseEnter={() => setCompHoverStep(stepIdx)}
                                onClick={() => setCompHoverStep(stepIdx)}
                              />
                            );
                          })}

                          {[0, Math.floor(stepsCount / 2), stepsCount].map((stepIdx) => {
                            const yearsAgo = Number(
                              (activeP.years * (1 - stepIdx / stepsCount)).toFixed(1)
                            );
                            const lbl =
                              stepIdx === stepsCount
                                ? 'Hoje'
                                : yearsAgo >= 1
                                ? `-${yearsAgo % 1 === 0 ? yearsAgo.toFixed(0) : yearsAgo}a`
                                : `-${Math.round(yearsAgo * 12)}m`;
                            return (
                              <text
                                key={stepIdx}
                                x={getX(stepIdx)}
                                y={svgH - 8}
                                textAnchor="middle"
                                fill="#E4E4E7"
                                fontSize="12"
                                fontWeight="600"
                              >
                                {lbl}
                              </text>
                            );
                          })}
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Simulador "Se você tivesse investido R$ 1.000 / R$ 5.000 / R$ 10.000" */}
                  <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-base font-bold text-white">
                          Se você tivesse investido há {activeP.label}, hoje você teria:
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Escolha um atalho de aporte ou digite qualquer valor para comparar o patrimônio acumulado
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {[1000, 5000, 10000].map((presetVal) => (
                          <button
                            key={presetVal}
                            type="button"
                            onClick={() => {
                              setCompAmount(presetVal);
                              setCompAmountInput(String(presetVal));
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                              compAmount === presetVal
                                ? 'bg-[#FF6B00] border-[#FF6B00] text-white'
                                : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:border-[#FF6B00]/60'
                            }`}
                          >
                            R$ {presetVal.toLocaleString('pt-BR')}
                          </button>
                        ))}

                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400">
                            R$
                          </span>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={compAmountInput}
                            onChange={(e) => {
                              const raw = e.target.value.replace(/[^0-9.,]/g, '');
                              setCompAmountInput(raw);
                              const parsed = parseFlexibleDecimal(raw);
                              if (Number.isFinite(parsed) && parsed > 0) {
                                setCompAmount(parsed);
                              }
                            }}
                            className="w-28 bg-[#0F1115] border border-zinc-700 focus:border-[#FF6B00] rounded-xl pl-8 pr-3 py-1.5 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Grid de Cards de Resultado por Ativo/Índice */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {[...seriesList]
                        .sort((a, b) => b.finalAmount - a.finalAmount)
                        .map((item, rankIdx) => (
                          <div
                            key={item.id}
                            className={`rounded-2xl p-4 border transition-all ${
                              rankIdx === 0
                                ? 'bg-gradient-to-br from-[#FF6B00]/15 to-zinc-900 border-[#FF6B00]/50'
                                : 'bg-zinc-900/75 border-zinc-800'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  style={{ backgroundColor: item.color }}
                                  className="w-3 h-3 rounded-sm shrink-0"
                                />
                                <span className="font-extrabold text-sm text-white truncate">
                                  {item.ticker}
                                </span>
                              </div>
                              <span
                                className={`text-xs font-bold px-2 py-0.5 rounded ${
                                  item.finalPct >= 0
                                    ? 'bg-emerald-500/15 text-emerald-400'
                                    : 'bg-rose-500/15 text-rose-400'
                                }`}
                              >
                                {item.finalPct >= 0 ? '+' : ''}
                                {item.finalPct.toFixed(2).replace('.', ',')}%
                              </span>
                            </div>

                            <div className="text-[11px] text-zinc-400 truncate mb-2">
                              {item.category} • {item.name}
                            </div>

                            <div className="text-xl font-extrabold text-white tabular-nums">
                              {formatBRL(item.finalAmount)}
                            </div>
                          </div>
                        ))}
                    </div>

                    <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 text-xs text-zinc-400 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#FF6B00] shrink-0" />
                      <span>
                        Esses valores consideram o reinvestimento de dividendos e proventos ao longo do período selecionado ({activeP.label}).
                      </span>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* TAB LISTA DE INTERESSES (WATCHLIST ATÉ 8 ATIVOS + ALERTAS DE PREÇO MAIOR/MENOR — EXCLUSIVO PRO) */}
        {activeTab === 'watchlist' && (
          <div className="space-y-6 relative min-h-[540px]">
            {!isPro && <PaywallOverlay onUnlock={() => setShowPlanModal(true)} />}
            {/* Cabeçalho + Contador de Vagas (até 8 ativos) + Botão Atualizar + Permissão de Notificação */}
            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/30 flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5 text-[#FF6B00]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base sm:text-lg font-bold text-white">
                        Lista de Interesses & Alertas de Preço
                      </h2>
                      <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/30">
                        {watchlistItems.length}/8 ativos
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      Salve até 8 ativos no radar, acompanhe a variação diária e receba avisos quando o preço ficar maior ou menor que seu alvo
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {(() => {
                    const anyAlertActive = watchlistItems.some((w) => w.alertEnabled);
                    return (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!anyAlertActive) {
                            await requestPushNotificationPermission();
                            setWatchlistItems((prev) => {
                              const mapped = prev.map((w) => ({
                                ...w,
                                alertEnabled: w.alertPrice > 0 ? true : w.alertEnabled,
                                alertManuallyDisabled: false,
                                alertTriggered: false
                              }));
                              const checked = checkWatchlistAlerts(mapped);
                              saveWatchlistImmediate(checked);
                              return checked;
                            });
                            setSyncMessage('Avisos de preço ativados nos ativos com alvo definido!');
                            setTimeout(() => setSyncMessage(''), 3500);
                          } else {
                            setWatchlistItems((prev) => {
                              const next = prev.map((w) => ({
                                ...w,
                                alertEnabled: false,
                                alertManuallyDisabled: true,
                                alertTriggered: false
                              }));
                              saveWatchlistImmediate(next);
                              return next;
                            });
                            setSyncMessage('Avisos de preço desativados!');
                            setTimeout(() => setSyncMessage(''), 3500);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                          anyAlertActive
                            ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/40 text-emerald-300'
                            : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-200'
                        }`}
                        title={anyAlertActive ? 'Desativar avisos de preço' : 'Ativar avisos de preço'}
                      >
                        <Bell className={`w-3.5 h-3.5 ${anyAlertActive ? 'text-emerald-400' : 'text-[#FF6B00]'}`} />
                        <span>{anyAlertActive ? 'Avisos Ativos (Desativar)' : 'Ativar Avisos'}</span>
                      </button>
                    );
                  })()}

                  <button
                    type="button"
                    disabled={isRefreshingWatchlist || watchlistItems.length === 0}
                    onClick={() => refreshWatchlistQuotes(false)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF6B00]/15 hover:bg-[#FF6B00]/25 border border-[#FF6B00]/40 text-xs font-bold text-[#FF6B00] cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingWatchlist ? 'animate-spin' : ''}`} />
                    <span>{isRefreshingWatchlist ? 'Atualizando...' : 'Atualizar Cotações'}</span>
                  </button>
                </div>
              </div>

              {/* Formulário para Adicionar Ativo + Alerta Opcional */}
              <form onSubmit={handleAddWatchlistItem} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-1">
                <div className="sm:col-span-3">
                  <label className="block text-[11px] text-zinc-400 mb-1">Classe</label>
                  <select
                    value={watchlistSelectedCategory}
                    onChange={(e) => setWatchlistSelectedCategory(e.target.value)}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  >
                    {ASSET_CATEGORIES.filter((c) => !FIXED_INCOME_CATEGORIES.includes(c)).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] text-zinc-400 mb-1">Ticker do Ativo *</label>
                  <input
                    type="text"
                    required
                    disabled={watchlistItems.length >= 8}
                    value={watchlistSearchQuery}
                    onChange={(e) => setWatchlistSearchQuery(e.target.value.toUpperCase())}
                    placeholder="Ex: BBAS3, MXRF11, AAPL"
                    className="w-full bg-[#0F1115] border border-zinc-700 focus:border-[#FF6B00] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white uppercase focus:outline-none disabled:opacity-50"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-zinc-400 mb-1">Condição Alerta</label>
                  <select
                    value={watchlistAlertCondition}
                    onChange={(e) => setWatchlistAlertCondition(e.target.value)}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-2.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  >
                    <option value="below">Menor ou igual (≤)</option>
                    <option value="above">Maior ou igual (≥)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-zinc-400 mb-1">Preço Alvo (Opcional)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={watchlistAlertTargetInput}
                    onChange={(e) => setWatchlistAlertTargetInput(e.target.value.replace(/[^0-9.,]/g, ''))}
                    placeholder="Ex: 24,50"
                    className="w-full bg-[#0F1115] border border-zinc-700 focus:border-[#FF6B00] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 flex items-end">
                  <button
                    type="submit"
                    disabled={isAddingWatchlistItem || watchlistItems.length >= 8}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#FF6B00]/20 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>{isAddingWatchlistItem ? 'Buscando...' : 'Adicionar'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Cards dos Ativos Monitorados na Lista de Interesses */}
            {watchlistItems.length === 0 ? (
              <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-10 text-center space-y-2">
                <Bell className="w-8 h-8 text-zinc-600 mx-auto" />
                <h3 className="text-sm font-bold text-white">Sua Lista de Interesses está vazia</h3>
                <p className="text-xs text-zinc-400 max-w-md mx-auto">
                  Escolha até 8 ativos acima para acompanhar a variação diária e configurar alertas de preço maior ou menor. Eles ficam salvos automaticamente até você remover ou alterar.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {watchlistItems.map((item) => {
                  const dayVar = typeof item.dailyChangePct === 'number' ? item.dailyChangePct : 0;
                  const currSymbol = item.currency === 'USD' ? 'US$' : 'R$';

                  return (
                    <div
                      key={item.id}
                      className={`bg-[#161920] rounded-2xl p-5 border transition-all space-y-4 ${
                        item.alertTriggered
                          ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                          : 'border-zinc-800/90 hover:border-zinc-700'
                      }`}
                    >
                      {/* Topo do Card: Ticker, Nome, Classe, Cotação, Variação Diária e Remover */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-base font-extrabold text-white">{item.ticker}</span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                              {item.category}
                            </span>
                            {item.alertTriggered && (
                              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse">
                                Alerta Atingido!
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-400 truncate mt-0.5">{item.name}</p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <div className="text-base font-extrabold text-white tabular-nums">
                              {item.currentPrice > 0
                                ? formatCurrency(item.currentPrice, item.currency)
                                : 'Cotação pendente'}
                            </div>
                            <div
                              className={`text-xs font-bold tabular-nums inline-flex items-center gap-0.5 ${
                                dayVar >= 0 ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {dayVar >= 0 ? (
                                <TrendingUp className="w-3.5 h-3.5" />
                              ) : (
                                <TrendingDown className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {dayVar >= 0 ? '+' : ''}
                                {dayVar.toFixed(2)}% hoje
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setWatchlistItems((prev) => prev.filter((w) => w.id !== item.id))
                            }
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition-colors cursor-pointer"
                            title={`Remover ${item.ticker} da Lista de Interesses`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Painel de Configuração Inline do Alerta de Preço (Maior ou Menor) */}
                      <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-xl p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                            <Bell className="w-3.5 h-3.5 text-[#FF6B00]" />
                            Alerta de Preço Alvo
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              const nextEnabled = !item.alertEnabled;
                              setWatchlistItems((prev) => {
                                const mapped = prev.map((w) =>
                                  w.id === item.id
                                    ? {
                                        ...w,
                                        alertEnabled: nextEnabled,
                                        alertManuallyDisabled: !nextEnabled,
                                        alertTriggered: false
                                      }
                                    : w
                                );
                                const finalList = nextEnabled ? checkWatchlistAlerts(mapped) : mapped;
                                saveWatchlistImmediate(finalList);
                                return finalList;
                              });
                            }}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                              item.alertEnabled
                                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                                : 'bg-zinc-800/90 border-zinc-700 text-zinc-400 hover:text-white'
                            }`}
                            title={item.alertEnabled ? 'Clique para desativar o aviso deste ativo' : 'Clique para ativar o aviso deste ativo'}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                item.alertEnabled ? 'bg-emerald-400' : 'bg-zinc-500'
                              }`}
                            />
                            <span>{item.alertEnabled ? 'Aviso Ativado' : 'Aviso Desativado'}</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-12 gap-2">
                          <select
                            value={item.alertCondition || 'below'}
                            onChange={(e) => {
                              const nextCond = e.target.value;
                              setWatchlistItems((prev) => {
                                const mapped = prev.map((w) =>
                                  w.id === item.id
                                    ? { ...w, alertCondition: nextCond, alertTriggered: false }
                                    : w
                                );
                                const finalList = checkWatchlistAlerts(mapped);
                                saveWatchlistImmediate(finalList);
                                return finalList;
                              });
                            }}
                            className="col-span-6 bg-[#0F1115] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#FF6B00]"
                          >
                            <option value="below">Avisar se ≤ (Menor/Igual)</option>
                            <option value="above">Avisar se ≥ (Maior/Igual)</option>
                          </select>

                          <div className="col-span-6 relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-zinc-400 pointer-events-none">
                              {currSymbol}
                            </span>
                            <input
                              type="text"
                              inputMode="decimal"
                              placeholder="Preço alvo"
                              value={
                                item.alertPriceDraft !== undefined
                                  ? item.alertPriceDraft
                                  : item.alertPrice !== null && item.alertPrice !== undefined
                                  ? String(item.alertPrice).replace('.', ',')
                                  : ''
                              }
                              onChange={(e) => {
                                const cleaned = e.target.value.replace(/[^0-9.,]/g, '');
                                const parsed = parseFlexibleDecimal(cleaned);
                                const hasValidPrice = Number.isFinite(parsed) && parsed > 0;
                                setWatchlistItems((prev) => {
                                  const next = prev.map((w) => {
                                    if (w.id !== item.id) return w;
                                    const shouldEnable =
                                      hasValidPrice && !w.alertManuallyDisabled
                                        ? true
                                        : !hasValidPrice
                                        ? false
                                        : w.alertEnabled;
                                    return {
                                      ...w,
                                      alertPriceDraft: cleaned,
                                      alertPrice: hasValidPrice
                                        ? parsed
                                        : cleaned === ''
                                        ? null
                                        : w.alertPrice,
                                      alertEnabled: shouldEnable,
                                      alertTriggered: false
                                    };
                                  });
                                  saveWatchlistImmediate(next);
                                  return next;
                                });
                              }}
                              onBlur={() => {
                                setWatchlistItems((prev) => {
                                  const next = prev.map((w) => {
                                    if (w.id !== item.id) return w;
                                    const rawDraft =
                                      w.alertPriceDraft !== undefined
                                        ? w.alertPriceDraft
                                        : w.alertPrice !== null && w.alertPrice !== undefined
                                        ? String(w.alertPrice)
                                        : '';
                                    if (rawDraft.trim() === '') {
                                      return {
                                        ...w,
                                        alertPrice: null,
                                        alertPriceDraft: '',
                                        alertEnabled: false,
                                        alertTriggered: false
                                      };
                                    }
                                    const parsed = parseFlexibleDecimal(rawDraft);
                                    const hasValidPrice = Number.isFinite(parsed) && parsed > 0;
                                    if (!hasValidPrice) {
                                      const fallbackPrice =
                                        Number.isFinite(Number(w.alertPrice)) && Number(w.alertPrice) > 0
                                          ? Number(w.alertPrice)
                                          : null;
                                      return {
                                        ...w,
                                        alertPrice: fallbackPrice,
                                        alertPriceDraft:
                                          fallbackPrice !== null
                                            ? String(fallbackPrice).replace('.', ',')
                                            : '',
                                        alertTriggered: false
                                      };
                                    }
                                    return {
                                      ...w,
                                      alertPrice: parsed,
                                      alertPriceDraft: String(parsed).replace('.', ','),
                                      alertEnabled: !w.alertManuallyDisabled ? true : w.alertEnabled,
                                      alertTriggered: false
                                    };
                                  });
                                  saveWatchlistImmediate(next);
                                  return next;
                                });
                              }}
                              className="w-full bg-[#0F1115] border border-zinc-700 focus:border-[#FF6B00] rounded-lg pl-9 pr-2.5 py-1.5 text-xs font-bold text-white focus:outline-none"
                            />
                          </div>
                        </div>

                        {item.alertEnabled && item.alertPrice > 0 && (
                          <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-0.5">
                            <span>
                              Alvo:{' '}
                              <strong className="text-zinc-200">
                                {item.alertCondition === 'below' ? '≤' : '≥'}{' '}
                                {formatCurrency(item.alertPrice, item.currency)}
                              </strong>
                            </span>
                            {item.updatedAt && <span>Atualizado às {item.updatedAt}</span>}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 7: IMPOSTO DE RENDA (IRPF - COM PAYWALL PRO) */}
        {activeTab === 'irpf' && (
          <div className="space-y-6 relative min-h-[500px]">
            {!isPro && <PaywallOverlay onUnlock={() => setShowPlanModal(true)} />}

            {(() => {
              const totalAssetsCostBRL = assets.reduce(
                (acc, a) =>
                  acc +
                  (Number(a.qty) || 0) *
                    (Number(a.avgPrice) || 0) *
                    (a.currency === 'USD' ? usdRate : 1),
                0
              );
              const totalAssetsMarketBRL = metrics.totalMarketBRL;
              const unrealizedGainBRL = totalAssetsMarketBRL - totalAssetsCostBRL;

              const foreignCategories = new Set([
                'Stocks',
                'REITs',
                'ETF Exterior',
                'Time Deposit',
                'Bonds',
                'Cripto'
              ]);

              const foreignCostBRL = assets
                .filter((a) => foreignCategories.has(a.category))
                .reduce(
                  (acc, a) =>
                    acc +
                    (Number(a.qty) || 0) *
                      (Number(a.avgPrice) || 0) *
                      (a.currency === 'USD' ? usdRate : 1),
                  0
                );

              const brCostBRL = Math.max(0, totalAssetsCostBRL - foreignCostBRL);

              const soldOrRealizedDivsBRL = dividends
                .filter((d) => d.status === 'Recebido')
                .reduce(
                  (acc, d) =>
                    acc + (Number(d.amount) || 0) * (d.currency === 'USD' ? usdRate : 1),
                  0
                );

              const fullIrReportText = [
                'RELATÓRIO DE APOIO — IMPOSTO DE RENDA (IRPF) | RENDAVIVA',
                `Dólar de referência (USD/BRL): R$ ${usdRate.toFixed(2).replace('.', ',')}`,
                `Rendimentos Isentos (Dividendos / FIIs / LCI-LCA): ${formatBRL(metrics.irExemptBRL)}`,
                `Tributação Exclusiva (JCP / CDB / Tesouro): ${formatBRL(metrics.irExclusiveBRL)}`,
                `Rendimentos no Exterior (USD -> BRL): ${formatBRL(metrics.irForeignBRL)}`,
                `Custo Total Bens e Direitos: ${formatBRL(totalAssetsCostBRL)} (Brasil: ${formatBRL(brCostBRL)} | Exterior/Cripto: ${formatBRL(foreignCostBRL)})`,
                `Posição de Mercado Consolidada: ${formatBRL(totalAssetsMarketBRL)}`,
                '',
                '--- BENS E DIREITOS (CUSTO DE AQUISIÇÃO) ---',
                ...assets.map((asset) => {
                  const costTotal = (Number(asset.qty) || 0) * (Number(asset.avgPrice) || 0);
                  const costInBrl = asset.currency === 'USD' ? costTotal * usdRate : costTotal;
                  const groupCode = getIRGroupLabel(asset.category);
                  const fxNote =
                    asset.currency === 'USD'
                      ? ` Convertido ao câmbio de R$ ${usdRate.toFixed(2).replace('.', ',')} equivale a ${formatBRL(costInBrl)}.`
                      : '';
                  return `[${groupCode}] ${asset.ticker} - ${asset.name}: ${asset.qty} unid., custo total de ${formatCurrency(costTotal, asset.currency)}.${fxNote}`;
                })
              ].join('\n');

              return (
                <>
                  {/* Resumo das Fichas Principais de Rendimentos */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                      <span className="text-xs text-zinc-400 block mb-1">
                        RENDIMENTOS ISENTOS (DIVIDENDOS / FIIs / LCI-LCA)
                      </span>
                      <span className="text-2xl font-bold text-emerald-400">
                        {formatBRL(metrics.irExemptBRL)}
                      </span>
                      <span className="text-[11px] text-zinc-500 block mt-1">
                        Ficha: Rendimentos Isentos e Não Tributáveis
                      </span>
                    </div>

                    <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                      <span className="text-xs text-zinc-400 block mb-1">
                        TRIBUTAÇÃO EXCLUSIVA (JCP / CDB / TESOURO)
                      </span>
                      <span className="text-2xl font-bold text-[#FF6B00]">
                        {formatBRL(metrics.irExclusiveBRL)}
                      </span>
                      <span className="text-[11px] text-zinc-500 block mt-1">
                        Ficha: Rendimentos Sujeitos à Tributação Exclusiva
                      </span>
                    </div>

                    <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5">
                      <span className="text-xs text-zinc-400 block mb-1">
                        RENDIMENTOS NO EXTERIOR (USD → BRL)
                      </span>
                      <span className="text-2xl font-bold text-sky-400">
                        {formatBRL(metrics.irForeignBRL)}
                      </span>
                      <span className="text-[11px] text-zinc-500 block mt-1">
                        Ficha: Bens e Direitos / Rendimentos no Exterior
                      </span>
                    </div>
                  </div>

                  {/* Consolidado Patrimonial & Custo de Aquisição para IRPF */}
                  <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-white">
                          Consolidado Fiscal & Apoio à Declaração
                        </h2>
                        <p className="text-xs text-zinc-400">
                          Custo de aquisição separado entre Brasil e Exterior/Cripto, com dólar de referência em{' '}
                          <strong className="text-zinc-200">R$ {usdRate.toFixed(2).replace('.', ',')}</strong>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => copyIRText('full_ir_report', fullIrReportText)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-bold text-white shadow-lg shadow-[#FF6B00]/20 transition-colors cursor-pointer"
                      >
                        {copiedId === 'full_ir_report' ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Resumo Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar Resumo Completo IRPF</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5">
                        <span className="text-zinc-400 block mb-1">Custo Total (Bens e Direitos)</span>
                        <strong className="text-base font-bold text-white">
                          {formatBRL(totalAssetsCostBRL)}
                        </strong>
                      </div>
                      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5">
                        <span className="text-zinc-400 block mb-1">Custo Brasil (BRL)</span>
                        <strong className="text-base font-bold text-emerald-400">
                          {formatBRL(brCostBRL)}
                        </strong>
                      </div>
                      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5">
                        <span className="text-zinc-400 block mb-1">Custo Exterior & Cripto</span>
                        <strong className="text-base font-bold text-[#FF6B00]">
                          {formatBRL(foreignCostBRL)}
                        </strong>
                      </div>
                      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5">
                        <span className="text-zinc-400 block mb-1">Proventos Recebidos (Base)</span>
                        <strong className="text-base font-bold text-sky-400">
                          {formatBRL(soldOrRealizedDivsBRL)}
                        </strong>
                        <span className="text-[10px] text-zinc-500 block mt-0.5">
                          Var. não realizada: {unrealizedGainBRL >= 0 ? '+' : ''}
                          {formatBRL(unrealizedGainBRL)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tabela Detalhada de Bens e Direitos */}
                  <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl overflow-hidden">
                    <div className="p-5 border-b border-zinc-800">
                      <h3 className="text-base font-semibold text-white">
                        Bens e Direitos — Posição Consolidada
                      </h3>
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
                            <th className="py-3.5 px-4 text-right">Custo Total</th>
                            <th className="py-3.5 px-4">Discriminação Sugerida</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/60 text-sm">
                          {assets.map((asset) => {
                            const costTotal = (Number(asset.qty) || 0) * (Number(asset.avgPrice) || 0);
                            const costInBrl = asset.currency === 'USD' ? costTotal * usdRate : costTotal;
                            const groupCode = getIRGroupLabel(asset.category);
                            const fxNote =
                              asset.currency === 'USD'
                                ? ` Equivalente em BRL (USD ${usdRate.toFixed(2).replace('.', ',')}): ${formatBRL(costInBrl)}.`
                                : '';
                            const descText = `${asset.qty} unidade(s) de ${asset.ticker} - ${asset.name} (${asset.category}), custo de aquisição total de ${formatCurrency(costTotal, asset.currency)}.${fxNote}`;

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
                                  <div>{formatCurrency(costTotal, asset.currency)}</div>
                                  {asset.currency === 'USD' && (
                                    <div className="text-[11px] font-normal text-zinc-400">
                                      {formatBRL(costInBrl)}
                                    </div>
                                  )}
                                </td>
                                <td className="py-3.5 px-4">
                                  <div className="flex items-center justify-between gap-2 bg-[#0F1115] border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300">
                                    <span className="line-clamp-2">{descText}</span>
                                    <button
                                      onClick={() => copyIRText(asset.id, descText)}
                                      className="shrink-0 p-1.5 rounded-md bg-zinc-800 hover:bg-[#FF6B00] text-zinc-200 hover:text-white transition-colors cursor-pointer"
                                      title="Copiar texto para IRPF"
                                    >
                                      {copiedId === asset.id ? (
                                        <Check className="w-3.5 h-3.5" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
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
                </>
              );
            })()}
          </div>
        )}
        {/* TAB 8: PAINEL ADMIN DE CLIENTES (RESTRITO AO ADMINISTRADOR) */}
        {activeTab === 'admin' && isAdminUser && (
          <div className="space-y-6">
            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/30 flex items-center justify-center">
                  <Users className="w-5 h-5 text-[#FF6B00]" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Gestão de Clientes — RendaMeta</h2>
                  <p className="text-xs text-zinc-400">
                    Controle de cadastros, assinantes Pro (Pix Mercado Pago / Kiwify) e contas Gratuitas
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex bg-zinc-900 p-1 rounded-xl border border-zinc-800 text-xs">
                  {[
                    { id: 'all', label: `Todos (${adminUsersList.length})` },
                    { id: 'pro', label: `Pro (${adminUsersList.filter((u) => u.plan === 'pro').length})` },
                    { id: 'free', label: `Gratuito (${adminUsersList.filter((u) => u.plan !== 'pro').length})` }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setAdminFilterPlan(f.id)}
                      className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                        adminFilterPlan === f.id ? 'bg-[#FF6B00] text-white' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={loadAdminUsers}
                  disabled={adminLoadingUsers}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${adminLoadingUsers ? 'animate-spin' : ''}`} />
                  <span>Atualizar</span>
                </button>
              </div>
            </div>

            <div className="bg-[#161920] border border-zinc-800/80 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-400 bg-zinc-900/40">
                      <th className="py-3.5 px-4">Cliente</th>
                      <th className="py-3.5 px-4">Plano</th>
                      <th className="py-3.5 px-4">Origem Pagamento</th>
                      <th className="py-3.5 px-4">Validade</th>
                      <th className="py-3.5 px-4 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 text-sm">
                    {adminUsersList.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="py-10 px-4 text-center text-xs text-zinc-400">
                          {adminLoadingUsers
                            ? 'Carregando base de clientes...'
                            : 'Nenhum cliente encontrado ainda (ou configure SUPABASE_SERVICE_ROLE_KEY na Vercel).'}
                        </td>
                      </tr>
                    ) : (
                      adminUsersList
                        .filter((u) =>
                          adminFilterPlan === 'all'
                            ? true
                            : adminFilterPlan === 'pro'
                            ? u.plan === 'pro'
                            : u.plan !== 'pro'
                        )
                        .map((client) => (
                          <tr key={client.id} className="hover:bg-zinc-800/30">
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-white">{client.full_name || 'Cliente'}</div>
                              <div className="text-xs text-zinc-400">{client.email}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-extrabold uppercase ${
                                  client.plan === 'pro'
                                    ? 'bg-[#FF6B00]/20 text-[#FF6B00] border border-[#FF6B00]/40'
                                    : 'bg-zinc-800 text-zinc-300'
                                }`}
                              >
                                {client.plan === 'pro' ? 'Pro' : 'Gratuito'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-zinc-300">
                              {client.payment_provider || 'Cadastro Gratuito'}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-zinc-400">
                              {client.plan_expires_at
                                ? new Date(client.plan_expires_at).toLocaleDateString('pt-BR')
                                : '—'}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center justify-end gap-1.5 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => handleAdminToggleUserPlan(client.id, 'pro', 150, '5 Meses Mentoria')}
                                  className="px-2.5 py-1 rounded-lg bg-[#FF6B00]/15 hover:bg-[#FF6B00] text-[#FF6B00] hover:text-white border border-[#FF6B00]/40 text-xs font-semibold cursor-pointer whitespace-nowrap"
                                  title="Liberar 150 dias (5 meses) de acesso Pro gratuito para aluno da mentoria"
                                >
                                  5 Meses (Mentoria)
                                </button>
                                {client.plan === 'pro' ? (
                                  <button
                                    type="button"
                                    onClick={() => handleAdminToggleUserPlan(client.id, 'free')}
                                    className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-400 cursor-pointer whitespace-nowrap"
                                  >
                                    Mudar p/ Gratuito
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleAdminToggleUserPlan(client.id, 'pro')}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/30 text-xs font-semibold cursor-pointer whitespace-nowrap"
                                  >
                                    Liberar Pro
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                    )}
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
          <span>RendaMeta — Gestão Inteligente de Patrimônio e Dividendos</span>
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

      {/* MODAL: INTEGRAÇÃO OFICIAL ÁREA DO INVESTIDOR B3 (EXCLUSIVO PRO) */}
      {showB3OfficialModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161920] border border-zinc-800 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/40 flex items-center justify-center">
                  <Building className="w-4 h-4 text-[#FF6B00]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white">Área do Investidor B3</h3>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FF6B00] text-white">
                      Pro
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Integração oficial via API B3 (Posição, Movimentações e Proventos)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowB3OfficialModal(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {b3Connection.status === 'connected' ? (
              <div className="space-y-4">
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Autorização B3 Ativa
                    </span>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-900 text-zinc-300 border border-zinc-700">
                      {b3Connection.environment}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-300 space-y-1">
                    <div>
                      CPF vinculado: <strong className="text-white">{b3Connection.cpfMasked}</strong>
                    </div>
                    <div>
                      Protocolo de consentimento: <strong className="text-zinc-200 font-mono">{b3Connection.consentId}</strong>
                    </div>
                    {b3Connection.lastSyncAt && (
                      <div>
                        Última sincronização: <strong className="text-zinc-200">{b3Connection.lastSyncAt}</strong>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleRevokeB3Official}
                    className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-400 cursor-pointer"
                  >
                    Revogar Autorização B3
                  </button>

                  <button
                    type="button"
                    disabled={isSyncingQuotes}
                    onClick={async () => {
                      await syncB3Quotes();
                      setShowB3OfficialModal(false);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-bold text-white shadow-lg shadow-[#FF6B00]/20 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${isSyncingQuotes ? 'animate-spin' : ''}`} />
                    <span>{isSyncingQuotes ? 'Sincronizando...' : 'Sincronizar Posição & Proventos'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleStartB3OfficialConsent} className="space-y-4">
                <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5 text-xs text-zinc-300 space-y-1.5 leading-relaxed">
                  <p>
                    Conecte sua conta da <strong>Área do Investidor B3</strong> para importar automaticamente sua custódia (Ações, FIIs, ETFs, BDRs, Tesouro Direto) e eventos provisionados.
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    O acesso é somente leitura, protegido por certificado mTLS e consentimento OAuth2 revogável a qualquer momento.
                  </p>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">
                    CPF do Titular na B3
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    placeholder="000.000.000-00"
                    value={b3CpfInput}
                    onChange={(e) => setB3CpfInput(formatCpfMask(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-700 focus:border-[#FF6B00] rounded-xl px-3.5 py-2.5 text-sm font-bold text-white tracking-wider focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowB3OfficialModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={b3IsConnecting}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-bold text-white shadow-lg shadow-[#FF6B00]/20 cursor-pointer disabled:opacity-50"
                  >
                    <Shield className="w-4 h-4" />
                    <span>{b3IsConnecting ? 'Conectando...' : 'Autorizar na B3'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL PRINCIPAL DE ASSINATURA DO PLANO PRO */}
      {showPlanModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#161920] border border-zinc-800/90 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative max-h-[92vh] overflow-y-auto">
            <div className="relative bg-gradient-to-r from-[#FF6B00] to-amber-500 px-6 py-7 text-center text-white">
              <button 
                onClick={() => setShowPlanModal(false)} 
                className="absolute top-4 right-4 text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
              <Zap className="w-11 h-11 text-white fill-current mx-auto mb-2.5" />
              <h2 className="text-2xl font-extrabold tracking-tight font-sans">Liberar Acesso RendaMeta Pro</h2>
              <p className="text-xs text-white/90 mt-1.5 max-w-sm mx-auto leading-relaxed">
                {userProfile?.payment_provider === 'mentoria_5m'
                  ? 'Você está com seus 5 meses gratuitos da mentoria ativos e já pode garantir a renovação anual com 50% OFF (R$ 74,95/ano).'
                  : isPro 
                  ? 'Você já é assinante e conta com todos os recursos desbloqueados!' 
                  : 'Sua jornada inteligente como investidor começa aqui com o plano completo.'}
              </p>
            </div>

            <div className="p-6 space-y-5 bg-[#161920]">
              {(!isPro || userProfile?.payment_provider === 'mentoria_5m') && (
                <div className="flex justify-center">
                  <div className="bg-[#0F1115] p-1 rounded-xl border border-zinc-800 inline-flex items-center">
                    <button
                      onClick={() => setBillingPeriod('monthly')}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        billingPeriod === 'monthly'
                          ? 'bg-[#161920] text-white shadow-sm'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Mensal
                    </button>
                    <button
                      onClick={() => setBillingPeriod('yearly')}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        billingPeriod === 'yearly'
                          ? 'bg-[#FF6B00] text-white shadow-sm'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Anual 
                      <span className="text-[9px] bg-black/30 text-white font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
                        -37%
                      </span>
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase text-zinc-400 tracking-wider">Recursos Inclusos</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="flex items-start gap-2.5 text-zinc-300">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block font-semibold">Ativos Ilimitados</strong>
                      <span className="text-zinc-400">Cadastre quantos ativos quiser na sua carteira.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block font-semibold">Atualização Inteligente</strong>
                      <span className="text-zinc-400">Cotações da B3 e ativos globais sempre atualizadas.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block font-semibold">Visão de Patrimônio</strong>
                      <span className="text-zinc-400">Monitore sua curva histórica de capital vs. valor de mercado.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block font-semibold">Apoio Declaratório (IR)</strong>
                      <span className="text-zinc-400">Textos prontos com discriminação para Bens e Direitos.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block font-semibold">Bola de Neve Completa</strong>
                      <span className="text-zinc-400">Simule o efeito com reinvestimento de proventos até 25 anos.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block font-semibold">Histórico Completo</strong>
                      <span className="text-zinc-400">Filtre seus proventos e patrimônio em qualquer período.</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex flex-col items-center gap-3">
                {(!isPro || userProfile?.payment_provider === 'mentoria_5m') ? (
                  <>
                    {userProfile?.payment_provider === 'mentoria_5m' && (
                      <div className="w-full bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-center text-xs text-emerald-300">
                        <strong>Bônus Mentoria (5 Meses) Ativo</strong> • Renovação Anual com 50% OFF: <strong>R$ 74,95/ano</strong>
                      </div>
                    )}
                    <div className="text-center">
                      {billingPeriod === 'yearly' && userProfile?.payment_provider === 'mentoria_5m' ? (
                        <>
                          <div className="text-xs text-zinc-500 line-through">R$ 149,90/ano</div>
                          <div className="text-3xl font-extrabold text-white">
                            R$ 74,95
                            <span className="text-xs text-zinc-400 font-normal"> / ano</span>
                          </div>
                          <p className="text-[11px] text-emerald-400 mt-1 font-semibold">
                            50% OFF exclusivo da mentoria • Equivale a R$ 6,24/mês
                          </p>
                        </>
                      ) : (
                        <>
                          <div className="text-3xl font-extrabold text-white">
                            {billingPeriod === 'monthly' ? 'R$ 19,90' : 'R$ 149,90'}
                            <span className="text-xs text-zinc-400 font-normal"> / {billingPeriod === 'monthly' ? 'mês' : 'ano'}</span>
                          </div>
                          <p className="text-[11px] text-zinc-400 mt-1">
                            {billingPeriod === 'yearly' ? 'Equivale a apenas R$ 12,49 por mês' : 'Cobrado mensalmente no cartão ou Pix'}
                          </p>
                        </>
                      )}
                    </div>

                    <div className="w-full flex flex-col gap-2.5">
                      {!currentUser && (
                        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-center text-xs text-amber-200">
                          Crie sua conta gratuita primeiro para vincular sua assinatura Pro ao seu e-mail.
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={isGeneratingPix}
                        onClick={handleGenerateMercadoPagoPix}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-amber-500 hover:brightness-110 font-bold text-sm text-white shadow-xl shadow-[#FF6B00]/25 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <QrCode className="w-4 h-4" />
                        {isGeneratingPix
                          ? 'Gerando QR Code Pix...'
                          : `Pagar via Pix Instantâneo (${
                              billingPeriod === 'monthly'
                                ? 'R$ 19,90'
                                : userProfile?.payment_provider === 'mentoria_5m'
                                ? 'R$ 74,95'
                                : 'R$ 149,90'
                            })`}
                      </button>

                      {pixCheckoutData && (
                        <div className="bg-[#0F1115] border border-emerald-500/40 rounded-2xl p-4 text-center space-y-3">
                          <div className="text-xs font-bold text-emerald-400">
                            Escaneie o QR Code Pix (Mercado Pago) — Liberação Automática
                          </div>
                          {pixCheckoutData.qrCodeBase64 && (
                            <img
                              src={`data:image/png;base64,${pixCheckoutData.qrCodeBase64}`}
                              alt="QR Code Pix RendaMeta Pro"
                              className="w-44 h-44 mx-auto rounded-xl bg-white p-2"
                            />
                          )}
                          {pixCheckoutData.qrCode && (
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(pixCheckoutData.qrCode);
                                setPixCopied(true);
                                setTimeout(() => setPixCopied(false), 2500);
                              }}
                              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white cursor-pointer"
                            >
                              {pixCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{pixCopied ? 'Código Pix Copiado!' : 'Copiar Código Pix Copia e Cola'}</span>
                            </button>
                          )}
                          <p className="text-[11px] text-zinc-400">
                            Aguardando confirmação do banco... Assim que pagar, esta tela desbloqueia sozinha.
                          </p>
                        </div>
                      )}

                      <a
                        href={
                          billingPeriod === 'monthly'
                            ? `${KIWIFY_MONTHLY_URL}${currentUser?.email ? `?email=${encodeURIComponent(currentUser.email)}` : ''}`
                            : `${KIWIFY_YEARLY_URL}${currentUser?.email ? `?email=${encodeURIComponent(currentUser.email)}` : ''}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 font-bold text-xs text-zinc-200 transition-colors"
                      >
                        <CreditCard className="w-4 h-4 text-[#FF6B00]" />
                        <span>Assinar no Cartão ou Pix via Kiwify</span>
                        <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                      </a>

                      <button
                        onClick={() => {
                          setPixCheckoutData(null);
                          setShowPlanModal(false);
                        }}
                        className="text-xs text-zinc-500 hover:text-zinc-400 underline py-1 cursor-pointer"
                      >
                        Permanecer na Versão Gratuita
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="w-full space-y-3 text-center">
                    <div className="inline-flex items-center gap-1.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-4 py-1.5 rounded-full text-xs font-extrabold">
                      <CheckCircle2 className="w-4 h-4" />
                      Assinatura Pro Active
                    </div>
                    
                    <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                      Sua conta possui acesso irrestrito. Para simular e testar a experiência do usuário sem o plano pago, você pode revogar o Pro no botão abaixo.
                    </p>

                    <button
                      onClick={() => {
                        setIsPro(false);
                        setShowPlanModal(false);
                        setSyncMessage('Modo gratuito ativado para simulação.');
                        setTimeout(() => setSyncMessage(''), 4000);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-xs font-semibold text-rose-400 cursor-pointer"
                    >
                      Revogar Pro (Voltar para o Grátis)
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-4 text-[10px] text-zinc-500">
                  <span className="flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5" /> Compra segura
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Building className="w-3.5 h-3.5" /> Faturamento oficial
                  </span>
                </div>
              </div>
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
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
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
                    ref={tickerInputRef}
                    required
                    placeholder={isFixedSelectedInModal ? 'Ex: CDB INTER' : 'Ex: BBAS3 / XPML11 / AAPL'}
                    value={newAsset.ticker}
                    onChange={(e) => setNewAsset({ ...newAsset, ticker: e.target.value })}
                    onBlur={() => {
                      const clean = String(newAsset.ticker || '').trim().toUpperCase();
                      if (!clean || isFixedSelectedInModal) return;
                      if (STOCK_CATALOG_BR[clean]) {
                        setNewAsset((prev) => ({
                          ...prev,
                          name: prev.name || STOCK_CATALOG_BR[clean].name,
                          currentPrice: prev.currentPrice || String(STOCK_CATALOG_BR[clean].price),
                          avgPrice: prev.avgPrice || String(STOCK_CATALOG_BR[clean].price)
                        }));
                      }
                    }}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white uppercase focus:outline-none focus:border-[#FF6B00]"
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
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Moeda</label>
                  <select
                    value={newAsset.currency}
                    onChange={(e) => setNewAsset({ ...newAsset, currency: e.target.value })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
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
                    type="text"
                    inputMode="decimal"
                    placeholder="Ex: 10"
                    value={newAsset.qty}
                    onChange={(e) => setNewAsset({ ...newAsset, qty: e.target.value.replace(/[^0-9.,]/g, '') })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    {isFixedSelectedInModal ? 'Valor Aplicado *' : 'Preço Médio *'}
                  </label>
                  <input
                    required
                    type="text"
                    inputMode="decimal"
                    placeholder="Ex: 104,50"
                    value={newAsset.avgPrice}
                    onChange={(e) => setNewAsset({ ...newAsset, avgPrice: e.target.value.replace(/[^0-9.,]/g, '') })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    {isFixedSelectedInModal ? 'Saldo Atual' : 'Cotação Atual'}
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Opcional"
                    value={newAsset.currentPrice}
                    onChange={(e) => setNewAsset({ ...newAsset, currentPrice: e.target.value.replace(/[^0-9.,]/g, '') })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    {isFixedSelectedInModal ? 'Renda/Mês Est.' : 'Provento/Mês'}
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="0,00"
                    value={newAsset.lastDiv}
                    onChange={(e) => setNewAsset({ ...newAsset, lastDiv: e.target.value.replace(/[^0-9.,]/g, '') })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Var. Dia (%)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="0,00"
                    value={newAsset.dailyChangePct}
                    onChange={(e) => setNewAsset({ ...newAsset, dailyChangePct: e.target.value.replace(/[^0-9.,-]/g, '') })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Dia Pagto</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={newAsset.payDay}
                    onChange={(e) => setNewAsset({ ...newAsset, payDay: e.target.value })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              {modalAddedToast && (
                <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs px-3 py-2 rounded-xl font-medium">
                  {modalAddedToast}
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setModalAddedToast('');
                    setShowAddAssetModal(false);
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
                >
                  Fechar
                </button>
                <button
                  type="button"
                  onClick={() => submitNewAsset(true)}
                  className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-[#FF6B00]/50 text-xs font-semibold text-[#FF6B00] cursor-pointer"
                >
                  Salvar e + Outro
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
                  className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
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
                  className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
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

      {/* MODAL: EDITAR ATIVO */}
      {editingAsset && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161920] border border-zinc-800 rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Editar Ativo — {editingAsset.ticker}</h3>
              <button onClick={() => setEditingAsset(null)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedAsset} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Classe do Ativo</label>
                  <select
                    value={editingAsset.category}
                    onChange={(e) => setEditingAsset({ ...editingAsset, category: e.target.value })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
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
                    value={editingAsset.ticker}
                    onChange={(e) => setEditingAsset({ ...editingAsset, ticker: e.target.value })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white uppercase focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Nome / Instituição</label>
                  <input
                    value={editingAsset.name}
                    onChange={(e) => setEditingAsset({ ...editingAsset, name: e.target.value })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Moeda</label>
                  <select
                    value={editingAsset.currency}
                    onChange={(e) => setEditingAsset({ ...editingAsset, currency: e.target.value })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  >
                    <option value="BRL">Real (BRL)</option>
                    <option value="USD">Dólar (USD)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Quantidade *</label>
                  <input
                    required
                    type="number"
                    step="any"
                    value={editingAsset.qty}
                    onChange={(e) => setEditingAsset({ ...editingAsset, qty: e.target.value })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Preço Médio *</label>
                  <input
                    required
                    type="number"
                    step="any"
                    value={editingAsset.avgPrice}
                    onChange={(e) => setEditingAsset({ ...editingAsset, avgPrice: e.target.value })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Cotação Atual</label>
                  <input
                    type="number"
                    step="any"
                    value={editingAsset.currentPrice}
                    onChange={(e) => setEditingAsset({ ...editingAsset, currentPrice: e.target.value })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Provento/Mês</label>
                  <input
                    type="number"
                    step="any"
                    value={editingAsset.lastDiv}
                    onChange={(e) => setEditingAsset({ ...editingAsset, lastDiv: e.target.value })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Var. Dia (%)</label>
                  <input
                    type="number"
                    step="any"
                    value={editingAsset.dailyChangePct}
                    onChange={(e) => setEditingAsset({ ...editingAsset, dailyChangePct: e.target.value })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Dia Pagto</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={editingAsset.payDay}
                    onChange={(e) => setEditingAsset({ ...editingAsset, payDay: e.target.value })}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingAsset(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-semibold text-white cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CADASTRO E LOGIN DE CLIENTES */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#161920] border border-zinc-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/40 flex items-center justify-center">
                  <User className="w-4 h-4 text-[#FF6B00]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {authMode === 'login' ? 'Entrar no RendaMeta' : 'Criar Conta Gratuita'}
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Salve sua carteira na nuvem e gerencie seu plano
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1 bg-[#0F1115] p-1 rounded-xl border border-zinc-800 text-xs">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`py-2 rounded-lg font-bold cursor-pointer ${
                  authMode === 'login' ? 'bg-[#FF6B00] text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Já tenho conta
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setAuthError('');
                }}
                className={`py-2 rounded-lg font-bold cursor-pointer ${
                  authMode === 'signup' ? 'bg-[#FF6B00] text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Criar Conta
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Nome completo</label>
                  <input
                    type="text"
                    required
                    placeholder="Seu nome"
                    value={authFullName}
                    onChange={(e) => setAuthFullName(e.target.value)}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs text-zinc-400 mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  placeholder="seuemail@exemplo.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Senha</label>
                <div className="relative">
                  <input
                    type={showAuthPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Mínimo 6 caracteres"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAuthPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                    title={showAuthPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    aria-label={showAuthPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showAuthPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs px-3 py-2 rounded-xl">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-sm font-bold text-white shadow-lg shadow-[#FF6B00]/20 cursor-pointer disabled:opacity-50"
              >
                {authLoading
                  ? 'Aguarde...'
                  : authMode === 'login'
                  ? 'Entrar na Minha Conta'
                  : 'Cadastrar no Plano Gratuito'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TOUR GUIADO INTERATIVO (SEM ESCURECER O FUNDO PARA MANTER A TELA NÍTIDA) */}
      {showGuidedTour && GUIDED_TOUR_STEPS[guidedTourStep] && (
        <div className="fixed inset-x-0 bottom-0 z-50 pointer-events-none flex justify-center p-3 sm:p-5">
          <div className="pointer-events-auto bg-[#161920]/98 border-2 border-[#FF6B00] rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-[0_12px_40px_rgba(0,0,0,0.85)] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/30">
                {GUIDED_TOUR_STEPS[guidedTourStep].badge}
              </span>
              <button
                type="button"
                onClick={closeGuidedTour}
                className="text-zinc-400 hover:text-white p-1 cursor-pointer"
                title="Fechar tutorial"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {GUIDED_TOUR_STEPS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goToGuidedTourStep(i)}
                  className={`h-1.5 flex-1 rounded-full transition-all cursor-pointer ${
                    i === guidedTourStep
                      ? 'bg-[#FF6B00]'
                      : i < guidedTourStep
                      ? 'bg-emerald-500/70'
                      : 'bg-zinc-800'
                  }`}
                  aria-label={`Ir para passo ${i + 1}`}
                />
              ))}
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-extrabold text-white">
                {GUIDED_TOUR_STEPS[guidedTourStep].title}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {GUIDED_TOUR_STEPS[guidedTourStep].description}
              </p>
              <div className="bg-[#0F1115] border border-zinc-800 rounded-xl p-3 text-xs text-zinc-300">
                <strong className="text-[#FF6B00]">Dica: </strong>
                {GUIDED_TOUR_STEPS[guidedTourStep].tip}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={closeGuidedTour}
                className="text-xs text-zinc-400 hover:text-zinc-200 underline cursor-pointer"
              >
                Pular tour
              </button>

              <div className="flex items-center gap-2">
                {guidedTourStep > 0 && (
                  <button
                    type="button"
                    onClick={() => goToGuidedTourStep(guidedTourStep - 1)}
                    className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
                  >
                    Anterior
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => goToGuidedTourStep(guidedTourStep + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-bold text-white shadow-lg shadow-[#FF6B00]/25 cursor-pointer"
                >
                  <span>
                    {guidedTourStep === GUIDED_TOUR_STEPS.length - 1 ? 'Concluir Tour' : 'Próximo'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CONFIGURAÇÕES DA CONTA & VALIDADE DO PLANO PRO */}
      {showAccountModal && currentUser && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#161920] border border-zinc-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/40 flex items-center justify-center">
                  <Settings className="w-5 h-5 text-[#FF6B00]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Configurações da Conta</h3>
                  <p className="text-[11px] text-zinc-400">
                    Perfil, segurança e validade da sua assinatura
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAccountModal(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* BLOCO DE STATUS E VALIDADE DO PLANO */}
            <div
              className={`rounded-2xl p-4 border space-y-3 ${
                isPro
                  ? 'bg-gradient-to-br from-[#FF6B00]/15 to-zinc-900 border-[#FF6B00]/40'
                  : 'bg-zinc-900/90 border-zinc-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                    Plano Atual
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-base font-extrabold text-white">
                      {isPro
                        ? proExpirationInfo?.isAnnual
                          ? 'RendaMeta Pro — Plano Anual'
                          : 'RendaMeta Pro'
                        : 'RendaMeta Gratuito'}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        isPro
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      {isPro ? 'Ativo' : 'Free'}
                    </span>
                  </div>
                </div>

                {!isPro && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccountModal(false);
                      setShowPlanModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-bold text-white cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>Assinar Pro</span>
                  </button>
                )}
              </div>

              {isPro ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-zinc-800/80 text-xs">
                  <div className="bg-zinc-950/70 rounded-xl p-3 border border-zinc-800/80">
                    <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                      <CalendarClock className="w-3.5 h-3.5 text-[#FF6B00]" />
                      Vencimento do Plano
                    </span>
                    <strong className="text-sm text-white block mt-0.5">
                      {proExpirationInfo?.formattedDate}
                    </strong>
                  </div>

                  <div className="bg-zinc-950/70 rounded-xl p-3 border border-zinc-800/80">
                    <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" />
                      Tempo Restante
                    </span>
                    <strong
                      className={`text-sm block mt-0.5 ${
                        proExpirationInfo?.daysRemaining !== null && proExpirationInfo.daysRemaining <= 15
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {proExpirationInfo?.daysRemaining !== null
                        ? `${proExpirationInfo.daysRemaining} ${
                            proExpirationInfo.daysRemaining === 1 ? 'dia restante' : 'dias restantes'
                          }`
                        : `Via ${proExpirationInfo?.providerLabel}`}
                    </strong>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-400">
                  Você está usando o plano gratuito (limite de até 6 ativos). Faça upgrade para o{' '}
                  <strong className="text-white">Plano Anual Pro</strong> para desbloquear todas as ferramentas por 12 meses.
                </p>
              )}
            </div>

            {/* ALTERAR MEUS DADOS: NOME E TELEFONE */}
            <form onSubmit={handleSaveAccountProfile} className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Alterar Meus Dados
                </h4>
                <span className="text-[11px] text-zinc-500">{currentUser.email}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Nome completo</label>
                  <input
                    type="text"
                    required
                    placeholder="Seu nome"
                    value={accountNameDraft}
                    onChange={(e) => setAccountNameDraft(e.target.value)}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Telefone / WhatsApp</label>
                  <input
                    type="tel"
                    placeholder="(00) 90000-0000"
                    value={accountPhoneDraft}
                    onChange={(e) => setAccountPhoneDraft(e.target.value)}
                    className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={accountSaving}
                  className="px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                >
                  {accountSaving ? 'Salvando...' : 'Salvar Nome e Telefone'}
                </button>
              </div>
            </form>

            {/* ALTERAR SENHA */}
            <form onSubmit={handleChangePasswordDirect} className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-[#FF6B00]" />
                  Alterar Senha
                </h4>
                <button
                  type="button"
                  onClick={handleRequestPasswordReset}
                  className="text-[11px] text-zinc-400 hover:text-[#FF6B00] underline cursor-pointer"
                >
                  {passwordResetSent ? 'Link enviado p/ e-mail' : 'Enviar link por e-mail'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Nova senha</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      minLength={6}
                      required
                      placeholder="Mínimo 6 caracteres"
                      value={newPasswordDraft}
                      onChange={(e) => setNewPasswordDraft(e.target.value)}
                      className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl pl-3.5 pr-10 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                      title={showNewPassword ? 'Ocultar nova senha' : 'Mostrar nova senha'}
                      aria-label={showNewPassword ? 'Ocultar nova senha' : 'Mostrar nova senha'}
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Confirmar nova senha</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      minLength={6}
                      required
                      placeholder="Repita a nova senha"
                      value={confirmPasswordDraft}
                      onChange={(e) => setConfirmPasswordDraft(e.target.value)}
                      className="w-full bg-[#0F1115] border border-zinc-700 rounded-xl pl-3.5 pr-10 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                      title={showConfirmPassword ? 'Ocultar confirmação de senha' : 'Mostrar confirmação de senha'}
                      aria-label={showConfirmPassword ? 'Ocultar confirmação de senha' : 'Mostrar confirmação de senha'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-[#FF6B00] border border-zinc-700 hover:border-transparent text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  {passwordSaving ? 'Alterando...' : 'Atualizar Senha'}
                </button>
              </div>
            </form>

            {/* SAIR DA CONTA */}
            <div className="pt-2 border-t border-zinc-800 flex items-center justify-end">
              <button
                type="button"
                onClick={handleSignOutClient}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-400 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair da Conta</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </AppErrorBoundary>
  );
}

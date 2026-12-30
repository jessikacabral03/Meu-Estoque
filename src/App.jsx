import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Home,
  Package,
  ShoppingCart,
  Plus,
  Search,
  AlertTriangle,
  Calendar,
  Minus,
  Edit2,
  Trash2,
  CheckCircle2,
  Circle,
  X,
  Refrigerator,
  Snowflake,
  Sparkles,
  Bath,
  UtensilsCrossed,
  Clock,
  ArrowRight,
  Check,
  RotateCcw,
  ShoppingBag,
  ChefHat,
  Archive,
  PackageOpen,
  Briefcase,
  Sofa,
  Bed,
  Car,
  Wrench,
  Flower2,
  MapPin,
  Cloud,
  RefreshCw,
  Copy,
  Download,
  Upload,
  Link2,
  FolderOpen
} from 'lucide-react';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Clipboard } from '@capacitor/clipboard';

// --- CONFIGURAÇÕES E CONSTANTES ---
const STORAGE_KEY = 'estoque_domestico_v6';
const CATEGORIES_STORAGE_KEY = 'estoque_domestico_locais_v1';
const MANUAL_SHOPPING_KEY = 'estoque_domestico_lista_manual_v1';
const SYNC_URL_KEY = 'estoque_domestico_sync_url_v1';
const HISTORY_KEY = 'estoque_domestico_historico_v1';
const DRIVE_FOLDER_LINK = /https:\/\/drive\.google\.com\/\S*folders\/[\w-]+\S*/;

const ICON_MAP = {
  UtensilsCrossed,
  ChefHat,
  Refrigerator,
  Snowflake,
  Archive,
  Sparkles,
  Bath,
  Briefcase,
  Sofa,
  Bed,
  Car,
  Wrench,
  Flower2,
  MapPin,
};

const COLOR_OPTIONS = [
  { id: 'teal', label: 'Verde-azulado', color: 'text-teal-700', bg: 'bg-teal-100', border: 'border-teal-200', badge: 'bg-teal-50 text-teal-800', swatch: 'bg-teal-600' },
  { id: 'amber', label: 'Âmbar', color: 'text-amber-700', bg: 'bg-amber-100', border: 'border-amber-200', badge: 'bg-amber-50 text-amber-800', swatch: 'bg-amber-500' },
  { id: 'sky', label: 'Azul', color: 'text-sky-700', bg: 'bg-sky-100', border: 'border-sky-200', badge: 'bg-sky-50 text-sky-800', swatch: 'bg-sky-500' },
  { id: 'indigo', label: 'Índigo', color: 'text-indigo-700', bg: 'bg-indigo-100', border: 'border-indigo-200', badge: 'bg-indigo-50 text-indigo-800', swatch: 'bg-indigo-500' },
  { id: 'rose', label: 'Rosa', color: 'text-rose-700', bg: 'bg-rose-100', border: 'border-rose-200', badge: 'bg-rose-50 text-rose-800', swatch: 'bg-rose-500' },
  { id: 'purple', label: 'Roxo', color: 'text-purple-700', bg: 'bg-purple-100', border: 'border-purple-200', badge: 'bg-purple-50 text-purple-800', swatch: 'bg-purple-500' },
  { id: 'emerald', label: 'Esmeralda', color: 'text-emerald-700', bg: 'bg-emerald-100', border: 'border-emerald-200', badge: 'bg-emerald-50 text-emerald-800', swatch: 'bg-emerald-500' },
  { id: 'slate', label: 'Cinza', color: 'text-slate-700', bg: 'bg-slate-200', border: 'border-slate-300', badge: 'bg-slate-100 text-slate-800', swatch: 'bg-slate-600' },
];

const INITIAL_CATEGORIES = [
  { id: 'armarios', label: 'Armários / Despensa', shortLabel: 'Despensa', iconKey: 'UtensilsCrossed', color: 'text-amber-700', bg: 'bg-amber-100', border: 'border-amber-200', badge: 'bg-amber-50 text-amber-800' },
  { id: 'armario_cozinha', label: 'Armário da Cozinha', shortLabel: 'Cozinha', iconKey: 'ChefHat', color: 'text-orange-700', bg: 'bg-orange-100', border: 'border-orange-200', badge: 'bg-orange-50 text-orange-800' },
  { id: 'geladeira', label: 'Geladeira', shortLabel: 'Geladeira', iconKey: 'Refrigerator', color: 'text-sky-700', bg: 'bg-sky-100', border: 'border-sky-200', badge: 'bg-sky-50 text-sky-800' },
  { id: 'freezer', label: 'Freezer', shortLabel: 'Freezer', iconKey: 'Snowflake', color: 'text-indigo-700', bg: 'bg-indigo-100', border: 'border-indigo-200', badge: 'bg-indigo-50 text-indigo-800' },
  { id: 'freezer_horizontal', label: 'Freezer Horizontal', shortLabel: 'F. Horizontal', iconKey: 'Archive', color: 'text-cyan-700', bg: 'bg-cyan-100', border: 'border-cyan-200', badge: 'bg-cyan-50 text-cyan-800' },
  { id: 'limpeza', label: 'Armário de Limpeza', shortLabel: 'Limpeza', iconKey: 'Sparkles', color: 'text-emerald-700', bg: 'bg-emerald-100', border: 'border-emerald-200', badge: 'bg-emerald-50 text-emerald-800' },
  { id: 'banheiro', label: 'Banheiro', shortLabel: 'Banheiro', iconKey: 'Bath', color: 'text-purple-700', bg: 'bg-purple-100', border: 'border-purple-200', badge: 'bg-purple-50 text-purple-800' },
];

const getCategoryIcon = (cat) => ICON_MAP[cat?.iconKey] || MapPin;

const UNITS = ['un', 'kg', 'g', 'L', 'ml', 'pct', 'cx', 'rolo', 'frasco', 'lata'];

// Função auxiliar para gerar datas relativas ao dia de hoje (YYYY-MM-DD)
const toLocalISO = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const getRelativeDate = (daysOffset) => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return toLocalISO(date);
};

const round2 = (n) => Math.round(n * 100) / 100;

// Soma ou retira quantidade dos lotes. Na retirada: primeiro os abertos, depois o que vence antes.
const adjustBatches = (batches, delta) => {
  const list = batches.map((b) => ({ ...b, quantity: Number(b.quantity) }));
  if (delta > 0) {
    const target = [...list].reverse().find((b) => !b.isOpened);
    if (target) target.quantity = round2(target.quantity + delta);
    else list.push({ id: `${Date.now()}`, quantity: round2(delta), expiryDate: '', isOpened: false, openedExpirationDate: '' });
    return list;
  }
  let remaining = -delta;
  const order = [...list].sort(
    (a, b) => Number(b.isOpened) - Number(a.isOpened) || (a.expiryDate || '9999').localeCompare(b.expiryDate || '9999')
  );
  for (const batch of order) {
    const used = Math.min(batch.quantity, remaining);
    batch.quantity = round2(batch.quantity - used);
    remaining = round2(remaining - used);
    if (remaining <= 0) break;
  }
  return list.filter((b) => b.quantity > 0);
};

// Dados iniciais de exemplo para teste imediato
const INITIAL_ITEMS = [
  // Armários / Despensa
  { id: '1', name: 'Arroz Branco Tipo 1', category: 'armarios', quantity: 2, minQuantity: 2, unit: 'pct', expiryDate: getRelativeDate(180), hasOpenedPackage: true, openedExpirationDate: getRelativeDate(30) },
  { id: '2', name: 'Feijão Carioca', category: 'armarios', quantity: 1, minQuantity: 2, unit: 'pct', expiryDate: getRelativeDate(120), hasOpenedPackage: false, openedExpirationDate: '' },
  { id: '4', name: 'Café Torrado e Moído', category: 'armarios', quantity: 0, minQuantity: 1, unit: 'pct', expiryDate: getRelativeDate(90), hasOpenedPackage: false, openedExpirationDate: '' },
  // Armário da Cozinha
  { id: '3', name: 'Azeite de Oliva Extra Virgem', category: 'armario_cozinha', quantity: 1, minQuantity: 1, unit: 'frasco', expiryDate: getRelativeDate(250), hasOpenedPackage: true, openedExpirationDate: getRelativeDate(60) },
  { id: '18', name: 'Temperos Secos (Orégano/Páprica)', category: 'armario_cozinha', quantity: 2, minQuantity: 3, unit: 'frasco', expiryDate: getRelativeDate(200), hasOpenedPackage: false, openedExpirationDate: '' },
  { id: '19', name: 'Molho de Tomate Tradicional', category: 'armario_cozinha', quantity: 3, minQuantity: 2, unit: 'lata', expiryDate: getRelativeDate(150), hasOpenedPackage: true, openedExpirationDate: getRelativeDate(2) },
  // Geladeira
  { id: '5', name: 'Leite Integral', category: 'geladeira', quantity: 2, minQuantity: 3, unit: 'L', expiryDate: getRelativeDate(4), hasOpenedPackage: true, openedExpirationDate: getRelativeDate(1) },
  { id: '6', name: 'Ovos Brancos', category: 'geladeira', quantity: 12, minQuantity: 6, unit: 'un', expiryDate: getRelativeDate(14), hasOpenedPackage: false, openedExpirationDate: '' },
  { id: '7', name: 'Iogurte Natural', category: 'geladeira', quantity: 1, minQuantity: 2, unit: 'un', expiryDate: getRelativeDate(2), hasOpenedPackage: true, openedExpirationDate: getRelativeDate(-1) },
  { id: '8', name: 'Manteiga com Sal', category: 'geladeira', quantity: 1, minQuantity: 1, unit: 'un', expiryDate: getRelativeDate(40), hasOpenedPackage: true, openedExpirationDate: getRelativeDate(15) },
  // Freezer
  { id: '9', name: 'Peito de Frango', category: 'freezer', quantity: 1.5, minQuantity: 1, unit: 'kg', expiryDate: getRelativeDate(60), hasOpenedPackage: false, openedExpirationDate: '' },
  // Freezer Horizontal
  { id: '10', name: 'Carne Moída Congelada (Patinho)', category: 'freezer_horizontal', quantity: 0.5, minQuantity: 1, unit: 'kg', expiryDate: getRelativeDate(45), hasOpenedPackage: false, openedExpirationDate: '' },
  { id: '11', name: 'Pão de Queijo Congelado', category: 'freezer_horizontal', quantity: 1, minQuantity: 1, unit: 'pct', expiryDate: getRelativeDate(90), hasOpenedPackage: true, openedExpirationDate: getRelativeDate(20) },
  { id: '20', name: 'Legumes Branqueados (Brócolis/Cenoura)', category: 'freezer_horizontal', quantity: 2, minQuantity: 1, unit: 'pct', expiryDate: getRelativeDate(75), hasOpenedPackage: false, openedExpirationDate: '' },
  // Limpeza
  { id: '12', name: 'Detergente Líquido', category: 'limpeza', quantity: 1, minQuantity: 2, unit: 'frasco', expiryDate: getRelativeDate(365), hasOpenedPackage: false, openedExpirationDate: '' },
  { id: '13', name: 'Sabão em Pó', category: 'limpeza', quantity: 1, minQuantity: 1, unit: 'cx', expiryDate: getRelativeDate(400), hasOpenedPackage: false, openedExpirationDate: '' },
  { id: '14', name: 'Água Sanitária', category: 'limpeza', quantity: 0, minQuantity: 1, unit: 'L', expiryDate: getRelativeDate(180), hasOpenedPackage: false, openedExpirationDate: '' },
  // Banheiro
  { id: '15', name: 'Papel Higiênico', category: 'banheiro', quantity: 4, minQuantity: 6, unit: 'rolo', expiryDate: '', hasOpenedPackage: false, openedExpirationDate: '' },
  { id: '16', name: 'Pasta de Dente', category: 'banheiro', quantity: 2, minQuantity: 1, unit: 'un', expiryDate: getRelativeDate(300), hasOpenedPackage: false, openedExpirationDate: '' },
  { id: '17', name: 'Sabonete em Barra', category: 'banheiro', quantity: 3, minQuantity: 3, unit: 'un', expiryDate: getRelativeDate(500), hasOpenedPackage: false, openedExpirationDate: '' },
];

// --- FUNÇÕES UTILITÁRIAS ---
const getDaysUntilExpiry = (dateStr) => {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [year, month, day] = dateStr.split('-').map(Number);
  const expiry = new Date(year, month - 1, day);
  const diffTime = expiry - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const formatDateBR = (dateStr) => {
  if (!dateStr) return 'Sem validade';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
};

const getOpenedPackageStatus = (openedExpirationDate) => {
  const days = getDaysUntilExpiry(openedExpirationDate);
  if (days === null) {
    return { label: 'Sem data', badgeClass: 'bg-sky-50 text-sky-700 border-sky-200', textClass: 'text-sky-700', days: null };
  }
  if (days < 0) {
    return { label: 'Vencido', badgeClass: 'bg-rose-100 text-rose-800 border-rose-200', textClass: 'text-rose-700', days };
  }
  if (days <= 3) {
    return { label: days === 0 ? 'Vence hoje' : `Vence em ${days}d`, badgeClass: 'bg-amber-100 text-amber-800 border-amber-200', textClass: 'text-amber-700', days };
  }
  return { label: `Em ${days}d`, badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200', textClass: 'text-emerald-700', days };
};

// Locais onde o produto está: cada lote pode ter o seu (sem isso, vale o local do produto).
const placesOf = (item) =>
  item.batches?.length ? [...new Set(item.batches.map((b) => b.category || item.category))] : [item.category];

// --- CONTEÚDO DAS EMBALAGENS ---
const MEASURES = { g: ['peso', 1], kg: ['peso', 1000], ml: ['volume', 1], L: ['volume', 1000] };
const LEVEL_FRACTION = { menos: 0.25, metade: 0.5, mais: 0.75 };
const round3 = (n) => Math.round(n * 1000) / 1000;

const formatAmount = (value, unit) => {
  let v = value;
  let u = unit;
  if ((u === 'L' || u === 'kg') && v > 0 && v < 1) {
    v *= 1000;
    u = u === 'L' ? 'ml' : 'g';
  }
  return `${round3(v).toLocaleString('pt-BR', { maximumFractionDigits: 3 })} ${u}`;
};

// Quanto da quantidade do item corresponde a UMA embalagem
const packAmount = (item, batch) => {
  const measure = MEASURES[item.unit];
  if (!measure) return 1;
  const size = MEASURES[item.packUnit];
  if (Number(item.packSize) > 0 && size && size[0] === measure[0]) {
    return round3((Number(item.packSize) * size[1]) / measure[1]);
  }
  // sem o conteúdo informado: 1 kg / 1 L; em g e ml o lote inteiro é uma embalagem
  return measure[1] === 1000 ? 1 : Number(batch.quantity) || 1;
};

const packsIn = (item, batch) => Math.max(1, Math.ceil(round3(Number(batch.quantity) / packAmount(item, batch))));

// O que resta de verdade no lote, descontando o que já saiu das embalagens abertas
const batchRemaining = (item, batch) => {
  const size = packAmount(item, batch);
  let unassigned = Number(batch.quantity);
  let used = 0;
  openLevelsOf(batch).forEach((level) => {
    const content = Math.min(size, unassigned);
    unassigned -= content;
    used += content * (1 - (LEVEL_FRACTION[level] ?? 1));
  });
  return round3(Number(batch.quantity) - used);
};

const remainingOf = (item) =>
  item.batches?.length
    ? round3(item.batches.reduce((sum, b) => sum + batchRemaining(item, b), 0))
    : Number(item.quantity);

// "2,5 frasco (2,5 L)" quando o conteúdo de cada frasco é conhecido
const describeAmount = (item, value) => {
  const base = formatAmount(value, item.unit);
  if (MEASURES[item.unit] || !(Number(item.packSize) > 0)) return base;
  return `${base} (${formatAmount(value * Number(item.packSize), item.packUnit || 'ml')})`;
};

function PackSizeField({ unit, size, sizeUnit, onChange }) {
  const measure = MEASURES[unit];
  const options = Object.keys(MEASURES).filter((u) => !measure || MEASURES[u][0] === measure[0]);
  const current = options.includes(sizeUnit) ? sizeUnit : measure ? unit : 'ml';
  return (
    <div>
      <p className="text-xs font-bold text-slate-600 mb-1">Conteúdo de cada embalagem (opcional)</p>
      <div className="flex gap-2">
        <input
          type="number"
          step="any"
          min="0"
          value={size ?? ''}
          onChange={(e) => onChange(e.target.value, current)}
          placeholder="Ex: 1"
          aria-label="Conteúdo de cada embalagem"
          className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
        />
        <select
          value={current}
          onChange={(e) => onChange(size ?? '', e.target.value)}
          aria-label="Unidade do conteúdo"
          className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
        >
          {options.map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

// --- PACOTES ABERTOS ---
// Cada posição de openLevels é uma embalagem aberta do lote, com o seu nível.
const OPEN_LEVELS = [
  { id: 'menos', label: 'Menos da metade' },
  { id: 'metade', label: 'Metade' },
  { id: 'mais', label: 'Mais da metade' },
];

const openLevelsOf = (batch) => (batch.isOpened ? (batch.openLevels?.length ? batch.openLevels : ['']) : []);

const openSummary = (item) => {
  const batches = item.batches?.length ? item.batches : [{ ...item, isOpened: item.hasOpenedPackage }];
  const opened = batches.filter((b) => b.isOpened);
  if (!opened.length) return null;
  const levels = opened.flatMap(openLevelsOf);
  const showContent = MEASURES[item.unit] || Number(item.packSize) > 0;
  const names = opened.flatMap((b) =>
    openLevelsOf(b).map((id, i) => {
      const label = OPEN_LEVELS.find((l) => l.id === id)?.label.toLowerCase();
      if (!label || !showContent) return label;
      const size = packAmount(item, b);
      const content = Math.min(size, Number(b.quantity) - i * size);
      return `${label}: ${describeAmount(item, content * LEVEL_FRACTION[id])}`;
    })
  ).filter(Boolean);
  const openedAt = opened.map((b) => b.openedAt).filter(Boolean).sort()[0];
  return [
    `${levels.length} ${levels.length === 1 ? 'aberto' : 'abertos'}`,
    names.join(', '),
    openedAt ? `aberto em ${formatDateBR(openedAt)}` : '',
  ].filter(Boolean).join(' • ');
};

const SORT_OPTIONS = [
  { id: 'local', label: 'Local' },
  { id: 'nome', label: 'A–Z' },
  { id: 'validade', label: 'Vencimento' },
];

// Recorte do produto em um local: só os lotes que estão lá.
const atPlace = (item, placeId) => {
  if (!item.batches?.length || !item.batches.some((b) => (b.category || item.category) === placeId)) return item;
  const batches = item.batches.filter((b) => (b.category || item.category) === placeId);
  return {
    ...item,
    batches,
    quantity: Math.round(batches.reduce((sum, b) => sum + Number(b.quantity), 0) * 100) / 100,
  };
};

// --- HISTÓRICO (voltar um passo) ---
const describeChange = (before, after) => {
  const parts = [];
  const byId = (list) => new Map(list.map((x) => [x.id, x]));
  const oldItems = byId(before.items);
  const newItems = byId(after.items);
  const oldCats = byId(before.categories);
  const newCats = byId(after.categories);
  const placeNames = (item, cats) => placesOf(item).map((id) => cats.get(id)?.label || id).sort().join(', ');

  after.categories.forEach((c) => !oldCats.has(c.id) && parts.push(`Local "${c.label}" criado`));
  before.categories.forEach((c) => !newCats.has(c.id) && parts.push(`Local "${c.label}" excluído`));
  after.items.forEach((item) => {
    const old = oldItems.get(item.id);
    if (!old) return parts.push(`"${item.name}" adicionado`);
    if (JSON.stringify(old) === JSON.stringify(item)) return;
    const changes = [];
    if (Number(old.quantity) !== Number(item.quantity)) changes.push(`quantidade de ${old.quantity} para ${item.quantity} ${item.unit}`);
    const from = placeNames(old, oldCats);
    const to = placeNames(item, newCats);
    if (from !== to) changes.push(`local de ${from} para ${to}`);
    parts.push(`"${item.name}": ${changes.join('; ') || 'dados alterados'}`);
  });
  before.items.forEach((item) => !newItems.has(item.id) && parts.push(`"${item.name}" excluído`));

  const wasListed = new Set(before.manualShoppingIds);
  const isListed = new Set(after.manualShoppingIds);
  after.manualShoppingIds.forEach((id) => !wasListed.has(id) && parts.push(`"${newItems.get(id)?.name}" colocado na lista de compras`));
  before.manualShoppingIds.forEach((id) => !isListed.has(id) && parts.push(`"${oldItems.get(id)?.name}" retirado da lista de compras`));

  if (!parts.length) return null;
  return parts.length > 3 ? `${parts.slice(0, 3).join('. ')} e mais ${parts.length - 3} alterações` : parts.join('. ');
};

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Registra só o que mudou, para poder desfazer uma ação sem mexer nas outras
const diffById = (before, after) => {
  const olds = new Map(before.map((x) => [x.id, x]));
  const news = new Map(after.map((x) => [x.id, x]));
  return [...new Set([...olds.keys(), ...news.keys()])]
    .filter((id) => !same(olds.get(id), news.get(id)))
    .map((id) => ({ id, before: olds.get(id) || null, after: news.get(id) || null, index: before.findIndex((x) => x.id === id) }));
};

const makeEntry = (before, after, text, id) => ({
  id,
  text,
  items: diffById(before.items, after.items),
  categories: diffById(before.categories, after.categories),
  listed: after.manualShoppingIds.filter((x) => !before.manualShoppingIds.includes(x)),
  unlisted: before.manualShoppingIds.filter((x) => !after.manualShoppingIds.includes(x)),
});

// Volta cada campo que a ação mudou; o que foi mudado depois é preservado.
// Quantidades alteradas depois recebem só a diferença da ação desfeita.
const revertFields = (current, before, after) => {
  const result = { ...current };
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (key === 'batches' || same(before[key], after[key])) continue;
    if (same(current[key], after[key])) result[key] = before[key];
    else if (key === 'quantity') {
      result[key] = Math.max(0, Math.round((Number(current[key]) - (Number(after[key]) - Number(before[key]))) * 1000) / 1000);
    }
  }
  return result;
};

const revertBatches = (current, before, after) => {
  const find = (list, id) => list.find((b) => b.id === id);
  const result = [];
  current.forEach((batch) => {
    const old = find(before, batch.id);
    const changed = find(after, batch.id);
    if (!changed) result.push(batch);
    else if (old) result.push(revertFields(batch, old, changed));
    else {
      // lote criado pela ação: sai, a não ser que tenha recebido mais unidades depois
      const extra = Math.round((Number(batch.quantity) - Number(changed.quantity)) * 1000) / 1000;
      if (extra > 0) result.push({ ...batch, quantity: extra });
    }
  });
  before.forEach((old) => {
    if (find(current, old.id)) return;
    const changed = find(after, old.id);
    // lote que a ação removeu (ou que ela reduziu e depois acabou)
    if (!changed) result.push(old);
    else if (Number(old.quantity) > Number(changed.quantity)) {
      result.push({ ...old, quantity: Math.round((old.quantity - changed.quantity) * 1000) / 1000 });
    }
  });
  return result;
};

const loadHistory = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    if (!saved.some((e) => e.state)) return saved;
    // converte o histórico da versão anterior
    const now = {
      items: JSON.parse(localStorage.getItem(STORAGE_KEY)),
      categories: JSON.parse(localStorage.getItem(CATEGORIES_STORAGE_KEY)),
      manualShoppingIds: JSON.parse(localStorage.getItem(MANUAL_SHOPPING_KEY)) || [],
    };
    return saved.map((e, i) => makeEntry(e.state, saved[i + 1]?.state || now, e.text, `antigo-${i}`));
  } catch {
    return [];
  }
};

const sortItems = (list, keys, getCategoryMeta) => {
  const placeName = (item) => placesOf(item).map((id) => getCategoryMeta(id).label).sort()[0];
  const compare = {
    local: (a, b) => placeName(a).localeCompare(placeName(b), 'pt-BR'),
    nome: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
    validade: (a, b) => (a.expiryDate || '9999').localeCompare(b.expiryDate || '9999'),
  };
  return [...list].sort((a, b) => {
    for (const key of keys) {
      const result = compare[key](a, b);
      if (result) return result;
    }
    return 0;
  });
};

function SortChips({ keys, onChange }) {
  return (
    <div>
      <p className="text-xs font-bold text-slate-600 mb-1.5">Ordenar por (toque na ordem de prioridade)</p>
      <div className="flex flex-wrap gap-2">
        {SORT_OPTIONS.map((o) => {
          const position = keys.indexOf(o.id);
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => onChange(position >= 0 ? keys.filter((k) => k !== o.id) : [...keys, o.id])}
              aria-pressed={position >= 0}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold border ${
                position >= 0 ? 'bg-teal-700 text-white border-teal-700' : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {position >= 0 ? `${position + 1}º ` : ''}{o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// --- GOOGLE DRIVE ---
// No app instalado, o CapacitorHttp faz o pedido pelo Android, sem o bloqueio de CORS do navegador.
const httpGetText = async (url) => {
  const res = await CapacitorHttp.get({ url, responseType: 'text' });
  if (res.status === 401 || res.status === 403) throw new Error('Sem permissão: confira o compartilhamento no Drive.');
  if (res.status === 404) throw new Error('Arquivo ou pasta não encontrado.');
  if (res.status >= 400) throw new Error(`O link respondeu com erro ${res.status}.`);
  return typeof res.data === 'string' ? res.data : JSON.stringify(res.data);
};

const driveDownloadUrl = (id) =>
  `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t&t=${Date.now()}`;

// Em uma pasta pública, escolhe o .json com o nome mais recente (o nome traz data e hora).
const findLatestInFolder = async (folderId) => {
  const html = await httpGetText(`https://drive.google.com/embeddedfolderview?id=${folderId}&t=${Date.now()}`);
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const files = Array.from(doc.querySelectorAll('.flip-entry'))
    .map((el) => ({
      id: el.id.replace('entry-', ''),
      name: el.querySelector('.flip-entry-title')?.textContent.trim() || '',
    }))
    .filter((f) => /\.json$/i.test(f.name));
  const ours = files.filter((f) => f.name.startsWith('estoque-domestico'));
  const base = (f) => f.name.replace(/\.json$/i, '');
  const latest = (ours.length ? ours : files).sort((a, b) => base(b).localeCompare(base(a)))[0];
  if (!latest) throw new Error('Nenhum .json visível na pasta. Ela está pública?');
  return latest;
};

const resolveSyncUrl = async (link) => {
  const folder = link.match(/drive\.google\.com\/.*folders\/([\w-]+)/);
  if (folder) return driveDownloadUrl((await findLatestInFolder(folder[1])).id);
  const file = link.match(/drive\.google\.com\/(?:file\/d\/|.*[?&]id=)([\w-]+)/);
  if (file) return driveDownloadUrl(file[1]);
  return `${link}${link.includes('?') ? '&' : '?'}t=${Date.now()}`;
};

// --- COMPONENTE PRINCIPAL ---
export default function App() {
  // Locais da casa com persistência em localStorage
  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem(CATEGORIES_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (error) {
      console.error('Erro ao carregar locais do localStorage:', error);
    }
    return INITIAL_CATEGORIES;
  });

  const getCategoryMeta = (id) =>
    categories.find((c) => c.id === id) || categories[0] || INITIAL_CATEGORIES[0];

  // Estado principal com persistência em localStorage
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (error) {
      console.error('Erro ao carregar estoque do localStorage:', error);
    }
    return INITIAL_ITEMS;
  });

  // Navegação e UI
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'stock' | 'shopping'
  const [selectedCategory, setSelectedCategory] = useState('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [toast, setToast] = useState(null);

  // Estado do formulário do modal
  const [formData, setFormData] = useState({
    name: '',
    category: 'armarios',
    quantity: 1,
    minQuantity: 1,
    unit: 'un',
    expiryDate: '',
    hasOpenedPackage: false,
    openedExpirationDate: '',
  });

  // Estado de confirmação de exclusão (sem usar window.confirm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [undoStep, setUndoStep] = useState(null); // null | 'escolher' | 'confirmar'
  const [undoSelected, setUndoSelected] = useState([]);
  const [isPlacesListOpen, setIsPlacesListOpen] = useState(false);
  const [stockSortKeys, setStockSortKeys] = useState([]);
  const [moveForm, setMoveForm] = useState({});
  const [listKind, setListKind] = useState(null);
  const [listPlace, setListPlace] = useState('todos');
  const [sortKeys, setSortKeys] = useState(['nome']);
  const [isManagePlacesOpen, setIsManagePlacesOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  // Estado para o modal de confirmação de compra na aba Compras
  const [purchaseItem, setPurchaseItem] = useState(null);
  const [purchaseForm, setPurchaseForm] = useState({
    quantity: 1,
    expiryDate: '',
  });
  const [recentPurchases, setRecentPurchases] = useState([]);
  const [showRecentPurchases, setShowRecentPurchases] = useState(true);

  // Lista manual de IDs de itens do estoque adicionados à aba Compras
  const [manualShoppingIds, setManualShoppingIds] = useState(() => {
    try {
      const saved = localStorage.getItem(MANUAL_SHOPPING_KEY);
      if (saved) return JSON.parse(saved);
    } catch (error) {
      console.error('Erro ao carregar lista manual:', error);
    }
    return [];
  });
  const [isAddToShoppingOpen, setIsAddToShoppingOpen] = useState(false);
  const [shoppingSearchQuery, setShoppingSearchQuery] = useState('');

  // Estado para o modal de detalhes / lotes individuais ao clicar em um produto no Estoque
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [newBatchForm, setNewBatchForm] = useState({
    quantity: 1,
    expiryDate: '',
    isOpened: false,
    openedExpirationDate: '',
  });

  // Estado para o modal de criação de novo local da casa
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryForm, setNewCategoryForm] = useState({
    label: '',
    iconKey: 'Briefcase',
    colorId: 'teal',
  });

  // Estado para sincronização via JSON / Link (Drive)
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [syncUrl, setSyncUrl] = useState(() => {
    try {
      return localStorage.getItem(SYNC_URL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [jsonText, setJsonText] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  // Salvar locais no localStorage sempre que categories mudar
  useEffect(() => {
    try {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    } catch (error) {
      console.error('Erro ao salvar locais no localStorage:', error);
    }
  }, [categories]);

  // Salvar no localStorage sempre que items mudar
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Erro ao salvar no localStorage:', error);
    }
  }, [items]);

  // Salvar lista manual de compras no localStorage
  useEffect(() => {
    try {
      localStorage.setItem(MANUAL_SHOPPING_KEY, JSON.stringify(manualShoppingIds));
    } catch (error) {
      console.error('Erro ao salvar lista manual:', error);
    }
  }, [manualShoppingIds]);

  // Salvar URL de sincronização
  useEffect(() => {
    try {
      localStorage.setItem(SYNC_URL_KEY, syncUrl);
    } catch (error) {
      console.error('Erro ao salvar URL de sincronização:', error);
    }
  }, [syncUrl]);

  // Guarda o estado anterior a cada alteração (até 20 passos)
  const [history, setHistory] = useState(loadHistory);
  const lastState = useRef({ items, categories, manualShoppingIds });

  useEffect(() => {
    const before = lastState.current;
    const after = { items, categories, manualShoppingIds };
    if (before.items === items && before.categories === categories && before.manualShoppingIds === manualShoppingIds) return;
    lastState.current = after;
    const text = describeChange(before, after);
    if (!text) return;
    const time = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const entry = { ...makeEntry(before, after, text, `${Date.now()}-${Math.random()}`), time };
    setHistory((prev) => [...prev, entry].slice(-30));
  }, [items, categories, manualShoppingIds]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
      console.error('Erro ao salvar o histórico:', error);
    }
  }, [history]);

  const openUndo = () => {
    if (!history.length) return showToast('Não há alterações para voltar.', 'error');
    setUndoSelected([]);
    setUndoStep('escolher');
  };

  const handleUndoSelected = () => {
    const state = { items, categories, manualShoppingIds };
    const blocked = [];
    const done = [];
    // da mais recente para a mais antiga
    [...history].reverse().filter((e) => undoSelected.includes(e.id)).forEach((entry) => {
      let nextCats = [...state.categories];
      entry.categories.forEach(({ id, before, after, index }) => {
        const at = nextCats.findIndex((c) => c.id === id);
        if (!before && at >= 0) nextCats.splice(at, 1);
        else if (before && !after && at < 0) nextCats.splice(index, 0, before);
      });
      let nextItems = [...state.items];
      entry.items.forEach(({ id, before, after, index }) => {
        const at = nextItems.findIndex((i) => i.id === id);
        if (!before) {
          if (at >= 0) nextItems.splice(at, 1);
        } else if (!after) {
          if (at < 0) nextItems.splice(index, 0, before);
        } else if (at >= 0) {
          const current = nextItems[at];
          const merged = revertFields(current, before, after);
          const batches = revertBatches(getItemBatches(current), getItemBatches(before), getItemBatches(after));
          nextItems[at] = same(batches, getItemBatches(current)) ? merged : syncItemFromBatches(merged, batches);
        }
      });
      // um local criado não pode sair se ainda houver itens nele
      const ids = new Set(nextCats.map((c) => c.id));
      if (!nextCats.length || nextItems.some((i) => placesOf(i).some((place) => !ids.has(place)))) {
        blocked.push(entry.id);
        return;
      }
      state.items = nextItems;
      state.categories = nextCats;
      state.manualShoppingIds = [
        ...state.manualShoppingIds.filter((x) => !entry.listed.includes(x)),
        ...entry.unlisted.filter((x) => !state.manualShoppingIds.includes(x)),
      ];
      done.push(entry.id);
    });

    lastState.current = state;
    setItems(state.items);
    setCategories(state.categories);
    setManualShoppingIds(state.manualShoppingIds);
    setRecentPurchases((prev) =>
      prev.filter((r) => state.items.find((i) => i.id === r.itemId)?.batches?.some((b) => b.id === r.recordId))
    );
    setSelectedCategory('todos');
    setHistory((prev) => prev.filter((e) => !done.includes(e.id)));
    setUndoStep(null);
    if (blocked.length) showToast('Um local não foi removido porque ainda tem itens.', 'error');
    else showToast(done.length === 1 ? 'Alteração desfeita.' : `${done.length} alterações desfeitas.`);
  };

  // Abre o Drive; ao voltar para o app, o link de pasta copiado vai para o campo
  const waitingDriveLink = useRef(false);
  const handleOpenDrive = () => {
    waitingDriveLink.current = true;
    showToast('No Drive, toque nos ⋮ da pasta, "Copiar link", e volte ao app.');
    window.open('https://drive.google.com/drive/my-drive', '_blank');
  };

  useEffect(() => {
    const onReturn = async () => {
      if (document.visibilityState !== 'visible' || !waitingDriveLink.current) return;
      try {
        const { value } = await Clipboard.read();
        const link = value?.match(DRIVE_FOLDER_LINK)?.[0];
        if (link) {
          waitingDriveLink.current = false;
          setSyncUrl(link);
          showToast('Link da pasta preenchido!');
        } else {
          showToast('Nenhum link de pasta copiado.', 'error');
        }
      } catch {
        showToast('Não consegui ler o link copiado. Cole no campo.', 'error');
      }
    };
    // pequena espera: o Android só libera a área de transferência com o app em foco
    const delayed = () => setTimeout(onReturn, 400);
    document.addEventListener('visibilitychange', delayed);
    return () => document.removeEventListener('visibilitychange', delayed);
  }, []);

  const sortedPlaces = () => [...categories].sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));

  // Montar pacote JSON completo do app
  const buildExportPayload = () =>
    JSON.stringify(
      {
        app: 'estoque_domestico',
        version: 1,
        updatedAt: new Date().toISOString(),
        categories,
        items,
        manualShoppingIds,
      },
      null,
      2
    );

  // Aplicar dados vindos de um JSON
  const applyImportedPayload = (data) => {
    if (!data || typeof data !== 'object') {
      throw new Error('Formato JSON inválido.');
    }
    const validItems = (list) => list.every((i) => i && i.id && typeof i.name === 'string');
    const validCats = (list) => list.length > 0 && list.every((c) => c && c.id && c.label);
    if (!Array.isArray(data.items) || !validItems(data.items)) {
      throw new Error('Lista de itens inválida.');
    }
    if (Array.isArray(data.categories) && validCats(data.categories)) setCategories(data.categories);
    setItems(data.items);
    if (Array.isArray(data.manualShoppingIds)) setManualShoppingIds(data.manualShoppingIds);
    setLastSyncedAt(new Date().toLocaleTimeString('pt-BR'));
  };

  // Gerar e exibir JSON atual no campo de texto
  const handleGenerateJson = () => {
    setJsonText(buildExportPayload());
    showToast('JSON gerado! Copie ou baixe o arquivo.');
  };

  // Copiar JSON para a área de transferência
  const handleCopyJson = async () => {
    const payload = jsonText || buildExportPayload();
    if (!jsonText) setJsonText(payload);
    try {
      await navigator.clipboard.writeText(payload);
      showToast('JSON copiado!');
    } catch {
      showToast('Selecione o texto e copie manualmente.', 'error');
    }
  };

  // Salvar arquivo .json (no celular abre o menu de compartilhar, onde aparece o Drive)
  const handleDownloadJson = async () => {
    const payload = jsonText || buildExportPayload();
    if (!jsonText) setJsonText(payload);
    const now = new Date();
    const time = now.toTimeString().slice(0, 8).replace(/:/g, '');
    const fileName = `estoque-domestico-${toLocalISO(now)}-${time}.json`;

    if (Capacitor.isNativePlatform()) {
      try {
        const { uri } = await Filesystem.writeFile({
          path: fileName,
          data: payload,
          directory: Directory.Cache,
          encoding: Encoding.UTF8,
        });
        await Share.share({ title: fileName, files: [uri] });
      } catch (error) {
        if (!/cancel/i.test(error?.message || '')) {
          showToast('Não foi possível salvar o arquivo.', 'error');
        }
      }
      return;
    }

    const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Arquivo .json baixado!');
  };

  // Importar do texto colado
  const handleImportFromText = () => {
    try {
      const parsed = JSON.parse(jsonText);
      applyImportedPayload(parsed);
      showToast('Estoque atualizado com o JSON!');
    } catch {
      showToast('JSON inválido. Verifique o conteúdo colado.', 'error');
    }
  };

  // Importar de um arquivo .json local
  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        setJsonText(text);
        const parsed = JSON.parse(text);
        applyImportedPayload(parsed);
        showToast('Arquivo importado e sincronizado!');
      } catch {
        showToast('Erro ao ler o arquivo JSON.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Buscar e atualizar a partir de um link direto de JSON (ex: Drive / nuvem)
  const handleFetchFromUrl = async (silent = false) => {
    const targetUrl = syncUrl.trim();
    if (!targetUrl) {
      if (!silent) showToast('Informe o link do arquivo JSON.', 'error');
      return;
    }
    setIsSyncing(true);
    try {
      const text = await httpGetText(await resolveSyncUrl(targetUrl));
      if (text.trimStart().startsWith('<')) {
        throw new Error('O link abriu uma página, não o JSON. Confira o compartilhamento.');
      }
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error('O arquivo não é um JSON válido.');
      }
      applyImportedPayload(data);
      setJsonText(JSON.stringify(data, null, 2));
      if (!silent) showToast('Sincronizado com o Drive!');
    } catch (error) {
      if (!silent) showToast(error.message || 'Não foi possível ler o link.', 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // Produto selecionado no modal de lotes (sempre sincronizado com o estado items)
  const selectedProduct = useMemo(
    () => items.find((it) => it.id === selectedProductId) || null,
    [items, selectedProductId]
  );

  // Helper para recalcular quantidade total, validade mais próxima e status de aberto a partir dos lotes
  const syncItemFromBatches = (item, rawBatches) => {
    let batches = rawBatches;
    let category = item.category;
    if (batches?.length) {
      batches = batches.map((b) => {
        if (!b.isOpened) return b;
        const max = packsIn(item, b);
        return { ...b, openLevels: openLevelsOf(b).slice(0, max) };
      });
      const places = new Set(batches.map((b) => b.category || item.category));
      if (places.size === 1) {
        category = [...places][0];
        batches = batches.map(({ category: _, ...b }) => b);
      }
    }
    if (!batches || batches.length === 0) {
      return {
        ...item,
        batches: [],
        quantity: 0,
        expiryDate: '',
        hasOpenedPackage: false,
        openedExpirationDate: '',
      };
    }

    const totalQty = round3(batches.reduce((sum, b) => sum + Number(b.quantity || 0), 0));

    const validDates = batches
      .map((b) => b.expiryDate)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));

    const openedBatches = batches.filter((b) => b.isOpened);
    const openedDates = openedBatches
      .map((b) => b.openedExpirationDate || b.expiryDate)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));

    return {
      ...item,
      category,
      batches,
      quantity: totalQty,
      expiryDate: validDates[0] || '',
      hasOpenedPackage: openedBatches.length > 0,
      openedExpirationDate: openedDates[0] || '',
    };
  };

  // Retorna os lotes existentes ou gera lotes virtuais iniciais a partir dos dados gerais do item
  const getItemBatches = (item) => {
    if (Array.isArray(item.batches) && item.batches.length > 0) {
      return item.batches;
    }
    const qty = Number(item.quantity || 0);
    if (qty <= 0) return [];
    const list = [];
    const onePack = packAmount(item, { quantity: qty });
    if (item.hasOpenedPackage && qty >= onePack) {
      list.push({
        id: `${item.id}-b1`,
        quantity: onePack,
        expiryDate: item.expiryDate || '',
        isOpened: true,
        openedExpirationDate: item.openedExpirationDate || '',
        openedAt: item.openedAt || '',
      });
      if (qty > onePack) {
        list.push({
          id: `${item.id}-b2`,
          quantity: round3(qty - onePack),
          expiryDate: item.expiryDate || '',
          isOpened: false,
          openedExpirationDate: '',
        });
      }
    } else {
      list.push({
        id: `${item.id}-b1`,
        quantity: qty,
        expiryDate: item.expiryDate || '',
        isOpened: Boolean(item.hasOpenedPackage),
        openedExpirationDate: item.openedExpirationDate || '',
        openedAt: item.openedAt || '',
      });
    }
    return list;
  };

  const openProductBatchesModal = (item) => {
    setSelectedProductId(item.id);
    setMoveForm({});
    setNewBatchForm({
      quantity: 1,
      expiryDate: '',
      isOpened: false,
      openedExpirationDate: '',
    });
  };

  const handleAddBatch = (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const qty = Math.max(0.1, Number(newBatchForm.quantity));
    const currentBatches = getItemBatches(selectedProduct);
    const newBatch = {
      id: Date.now().toString(),
      quantity: qty,
      expiryDate: newBatchForm.expiryDate,
      isOpened: Boolean(newBatchForm.isOpened),
      openedExpirationDate: newBatchForm.isOpened ? newBatchForm.openedExpirationDate : '',
    };
    const updatedBatches = [...currentBatches, newBatch];
    setItems((prev) =>
      prev.map((it) =>
        it.id === selectedProduct.id ? syncItemFromBatches(it, updatedBatches) : it
      )
    );
    setNewBatchForm({
      quantity: 1,
      expiryDate: '',
      isOpened: false,
      openedExpirationDate: '',
    });
    showToast('Lote / pacote adicionado!');
  };

  const handleUpdateBatch = (batchId, patch) => {
    if (!selectedProduct) return;
    const currentBatches = getItemBatches(selectedProduct);
    const updatedBatches = currentBatches.map((b) =>
      b.id === batchId ? { ...b, ...patch } : b
    );
    setItems((prev) =>
      prev.map((it) =>
        it.id === selectedProduct.id ? syncItemFromBatches(it, updatedBatches) : it
      )
    );
  };

  const handleRemoveBatch = (batchId) => {
    if (!selectedProduct) return;
    const currentBatches = getItemBatches(selectedProduct);
    const updatedBatches = currentBatches.filter((b) => b.id !== batchId);
    setItems((prev) =>
      prev.map((it) =>
        it.id === selectedProduct.id ? syncItemFromBatches(it, updatedBatches) : it
      )
    );
    showToast('Pacote removido.');
  };

  const handleSetBatchQty = (batchId, value) => {
    const quantity = Math.round(Number(value) * 100) / 100;
    if (!Number.isFinite(quantity)) return;
    if (quantity <= 0) handleRemoveBatch(batchId);
    else handleUpdateBatch(batchId, { quantity });
  };

  const handleSetOpenCount = (batch, count) => {
    const max = packsIn(selectedProduct, batch);
    if (count > max) return showToast('Todas as embalagens deste lote já estão abertas.', 'error');
    const levels = openLevelsOf(batch);
    const openLevels = Array.from({ length: Math.max(0, count) }, (_, i) => levels[i] || '');
    handleUpdateBatch(batch.id, {
      isOpened: openLevels.length > 0,
      openLevels,
      ...(openLevels.length ? {} : { openedExpirationDate: '', openedAt: '' }),
    });
  };

  // O que pode sair de um lote: uma embalagem aberta específica ou uma quantidade de fechadas
  const getMoveChoice = (batch) => {
    const levels = openLevelsOf(batch);
    const closed = Math.max(0, round3(Number(batch.quantity) - levels.length * packAmount(selectedProduct, batch)));
    const saved = moveForm[batch.id] || {};
    let what = saved.what ?? (levels.length ? '0' : 'closed');
    if (what === 'closed' ? closed <= 0 : levels[Number(what)] === undefined) what = levels.length ? '0' : 'closed';
    return { ...saved, levels, closed, what, qty: saved.qty ?? Math.min(packAmount(selectedProduct, batch), closed) };
  };

  const handleMoveBatch = (batchId) => {
    const batches = getItemBatches(selectedProduct);
    const batch = batches.find((b) => b.id === batchId);
    const { to, what, qty, levels, closed } = getMoveChoice(batch);
    if (!to) return showToast('Escolha o local de destino.', 'error');
    const opened = what !== 'closed';
    const size = packAmount(selectedProduct, batch);
    // a última embalagem aberta do lote pode ser menor que as outras
    const amount = opened
      ? Math.min(size, round3(Number(batch.quantity) - Number(what) * size))
      : round3(Number(qty));
    if (!(amount > 0 && (opened || amount <= closed))) return showToast('Quantidade inválida para este lote.', 'error');

    const movedLevels = opened ? [levels[Number(what)]] : [];
    const keptLevels = opened ? levels.filter((_, i) => i !== Number(what)) : levels;
    const withOpened = (b, list) => ({
      ...b,
      isOpened: list.length > 0,
      openLevels: list,
      ...(list.length ? {} : { openedExpirationDate: '', openedAt: '' }),
    });
    const moved = withOpened({ ...batch, id: `mov-${Date.now()}`, quantity: amount, category: to }, movedLevels);
    const left = round3(Number(batch.quantity) - amount);
    const updated = batches.flatMap((b) => {
      if (b.id !== batchId) return [b];
      return left > 0 ? [withOpened({ ...b, quantity: left }, keptLevels), moved] : [moved];
    });
    setItems((prev) => prev.map((it) => (it.id === selectedProduct.id ? syncItemFromBatches(it, updated) : it)));
    setMoveForm({});
    showToast(`${describeAmount(selectedProduct, batchRemaining(selectedProduct, moved))} para ${getCategoryMeta(to).label}.`);
  };

  const handleDeleteCategory = () => {
    const { id, target } = categoryToDelete;
    const remaining = categories.filter((c) => c.id !== id);
    if (!remaining.length) return;
    const destination = remaining.some((c) => c.id === target) ? target : remaining[0].id;
    const swap = (cat) => (cat === id ? destination : cat);
    setItems((prev) =>
      prev.map((it) => {
        const moved = { ...it, category: swap(it.category) };
        if (!it.batches?.length) return moved;
        return syncItemFromBatches(
          moved,
          it.batches.map((b) => (b.category ? { ...b, category: swap(b.category) } : b))
        );
      })
    );
    setCategories(remaining);
    if (selectedCategory === id) setSelectedCategory('todos');
    setCategoryToDelete(null);
    showToast('Local excluído.');
  };

  // Exibir notificação rápida (Snackbar estilo Material Design)
  const toastTimer = useRef(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  };

  // --- CÁLCULOS E MÉTRICAS ---
  const lowStockItems = useMemo(
    () => items.filter((item) => remainingOf(item) <= Number(item.minQuantity)),
    [items]
  );

  // Lista completa de compras: itens com estoque baixo + itens adicionados manualmente
  const shoppingListItems = useMemo(() => {
    const lowIds = new Set(lowStockItems.map((i) => i.id));
    const manualOnly = items.filter(
      (item) => manualShoppingIds.includes(item.id) && !lowIds.has(item.id)
    );
    return [
      ...lowStockItems.map((item) => ({ ...item, isManual: false })),
      ...manualOnly.map((item) => ({ ...item, isManual: true })),
    ];
  }, [items, lowStockItems, manualShoppingIds]);

  // Itens disponíveis no estoque para adicionar manualmente à lista de compras
  const availableToAddToShopping = useMemo(() => {
    const currentIds = new Set(shoppingListItems.map((i) => i.id));
    return items.filter(
      (item) =>
        !currentIds.has(item.id) &&
        item.name.toLowerCase().includes(shoppingSearchQuery.toLowerCase().trim())
    );
  }, [items, shoppingListItems, shoppingSearchQuery]);

  const outOfStockItems = useMemo(
    () => items.filter((item) => Number(item.quantity) === 0),
    [items]
  );

  const expiringSoonItems = useMemo(
    () =>
      items
        .filter((item) => {
          const days = getDaysUntilExpiry(item.expiryDate);
          return Number(item.quantity) > 0 && days !== null && days <= 10;
        })
        .sort((a, b) => getDaysUntilExpiry(a.expiryDate) - getDaysUntilExpiry(b.expiryDate)),
    [items]
  );

  const openedPackageItems = useMemo(
    () =>
      items
        .filter((item) => item.hasOpenedPackage && Number(item.quantity) > 0)
        .sort((a, b) => {
          const daysA = getDaysUntilExpiry(a.openedExpirationDate);
          const daysB = getDaysUntilExpiry(b.openedExpirationDate);
          if (daysA === null) return 1;
          if (daysB === null) return -1;
          return daysA - daysB;
        }),
    [items]
  );

  const filteredStockItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCat =
        selectedCategory === 'todos' ||
        (selectedCategory === 'abertos' ? item.hasOpenedPackage && Number(item.quantity) > 0 : placesOf(item).includes(selectedCategory));
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
      return matchesCat && matchesSearch;
    });
  }, [items, selectedCategory, searchQuery]);

  // --- AÇÕES DE GERENCIAMENTO ---
  const openAddModal = (defaultCategory = 'armarios') => {
    setEditingItem(null);
    setFormData({
      name: '',
      category: categories.some((c) => c.id === defaultCategory) ? defaultCategory : categories[0].id,
      quantity: 1,
      minQuantity: 1,
      unit: 'un',
      expiryDate: '',
      hasOpenedPackage: false,
      openedExpirationDate: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      minQuantity: item.minQuantity,
      unit: item.unit,
      expiryDate: item.expiryDate || '',
      hasOpenedPackage: Boolean(item.hasOpenedPackage),
      openedExpirationDate: item.openedExpirationDate || '',
      openedAt: item.openedAt || item.batches?.find((b) => b.isOpened)?.openedAt || '',
      packSize: item.packSize ?? '',
      packUnit: item.packUnit || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('Por favor, informe o nome do item.', 'error');
      return;
    }

    const sanitizedItem = {
      name: formData.name.trim(),
      category: formData.category,
      quantity: Math.max(0, Number(formData.quantity)),
      minQuantity: Math.max(0, Number(formData.minQuantity)),
      unit: formData.unit,
      expiryDate: formData.expiryDate,
      hasOpenedPackage: Boolean(formData.hasOpenedPackage),
      openedExpirationDate: formData.hasOpenedPackage ? formData.openedExpirationDate : '',
      openedAt: formData.hasOpenedPackage ? formData.openedAt || '' : '',
      packSize: formData.packSize || '',
      packUnit: formData.packUnit || '',
    };

    if (editingItem) {
      setItems((prev) =>
        prev.map((it) => {
          if (it.id !== editingItem.id) return it;
          const updated = { ...it, ...sanitizedItem };
          if (!it.batches?.length) return updated;
          let batches = it.batches;
          if (sanitizedItem.category !== it.category) {
            batches = batches.map(({ category: _, ...b }) => b);
          }
          if (sanitizedItem.expiryDate !== (it.expiryDate || '')) {
            batches = batches.map((b) =>
              (b.expiryDate || '') === (it.expiryDate || '') ? { ...b, expiryDate: sanitizedItem.expiryDate } : b
            );
          }
          const delta = round2(sanitizedItem.quantity - Number(it.quantity));
          if (delta !== 0) batches = adjustBatches(batches, delta);
          if (!sanitizedItem.hasOpenedPackage) {
            batches = batches.map((b) => ({ ...b, isOpened: false, openedExpirationDate: '', openedAt: '', openLevels: [] }));
          } else {
            const hadOpened = batches.some((b) => b.isOpened);
            batches = batches.map((b, i) =>
              b.isOpened || (!hadOpened && i === 0)
                ? {
                    ...b,
                    isOpened: true,
                    openedExpirationDate: sanitizedItem.openedExpirationDate,
                    openedAt: sanitizedItem.openedAt,
                  }
                : b
            );
          }
          return syncItemFromBatches(updated, batches);
        })
      );
      showToast('Item atualizado com sucesso!');
    } else {
      const newItem = {
        ...sanitizedItem,
        id: Date.now().toString(),
      };
      setItems((prev) => [newItem, ...prev]);
      showToast('Item adicionado ao estoque!');
    }
    setIsModalOpen(false);
  };

  const handleQuickAdjust = (id, delta) => {
    const target = items.find((i) => i.id === id);
    if (target?.batches?.length > 1) {
      openProductBatchesModal(target);
      showToast('Ajuste a quantidade no lote desejado.');
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const step = item.unit === 'kg' || item.unit === 'L' ? (delta > 0 ? 0.5 : -0.5) : delta;
        return syncItemFromBatches(item, adjustBatches(getItemBatches(item), step));
      })
    );
  };

  const handleDeleteItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setManualShoppingIds((prev) => prev.filter((mId) => mId !== id));
    setRecentPurchases((prev) => prev.filter((r) => r.itemId !== id));
    setDeleteConfirmId(null);
    showToast('Item removido do estoque.');
  };

  const handleAddManualToShopping = (item) => {
    setManualShoppingIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    showToast(`"${item.name}" adicionado à lista de compras!`);
  };

  const handleRemoveManualFromShopping = (itemId) => {
    setManualShoppingIds((prev) => prev.filter((id) => id !== itemId));
    showToast('Item removido da lista de compras.');
  };

  const openPurchaseModal = (item) => {
    const suggestedQty = Math.max(1, Math.ceil((Number(item.minQuantity) - Number(item.quantity)) * 100) / 100);
    setPurchaseItem(item);
    setPurchaseForm({
      quantity: suggestedQty,
      expiryDate: '',
    });
  };

  const handlePurchaseQtyStep = (delta) => {
    if (!purchaseItem) return;
    const step = purchaseItem.unit === 'kg' || purchaseItem.unit === 'L' ? (delta > 0 ? 0.5 : -0.5) : delta;
    setPurchaseForm((prev) => ({
      ...prev,
      quantity: Math.max(0.1, Math.round((Number(prev.quantity) + step) * 100) / 100),
    }));
  };

  const handleConfirmPurchase = (e) => {
    e.preventDefault();
    if (!purchaseItem) return;
    const boughtQty = Math.max(0, Number(purchaseForm.quantity));
    if (boughtQty <= 0) {
      showToast('Informe uma quantidade válida.', 'error');
      return;
    }

    const batchId = `compra-${Date.now()}`;
    setItems((prev) =>
      prev.map((it) =>
        it.id === purchaseItem.id
          ? syncItemFromBatches(it, [
              ...getItemBatches(it),
              { id: batchId, quantity: boughtQty, expiryDate: purchaseForm.expiryDate, isOpened: false, openedExpirationDate: '' },
            ])
          : it
      )
    );

    const record = {
      recordId: batchId,
      itemId: purchaseItem.id,
      name: purchaseItem.name,
      unit: purchaseItem.unit,
      boughtQty,
      expiryDate: purchaseForm.expiryDate,
    };

    setRecentPurchases((prev) => [record, ...prev]);
    setManualShoppingIds((prev) => prev.filter((id) => id !== purchaseItem.id));
    setShowRecentPurchases(true);
    showToast(`${boughtQty} ${purchaseItem.unit} de ${purchaseItem.name} adicionado(s) ao estoque!`);
    setPurchaseItem(null);
  };

  const handleUndoPurchase = (record) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== record.itemId) return it;
        const batches = getItemBatches(it);
        const bought = batches.find((b) => b.id === record.recordId);
        return syncItemFromBatches(
          it,
          bought ? batches.filter((b) => b !== bought) : adjustBatches(batches, -record.boughtQty)
        );
      })
    );
    setRecentPurchases((prev) => prev.filter((r) => r.recordId !== record.recordId));
    showToast(`Compra de "${record.name}" desfeita.`);
  };

  const handleCreateCategory = (e) => {
    e.preventDefault();
    const trimmedName = newCategoryForm.label.trim();
    if (!trimmedName) {
      showToast('Informe o nome do local.', 'error');
      return;
    }

    const baseId = trimmedName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

    const uniqueId = categories.some((c) => c.id === baseId)
      ? `${baseId}_${Date.now()}`
      : baseId || `local_${Date.now()}`;

    const colorMeta =
      COLOR_OPTIONS.find((c) => c.id === newCategoryForm.colorId) || COLOR_OPTIONS[0];

    const newCat = {
      id: uniqueId,
      label: trimmedName,
      shortLabel: trimmedName.length > 14 ? `${trimmedName.slice(0, 13)}…` : trimmedName,
      iconKey: newCategoryForm.iconKey,
      color: colorMeta.color,
      bg: colorMeta.bg,
      border: colorMeta.border,
      badge: colorMeta.badge,
    };

    setCategories((prev) => [...prev, newCat]);
    setNewCategoryForm({ label: '', iconKey: 'Briefcase', colorId: 'teal' });
    setIsCategoryModalOpen(false);
    showToast(`Local "${trimmedName}" criado!`);
  };

  const openSummaryList = (kind) => {
    setListKind(kind);
    setListPlace('todos');
  };

  // Lista dos botões do Início, ordenada pelos critérios na ordem em que foram escolhidos
  const getSummaryList = () => {
    const source = { todos: items, baixo: lowStockItems, falta: outOfStockItems }[listKind] || [];
    return sortItems(
      source.filter((item) => listPlace === 'todos' || placesOf(item).includes(listPlace)),
      sortKeys,
      getCategoryMeta
    );
  };

  const navigateToCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    setActiveTab('stock');
  };

  // --- RENDERIZAÇÃO ---
  return (
    <div className="min-h-screen bg-slate-100 flex justify-center font-sans text-slate-900">
      {/* Moldura Mobile-First (ocupa 100% no celular e centraliza como app Android no desktop) */}
      <div className="w-full max-w-md bg-[#F7F9FC] min-h-screen flex flex-col relative shadow-2xl overflow-hidden">
        
        {/* HEADER SUPERIOR (Material Design 3 Top App Bar) */}
        <header className="sticky top-0 z-30 bg-[#F7F9FC]/90 backdrop-blur-md px-5 pt-4 pb-3 border-b border-slate-200/70">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                Meu Estoque Doméstico
              </p>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {activeTab === 'home' && 'Visão Geral'}
                {activeTab === 'stock' && 'Itens em Estoque'}
                {activeTab === 'shopping' && 'Lista de Compras'}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setJsonText(buildExportPayload());
                  setIsSyncModalOpen(true);
                }}
                title="Sincronizar JSON / Drive"
                className="p-2.5 rounded-full bg-white text-teal-700 hover:bg-teal-50 border border-teal-200/80 transition-colors active:scale-95"
              >
                <Cloud className="w-4 h-4" />
              </button>
              <button
                onClick={openUndo}
                title="Desfazer alterações" aria-label="Desfazer alterações"
                className="p-2.5 rounded-full bg-white text-slate-500 hover:text-teal-700 hover:bg-teal-50 border border-slate-200/80 transition-colors active:scale-95"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* CONTEÚDO PRINCIPAL */}
        <main className="flex-1 overflow-y-auto px-4 pt-4 pb-28 space-y-5">
          {/* ==================== ABA 1: INÍCIO ==================== */}
          {activeTab === 'home' && (
            <>
              {/* Cards de Resumo Rápido */}
              <section className="grid grid-cols-3 gap-2.5">
                <button type="button" onClick={() => openSummaryList('todos')} className="bg-white rounded-2xl p-3 border border-slate-200/70 shadow-sm text-center">
                  <p className="text-2xl font-extrabold text-teal-700">{items.length}</p>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">Itens</p>
                </button>
                <button type="button" onClick={() => openSummaryList('baixo')} className="bg-white rounded-2xl p-3 border border-amber-200/70 shadow-sm text-center">
                  <p className="text-2xl font-extrabold text-amber-600">{lowStockItems.length}</p>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">Alerta baixo</p>
                </button>
                <button type="button" onClick={() => openSummaryList('falta')} className="bg-white rounded-2xl p-3 border border-rose-200/70 shadow-sm text-center">
                  <p className="text-2xl font-extrabold text-rose-600">{outOfStockItems.length}</p>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">Em falta</p>
                </button>
              </section>

              {/* Categorias / Locais da Casa */}
              <section>
                <div className="flex items-center justify-between mb-3 px-0.5">
                  <h2 className="text-sm font-bold text-slate-800">Locais da Casa</h2>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        setCategoryToDelete(null);
                        setIsManagePlacesOpen(true);
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-rose-600 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Excluir
                    </button>
                    <button
                      onClick={() => setIsCategoryModalOpen(true)}
                      className="text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200/80 px-2.5 py-1 rounded-full flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" /> Novo local
                    </button>
                    <button
                      onClick={() => setIsPlacesListOpen(true)}
                      className="text-xs font-semibold text-slate-500 hover:text-teal-700 flex items-center gap-0.5"
                    >
                      Ver todos <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {categories.map((cat) => {
                    const Icon = getCategoryIcon(cat);
                    const catItems = items.filter((i) => placesOf(i).includes(cat.id));
                    const catLow = catItems.filter((i) => remainingOf(i) <= Number(i.minQuantity)).length;

                    return (
                      <button
                        key={cat.id}
                        onClick={() => navigateToCategory(cat.id)}
                        className="bg-white rounded-2xl p-3.5 border border-slate-200/70 shadow-sm text-left hover:border-teal-300 transition-all active:scale-[0.98] flex flex-col justify-between"
                      >
                        <div className="flex items-start justify-between w-full">
                          <div className={`w-10 h-10 rounded-xl ${cat.bg} ${cat.color} flex items-center justify-center`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          {catLow > 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                              {catLow} alerta{catLow > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                        <div className="mt-3">
                          <h3 className="text-sm font-bold text-slate-800 leading-tight">{cat.label}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {catItems.length} {catItems.length === 1 ? 'item' : 'itens'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Alertas de Itens em Falta ou Acabando */}
              {/* Card de Pacotes Abertos */}
              {openedPackageItems.length > 0 && (
                <section className="bg-white rounded-2xl p-4 border border-sky-200/80 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <PackageOpen className="w-4 h-4 text-sky-600" />
                      <h2 className="text-sm font-bold text-slate-800">Pacotes Abertos</h2>
                    </div>
                    <button
                      onClick={() => navigateToCategory('abertos')}
                      className="text-xs font-semibold text-sky-700"
                    >
                      Ver todos
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {openedPackageItems.slice(0, 4).map((item) => {
                      const status = getOpenedPackageStatus(item.openedExpirationDate);
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-sky-50/50 border border-sky-100"
                        >
                          <div className="min-w-0 pr-2">
                            <p className="text-sm font-semibold text-slate-800 truncate">{item.name}</p>
                            <p className="text-[11px] text-slate-500">
                              {item.openedExpirationDate
                                ? `Aberto vence: ${formatDateBR(item.openedExpirationDate)}`
                                : 'Sem data após aberto'}
                            </p>
                            <p className="text-[11px] text-sky-700">{openSummary(item)}</p>
                          </div>
                          <span
                            className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border ${status.badgeClass}`}
                          >
                            {status.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Alertas de Validade Próxima */}
              {expiringSoonItems.length > 0 && (
                <section className="bg-white rounded-2xl p-4 border border-rose-200/80 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Calendar className="w-4 h-4 text-rose-600" />
                    <h2 className="text-sm font-bold text-slate-800">Próximos da Validade</h2>
                  </div>
                  <div className="space-y-2.5">
                    {expiringSoonItems.map((item) => {
                      const days = getDaysUntilExpiry(item.expiryDate);
                      const isExpired = days < 0;
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-rose-50/50 border border-rose-100"
                        >
                          <div className="min-w-0 pr-2">
                            <p className="text-sm font-semibold text-slate-800 truncate">{item.name}</p>
                            <p className="text-[11px] text-slate-500">
                              Validade: {formatDateBR(item.expiryDate)}
                            </p>
                          </div>
                          <span className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
                            {isExpired
                              ? 'Vencido'
                              : days === 0
                              ? 'Vence hoje'
                              : `Em ${days}d`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}

          {/* ==================== ABA 2: ESTOQUE ==================== */}
          {activeTab === 'stock' && (
            <>
              {/* Barra de Busca */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar arroz, leite, sabão..."
                  className="w-full pl-10 pr-9 py-3 bg-white rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all shadow-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Filtros por Local (Chips horizontais deslizáveis estilo Android) */}
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar -mx-4 px-4">
                <button
                  onClick={() => setSelectedCategory('todos')}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                    selectedCategory === 'todos'
                      ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Todos ({items.length})
                </button>
                <button
                  onClick={() => setSelectedCategory('abertos')}
                  className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all border flex items-center gap-1.5 ${
                    selectedCategory === 'abertos'
                      ? 'bg-sky-700 text-white border-sky-700 shadow-sm'
                      : 'bg-white text-sky-700 border-sky-200 hover:bg-sky-50'
                  }`}
                >
                  <PackageOpen className="w-3.5 h-3.5" />
                  Abertos ({openedPackageItems.length})
                </button>
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  const count = items.filter((i) => placesOf(i).includes(cat.id)).length;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all border flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {cat.shortLabel} ({count})
                    </button>
                  );
                })}
              </div>

              <SortChips keys={stockSortKeys} onChange={setStockSortKeys} />

              {/* Lista de Cards de Estoque */}
              {filteredStockItems.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-slate-200/70 mt-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                    <Package className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-700">Nenhum item encontrado</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Tente mudar o filtro ou adicione um novo produto.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sortItems(filteredStockItems, stockSortKeys, getCategoryMeta).map((item) => {
                    const local = atPlace(item, selectedCategory);
                    const cat = getCategoryMeta(item.category);
                    const CatIcon = getCategoryIcon(cat);
                    const isLow = remainingOf(item) <= Number(item.minQuantity);
                    const isZero = Number(item.quantity) === 0;
                    const days = getDaysUntilExpiry(item.expiryDate);
                    const isExpiring = days !== null && days <= 10;

                    return (
                      <div
                        key={item.id}
                        onClick={() => openProductBatchesModal(item)}
                        className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm transition-all cursor-pointer hover:border-teal-300"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className={`w-10 h-10 rounded-xl ${cat.bg} ${cat.color} flex items-center justify-center shrink-0 mt-0.5`}>
                              <CatIcon className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-sm font-bold text-slate-900 truncate">{item.name}</h3>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                {placesOf(item).map((placeId) => {
                                  const place = getCategoryMeta(placeId);
                                  const here = item.batches
                                    ?.filter((b) => (b.category || item.category) === placeId)
                                    .reduce((sum, b) => sum + Number(b.quantity), 0);
                                  return (
                                    <span key={placeId} className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${place.badge}`}>
                                      {place.shortLabel}
                                      {placesOf(item).length > 1 ? `: ${Math.round(here * 100) / 100}` : ''}
                                    </span>
                                  );
                                })}
                                {item.hasOpenedPackage && (() => {
                                  const status = getOpenedPackageStatus(item.openedExpirationDate);
                                  return (
                                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${status.badgeClass}`}>
                                      <PackageOpen className="w-3 h-3" />
                                      {openSummary(local) || 'Aberto em outro local'}
                                      {item.openedExpirationDate
                                        ? ` • vence ${formatDateBR(item.openedExpirationDate)}`
                                        : ''}
                                    </span>
                                  );
                                })()}
                                {isZero ? (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                                    Em falta
                                  </span>
                                ) : isLow ? (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                                    Baixo (mín: {item.minQuantity})
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>

                          {/* Ações Editar / Excluir */}
                          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => openEditModal(item)}
                              aria-label="Editar item"
                              className="p-2 rounded-xl text-slate-400 hover:text-teal-700 hover:bg-teal-50 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(item.id)}
                              aria-label="Excluir item"
                              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Linha inferior: Validade + Controle +/- rápido */}
                        <div className="flex items-center justify-between mt-3.5 pt-3 border-t border-slate-100">
                          <div className="flex items-center gap-1.5 text-xs">
                            {!MEASURES[item.unit] && Number(item.packSize) > 0 && (
                              <span className="font-bold text-teal-700">
                                {formatAmount(remainingOf(local) * Number(item.packSize), item.packUnit || 'ml')}
                              </span>
                            )}
                            {local.quantity !== item.quantity && (
                              <span className="font-bold text-slate-600">Total: {formatAmount(remainingOf(item), item.unit)}</span>
                            )}
                            <Calendar className={`w-3.5 h-3.5 ${isExpiring ? 'text-rose-500' : 'text-slate-400'}`} />
                            <span className={isExpiring ? 'text-rose-600 font-semibold' : 'text-slate-500'}>
                              {item.expiryDate ? `Val: ${formatDateBR(item.expiryDate)}` : 'Sem validade'}
                            </span>
                            {Array.isArray(item.batches) && item.batches.length > 1 && (
                              <span className="ml-1 px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                                {item.batches.length} lotes
                              </span>
                            )}
                          </div>

                          <div
                            className="flex items-center gap-2 bg-slate-100 rounded-full p-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              onClick={() => handleQuickAdjust(item.id, -1)}
                              className="w-7 h-7 rounded-full bg-white text-slate-700 shadow-sm flex items-center justify-center active:scale-90 transition-transform"
                              aria-label="Diminuir quantidade"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="min-w-[3.2rem] text-center text-xs font-bold text-slate-800">
                              {formatAmount(remainingOf(local), item.unit)}
                            </span>
                            <button
                              onClick={() => handleQuickAdjust(item.id, 1)}
                              className="w-7 h-7 rounded-full bg-teal-700 text-white shadow-sm flex items-center justify-center active:scale-90 transition-transform"
                              aria-label="Aumentar quantidade"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ==================== ABA 3: LISTA DE COMPRAS ==================== */}
          {activeTab === 'shopping' && (
            <>
              <div className="bg-gradient-to-br from-teal-700 to-teal-900 rounded-2xl p-4 text-white shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold leading-tight">
                      {shoppingListItems.length === 0
                        ? 'Estoque completo!'
                        : `${shoppingListItems.length} ${shoppingListItems.length === 1 ? 'item para comprar' : 'itens para comprar'}`}
                    </h2>
                    <p className="text-xs text-teal-100 mt-0.5">
                      Toque em "Registrar Compra" para informar a quantidade e validade.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShoppingSearchQuery('');
                    setIsAddToShoppingOpen(true);
                  }}
                  className="mt-3 w-full py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors active:scale-[0.98]"
                >
                  <Plus className="w-4 h-4" /> Adicionar item do estoque à lista
                </button>
              </div>

              {shoppingListItems.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/70">
                  <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <p className="text-base font-bold text-slate-800">Tudo em ordem por aqui!</p>
                  <p className="text-xs text-slate-500 mt-1.5 max-w-[240px] mx-auto">
                    Nenhum item está abaixo do mínimo. Você pode adicionar outros itens do estoque acima.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {shoppingListItems.map((item) => {
                    const cat = getCategoryMeta(item.category);
                    const isZero = Number(item.quantity) === 0;
                    return (
                      <div
                        key={item.id}
                        onClick={() => openPurchaseModal(item)}
                        className="w-full bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between gap-3 text-left hover:border-teal-400 active:scale-[0.98] transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="text-slate-300 group-hover:text-teal-600 transition-colors shrink-0">
                            <Circle className="w-6 h-6" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-bold text-slate-800 truncate">{item.name}</p>
                              {item.isManual && (
                                <span className="shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                                  Manual
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {cat.shortLabel} • Atual:{' '}
                              <span
                                className={
                                  isZero
                                    ? 'text-rose-600 font-bold'
                                    : item.isManual
                                    ? 'text-slate-700 font-semibold'
                                    : 'text-amber-700 font-semibold'
                                }
                              >
                                {describeAmount(item, remainingOf(item))}
                              </span>{' '}
                              (Mín: {item.minQuantity})
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.isManual && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveManualFromShopping(item.id);
                              }}
                              title="Remover da lista"
                              className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openPurchaseModal(item);
                            }}
                            className="shrink-0 text-[11px] font-bold text-teal-800 bg-teal-100 hover:bg-teal-200 px-3 py-1.5 rounded-full transition-colors"
                          >
                            Registrar Compra
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Seção recolhível: Comprados recentemente */}
              {recentPurchases.length > 0 && (
                <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowRecentPurchases((prev) => !prev)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <h3 className="text-sm font-bold text-slate-800">
                        Comprados recentemente ({recentPurchases.length})
                      </h3>
                    </div>
                    <span className="text-xs font-semibold text-teal-700">
                      {showRecentPurchases ? 'Ocultar' : 'Mostrar'}
                    </span>
                  </button>

                  {showRecentPurchases && (
                    <div className="px-4 pb-3 space-y-2 border-t border-slate-100 pt-2.5">
                      {recentPurchases.map((rec) => (
                        <div
                          key={rec.recordId}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 truncate">
                              +{rec.boughtQty} {rec.unit} de {rec.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {rec.expiryDate
                                ? `Validade: ${formatDateBR(rec.expiryDate)}`
                                : 'Sem data de validade informada'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleUndoPurchase(rec)}
                            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Desfazer
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </main>

        {/* SNACKBAR / TOAST DE FEEDBACK */}
        {toast && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[380px]">
            <div
              className={`px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-sm font-medium text-white ${
                toast.type === 'error' ? 'bg-rose-600' : 'bg-slate-900'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              ) : (
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
          </div>
        )}

        {/* BOTTOM NAVIGATION BAR (Estilo Android Material Design 3) */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-slate-200/80 px-2 pt-2 pb-3 z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.04)]">
          <div className="grid grid-cols-4 gap-1">
            <button
              onClick={() => setActiveTab('home')}
              className="flex flex-col items-center gap-1 py-1"
            >
              <div
                className={`px-4 py-1 rounded-full transition-colors ${
                  activeTab === 'home' ? 'bg-teal-100 text-teal-800' : 'text-slate-500'
                }`}
              >
                <Home className="w-5 h-5" />
              </div>
              <span
                className={`text-[11px] font-semibold ${
                  activeTab === 'home' ? 'text-teal-800' : 'text-slate-500'
                }`}
              >
                Início
              </span>
            </button>

            <button
              onClick={() => setActiveTab('stock')}
              className="flex flex-col items-center gap-1 py-1"
            >
              <div
                className={`px-4 py-1 rounded-full transition-colors ${
                  activeTab === 'stock' ? 'bg-teal-100 text-teal-800' : 'text-slate-500'
                }`}
              >
                <Package className="w-5 h-5" />
              </div>
              <span
                className={`text-[11px] font-semibold ${
                  activeTab === 'stock' ? 'text-teal-800' : 'text-slate-500'
                }`}
              >
                Estoque
              </span>
            </button>

            <button
              onClick={() => setActiveTab('shopping')}
              className="flex flex-col items-center gap-1 py-1 relative"
            >
              <div
                className={`px-4 py-1 rounded-full transition-colors relative ${
                  activeTab === 'shopping' ? 'bg-teal-100 text-teal-800' : 'text-slate-500'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
                {shoppingListItems.length > 0 && (
                  <span className="absolute -top-0.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {shoppingListItems.length}
                  </span>
                )}
              </div>
              <span
                className={`text-[11px] font-semibold ${
                  activeTab === 'shopping' ? 'text-teal-800' : 'text-slate-500'
                }`}
              >
                Compras
              </span>
            </button>

            <button
              onClick={() => openAddModal(selectedCategory)}
              className="flex flex-col items-center gap-1 py-1"
            >
              <div className="px-4 py-1 rounded-full bg-teal-700 text-white shadow-sm active:scale-95 transition-transform">
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-teal-800">Adicionar</span>
            </button>
          </div>
        </nav>

        {/* MODAL DE ADICIONAR / EDITAR ITEM (Bottom Sheet estilo Android) */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px]">
            <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">
                  {editingItem ? 'Editar Item' : 'Novo Item no Estoque'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveItem} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Nome do produto
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ex: Arroz branco, Detergente..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Local / Categoria
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Qtd. atual
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Qtd. mínima
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={formData.minQuantity}
                      onChange={(e) => setFormData({ ...formData, minQuantity: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Unidade
                    </label>
                    <select
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <PackSizeField
                  unit={formData.unit}
                  size={formData.packSize}
                  sizeUnit={formData.packUnit}
                  onChange={(packSize, packUnit) => setFormData((prev) => ({ ...prev, packSize, packUnit }))}
                />

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Data de validade (Opcional)
                  </label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                  />
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                          formData.hasOpenedPackage
                            ? 'bg-sky-100 text-sky-700'
                            : 'bg-slate-200/70 text-slate-500'
                        }`}
                      >
                        <PackageOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">Pacote aberto?</p>
                        <p className="text-[11px] text-slate-500">
                          Controle a validade após abrir
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={formData.hasOpenedPackage}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          hasOpenedPackage: !prev.hasOpenedPackage,
                          openedExpirationDate: !prev.hasOpenedPackage
                            ? prev.openedExpirationDate
                            : '',
                        }))
                      }
                      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 ease-in-out ${
                        formData.hasOpenedPackage
                          ? 'bg-teal-700 border-teal-700'
                          : 'bg-slate-200 border-slate-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ease-in-out mt-0.5 ${
                          formData.hasOpenedPackage ? 'translate-x-5 ml-0.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  {formData.hasOpenedPackage && (
                    <label className="block text-xs font-bold text-slate-600">
                      Aberto em (opcional)
                      <input
                        type="date"
                        value={formData.openedAt || ''}
                        onChange={(e) => setFormData({ ...formData, openedAt: e.target.value })}
                        className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                      />
                    </label>
                  )}

                  {formData.hasOpenedPackage && (
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1.5">
                        Validade após aberto
                      </label>
                      <input
                        type="date"
                        value={formData.openedExpirationDate}
                        onChange={(e) =>
                          setFormData({ ...formData, openedExpirationDate: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                      />
                    </div>
                  )}
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 rounded-xl font-bold text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl font-bold text-sm text-white bg-teal-700 hover:bg-teal-800 shadow-sm transition-colors"
                  >
                    {editingItem ? 'Salvar alterações' : 'Adicionar item'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL DE CONFIRMAÇÃO DE COMPRA (Bottom Sheet estilo Android MD3) */}
        {purchaseItem && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px]">
            <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between mb-4">
                <div className="min-w-0 pr-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                    Registrar Compra
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 truncate">
                    {purchaseItem.name}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {getCategoryMeta(purchaseItem.category).label} • Atual:{' '}
                    <span className="font-semibold text-slate-700">
                      {describeAmount(purchaseItem, remainingOf(purchaseItem))}
                    </span>{' '}
                    (Mín: {purchaseItem.minQuantity})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPurchaseItem(null)}
                  className="p-2 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleConfirmPurchase} className="space-y-4">
                {/* Quantidade comprada com botões +/- */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Quantidade comprada ({purchaseItem.unit})
                  </label>
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handlePurchaseQtyStep(-1)}
                      className="w-11 h-11 rounded-2xl bg-white border border-slate-200 text-slate-700 shadow-sm flex items-center justify-center active:scale-95 transition-transform"
                      aria-label="Diminuir quantidade comprada"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <input
                      type="number"
                      step="any"
                      min="0.1"
                      required
                      value={purchaseForm.quantity}
                      onChange={(e) =>
                        setPurchaseForm({ ...purchaseForm, quantity: e.target.value })
                      }
                      className="flex-1 text-center text-xl font-bold text-slate-900 bg-white border border-slate-300 rounded-2xl py-2 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                    />
                    <button
                      type="button"
                      onClick={() => handlePurchaseQtyStep(1)}
                      className="w-11 h-11 rounded-2xl bg-teal-700 text-white shadow-sm flex items-center justify-center active:scale-95 transition-transform"
                      aria-label="Aumentar quantidade comprada"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Data de validade do produto comprado */}
                <div className="p-3.5 rounded-2xl bg-teal-50/50 border border-teal-200/70">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-teal-900 mb-1.5">
                    <Calendar className="w-4 h-4 text-teal-700" />
                    Data de validade do produto (Opcional)
                  </label>
                  <input
                    type="date"
                    value={purchaseForm.expiryDate}
                    onChange={(e) =>
                      setPurchaseForm({ ...purchaseForm, expiryDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-teal-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                  />
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setPurchaseItem(null)}
                    className="flex-1 py-3 rounded-xl font-bold text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl font-bold text-sm text-white bg-teal-700 hover:bg-teal-800 shadow-sm transition-colors"
                  >
                    Confirmar compra
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL DE NOVO LOCAL */}
        {isCategoryModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px]">
            <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Novo local</h2>
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  aria-label="Fechar"
                  className="p-2 rounded-full bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateCategory} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Nome do local</label>
                  <input
                    type="text"
                    required
                    value={newCategoryForm.label}
                    onChange={(e) => setNewCategoryForm({ ...newCategoryForm, label: e.target.value })}
                    placeholder="Ex: Garagem, Escritório..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                  />
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-700 mb-1.5">Ícone</p>
                  <div className="grid grid-cols-7 gap-2">
                    {Object.entries(ICON_MAP).map(([key, Icon]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setNewCategoryForm({ ...newCategoryForm, iconKey: key })}
                        aria-label={`Ícone ${key}`}
                        aria-pressed={newCategoryForm.iconKey === key}
                        className={`h-10 rounded-xl border flex items-center justify-center ${
                          newCategoryForm.iconKey === key
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-700 mb-1.5">Cor</p>
                  <div className="flex flex-wrap gap-2.5">
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setNewCategoryForm({ ...newCategoryForm, colorId: c.id })}
                        aria-label={c.label}
                        aria-pressed={newCategoryForm.colorId === c.id}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${c.swatch}`}
                      >
                        {newCategoryForm.colorId === c.id && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl font-bold text-sm text-white bg-teal-700 hover:bg-teal-800"
                >
                  Criar local
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL DE ADICIONAR ITEM DO ESTOQUE À LISTA DE COMPRAS */}
        {isAddToShoppingOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px]">
            <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Adicionar à lista</h2>
                <button
                  type="button"
                  onClick={() => setIsAddToShoppingOpen(false)}
                  aria-label="Fechar"
                  className="p-2 rounded-full bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <input
                type="text"
                value={shoppingSearchQuery}
                onChange={(e) => setShoppingSearchQuery(e.target.value)}
                placeholder="Buscar no estoque..."
                className="w-full px-3.5 py-2.5 mb-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
              />

              {availableToAddToShopping.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">
                  Nenhum item disponível para adicionar.
                </p>
              ) : (
                <div className="space-y-2">
                  {availableToAddToShopping.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleAddManualToShopping(item)}
                      className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 text-left hover:border-teal-400"
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-slate-800 truncate">{item.name}</span>
                        <span className="block text-[11px] text-slate-500">
                          {getCategoryMeta(item.category).shortLabel} • Atual: {describeAmount(item, remainingOf(item))}
                        </span>
                      </span>
                      <Plus className="w-4 h-4 text-teal-700 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* LISTAS DOS BOTÕES DO INÍCIO */}
        {listKind && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50">
            <div role="dialog" aria-label="Lista de itens" className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-slate-900">
                  {{ todos: 'Itens', baixo: 'Alerta baixo', falta: 'Em falta' }[listKind]} ({getSummaryList().length})
                </h2>
                <button
                  type="button"
                  onClick={() => setListKind(null)}
                  aria-label="Fechar lista"
                  className="p-2 rounded-full bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-3">
                <SortChips keys={sortKeys} onChange={setSortKeys} />
              </div>
              <select
                value={listPlace}
                onChange={(e) => setListPlace(e.target.value)}
                aria-label="Filtrar por local"
                className="w-full px-3 py-2 mb-3 rounded-xl border border-slate-300 bg-white text-sm"
              >
                <option value="todos">Todos os locais</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>

              {getSummaryList().length === 0 && (
                <p className="text-sm text-slate-500 text-center py-6">Nenhum item nesta lista.</p>
              )}
              <div className="space-y-2">
                {getSummaryList().map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openProductBatchesModal(item)}
                    className="w-full text-left p-3 rounded-2xl border border-slate-200 hover:border-teal-400"
                  >
                    <span className="block text-sm font-bold text-slate-900">{item.name}</span>
                    <span className="block text-xs text-slate-600">
                      {placesOf(item).map((id) => getCategoryMeta(id).label).join(', ')}
                    </span>
                    <span className="block text-xs text-slate-600">
                      Atual: {describeAmount(item, remainingOf(atPlace(item, listPlace)))}
                      {atPlace(item, listPlace).quantity !== item.quantity ? ` neste local (total ${describeAmount(item, remainingOf(item))})` : ''} • Mín: {item.minQuantity}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {item.expiryDate ? `Val: ${formatDateBR(item.expiryDate)}` : 'Sem validade'}
                    </span>
                    {openSummary(item) && (
                      <span className="block text-xs text-sky-700">
                        {openSummary(item)}
                        {item.openedExpirationDate ? ` • vence ${formatDateBR(item.openedExpirationDate)}` : ''}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CONFIRMAÇÃO DE EXCLUSÃO */}
        {deleteConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/50">
            <div role="alertdialog" className="w-full max-w-xs bg-white rounded-3xl p-5 shadow-2xl">
              <h2 className="text-lg font-bold text-slate-900">Excluir item?</h2>
              <p className="text-sm text-slate-600 mt-2">
                "{items.find((i) => i.id === deleteConfirmId)?.name}" será removido do estoque.
              </p>
              <div className="flex gap-2.5 mt-5">
                <button type="button" onClick={() => setDeleteConfirmId(null)} className="flex-1 py-3 rounded-xl font-bold text-sm text-slate-600 bg-slate-100">
                  Cancelar
                </button>
                <button type="button" onClick={() => handleDeleteItem(deleteConfirmId)} className="flex-1 py-3 rounded-xl font-bold text-sm text-white bg-rose-600">
                  Excluir
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DESFAZER ALTERAÇÕES ESCOLHIDAS */}
        {undoStep && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50">
            <div role="dialog" aria-label="Desfazer alterações" className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[85vh] flex flex-col">
              <h2 className="text-lg font-bold text-slate-900">
                {undoStep === 'escolher' ? 'O que deseja desfazer?' : 'Confirmar?'}
              </h2>
              <p className="text-xs text-slate-500 mt-1 mb-3">
                {undoStep === 'escolher' ? 'Marque só o que quer voltar. As mais recentes aparecem primeiro.' : 'Será desfeito:'}
              </p>
              <div className="overflow-y-auto space-y-2">
                {[...history]
                  .reverse()
                  .filter((e) => undoStep === 'escolher' || undoSelected.includes(e.id))
                  .map((entry) => (
                    <label key={entry.id} className="flex items-start gap-3 p-3 rounded-2xl border border-slate-200">
                      {undoStep === 'escolher' && (
                        <input
                          type="checkbox"
                          checked={undoSelected.includes(entry.id)}
                          onChange={(e) =>
                            setUndoSelected((prev) =>
                              e.target.checked ? [...prev, entry.id] : prev.filter((id) => id !== entry.id)
                            )
                          }
                          className="mt-1 w-5 h-5 shrink-0"
                        />
                      )}
                      <span className="min-w-0">
                        <span className="block text-sm text-slate-800">{entry.text}</span>
                        {entry.time && <span className="block text-[11px] text-slate-500">{entry.time}</span>}
                      </span>
                    </label>
                  ))}
              </div>
              <div className="flex gap-2.5 mt-4">
                <button
                  type="button"
                  onClick={() => setUndoStep(undoStep === 'confirmar' ? 'escolher' : null)}
                  className="flex-1 py-3 rounded-xl font-bold text-sm text-slate-600 bg-slate-100"
                >
                  {undoStep === 'confirmar' ? 'Voltar' : 'Cancelar'}
                </button>
                <button
                  type="button"
                  disabled={!undoSelected.length}
                  onClick={() => (undoStep === 'escolher' ? setUndoStep('confirmar') : handleUndoSelected())}
                  className="flex-1 py-3 rounded-xl font-bold text-sm text-white bg-teal-700 disabled:opacity-40"
                >
                  {undoStep === 'escolher' ? `Desfazer (${undoSelected.length})` : 'Confirmar'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* LISTA DE AMBIENTES */}
        {isPlacesListOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50">
            <div role="dialog" aria-label="Ambientes" className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Ambientes ({categories.length})</h2>
                <button type="button" onClick={() => setIsPlacesListOpen(false)} aria-label="Fechar ambientes" className="p-2 rounded-full bg-slate-100 text-slate-500">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-2">
                {sortedPlaces().map((cat) => {
                  const Icon = getCategoryIcon(cat);
                  const count = items.filter((i) => placesOf(i).includes(cat.id)).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setIsPlacesListOpen(false);
                        navigateToCategory(cat.id);
                      }}
                      className="w-full flex items-center gap-3 p-3 rounded-2xl border border-slate-200 text-left"
                    >
                      <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${cat.bg} ${cat.color}`}>
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="flex-1 min-w-0 text-sm font-bold text-slate-800">{cat.label}</span>
                      <span className="text-xs text-slate-500">{count} {count === 1 ? 'item' : 'itens'}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* MODAL DE LOTES DO PRODUTO */}
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50">
            <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between mb-4">
                <div className="min-w-0 pr-2">
                  <h2 className="text-lg font-bold text-slate-900 truncate">{selectedProduct.name}</h2>
                  <p className="text-xs text-slate-500">
                    Total: {describeAmount(selectedProduct, remainingOf(selectedProduct))}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProductId(null)}
                  aria-label="Fechar"
                  className="p-2 rounded-full bg-slate-100 text-slate-500 shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-3">
                <PackSizeField
                  unit={selectedProduct.unit}
                  size={selectedProduct.packSize}
                  sizeUnit={selectedProduct.packUnit}
                  onChange={(packSize, packUnit) =>
                    setItems((prev) =>
                      prev.map((it) => {
                        if (it.id !== selectedProduct.id) return it;
                        // fixa os lotes antes de mudar o tamanho da embalagem
                        const updated = { ...it, packSize, packUnit };
                        return it.batches?.length ? syncItemFromBatches(updated, it.batches) : updated;
                      })
                    )
                  }
                />
              </div>

              <div className="space-y-3">
                {getItemBatches(selectedProduct).length === 0 && (
                  <p className="text-sm text-slate-500 text-center py-3">Nenhum lote em estoque.</p>
                )}
                {getItemBatches(selectedProduct).map((batch, index) => (
                  <div key={batch.id} className="p-3 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-800">
                        Lote {index + 1}: {describeAmount(selectedProduct, batchRemaining(selectedProduct, batch))}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleRemoveBatch(batch.id)}
                        aria-label="Remover lote"
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500">Quantidade do lote (abertos contam como cheios)</p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSetBatchQty(batch.id, batch.quantity - (['kg', 'L'].includes(selectedProduct.unit) ? 0.5 : 1))}
                        aria-label={`Diminuir lote ${index + 1}`}
                        className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        key={batch.quantity}
                        type="number"
                        step="any"
                        min="0"
                        defaultValue={batch.quantity}
                        onBlur={(e) => e.target.value !== '' && handleSetBatchQty(batch.id, e.target.value)}
                        aria-label={`Quantidade do lote ${index + 1}`}
                        className="w-20 text-center px-2 py-1.5 rounded-xl border border-slate-300 bg-white text-sm font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => handleSetBatchQty(batch.id, Number(batch.quantity) + (['kg', 'L'].includes(selectedProduct.unit) ? 0.5 : 1))}
                        aria-label={`Aumentar lote ${index + 1}`}
                        className="w-9 h-9 rounded-full bg-teal-700 text-white flex items-center justify-center shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 space-y-2">
                      <p className="text-xs font-bold text-slate-600">
                        Está em: {getCategoryMeta(batch.category || selectedProduct.category).label}
                      </p>
                      {(() => {
                        const choice = getMoveChoice(batch);
                        const set = (patch) =>
                          setMoveForm({ ...moveForm, [batch.id]: { ...moveForm[batch.id], ...patch } });
                        return (
                          <div className="space-y-2">
                            <label className="block text-xs font-bold text-slate-600">
                              O que mover
                              <select
                                value={choice.what}
                                onChange={(e) => set({ what: e.target.value })}
                                aria-label={`O que mover do lote ${index + 1}`}
                                className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                              >
                                {choice.levels.map((level, i) => (
                                  <option key={i} value={String(i)}>
                                    1 aberto ({OPEN_LEVELS.find((l) => l.id === level)?.label.toLowerCase() || 'nível não informado'}
                                    {MEASURES[selectedProduct.unit] || Number(selectedProduct.packSize) > 0
                                      ? `: ${describeAmount(selectedProduct, Math.min(packAmount(selectedProduct, batch), batch.quantity) * (LEVEL_FRACTION[level] ?? 1))}`
                                      : ''})
                                  </option>
                                ))}
                                {choice.closed > 0 && (
                                  <option value="closed">Fechados ({describeAmount(selectedProduct, choice.closed)} no lote)</option>
                                )}
                              </select>
                            </label>
                            {choice.what === 'closed' && (
                              <label className="block text-xs font-bold text-slate-600">
                                Quantos mover
                                <input
                                  type="number"
                                  step="any"
                                  min="0"
                                  value={choice.qty}
                                  onChange={(e) => set({ qty: e.target.value })}
                                  aria-label={`Quantidade a mover do lote ${index + 1}`}
                                  className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                                />
                              </label>
                            )}
                          </div>
                        );
                      })()}
                      <div className="flex gap-2">
                        <select
                          value={moveForm[batch.id]?.to || ''}
                          onChange={(e) => setMoveForm({ ...moveForm, [batch.id]: { ...moveForm[batch.id], to: e.target.value } })}
                          aria-label={`Destino do lote ${index + 1}`}
                          className="flex-1 min-w-0 px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                        >
                          <option value="">Mover para...</option>
                          {categories
                            .filter((c) => c.id !== (batch.category || selectedProduct.category))
                            .map((c) => (
                              <option key={c.id} value={c.id}>{c.label}</option>
                            ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleMoveBatch(batch.id)}
                          aria-label={`Mover lote ${index + 1}`}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-teal-700"
                        >
                          Mover
                        </button>
                      </div>
                    </div>
                    <label className="block text-xs font-bold text-slate-600">
                      Validade
                      <input
                        type="date"
                        value={batch.expiryDate || ''}
                        onChange={(e) => handleUpdateBatch(batch.id, { expiryDate: e.target.value })}
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                      />
                    </label>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-600">Quantos abertos</p>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleSetOpenCount(batch, openLevelsOf(batch).length - 1)}
                          aria-label={`Menos um aberto no lote ${index + 1}`}
                          className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm font-bold">{openLevelsOf(batch).length}</span>
                        <button
                          type="button"
                          onClick={() => handleSetOpenCount(batch, openLevelsOf(batch).length + 1)}
                          aria-label={`Mais um aberto no lote ${index + 1}`}
                          className="w-8 h-8 rounded-full bg-sky-700 text-white flex items-center justify-center"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    {openLevelsOf(batch).map((level, i) => (
                      <label key={i} className="block text-xs font-bold text-slate-600">
                        Nível do aberto {i + 1}
                        <select
                          value={level}
                          onChange={(e) =>
                            handleUpdateBatch(batch.id, {
                              openLevels: openLevelsOf(batch).map((v, j) => (j === i ? e.target.value : v)),
                            })
                          }
                          aria-label={`Nível do aberto ${i + 1} do lote ${index + 1}`}
                          className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                        >
                          <option value="">Não informado</option>
                          {OPEN_LEVELS.map((l) => (
                            <option key={l.id} value={l.id}>{l.label}</option>
                          ))}
                        </select>
                      </label>
                    ))}
                    {batch.isOpened && (
                      <label className="block text-xs font-bold text-slate-600">
                        Aberto em (opcional)
                        <input
                          type="date"
                          value={batch.openedAt || ''}
                          onChange={(e) => handleUpdateBatch(batch.id, { openedAt: e.target.value })}
                          aria-label={`Aberto em, lote ${index + 1}`}
                          className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                        />
                      </label>
                    )}
                    {batch.isOpened && (
                      <label className="block text-xs font-bold text-slate-600">
                        Validade após aberto
                        <input
                          type="date"
                          value={batch.openedExpirationDate || ''}
                          onChange={(e) => handleUpdateBatch(batch.id, { openedExpirationDate: e.target.value })}
                          className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                        />
                      </label>
                    )}
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddBatch} className="mt-4 p-3 rounded-2xl bg-teal-50/60 border border-teal-200 space-y-2">
                <p className="text-sm font-bold text-teal-900">Novo lote</p>
                <label className="block text-xs font-bold text-slate-600">
                  Quantidade ({selectedProduct.unit})
                  <input
                    type="number"
                    step="any"
                    min="0.1"
                    required
                    value={newBatchForm.quantity}
                    onChange={(e) => setNewBatchForm({ ...newBatchForm, quantity: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                </label>
                <label className="block text-xs font-bold text-slate-600">
                  Validade (opcional)
                  <input
                    type="date"
                    value={newBatchForm.expiryDate}
                    onChange={(e) => setNewBatchForm({ ...newBatchForm, expiryDate: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                </label>
                <button type="submit" className="w-full py-2.5 rounded-xl font-bold text-sm text-white bg-teal-700">
                  Adicionar lote
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL DE EXCLUSÃO DE LOCAIS */}
        {isManagePlacesOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50">
            <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Excluir local</h2>
                <button
                  type="button"
                  onClick={() => setIsManagePlacesOpen(false)}
                  aria-label="Fechar"
                  className="p-2 rounded-full bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {categories.length === 1 && (
                <p className="text-xs text-slate-500 mb-3">É preciso manter ao menos um local.</p>
              )}
              <div className="space-y-2">
                {categories.map((cat) => {
                  const count = items.filter((i) => placesOf(i).includes(cat.id)).length;
                  const others = categories.filter((c) => c.id !== cat.id);
                  return (
                    <div key={cat.id} className="p-3 rounded-2xl border border-slate-200">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-800 min-w-0 truncate">
                          {cat.label} ({count})
                        </p>
                        <button
                          type="button"
                          disabled={categories.length === 1}
                          onClick={() => setCategoryToDelete({ id: cat.id, target: others[0]?.id })}
                          aria-label={`Excluir local ${cat.label}`}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 disabled:opacity-30"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {categoryToDelete?.id === cat.id && (
                        <div className="mt-2 space-y-2">
                          {count > 0 && (
                            <label className="block text-xs font-bold text-slate-600">
                              Mover os itens para
                              <select
                                value={categoryToDelete.target}
                                onChange={(e) => setCategoryToDelete({ id: cat.id, target: e.target.value })}
                                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                              >
                                {others.map((c) => (
                                  <option key={c.id} value={c.id}>{c.label}</option>
                                ))}
                              </select>
                            </label>
                          )}
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setCategoryToDelete(null)}
                              className="flex-1 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100"
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              onClick={handleDeleteCategory}
                              className="flex-1 py-2 rounded-xl text-xs font-bold text-white bg-rose-600"
                            >
                              Confirmar exclusão
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* MODAL DE SINCRONIZAÇÃO JSON / DRIVE */}
        {isSyncModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px]">
            <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                    Nuvem & Backup
                  </p>
                  <h2 className="text-lg font-bold text-slate-900">Sincronizar via JSON</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSyncModalOpen(false)}
                  className="p-2 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Link direto de JSON (Drive / Nuvem) */}
                <div className="p-3.5 rounded-2xl bg-teal-50/60 border border-teal-200/80 space-y-2.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-teal-900">
                    <Link2 className="w-4 h-4 text-teal-700" />
                    Link da pasta ou do arquivo no Drive
                  </label>
                  <input
                    type="url"
                    value={syncUrl}
                    onChange={(e) => setSyncUrl(e.target.value)}
                    placeholder="https://drive.google.com/drive/folders/..."
                    className="w-full px-3 py-2 rounded-xl border border-teal-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleFetchFromUrl(false)}
                      disabled={isSyncing}
                      className="flex-1 py-2 rounded-xl text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                      {isSyncing ? 'Atualizando...' : 'Atualizar do link'}
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenDrive}
                      aria-label="Abrir o Google Drive"
                      className="px-3 py-2 rounded-xl text-[11px] font-bold border bg-white text-teal-800 border-teal-200 flex items-center gap-1.5"
                    >
                      <FolderOpen className="w-4 h-4" /> Drive
                    </button>
                  </div>
                  {lastSyncedAt && (
                    <p className="text-[10px] text-teal-800">
                      Última sincronização: <strong>{lastSyncedAt}</strong>
                    </p>
                  )}
                </div>

                {/* Área do JSON para gerar, copiar, baixar ou colar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">Dados em JSON</label>
                    <button
                      type="button"
                      onClick={handleGenerateJson}
                      className="text-[11px] font-bold text-teal-700 hover:underline"
                    >
                      Gerar JSON atual
                    </button>
                  </div>
                  <textarea
                    value={jsonText}
                    onChange={(e) => setJsonText(e.target.value)}
                    rows={7}
                    placeholder="Cole aqui o JSON recebido de outro celular..."
                    className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 font-mono text-[11px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleCopyJson}
                      className="py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 flex items-center justify-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copiar JSON
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadJson}
                      className="py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Salvar .json
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="py-2.5 rounded-xl text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 flex items-center justify-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /> Abrir arquivo .json
                      <input
                        type="file"
                        accept=".json,application/json"
                        onChange={handleImportFile}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleImportFromText}
                      className="py-2.5 rounded-xl text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" /> Aplicar JSON
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
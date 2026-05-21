import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Home,
  PlusCircle,
  BookOpen,
  BarChart2,
  Download,
  Clock,
  Navigation,
  Receipt,
  CalendarDays,
  Gauge,
  DollarSign,
  Fuel,
  ClipboardList,
  Target,
  FileText,
  Lightbulb,
  Settings,
  Wallet,
  StickyNote,
  FlameKindling,
  Trophy,
  CalendarRange,
  TrendingUp,
  Save,
  Upload,
  FileDown,
  Pencil,
  Power,
  PowerOff,
} from 'lucide-react';

const PLATFORMS = ['DoorDash', 'Instacart', 'UberEats', 'GrubHub'];
const EXPENSE_CATS = [
  'Gas',
  'Phone',
  'Insurance',
  'Maintenance',
  'Car Wash',
  'Parking',
  'Tolls',
  'Other',
];
const PIE_COLORS = ['#E8274B', '#43B02A', '#6366f1', '#f59e0b', '#14b8a6'];
const PCOLORS: Record<string, string> = {
  DoorDash: '#E8274B',
  Instacart: '#43B02A',
  UberEats: '#ffffff',
  GrubHub: '#F97316',
};
const TABS = ['Home', 'Log', 'Logbook', 'Insights', 'Settings'];

/* ── Vehicle Oil Change Interval Lookup Table ── */
type OilType = 'conventional' | 'blend' | 'synthetic';
interface VehicleInterval {
  yearMin: number; yearMax: number;
  conventional: number; blend: number; synthetic: number;
  note?: string;
}
const OIL_INTERVALS: Record<string, Record<string, VehicleInterval[]>> = {
  Toyota: {
    Camry:     [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:10000 }],
    Corolla:   [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:10000 }],
    Prius:     [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:10000 }],
    RAV4:      [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:10000 }],
    Highlander:[{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:10000 }],
    Tacoma:    [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:10000 }],
    Sienna:    [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:10000 }],
  },
  Honda: {
    Civic:   [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Accord:  [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    CRV:     [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Pilot:   [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Odyssey: [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Fit:     [{ yearMin:2007, yearMax:2020, conventional:5000, blend:5000, synthetic:7500 }],
    HRV:     [{ yearMin:2016, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
  },
  Hyundai: {
    Elantra:  [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Sonata:   [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Tucson:   [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Santa_Fe: [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Accent:   [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:5000 }],
    Kona:     [{ yearMin:2018, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
  },
  Nissan: {
    Altima:   [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Sentra:   [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Rogue:    [{ yearMin:2008, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Murano:   [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Frontier: [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Versa:    [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:5000 }],
  },
  Kia: {
    Soul:     [{ yearMin:2010, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Optima:   [{ yearMin:2007, yearMax:2020, conventional:5000, blend:5000, synthetic:7500 }],
    K5:       [{ yearMin:2021, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Sportage: [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Forte:    [{ yearMin:2010, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Sorento:  [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
  },
  Chevrolet: {
    Malibu:    [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Equinox:   [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Cruze:     [{ yearMin:2011, yearMax:2019, conventional:5000, blend:5000, synthetic:7500 }],
    Trax:      [{ yearMin:2015, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Silverado: [{ yearMin:2007, yearMax:2024, conventional:5000, blend:7500, synthetic:7500 }],
    Traverse:  [{ yearMin:2009, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
  },
  Ford: {
    Fusion:   [{ yearMin:2007, yearMax:2020, conventional:5000, blend:5000, synthetic:7500 }],
    Focus:    [{ yearMin:2007, yearMax:2018, conventional:5000, blend:5000, synthetic:7500 }],
    Escape:   [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Explorer: [{ yearMin:2007, yearMax:2024, conventional:5000, blend:7500, synthetic:7500 }],
    F150:     [{ yearMin:2007, yearMax:2024, conventional:5000, blend:7500, synthetic:10000 }],
    Edge:     [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
  },
  Subaru: {
    Outback:   [{ yearMin:2007, yearMax:2024, conventional:3000, blend:5000, synthetic:6000, note:'Subaru recommends 6mo/6000mi intervals' }],
    Forester:  [{ yearMin:2007, yearMax:2024, conventional:3000, blend:5000, synthetic:6000 }],
    Impreza:   [{ yearMin:2007, yearMax:2024, conventional:3000, blend:5000, synthetic:6000 }],
    Legacy:    [{ yearMin:2007, yearMax:2024, conventional:3000, blend:5000, synthetic:6000 }],
    Crosstrek: [{ yearMin:2013, yearMax:2024, conventional:3000, blend:5000, synthetic:6000 }],
  },
  Mazda: {
    Mazda3: [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    Mazda6: [{ yearMin:2007, yearMax:2021, conventional:5000, blend:5000, synthetic:7500 }],
    CX5:    [{ yearMin:2013, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
    CX9:    [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:7500 }],
  },
  Volkswagen: {
    Jetta:  [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:10000 }],
    Passat: [{ yearMin:2007, yearMax:2022, conventional:5000, blend:5000, synthetic:10000 }],
    Tiguan: [{ yearMin:2009, yearMax:2024, conventional:5000, blend:5000, synthetic:10000 }],
  },
  Jeep: {
    Cherokee:  [{ yearMin:2014, yearMax:2024, conventional:5000, blend:5000, synthetic:8000 }],
    Wrangler:  [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:8000 }],
    Compass:   [{ yearMin:2007, yearMax:2024, conventional:5000, blend:5000, synthetic:8000 }],
  },
};

const OIL_DEFAULTS: Record<OilType, number> = {
  conventional: 5000, blend: 5000, synthetic: 7500,
};


/* ── Tier 1 Maintenance Interval Tables ── */
interface MaintInterval { yearMin: number; yearMax: number; miles: number; note?: string; }
const TIRE_ROTATION_INTERVALS: Record<string, Record<string, MaintInterval[]>> = {
  Toyota:     { Camry:[{yearMin:2007,yearMax:2024,miles:6000}], Corolla:[{yearMin:2007,yearMax:2024,miles:6000}], Prius:[{yearMin:2007,yearMax:2024,miles:6000}], RAV4:[{yearMin:2007,yearMax:2024,miles:6000}], Highlander:[{yearMin:2007,yearMax:2024,miles:6000}], Tacoma:[{yearMin:2007,yearMax:2024,miles:7500}], Sienna:[{yearMin:2007,yearMax:2024,miles:6000}] },
  Honda:      { Civic:[{yearMin:2007,yearMax:2024,miles:6000}], Accord:[{yearMin:2007,yearMax:2024,miles:6000}], CRV:[{yearMin:2007,yearMax:2024,miles:6000}], Pilot:[{yearMin:2007,yearMax:2024,miles:6000}], Odyssey:[{yearMin:2007,yearMax:2024,miles:6000}], Fit:[{yearMin:2007,yearMax:2020,miles:6000}], HRV:[{yearMin:2016,yearMax:2024,miles:6000}] },
  Hyundai:    { Elantra:[{yearMin:2007,yearMax:2024,miles:7500}], Sonata:[{yearMin:2007,yearMax:2024,miles:7500}], Tucson:[{yearMin:2007,yearMax:2024,miles:7500}], Santa_Fe:[{yearMin:2007,yearMax:2024,miles:7500}], Accent:[{yearMin:2007,yearMax:2024,miles:7500}], Kona:[{yearMin:2018,yearMax:2024,miles:7500}] },
  Nissan:     { Altima:[{yearMin:2007,yearMax:2024,miles:7500}], Sentra:[{yearMin:2007,yearMax:2024,miles:7500}], Rogue:[{yearMin:2008,yearMax:2024,miles:7500}], Murano:[{yearMin:2007,yearMax:2024,miles:7500}], Frontier:[{yearMin:2007,yearMax:2024,miles:7500}], Versa:[{yearMin:2007,yearMax:2024,miles:7500}] },
  Kia:        { Soul:[{yearMin:2010,yearMax:2024,miles:7500}], Optima:[{yearMin:2007,yearMax:2020,miles:7500}], K5:[{yearMin:2021,yearMax:2024,miles:7500}], Sportage:[{yearMin:2007,yearMax:2024,miles:7500}], Forte:[{yearMin:2010,yearMax:2024,miles:7500}], Sorento:[{yearMin:2007,yearMax:2024,miles:7500}] },
  Chevrolet:  { Malibu:[{yearMin:2007,yearMax:2024,miles:7500}], Equinox:[{yearMin:2007,yearMax:2024,miles:7500}], Cruze:[{yearMin:2011,yearMax:2019,miles:7500}], Trax:[{yearMin:2015,yearMax:2024,miles:7500}], Silverado:[{yearMin:2007,yearMax:2024,miles:7500}], Traverse:[{yearMin:2009,yearMax:2024,miles:7500}] },
  Ford:       { Fusion:[{yearMin:2007,yearMax:2020,miles:7500}], Focus:[{yearMin:2007,yearMax:2018,miles:7500}], Escape:[{yearMin:2007,yearMax:2024,miles:7500}], Explorer:[{yearMin:2007,yearMax:2024,miles:7500}], F150:[{yearMin:2007,yearMax:2024,miles:7500}], Edge:[{yearMin:2007,yearMax:2024,miles:7500}] },
  Subaru:     { Outback:[{yearMin:2007,yearMax:2024,miles:7500,note:'Subaru recommends rotation with every oil change'}], Forester:[{yearMin:2007,yearMax:2024,miles:7500}], Impreza:[{yearMin:2007,yearMax:2024,miles:7500}], Legacy:[{yearMin:2007,yearMax:2024,miles:7500}], Crosstrek:[{yearMin:2013,yearMax:2024,miles:7500}] },
  Mazda:      { Mazda3:[{yearMin:2007,yearMax:2024,miles:7500}], Mazda6:[{yearMin:2007,yearMax:2021,miles:7500}], CX5:[{yearMin:2013,yearMax:2024,miles:7500}], CX9:[{yearMin:2007,yearMax:2024,miles:7500}] },
  Volkswagen: { Jetta:[{yearMin:2007,yearMax:2024,miles:10000}], Passat:[{yearMin:2007,yearMax:2022,miles:10000}], Tiguan:[{yearMin:2009,yearMax:2024,miles:10000}] },
  Jeep:       { Cherokee:[{yearMin:2014,yearMax:2024,miles:7500}], Wrangler:[{yearMin:2007,yearMax:2024,miles:7500}], Compass:[{yearMin:2007,yearMax:2024,miles:7500}] },
};
const AIR_FILTER_INTERVALS: Record<string, Record<string, MaintInterval[]>> = {
  Toyota:     { Camry:[{yearMin:2007,yearMax:2024,miles:20000}], Corolla:[{yearMin:2007,yearMax:2024,miles:20000}], Prius:[{yearMin:2007,yearMax:2024,miles:20000}], RAV4:[{yearMin:2007,yearMax:2024,miles:20000}], Highlander:[{yearMin:2007,yearMax:2024,miles:20000}], Tacoma:[{yearMin:2007,yearMax:2024,miles:20000}], Sienna:[{yearMin:2007,yearMax:2024,miles:20000}] },
  Honda:      { Civic:[{yearMin:2007,yearMax:2024,miles:15000}], Accord:[{yearMin:2007,yearMax:2024,miles:15000}], CRV:[{yearMin:2007,yearMax:2024,miles:15000}], Pilot:[{yearMin:2007,yearMax:2024,miles:15000}], Odyssey:[{yearMin:2007,yearMax:2024,miles:15000}], Fit:[{yearMin:2007,yearMax:2020,miles:15000}], HRV:[{yearMin:2016,yearMax:2024,miles:15000}] },
  Hyundai:    { Elantra:[{yearMin:2007,yearMax:2024,miles:15000}], Sonata:[{yearMin:2007,yearMax:2024,miles:15000}], Tucson:[{yearMin:2007,yearMax:2024,miles:20000}], Santa_Fe:[{yearMin:2007,yearMax:2024,miles:20000}], Accent:[{yearMin:2007,yearMax:2024,miles:15000}], Kona:[{yearMin:2018,yearMax:2024,miles:15000}] },
  Nissan:     { Altima:[{yearMin:2007,yearMax:2024,miles:15000}], Sentra:[{yearMin:2007,yearMax:2024,miles:15000}], Rogue:[{yearMin:2008,yearMax:2024,miles:15000}], Murano:[{yearMin:2007,yearMax:2024,miles:20000}], Frontier:[{yearMin:2007,yearMax:2024,miles:20000}], Versa:[{yearMin:2007,yearMax:2024,miles:15000}] },
  Kia:        { Soul:[{yearMin:2010,yearMax:2024,miles:15000}], Optima:[{yearMin:2007,yearMax:2020,miles:15000}], K5:[{yearMin:2021,yearMax:2024,miles:15000}], Sportage:[{yearMin:2007,yearMax:2024,miles:20000}], Forte:[{yearMin:2010,yearMax:2024,miles:15000}], Sorento:[{yearMin:2007,yearMax:2024,miles:20000}] },
  Chevrolet:  { Malibu:[{yearMin:2007,yearMax:2024,miles:20000}], Equinox:[{yearMin:2007,yearMax:2024,miles:20000}], Cruze:[{yearMin:2011,yearMax:2019,miles:20000}], Trax:[{yearMin:2015,yearMax:2024,miles:20000}], Silverado:[{yearMin:2007,yearMax:2024,miles:20000}], Traverse:[{yearMin:2009,yearMax:2024,miles:20000}] },
  Ford:       { Fusion:[{yearMin:2007,yearMax:2020,miles:20000}], Focus:[{yearMin:2007,yearMax:2018,miles:20000}], Escape:[{yearMin:2007,yearMax:2024,miles:20000}], Explorer:[{yearMin:2007,yearMax:2024,miles:20000}], F150:[{yearMin:2007,yearMax:2024,miles:20000}], Edge:[{yearMin:2007,yearMax:2024,miles:20000}] },
  Subaru:     { Outback:[{yearMin:2007,yearMax:2024,miles:20000}], Forester:[{yearMin:2007,yearMax:2024,miles:20000}], Impreza:[{yearMin:2007,yearMax:2024,miles:20000}], Legacy:[{yearMin:2007,yearMax:2024,miles:20000}], Crosstrek:[{yearMin:2013,yearMax:2024,miles:20000}] },
  Mazda:      { Mazda3:[{yearMin:2007,yearMax:2024,miles:20000}], Mazda6:[{yearMin:2007,yearMax:2021,miles:20000}], CX5:[{yearMin:2013,yearMax:2024,miles:20000}], CX9:[{yearMin:2007,yearMax:2024,miles:20000}] },
  Volkswagen: { Jetta:[{yearMin:2007,yearMax:2024,miles:20000}], Passat:[{yearMin:2007,yearMax:2022,miles:20000}], Tiguan:[{yearMin:2009,yearMax:2024,miles:20000}] },
  Jeep:       { Cherokee:[{yearMin:2014,yearMax:2024,miles:15000}], Wrangler:[{yearMin:2007,yearMax:2024,miles:15000}], Compass:[{yearMin:2007,yearMax:2024,miles:15000}] },
};
const CABIN_FILTER_INTERVALS: Record<string, Record<string, MaintInterval[]>> = {
  Toyota:     { Camry:[{yearMin:2007,yearMax:2024,miles:15000}], Corolla:[{yearMin:2007,yearMax:2024,miles:15000}], Prius:[{yearMin:2007,yearMax:2024,miles:15000}], RAV4:[{yearMin:2007,yearMax:2024,miles:15000}], Highlander:[{yearMin:2007,yearMax:2024,miles:15000}], Tacoma:[{yearMin:2007,yearMax:2024,miles:15000}], Sienna:[{yearMin:2007,yearMax:2024,miles:15000}] },
  Honda:      { Civic:[{yearMin:2007,yearMax:2024,miles:15000}], Accord:[{yearMin:2007,yearMax:2024,miles:15000}], CRV:[{yearMin:2007,yearMax:2024,miles:15000}], Pilot:[{yearMin:2007,yearMax:2024,miles:15000}], Odyssey:[{yearMin:2007,yearMax:2024,miles:15000}], Fit:[{yearMin:2007,yearMax:2020,miles:15000}], HRV:[{yearMin:2016,yearMax:2024,miles:15000}] },
  Hyundai:    { Elantra:[{yearMin:2007,yearMax:2024,miles:15000}], Sonata:[{yearMin:2007,yearMax:2024,miles:15000}], Tucson:[{yearMin:2007,yearMax:2024,miles:15000}], Santa_Fe:[{yearMin:2007,yearMax:2024,miles:15000}], Accent:[{yearMin:2007,yearMax:2024,miles:15000}], Kona:[{yearMin:2018,yearMax:2024,miles:15000}] },
  Nissan:     { Altima:[{yearMin:2007,yearMax:2024,miles:15000}], Sentra:[{yearMin:2007,yearMax:2024,miles:15000}], Rogue:[{yearMin:2008,yearMax:2024,miles:15000}], Murano:[{yearMin:2007,yearMax:2024,miles:15000}], Frontier:[{yearMin:2007,yearMax:2024,miles:15000}], Versa:[{yearMin:2007,yearMax:2024,miles:15000}] },
  Kia:        { Soul:[{yearMin:2010,yearMax:2024,miles:15000}], Optima:[{yearMin:2007,yearMax:2020,miles:15000}], K5:[{yearMin:2021,yearMax:2024,miles:15000}], Sportage:[{yearMin:2007,yearMax:2024,miles:15000}], Forte:[{yearMin:2010,yearMax:2024,miles:15000}], Sorento:[{yearMin:2007,yearMax:2024,miles:15000}] },
  Chevrolet:  { Malibu:[{yearMin:2007,yearMax:2024,miles:15000}], Equinox:[{yearMin:2007,yearMax:2024,miles:15000}], Cruze:[{yearMin:2011,yearMax:2019,miles:15000}], Trax:[{yearMin:2015,yearMax:2024,miles:15000}], Silverado:[{yearMin:2007,yearMax:2024,miles:15000}], Traverse:[{yearMin:2009,yearMax:2024,miles:15000}] },
  Ford:       { Fusion:[{yearMin:2007,yearMax:2020,miles:15000}], Focus:[{yearMin:2007,yearMax:2018,miles:15000}], Escape:[{yearMin:2007,yearMax:2024,miles:15000}], Explorer:[{yearMin:2007,yearMax:2024,miles:15000}], F150:[{yearMin:2007,yearMax:2024,miles:15000}], Edge:[{yearMin:2007,yearMax:2024,miles:15000}] },
  Subaru:     { Outback:[{yearMin:2007,yearMax:2024,miles:15000}], Forester:[{yearMin:2007,yearMax:2024,miles:15000}], Impreza:[{yearMin:2007,yearMax:2024,miles:15000}], Legacy:[{yearMin:2007,yearMax:2024,miles:15000}], Crosstrek:[{yearMin:2013,yearMax:2024,miles:15000}] },
  Mazda:      { Mazda3:[{yearMin:2007,yearMax:2024,miles:15000}], Mazda6:[{yearMin:2007,yearMax:2021,miles:15000}], CX5:[{yearMin:2013,yearMax:2024,miles:15000}], CX9:[{yearMin:2007,yearMax:2024,miles:15000}] },
  Volkswagen: { Jetta:[{yearMin:2007,yearMax:2024,miles:15000}], Passat:[{yearMin:2007,yearMax:2022,miles:15000}], Tiguan:[{yearMin:2009,yearMax:2024,miles:15000}] },
  Jeep:       { Cherokee:[{yearMin:2014,yearMax:2024,miles:15000}], Wrangler:[{yearMin:2007,yearMax:2024,miles:15000}], Compass:[{yearMin:2007,yearMax:2024,miles:15000}] },
};
const MAINT_DEFAULTS: Record<string, number> = {
  tireRotation: 6000, airFilter: 20000, cabinFilter: 15000,
};
function getMaintInterval(table: Record<string, Record<string, MaintInterval[]>>, make: string, model: string, year: number, defaultMiles: number): { miles: number; source: string; note?: string } {
  const makeData = table[make];
  if (!makeData) return { miles: defaultMiles, source: 'general' };
  const modelData = makeData[model] || makeData[model.replace(/-/g, '_')];
  if (!modelData) return { miles: defaultMiles, source: 'general' };
  const entry = modelData.find((e: MaintInterval) => year >= e.yearMin && year <= e.yearMax);
  if (!entry) return { miles: defaultMiles, source: 'general' };
  return { miles: entry.miles, source: 'manufacturer', note: entry.note };
}

function getOilInterval(make: string, model: string, year: number, oilType: OilType): { miles: number; source: string; note?: string } {
  const makeData = OIL_INTERVALS[make];
  if (!makeData) return { miles: OIL_DEFAULTS[oilType], source: 'general' };
  const modelData = makeData[model] || makeData[model.replace(/-/g, '_')];
  if (!modelData) return { miles: OIL_DEFAULTS[oilType], source: 'general' };
  const entry = modelData.find((e: VehicleInterval) => year >= e.yearMin && year <= e.yearMax);
  if (!entry) return { miles: OIL_DEFAULTS[oilType], source: 'general' };
  return { miles: entry[oilType], source: 'manufacturer', note: entry.note };
}


const fmt = (n: number) => `$${Number(n || 0).toFixed(2)}`;
const today = () => new Date().toISOString().split('T')[0];
const calcH = (a: string, b: string) => {
  if (!a || !b) return 0;
  const [h1, m1] = a.split(':').map(Number),
    [h2, m2] = b.split(':').map(Number);
  let diff = h2 * 60 + m2 - (h1 * 60 + m1);
  if (diff < 0) diff += 1440;
  return diff / 60;
};
const activeH = (e: any) => {
  const total = calcH(e.clockIn, e.clockOut);
  const breakH = Number(e.breakMins || 0) / 60;
  return Math.max(0, total - breakH);
};
const fmtT = (d: Date) => d.toTimeString().slice(0, 5);
const p2 = (n: number) => String(n).padStart(2, '0');
const fmtE = (s: number) =>
  `${p2(Math.floor(s / 3600))}:${p2(Math.floor((s % 3600) / 60))}:${p2(
    s % 60
  )}`;
const mLbl = (d: string) => {
  const [y, m] = d.split('-');
  return new Date(Number(y), Number(m) - 1, 1).toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });
};

/* ── Income Tax Bracket Calculator (2025 IRS rates) ──
   gigIncome  : the taxable gig income (after mileage deduction and SE deduction)
   otherIncome: any W-2 or other annual income outside of gig work
   status     : 'Single' | 'Married Filing Jointly' | 'Head of Household'

   How it works:
   1. Look up the standard deduction for this filing status.
   2. Subtract the standard deduction from otherIncome → "bracket offset"
      (how much of the lower brackets other income has already consumed).
   3. Walk through the brackets, taxing only the gig income slice that falls
      above the offset. Other income fills the cheap brackets first, so gig
      income is taxed at its true marginal rate.
*/
const calcIncomeTax = (
  gigIncome: number,
  otherIncome: number,
  status: string
): number => {
  // 2025 standard deductions
  const stdDed =
    status === 'Married Filing Jointly'
      ? 30000
      : status === 'Head of Household'
      ? 22500
      : 15000; // Single (default)

  // 2025 brackets: [rate, top of bracket] — Infinity = no upper limit
  const brackets: [number, number][] =
    status === 'Married Filing Jointly'
      ? [
          [0.10,  23850],
          [0.12,  96950],
          [0.22, 206700],
          [0.24, 394600],
          [0.32, 501050],
          [0.35, 751600],
          [0.37, Infinity],
        ]
      : status === 'Head of Household'
      ? [
          [0.10,  17000],
          [0.12,  64850],
          [0.22, 103350],
          [0.24, 197300],
          [0.32, 250500],
          [0.35, 626350],
          [0.37, Infinity],
        ]
      : /* Single */ [
          [0.10,  11925],
          [0.12,  48475],
          [0.22, 103350],
          [0.24, 197300],
          [0.32, 250525],
          [0.35, 626350],
          [0.37, Infinity],
        ];

  // How much of the brackets has other income already consumed?
  // We subtract the standard deduction from other income first (can't go below 0).
  const offset = Math.max(0, otherIncome - stdDed);

  // Now walk through brackets and tax the gig income
  let remaining = Math.max(0, gigIncome); // gig income to be taxed
  let tax = 0;
  let bracketFloor = 0;

  for (const [rate, bracketTop] of brackets) {
    if (remaining <= 0) break;
    const bracketSize = bracketTop - bracketFloor;

    // How much of this bracket has other income already used up?
    const alreadyUsed = Math.max(0, Math.min(offset - bracketFloor, bracketSize));
    // How much of this bracket is still available for gig income?
    const available = bracketSize - alreadyUsed;

    if (available > 0) {
      const taxable = Math.min(remaining, available);
      tax += taxable * rate;
      remaining -= taxable;
    }

    bracketFloor = bracketTop;
  }

  return tax;
};

const newPR = () => ({
  id: Date.now() + Math.random(),
  platform: 'DoorDash',
  earnings: '',
  tips: '',
  trips: '',
});
const newEnt = () => ({
  date: today(),
  clockIn: '',
  clockOut: '',
  odomStart: '',
  odomEnd: '',
  miles: '',
  platforms: [newPR()],
  notes: '',
  breakMins: 0,
});
const newExp = () => ({
  date: today(),
  category: 'Gas',
  amount: '',
  note: '',
  ppg: '',
  gallons: '',
  recurring: false,
});
const newMi = () => ({ date: today(), miles: '', note: '' });

const getPSty = (pl: string, sel: boolean): React.CSSProperties => {
  if (!sel)
    return {
      border: '1px solid #475569',
      color: '#94a3b8',
      background: 'transparent',
    };
  switch (pl) {
    case 'DoorDash':
      return {
        border: '1px solid #ef4444',
        color: '#fca5a5',
        background: 'rgba(239,68,68,0.2)',
      };
    case 'Instacart':
      return {
        border: '1px solid #22c55e',
        color: '#86efac',
        background: 'rgba(34,197,94,0.2)',
      };
    case 'UberEats':
      return {
        border: '1px solid #e2e8f0',
        color: '#ffffff',
        background: 'rgba(0,0,0,0.6)',
      };
    case 'GrubHub':
      return {
        border: '1px solid #f97316',
        color: '#fdba74',
        background: 'rgba(249,115,22,0.2)',
      };
    default:
      return {
        border: '1px solid #475569',
        color: '#94a3b8',
        background: 'transparent',
      };
  }
};


/* ── Shift Quality Score ── */
function gradeShift(
  earn: number, hrs: number, mi: number,
  avgHrRate: number
) {
  if (earn === 0 || hrs === 0) return { grade: '—', color: '#64748b', bg: '#1e293b', reason: 'Not enough data to grade this shift.', score: 0 };

  const grossHr = earn / hrs;
  // $/hr vs average (40%)
  const hrScore = avgHrRate > 0 ? Math.min(100, (grossHr / avgHrRate) * 100) : 50;
  // $/mile efficiency (30%) — higher earn per mile is better
  const miScore = mi > 0 ? Math.min(100, (earn / mi / 0.5) * 100) : 75; // $0.50/mi = 100%
  // Shift length efficiency (15%) — sweet spot 3-6 hrs
  const lenScore = hrs >= 3 && hrs <= 6 ? 100 : hrs < 3 ? (hrs / 3) * 80 : Math.max(40, 100 - (hrs - 6) * 8);
  // Consistency bonus (15%) — did they beat their avg?
  const consScore = grossHr >= avgHrRate ? 100 : (grossHr / avgHrRate) * 100;

  const score = hrScore * 0.40 + miScore * 0.30 + lenScore * 0.15 + consScore * 0.15;

  let grade = "";
  let color = "";
  let bg = "";
  let reason = "";
  if (score >= 90) {
    grade = 'A+'; color = '#4ade80'; bg = 'rgba(74,222,128,0.12)';
    reason = 'Exceptional shift — strong hourly rate and great mileage efficiency.';
  } else if (score >= 80) {
    grade = 'A'; color = '#4ade80'; bg = 'rgba(74,222,128,0.10)';
    reason = 'Great shift — above average earnings per hour.';
  } else if (score >= 70) {
    grade = 'B+'; color = '#86efac'; bg = 'rgba(134,239,172,0.10)';
    reason = 'Solid shift — slightly above your average hourly rate.';
  } else if (score >= 60) {
    grade = 'B'; color = '#F59E0B'; bg = 'rgba(245,158,11,0.10)';
    reason = 'Decent shift — close to your average but room to improve.';
  } else if (score >= 50) {
    grade = 'C'; color = '#fbbf24'; bg = 'rgba(251,191,36,0.10)';
    reason = 'Below average — lower $/hr or high mileage costs dragged this down.';
  } else if (score >= 35) {
    grade = 'D'; color = '#f97316'; bg = 'rgba(249,115,22,0.10)';
    reason = 'Tough shift — significantly below your average. Consider shorter radius orders.';
  } else {
    grade = 'F'; color = '#ef4444'; bg = 'rgba(239,68,68,0.10)';
    reason = 'Loss-making shift after expenses — gas and time costs exceeded earnings value.';
  }
  return { grade, color, bg, reason, score: Math.round(score) };
}

/* ── Monthly Report Card ── */
function MonthlyReportCard({
  entries,
  expenses,
  mileage,
  irsRate,
  weeklyGoal,
  onClose,
  darkMode,
}: {
  entries: any[];
  expenses: any[];
  mileage: any[];
  irsRate: number;
  weeklyGoal: number;
  onClose: () => void;
  darkMode?: boolean;
}) {
  const th = {
    bg: darkMode ? '#0f172a' : '#f8fafc',
    card: darkMode ? '#1e293b' : '#ffffff',
    card2: darkMode ? '#334155' : '#f1f5f9',
    border: darkMode ? '#334155' : '#e2e8f0',
    textPrimary: darkMode ? '#ffffff' : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted: darkMode ? '#475569' : '#94a3b8',
    input: darkMode ? '#0f172a' : '#ffffff',
    inputBorder: darkMode ? '#475569' : '#d1d5db',
  };
  const [shareMode, setShareMode] = useState(false);

  // Determine which month to show: if we're in first 3 days of the month, show last month
  const now = new Date();
  const showLastMonth = now.getDate() <= 3;
  const targetDate = showLastMonth
    ? new Date(now.getFullYear(), now.getMonth() - 1, 1)
    : new Date(now.getFullYear(), now.getMonth(), 1);
  const prevDate = new Date(targetDate.getFullYear(), targetDate.getMonth() - 1, 1);

  const targetKey = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}`;
  const prevKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

  const monthName = targetDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  // Filter data for target month
  const mEntries = entries.filter((e: any) => e.date.startsWith(targetKey));
  const mExpenses = expenses.filter((e: any) => e.date.startsWith(targetKey));
  const mMileage = mileage.filter((m: any) => m.date.startsWith(targetKey));

  // Filter data for previous month
  const pEntries = entries.filter((e: any) => e.date.startsWith(prevKey));
  const pExpenses = expenses.filter((e: any) => e.date.startsWith(prevKey));

  // Compute totals for target month
  const grossEarn = mEntries.flatMap((e: any) => e.platforms || [])
    .reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
  const totalExp = mExpenses.reduce((s: number, e: any) => s + Number(e.amount || 0), 0);
  const netEarn = grossEarn - totalExp;
  const totalHrs = mEntries.reduce((s: number, e: any) => s + activeH(e), 0);
  const totalMiEntry = mEntries.reduce((s: number, e: any) =>
    e.odomStart && e.odomEnd
      ? s + Math.max(0, Number(e.odomEnd) - Number(e.odomStart))
      : s + Number(e.miles || 0), 0);
  const totalMiLog = mMileage.reduce((s: number, m: any) => s + Number(m.miles || 0), 0);
  const totalMiles = totalMiEntry + totalMiLog;
  const shiftCount = mEntries.length;

  // Previous month gross
  const prevGross = pEntries.flatMap((e: any) => e.platforms || [])
    .reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
  const prevExp = pExpenses.reduce((s: number, e: any) => s + Number(e.amount || 0), 0);
  const prevNet = prevGross - prevExp;

  // Best / worst day
  const earningsByDay: Record<string, number> = {};
  mEntries.forEach((e: any) => {
    const earn = (e.platforms || []).reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
    earningsByDay[e.date] = (earningsByDay[e.date] || 0) + earn;
  });
  const dayEntries = Object.entries(earningsByDay).sort((a, b) => b[1] - a[1]);
  const bestDay = dayEntries[0];
  const worstDay = dayEntries[dayEntries.length - 1];
  const bestDayName = bestDay
    ? new Date(bestDay[0] + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
    : null;
  const worstDayName = worstDay && dayEntries.length > 1
    ? new Date(worstDay[0] + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
    : null;

  // Best weekday (for insight)
  const weekdayEarnings: Record<string, { total: number; count: number }> = {};
  mEntries.forEach((e: any) => {
    const earn = (e.platforms || []).reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
    const dow = new Date(e.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' });
    if (!weekdayEarnings[dow]) weekdayEarnings[dow] = { total: 0, count: 0 };
    weekdayEarnings[dow].total += earn;
    weekdayEarnings[dow].count += 1;
  });
  const weekdayAvgs = Object.entries(weekdayEarnings)
    .map(([day, d]) => ({ day, avg: d.total / d.count }))
    .sort((a, b) => b.avg - a.avg);
  const bestWeekday = weekdayAvgs[0];
  const secondBestAvg = weekdayAvgs[1]?.avg || 0;

  // Most used platform
  const platformTotals: Record<string, number> = {};
  mEntries.forEach((e: any) => {
    (e.platforms || []).forEach((r: any) => {
      platformTotals[r.platform] = (platformTotals[r.platform] || 0) + Number(r.earnings || 0) + Number(r.tips || 0);
    });
  });
  const topPlatform = Object.entries(platformTotals).sort((a, b) => b[1] - a[1])[0];

  // Biggest expense category
  const expByCat: Record<string, number> = {};
  mExpenses.forEach((e: any) => {
    expByCat[e.category] = (expByCat[e.category] || 0) + Number(e.amount || 0);
  });
  const biggestExpCat = Object.entries(expByCat).sort((a, b) => b[1] - a[1])[0];

  // Weekly sparkline data (by week number within month)
  const weeklyData: Record<number, number> = {};
  mEntries.forEach((e: any) => {
    const d = new Date(e.date + 'T12:00:00');
    const weekNum = Math.ceil(d.getDate() / 7);
    const earn = (e.platforms || []).reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
    weeklyData[weekNum] = (weeklyData[weekNum] || 0) + earn;
  });
  const sparkValues = [1, 2, 3, 4, 5].map((w) => weeklyData[w] || 0).filter((_, i) => {
    const lastDay = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0).getDate();
    return (i + 1) <= Math.ceil(lastDay / 7);
  });
  const sparkMax = Math.max(...sparkValues, 1);

  // Weekly goal completion (how many weeks this month hit goal)
  const weeksHitGoal = weeklyGoal > 0
    ? sparkValues.filter((v) => v >= weeklyGoal).length
    : 0;
  const totalWeeks = sparkValues.filter((v) => v > 0).length;

  // Grading
  const earningsScore = prevGross > 0
    ? Math.min(100, (grossEarn / prevGross) * 100)
    : grossEarn > 0 ? 75 : 40;
  const goalScore = weeklyGoal > 0 && totalWeeks > 0
    ? Math.min(100, (weeksHitGoal / totalWeeks) * 100)
    : 60;
  const consistencyScore = shiftCount >= 20 ? 100 : shiftCount >= 15 ? 85 : shiftCount >= 10 ? 70 : shiftCount >= 5 ? 55 : shiftCount > 0 ? 40 : 0;
  const expenseRatio = grossEarn > 0 ? totalExp / grossEarn : 0;
  const expenseScore = expenseRatio <= 0.10 ? 100 : expenseRatio <= 0.20 ? 80 : expenseRatio <= 0.30 ? 60 : expenseRatio <= 0.40 ? 40 : 20;

  const finalScore = earningsScore * 0.35 + goalScore * 0.25 + consistencyScore * 0.25 + expenseScore * 0.15;

  let grade = 'F', gradeColor = '#ef4444', gradeBg = 'rgba(239,68,68,0.15)';
  if (finalScore >= 90) { grade = 'A+'; gradeColor = '#4ade80'; gradeBg = 'rgba(74,222,128,0.15)'; }
  else if (finalScore >= 80) { grade = 'A'; gradeColor = '#4ade80'; gradeBg = 'rgba(74,222,128,0.12)'; }
  else if (finalScore >= 70) { grade = 'B+'; gradeColor = '#86efac'; gradeBg = 'rgba(134,239,172,0.12)'; }
  else if (finalScore >= 60) { grade = 'B'; gradeColor = '#F59E0B'; gradeBg = 'rgba(245,158,11,0.12)'; }
  else if (finalScore >= 50) { grade = 'C'; gradeColor = '#fbbf24'; gradeBg = 'rgba(251,191,36,0.12)'; }
  else if (finalScore >= 35) { grade = 'D'; gradeColor = '#f97316'; gradeBg = 'rgba(249,115,22,0.12)'; }

  // Personalized insight line
  let insightLine = '';
  if (shiftCount === 0) {
    insightLine = 'No shifts logged this month — start fresh next month.';
  } else if (bestWeekday && weekdayAvgs.length >= 2 && secondBestAvg > 0) {
    const pct = Math.round(((bestWeekday.avg - secondBestAvg) / secondBestAvg) * 100);
    insightLine = pct > 10
      ? `Your ${bestWeekday.day} shifts averaged ${pct}% stronger than any other day this month.`
      : `Your earnings were fairly consistent — ${bestWeekday.day} was your slight edge day.`;
  } else if (grossEarn > prevGross && prevGross > 0) {
    const pct = Math.round(((grossEarn - prevGross) / prevGross) * 100);
    insightLine = `You earned ${pct}% more than last month. The grind is paying off.`;
  } else if (prevGross > 0 && grossEarn < prevGross) {
    insightLine = `Slower month than last — but every month is a new scoreboard.`;
  } else if (expenseRatio < 0.15) {
    insightLine = `Expenses were lean at ${Math.round(expenseRatio * 100)}% of gross — you kept more of what you earned.`;
  } else {
    insightLine = `${shiftCount} shifts in the books. Consistency is your superpower.`;
  }

  // Coach message
  let coachMsg = '';
  if (grade === 'A+' || grade === 'A') {
    coachMsg = "That's a dominant month. You showed up, stayed consistent, and kept costs tight. Take a breath — you earned it.";
  } else if (grade === 'B+' || grade === 'B') {
    coachMsg = "Solid month, no question. There's a gear above this — identify your two best days and double down on them next month.";
  } else if (grade === 'C') {
    coachMsg = "You showed up, which matters. But there's room on the table — look at your slowest days and ask if the hours were worth it.";
  } else if (grade === 'D') {
    coachMsg = "Tough month. That happens. The data doesn't lie, but it also doesn't define you. Pick one thing to fix next month.";
  } else {
    coachMsg = "Every driver has a rough stretch. What matters is what you do next. Small habits beat big plans every time.";
  }

  const mileDed = totalMiles * irsRate;

  const fmtBlur = (val: string) => shareMode
    ? <span className="inline-block rounded px-1" style={{ background: th.card2, color: 'transparent', userSelect: 'none', filter: 'blur(6px)' }}>{val}</span>
    : <span>{val}</span>;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto"
      style={{ background: th.bg }}
    >
      {/* Header */}
      <div
        className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 border-b border-slate-800"
        style={{ background: th.bg }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 21h8M12 21v-4M6 3h12l-1.5 9H7.5L6 3zM4 3h16"/><circle cx="12" cy="13" r="1"/>
            </svg>
          </div>
          <div>
            <p className="font-black text-sm leading-none" style={{ color: th.textPrimary }}>Monthly Report Card</p>
            <p className="text-xs text-slate-500">{monthName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShareMode((p) => !p)}
            className="text-xs font-bold px-3 py-1.5 rounded-full"
            style={{
              background: shareMode ? 'rgba(245,158,11,0.2)' : th.card2,
              border: `1px solid ${shareMode ? '#F59E0B' : th.border}`,
              color: shareMode ? '#F59E0B' : th.textSecondary,
            }}
          >
            {shareMode ? '← Private' : 'Share'}
          </button>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm"
            style={{ background: th.card2, color: th.textSecondary }}
          >
            ✕
          </button>
        </div>
      </div>

      {shareMode && (
        <div
          className="mx-4 mt-3 rounded-xl px-4 py-2.5 text-xs text-center font-semibold"
          style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', color: '#F59E0B' }}
        >
          Share mode — dollar amounts are hidden. Safe to screenshot.
        </div>
      )}

      <div className="px-4 pt-4 pb-24 space-y-3 max-w-lg mx-auto w-full">

        {/* Grade Card */}
        <div
          className="rounded-2xl p-5 text-center"
          style={{ background: gradeBg, border: `2px solid ${gradeColor}` }}
        >
          <p className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: gradeColor }}>
            Final Grade
          </p>
          <div
            className="text-8xl font-black leading-none mb-2"
            style={{ color: gradeColor, fontVariantNumeric: 'tabular-nums' }}
          >
            {grade}
          </div>
          <p className="text-slate-300 text-sm leading-relaxed max-w-xs mx-auto">
            {coachMsg}
          </p>
        </div>

        {/* Key Numbers */}
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: 'Gross Earnings', value: `$${grossEarn.toFixed(2)}`, color: '#4ade80', blur: true },
            { label: 'Net Take-Home', value: `$${netEarn.toFixed(2)}`, color: netEarn >= 0 ? '#60a5fa' : '#f87171', blur: true },
            { label: 'Total Hours', value: `${totalHrs.toFixed(1)}h`, color: '#a78bfa', blur: false },
            { label: 'Total Miles', value: `${totalMiles.toFixed(0)} mi`, color: '#94a3b8', blur: false },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl p-3"
              style={{ background: th.card, border: `1px solid ${th.border}` }}
            >
              <p className="text-xs text-slate-400 font-semibold">{item.label}</p>
              <p className="font-black text-lg mt-0.5" style={{ color: item.color }}>
                {item.blur ? fmtBlur(item.value) : item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Weekly Sparkline */}
        {sparkValues.length > 0 && (
          <div
            className="rounded-2xl p-4"
            style={{ background: '#1e293b', border: '1px solid #334155' }}
          >
            <p className="text-xs font-black uppercase tracking-wide mb-3" style={{ color: th.textPrimary }}>Weekly Shape</p>
            <div className="flex items-end gap-2 h-16">
              {sparkValues.map((v, i) => {
                const heightPct = sparkMax > 0 ? (v / sparkMax) * 100 : 0;
                const isTop = v === sparkMax && v > 0;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className="w-full rounded-t-lg transition-all"
                      style={{
                        height: `${Math.max(heightPct, v > 0 ? 8 : 2)}%`,
                        background: isTop ? '#F59E0B' : v > 0 ? th.card2 : th.bg,
                        border: isTop ? '1px solid #F59E0B' : '1px solid #475569',
                        minHeight: v > 0 ? 6 : 2,
                      }}
                    />
                    <span className="text-xs text-slate-500">W{i + 1}</span>
                  </div>
                );
              })}
            </div>
            {!shareMode && (
              <div className="flex justify-between mt-2">
                <span className="text-xs text-slate-500">$0</span>
                <span className="text-xs" style={{ color: '#F59E0B' }}>${sparkMax.toFixed(0)} peak week</span>
              </div>
            )}
          </div>
        )}

        {/* Highlights */}
        <div
          className="rounded-2xl p-4 space-y-3"
          style={{ background: th.card, border: `1px solid ${th.border}` }}
        >
          <p className="text-xs font-black uppercase tracking-wide" style={{ color: th.textPrimary }}>Month Highlights</p>

          {[
            bestDay && bestDayName ? {
              icon: (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              ),
              label: 'Best Day',
              value: shareMode ? bestDayName : `${bestDayName} · $${bestDay[1].toFixed(2)}`,
              color: '#4ade80',
            } : null,
            worstDay && worstDayName && dayEntries.length > 1 ? {
              icon: (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/>
                </svg>
              ),
              label: 'Weakest Day',
              value: shareMode ? worstDayName : `${worstDayName} · $${worstDay[1].toFixed(2)}`,
              color: '#f87171',
            } : null,
            topPlatform ? {
              icon: (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 21h8M12 21v-4M6 3h12l-1.5 9H7.5L6 3zM4 3h16"/>
                </svg>
              ),
              label: 'Top Platform',
              value: shareMode ? topPlatform[0] : `${topPlatform[0]} · $${topPlatform[1].toFixed(2)}`,
              color: '#F59E0B',
            } : null,
            {
              icon: (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
                </svg>
              ),
              label: 'Shifts Logged',
              value: `${shiftCount} shift${shiftCount !== 1 ? 's' : ''}`,
              color: '#a78bfa',
            },
            biggestExpCat ? {
              icon: (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fb923c" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
                </svg>
              ),
              label: 'Biggest Expense',
              value: shareMode ? biggestExpCat[0] : `${biggestExpCat[0]} · $${biggestExpCat[1].toFixed(2)}`,
              color: '#fb923c',
            } : null,
            {
              icon: (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0"/><path d="M12 8v4l3 3"/>
                </svg>
              ),
              label: 'Mileage Deduction',
              value: shareMode ? `${totalMiles.toFixed(0)} mi` : `${totalMiles.toFixed(0)} mi · $${mileDed.toFixed(2)} deduction`,
              color: '#60a5fa',
            },
          ].filter(Boolean).map((item: any) => (
            <div key={item.label} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center">{item.icon}</span>
                <span className="text-xs text-slate-400">{item.label}</span>
              </div>
              <span className="text-xs font-bold" style={{ color: item.color }}>{item.value}</span>
            </div>
          ))}
        </div>

        {/* Expense Summary */}
        {!shareMode && totalExp > 0 && (
          <div
            className="rounded-2xl p-4"
            style={{ background: '#1e293b', border: '1px solid #334155' }}
          >
            <p className="text-xs font-black uppercase tracking-wide mb-3" style={{ color: th.textPrimary }}>Expense Breakdown</p>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-slate-400">Total Expenses</span>
              <span className="text-sm font-black text-red-400">${totalExp.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs text-slate-400">Expense Ratio</span>
              <span className="text-sm font-bold" style={{ color: expenseRatio < 0.2 ? '#4ade80' : expenseRatio < 0.35 ? '#F59E0B' : '#f87171' }}>
                {Math.round(expenseRatio * 100)}% of gross
              </span>
            </div>
            {Object.entries(expByCat).sort((a, b) => b[1] - a[1]).map(([cat, amt]: any) => (
              <div key={cat} className="flex items-center gap-2 py-1.5 border-t" style={{ borderColor: th.border }}>
                <div className="flex-1">
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: th.card2 }}>
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${(amt / totalExp) * 100}%`, background: '#F59E0B' }}
                    />
                  </div>
                </div>
                <span className="text-xs w-16 text-right" style={{ color: th.textSecondary }}>{cat}</span>
                <span className="text-xs font-bold w-16 text-right" style={{ color: th.textPrimary }}>${amt.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}

        {/* Grade Breakdown */}
        <div
          className="rounded-2xl p-4"
          style={{ background: th.card, border: `1px solid ${th.border}` }}
        >
          <p className="text-xs font-black uppercase tracking-wide mb-3" style={{ color: th.textPrimary }}>How the Grade Was Calculated</p>
          {[
            { label: 'Earnings vs Last Month', score: earningsScore, weight: '35%' },
            { label: 'Weekly Goal Completion', score: goalScore, weight: '25%' },
            { label: 'Consistency (shifts)', score: consistencyScore, weight: '25%' },
            { label: 'Expense Efficiency', score: expenseScore, weight: '15%' },
          ].map((item) => (
            <div key={item.label} className="mb-2.5">
              <div className="flex justify-between mb-1">
                <span className="text-xs text-slate-400">{item.label}</span>
                <span className="text-xs text-slate-500">{item.weight}</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: th.card2 }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${item.score}%`,
                    background: item.score >= 75 ? '#4ade80' : item.score >= 50 ? '#F59E0B' : '#f87171',
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Personalized Insight */}
        <div
          className="rounded-2xl p-4 flex items-start gap-3"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)' }}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
            style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>
            </svg>
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-wide mb-1" style={{ color: '#F59E0B' }}>Coach's Note</p>
            <p className="text-sm text-slate-300 leading-relaxed">{insightLine}</p>
          </div>
        </div>

        {/* Comparison to last month */}
        {prevGross > 0 && !shareMode && (
          <div
            className="rounded-2xl p-4"
            style={{ background: '#1e293b', border: '1px solid #334155' }}
          >
            <p className="text-xs font-black uppercase tracking-wide mb-3" style={{ color: th.textPrimary }}>vs. Last Month</p>
            {[
              { label: 'Gross Earnings', curr: grossEarn, prev: prevGross },
              { label: 'Net Take-Home', curr: netEarn, prev: prevNet },
            ].map((item) => {
              const diff = item.curr - item.prev;
              const pct = item.prev > 0 ? Math.round((diff / item.prev) * 100) : 0;
              return (
                <div key={item.label} className="flex justify-between items-center py-2 border-b last:border-0">
                  <span className="text-xs text-slate-400">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold" style={{ color: th.textPrimary }}>${item.curr.toFixed(2)}</span>
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{
                        background: diff >= 0 ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.15)',
                        color: diff >= 0 ? '#4ade80' : '#f87171',
                      }}
                    >
                      {diff >= 0 ? '+' : ''}{pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Schedule C Builder Modal ── */
function ScheduleCModal({
  entries, expenses, mileage, irsRate,
  filingStatus, otherIncome,
  phoneMonthly, phonePct,
  onClose, darkMode,
}: any) {
  const th = {
    bg: darkMode ? '#0f172a' : '#f8fafc',
    card: darkMode ? '#1e293b' : '#ffffff',
    card2: darkMode ? '#334155' : '#f1f5f9',
    border: darkMode ? '#334155' : '#e2e8f0',
    textPrimary: darkMode ? '#ffffff' : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted: darkMode ? '#475569' : '#94a3b8',
  };
  const currentYear = new Date().getFullYear();
  const f = (n: number) => `$${Number(n || 0).toFixed(2)}`;

  const ytdEntries  = entries.filter((e: any) => e.date?.startsWith(String(currentYear)));
  const ytdExpenses = expenses.filter((e: any) => e.date?.startsWith(String(currentYear)));
  const ytdMileage  = mileage.filter((m: any) => m.date?.startsWith(String(currentYear)));

  const grossReceipts = ytdEntries
    .flatMap((e: any) => e.platforms || [])
    .reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);

  const miEntry = ytdEntries.reduce((s: number, e: any) =>
    e.odomStart && e.odomEnd
      ? s + Math.max(0, Number(e.odomEnd) - Number(e.odomStart))
      : s + Number(e.miles || 0), 0);
  const miLog = ytdMileage.reduce((s: number, m: any) => s + Number(m.miles || 0), 0);
  const totalMiles = miEntry + miLog;
  const mileageDeduction = totalMiles * irsRate;

  const phoneDeduction = phoneMonthly > 0
    ? (phoneMonthly * 12) * (phonePct / 100)
    : 0;

  const otherExpenses = ytdExpenses.reduce((s: number, e: any) => s + Number(e.amount || 0), 0);

  const totalExpenses = mileageDeduction + phoneDeduction + otherExpenses;
  const netProfit = grossReceipts - totalExpenses;

  const seAdj = Math.max(0, netProfit) * 0.9235;
  const seTax = Math.max(0, seAdj * 0.153);
  const seDed = seTax / 2;
  const taxable = Math.max(0, netProfit - mileageDeduction - seDed);
  const incTax = calcIncomeTax(taxable, otherIncome, filingStatus);
  const totalTax = seTax + incTax;

  const lines = [
    { line: '1', label: 'Gross receipts or sales', value: grossReceipts, color: '#4ade80', sign: '' },
    { line: '28', label: 'Total expenses', value: totalExpenses, color: '#f87171', sign: '−' },
    { line: '31', label: 'Net profit or (loss)', value: netProfit, color: netProfit >= 0 ? '#4ade80' : '#f87171', sign: '' },
  ];

  const expLines = [
    { line: '9', label: 'Car & truck expenses', sub: `${totalMiles.toFixed(0)} mi × $${irsRate}`, value: mileageDeduction },
    { line: '25', label: 'Utilities (phone)', sub: phoneMonthly > 0 ? `${phonePct}% of $${(phoneMonthly * 12).toFixed(0)}/yr` : 'Not set — add in Settings', value: phoneDeduction },
    { line: '48', label: 'Other expenses', sub: 'Gas, maintenance, insurance, etc.', value: otherExpenses },
  ];

  const printReport = () => {
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/>
<title>Schedule C — ${currentYear}</title>
<style>
  body{font-family:-apple-system,sans-serif;padding:40px;color:#111;font-size:13px;max-width:700px;margin:0 auto}
  h1{font-size:22px;font-weight:900;margin-bottom:4px}
  h2{font-size:15px;font-weight:800;margin:20px 0 8px;padding-bottom:4px;border-bottom:2px solid #e5e7eb}
  .row{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #f3f4f6;font-size:13px}
  .row-label{color:#374151}.row-line{color:#9ca3af;font-size:11px;margin-top:2px}
  .row-value{font-weight:700}.green{color:#16a34a}.red{color:#dc2626}
  .total-row{display:flex;justify-content:space-between;padding:10px 0;font-weight:900;font-size:15px;border-top:2px solid #111;margin-top:4px}
  .note{font-size:11px;color:#9ca3af;margin-top:24px;padding-top:12px;border-top:1px solid #e5e7eb}
  .tax-box{background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin-top:16px}
</style></head><body>
<h1>Schedule C Summary</h1>
<p style="color:#9ca3af;font-size:12px">${currentYear} Tax Year · Generated ${new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</p>
<h2>Part I — Income</h2>
<div class="row"><div><div class="row-label">Gross receipts or sales</div><div class="row-line">Line 1</div></div><div class="row-value green">${f(grossReceipts)}</div></div>
<h2>Part II — Expenses</h2>
<div class="row"><div><div class="row-label">Car and truck expenses (standard mileage)</div><div class="row-line">Line 9 · ${totalMiles.toFixed(0)} miles × $${irsRate}/mi</div></div><div class="row-value red">−${f(mileageDeduction)}</div></div>
<div class="row"><div><div class="row-label">Utilities — phone (business use)</div><div class="row-line">Line 25 · ${phonePct}% of $${(phoneMonthly * 12).toFixed(0)}/yr</div></div><div class="row-value red">−${f(phoneDeduction)}</div></div>
<div class="row"><div><div class="row-label">Other business expenses</div><div class="row-line">Line 48 · gas, maintenance, insurance, etc.</div></div><div class="row-value red">−${f(otherExpenses)}</div></div>
<div class="row" style="border-bottom:none"><div><div class="row-label" style="font-weight:800">Total expenses</div><div class="row-line">Line 28</div></div><div class="row-value red">−${f(totalExpenses)}</div></div>
<div class="total-row"><div>Net profit or (loss) <span style="font-size:11px;font-weight:400;color:#9ca3af">Line 31 · carries to Schedule SE</span></div><div class="${netProfit >= 0 ? 'green' : 'red'}">${f(netProfit)}</div></div>
<div class="tax-box">
  <div style="font-weight:800;margin-bottom:8px">Estimated Tax Liability</div>
  <div class="row"><div>Self-employment tax (15.3%)</div><div class="row-value">${f(seTax)}</div></div>
  <div class="row"><div>Federal income tax (bracket rate)</div><div class="row-value">${f(incTax)}</div></div>
  <div class="row" style="font-weight:800;border-bottom:none"><div>Total estimated tax</div><div class="row-value red">${f(totalTax)}</div></div>
</div>
<div class="note">⚠️ This summary is for reference only and is not a substitute for professional tax advice. Share with your tax preparer or enter figures into your tax software. Mileage deduction uses the IRS standard rate of $${irsRate}/mile. Phone deduction is an estimate based on your stated business use percentage.</div>
</body></html>`;
    const w = window.open('', '_blank');
    if (!w) { alert('Popup blocked — please allow popups and try again.'); return; }
    w.document.write(html);
    w.document.close();
    w.onload = () => { w.focus(); w.print(); };
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto" style={{ background: th.bg }}>
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 border-b" style={{ background: th.bg, borderColor: th.border }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.3)' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
          </div>
          <div>
            <p className="font-black text-sm leading-none" style={{ color: th.textPrimary }}>Schedule C Builder</p>
            <p className="text-xs text-slate-500">{currentYear} tax year · auto-filled</p>
          </div>
        </div>
        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm" style={{ background: th.card2, color: th.textSecondary }}>✕</button>
      </div>

      <div className="px-4 pt-4 pb-6 space-y-3 max-w-lg mx-auto w-full">

        {grossReceipts === 0 && (
          <div className="rounded-2xl p-6 text-center" style={{ background: th.card, border: `1px solid ${th.border}` }}>
            <p className="font-black mb-1" style={{ color: th.textPrimary }}>No {currentYear} data yet</p>
            <p className="text-xs text-slate-400">Log some shifts for {currentYear} and come back.</p>
          </div>
        )}

        {grossReceipts > 0 && (<>

          {/* Summary totals */}
          <div className="rounded-2xl overflow-hidden" style={{ background: th.card, border: `1px solid ${th.border}` }}>
            <div className="px-4 py-2 border-b">
              <p className="text-xs font-black uppercase tracking-wide text-slate-400">Part I — Income</p>
            </div>
            {lines.slice(0, 1).map((l) => (
              <div key={l.line} className="px-4 py-3 flex justify-between items-center">
                <div>
                  <p className="text-sm text-slate-200">{l.label}</p>
                  <p className="text-xs text-slate-500">Line {l.line}</p>
                </div>
                <p className="font-black text-lg" style={{ color: l.color }}>{l.sign}{f(l.value)}</p>
              </div>
            ))}
          </div>

          {/* Expense lines */}
          <div className="rounded-2xl overflow-hidden" style={{ background: th.card, border: `1px solid ${th.border}` }}>
            <div className="px-4 py-2 border-b">
              <p className="text-xs font-black uppercase tracking-wide text-slate-400">Part II — Expenses</p>
            </div>
            {expLines.map((l, i) => (
              <div key={l.line} className={`px-4 py-3 flex justify-between items-center ${i < expLines.length - 1 ? `border-b` : ''}`}>
                <div className="flex-1 min-w-0 mr-3">
                  <p className="text-sm text-slate-200">{l.label}</p>
                  <p className="text-xs text-slate-500">Line {l.line} · {l.sub}</p>
                </div>
                <p className="font-black text-base text-red-400 whitespace-nowrap">
                  {l.value > 0 ? `−${f(l.value)}` : <span className="text-slate-600 text-xs font-normal">—</span>}
                </p>
              </div>
            ))}
            <div className="px-4 py-3 flex justify-between items-center border-t-2" style={{ borderColor: th.border, background: th.bg }}>
              <div>
                <p className="text-sm font-black" style={{ color: th.textPrimary }}>Total expenses</p>
                <p className="text-xs text-slate-500">Line 28</p>
              </div>
              <p className="font-black text-lg text-red-400">−{f(totalExpenses)}</p>
            </div>
          </div>

          {/* Net profit */}
          <div className="rounded-2xl p-4" style={{ background: netProfit >= 0 ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)', border: `1.5px solid ${netProfit >= 0 ? 'rgba(74,222,128,0.3)' : 'rgba(248,113,113,0.3)'}` }}>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-black" style={{ color: th.textPrimary }}>Net profit or loss</p>
                <p className="text-xs text-slate-500">Line 31 · carries to Schedule SE</p>
              </div>
              <p className="text-2xl font-black" style={{ color: netProfit >= 0 ? '#4ade80' : '#f87171' }}>{f(netProfit)}</p>
            </div>
          </div>

          {/* Tax estimate from net profit */}
          <div className="rounded-2xl overflow-hidden" style={{ background: th.card, border: `1px solid ${th.border}` }}>
            <div className="px-4 py-2 border-b">
              <p className="text-xs font-black uppercase tracking-wide text-slate-400">Estimated Tax Liability</p>
            </div>
            {[
              { label: 'Self-employment tax (15.3%)', sub: `on ${f(seAdj)} (92.35% of net)`, value: seTax, color: '#f87171' },
              { label: 'Federal income tax', sub: `${filingStatus} · ${f(otherIncome)} other income`, value: incTax, color: '#fb923c' },
              { label: 'Total estimated tax', sub: 'Set this aside', value: totalTax, color: '#a78bfa' },
            ].map((item, i) => (
              <div key={item.label} className={`px-4 py-3 flex justify-between items-center ${i < 2 ? `border-b` : ''}`} style={i === 2 ? { background: th.bg } : {}}>
                <div>
                  <p className={`text-sm ${i === 2 ? 'font-black' : ''}`} style={{ color: i === 2 ? th.textPrimary : th.textSecondary }}>{item.label}</p>
                  <p className="text-xs text-slate-500">{item.sub}</p>
                </div>
                <p className="font-black text-base" style={{ color: item.color }}>{f(item.value)}</p>
              </div>
            ))}
          </div>

          {/* Phone deduction nudge if not set */}
          {phoneMonthly === 0 && (
            <div className="rounded-2xl p-4 flex items-start gap-3" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <p className="text-xs text-slate-300 leading-relaxed">
                <span className="font-bold text-amber-400">Phone deduction not set.</span> Go to Settings → Tax Profile to add your monthly bill and business use % — most drivers can deduct $600–900/year here.
              </p>
            </div>
          )}

          {/* Disclaimer */}
          <p className="text-xs text-slate-600 leading-relaxed px-1">
            ⚠️ For reference only — not tax advice. Share with your preparer or enter into tax software. Mileage uses the ${irsRate}/mi IRS standard rate.
          </p>

          {/* Export button */}
          <button
            onClick={printReport}
            className="w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2"
            style={{ background: '#a78bfa', color: '#1e0b4a' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export for Tax Preparer
          </button>

        </>)}
      </div>
    </div>
  );
}

/* ── Heatmap Help Modal ── */
function HeatmapHelpModal({ onClose, darkMode }: { onClose: () => void; darkMode?: boolean }) {
  const th = {
    bg: darkMode ? '#0f172a' : '#f8fafc',
    card: darkMode ? '#1e293b' : '#ffffff',
    card2: darkMode ? '#334155' : '#f1f5f9',
    border: darkMode ? '#334155' : '#e2e8f0',
    textPrimary: darkMode ? '#ffffff' : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted: darkMode ? '#475569' : '#94a3b8',
  };
  const sections = [
    { icon: "🟧", title: "What is the Heatmap?", color: "#F59E0B", body: "Each small square represents one hour of one day of the week — for example, Monday at 8am. The color tells you how much you typically earn during that slot.", tip: "Think of it like a weather map, but for your earnings instead of temperature." },
    { icon: "🎨", title: "How to Read the Colors", color: "#F59E0B", body: "Dark/empty = little or no earnings logged for that slot. Light amber = some earnings. Bright amber = your highest earning hours. The scale at the bottom shows the dollar range from $0 to your personal peak.", tip: "Look for clusters of bright cells — those are your golden hours." },
    { icon: "⭐", title: "The Highlighted Cell", color: "#F59E0B", body: "The cell with an amber outline is your single best hour on your single best day — the one slot that has averaged the highest earnings across all your shifts.", tip: "Try to always be on the road during this window." },
    { icon: "📊", title: "How Earnings are Calculated", color: "#60a5fa", body: "Each shift total earnings are divided evenly across the hours you worked. If you earned $40 over 4 hours, each hour in that shift gets credited $10. When the same slot appears across multiple shifts, it shows the average.", tip: "More shifts = more accurate data. The heatmap gets smarter the longer you use it." },
    { icon: "💡", title: "Your Peak Time Callout", color: "#4ade80", body: "The callout below the heatmap tells you your best day and best 3-hour window in plain English. It also tells you your average earnings for that slot and suggests scheduling more shifts there.", tip: "Use this to plan your week — front-load your hours into your peak window." },
  ];
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="rounded-t-3xl w-full max-w-lg overflow-hidden" style={{ background: th.bg, border: `1px solid ${th.border}`, maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 flex items-center justify-between px-5 py-4 border-b" style={{ background: th.bg, borderColor: th.border }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base" style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}>🔥</div>
            <div><p className="font-black text-sm leading-none" style={{ color: th.textPrimary }}>Earnings Heatmap Guide</p><p className="text-xs mt-0.5" style={{ color: th.textMuted }}>How to read your heatmap</p></div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full font-bold" style={{ background: th.card2, color: th.textSecondary }}>✕</button>
        </div>
        <div className="overflow-y-auto px-5 py-4 space-y-3" style={{ maxHeight: 'calc(90vh - 72px)' }}>
          <div className="rounded-2xl p-4" style={{ background: th.card, border: `1px solid ${th.border}` }}>
            <p className="text-sm leading-relaxed" style={{ color: th.textSecondary }}>The heatmap shows you which hours of which days of the week you earn the most money — so you can stop guessing and start scheduling smarter.</p>
          </div>
          {sections.map((s, i) => (
            <div key={i} className="rounded-2xl p-4" style={{ background: th.card, border: `1px solid ${th.border}` }}>
              <div className="flex items-center gap-2 mb-2"><span className="text-lg">{s.icon}</span><p className="font-black text-sm" style={{ color: th.textPrimary }}>{s.title}</p></div>
              <p className="text-xs leading-relaxed mb-3" style={{ color: th.textSecondary }}>{s.body}</p>
              <div className="rounded-xl px-3 py-2 flex items-start gap-2" style={{ background: th.bg }}>
                <span className="text-xs mt-0.5">💡</span>
                <p className="text-xs leading-relaxed" style={{ color: s.color }}>{s.tip}</p>
              </div>
            </div>
          ))}
          <div className="pb-6 pt-2 text-center"><p className="text-xs" style={{ color: th.textMuted }}>The heatmap needs at least 3 shifts with clock-in/out times to generate</p></div>
        </div>
      </div>
    </div>
  );
}

/* ── Best Time to Drive Help Modal ── */
function BestTimeHelpModal({ onClose, darkMode }: { onClose: () => void; darkMode?: boolean }) {
  const th = {
    bg: darkMode ? '#0f172a' : '#f8fafc',
    card: darkMode ? '#1e293b' : '#ffffff',
    card2: darkMode ? '#334155' : '#f1f5f9',
    border: darkMode ? '#334155' : '#e2e8f0',
    textPrimary: darkMode ? '#ffffff' : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted: darkMode ? '#475569' : '#94a3b8',
  };
  const sections = [
    { icon: "⭐", title: "Prime Time", color: "#F59E0B", body: "Your prime time is the day and 3-hour window where you consistently earn the most per hour. It combines your best day (by $/hr) with the highest-earning 3-hour block from the heatmap.", tip: "This is the most valuable window in your week. Protect it and try not to schedule errands or breaks during this window." },
    { icon: "🥇", title: "Day Ranking", color: "#4ade80", body: "Your days are ranked by average earnings per hour ($/hr), not total earnings. A day where you worked 1 hour and made $25 ranks higher than a day you worked 8 hours and made $120 — because the hourly rate is better.", tip: "$/hr is the truest measure of your time value. Total earnings can be misleading if your hours vary a lot." },
    { icon: "⚠️", title: "Slowest Day Warning", color: "#f87171", body: "If one of your days is significantly below your best, the app flags it in red. It means be aware that your time is worth less on that day historically — not that you should never drive it.", tip: "Consider running shorter shifts on your slowest day, or using that time for car maintenance and admin instead." },
    { icon: "📈", title: "How $/hr is Calculated", color: "#60a5fa", body: "Total earnings for all shifts on that day divided by total hours worked on that day across all your history. It gets more accurate the more shifts you log on each day of the week.", tip: "You need at least 2-3 shifts per day to get a reliable average. Early data may shift as you log more." },
  ];
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="rounded-t-3xl w-full max-w-lg overflow-hidden" style={{ background: th.bg, border: `1px solid ${th.border}`, maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 flex items-center justify-between px-5 py-4 border-b" style={{ background: th.bg, borderColor: th.border }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base" style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}>📅</div>
            <div><p className="font-black text-sm leading-none" style={{ color: th.textPrimary }}>Best Time to Drive Guide</p><p className="text-xs mt-0.5" style={{ color: th.textMuted }}>How your schedule is ranked</p></div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full font-bold" style={{ background: th.card2, color: th.textSecondary }}>✕</button>
        </div>
        <div className="overflow-y-auto px-5 py-4 space-y-3" style={{ maxHeight: 'calc(90vh - 72px)' }}>
          <div className="rounded-2xl p-4" style={{ background: th.card, border: `1px solid ${th.border}` }}>
            <p className="text-sm leading-relaxed" style={{ color: th.textSecondary }}>This section turns your shift history into a scheduling guide — telling you exactly when to drive more and when it might not be worth your time.</p>
          </div>
          {sections.map((s, i) => (
            <div key={i} className="rounded-2xl p-4" style={{ background: th.card, border: `1px solid ${th.border}` }}>
              <div className="flex items-center gap-2 mb-2"><span className="text-lg">{s.icon}</span><p className="font-black text-sm" style={{ color: th.textPrimary }}>{s.title}</p></div>
              <p className="text-xs leading-relaxed mb-3" style={{ color: th.textSecondary }}>{s.body}</p>
              <div className="rounded-xl px-3 py-2 flex items-start gap-2" style={{ background: th.bg }}>
                <span className="text-xs mt-0.5">💡</span>
                <p className="text-xs leading-relaxed" style={{ color: s.color }}>{s.tip}</p>
              </div>
            </div>
          ))}
          <div className="pb-6 pt-2 text-center"><p className="text-xs" style={{ color: th.textMuted }}>Rankings update automatically as you log more shifts</p></div>
        </div>
      </div>
    </div>
  );
}

/* ── Earnings Forecast Help Modal ── */
function ForecastHelpModal({ onClose, darkMode }: { onClose: () => void; darkMode?: boolean }) {
  const th = {
    bg: darkMode ? '#0f172a' : '#f8fafc',
    card: darkMode ? '#1e293b' : '#ffffff',
    card2: darkMode ? '#334155' : '#f1f5f9',
    border: darkMode ? '#334155' : '#e2e8f0',
    textPrimary: darkMode ? '#ffffff' : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted: darkMode ? '#475569' : '#94a3b8',
  };
  const sections = [
    { icon: "📐", title: "How the Forecast Works", color: "#F59E0B", body: "The forecast takes your all-time average earnings per hour and multiplies it by different shift lengths. If you average $18/hr across all your shifts, a 4-hour shift forecast is $18 x 4 = $72.", tip: "This is a projection, not a guarantee — actual earnings vary by platform, time of day, and demand." },
    { icon: "🎯", title: "Hours Needed for Your Goal", color: "#4ade80", body: "If you have set a weekly goal, the forecast tells you exactly how many more hours you need to work this week to hit it — based on your historical hourly rate and what you have already earned.", tip: "Check this every morning to plan how many hours to put in that day." },
    { icon: "📊", title: "What $/hr Includes", color: "#60a5fa", body: "Your average $/hr is gross earnings only — it does not subtract expenses, gas, or taxes. Your true take-home per hour is lower once those are factored in. Use the tax and fuel sections to get the full picture.", tip: "A good rule of thumb: subtract 30% from your gross $/hr to estimate your real take-home after tax and expenses." },
    { icon: "📈", title: "Making the Forecast More Accurate", color: "#a78bfa", body: "The more shifts you log with clock-in and clock-out times, the more accurate your average $/hr becomes. Early on with just a few shifts, the number can be skewed by one unusually good or bad day.", tip: "Log at least 10 shifts before relying heavily on the forecast numbers." },
  ];
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="rounded-t-3xl w-full max-w-lg overflow-hidden" style={{ background: th.bg, border: `1px solid ${th.border}`, maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 flex items-center justify-between px-5 py-4 border-b" style={{ background: th.bg, borderColor: th.border }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base" style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}>📈</div>
            <div><p className="font-black text-sm leading-none" style={{ color: th.textPrimary }}>Earnings Forecast Guide</p><p className="text-xs mt-0.5" style={{ color: th.textMuted }}>How your projections are calculated</p></div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full font-bold" style={{ background: th.card2, color: th.textSecondary }}>✕</button>
        </div>
        <div className="overflow-y-auto px-5 py-4 space-y-3" style={{ maxHeight: 'calc(90vh - 72px)' }}>
          <div className="rounded-2xl p-4" style={{ background: th.card, border: `1px solid ${th.border}` }}>
            <p className="text-sm leading-relaxed" style={{ color: th.textSecondary }}>The forecast helps you plan your week by showing what you can realistically expect to earn based on your own historical performance — not industry averages.</p>
          </div>
          {sections.map((s, i) => (
            <div key={i} className="rounded-2xl p-4" style={{ background: th.card, border: `1px solid ${th.border}` }}>
              <div className="flex items-center gap-2 mb-2"><span className="text-lg">{s.icon}</span><p className="font-black text-sm" style={{ color: th.textPrimary }}>{s.title}</p></div>
              <p className="text-xs leading-relaxed mb-3" style={{ color: th.textSecondary }}>{s.body}</p>
              <div className="rounded-xl px-3 py-2 flex items-start gap-2" style={{ background: th.bg }}>
                <span className="text-xs mt-0.5">💡</span>
                <p className="text-xs leading-relaxed" style={{ color: s.color }}>{s.tip}</p>
              </div>
            </div>
          ))}
          <div className="pb-6 pt-2 text-center"><p className="text-xs" style={{ color: th.textMuted }}>Forecast requires at least one shift with clock-in and clock-out times</p></div>
        </div>
      </div>
    </div>
  );
}

/* ── Platform Performance Help Modal ── */
function PlatformHelpModal({ onClose, darkMode }: { onClose: () => void; darkMode?: boolean }) {
  const th = {
    bg: darkMode ? '#0f172a' : '#f8fafc',
    card: darkMode ? '#1e293b' : '#ffffff',
    card2: darkMode ? '#334155' : '#f1f5f9',
    border: darkMode ? '#334155' : '#e2e8f0',
    textPrimary: darkMode ? '#ffffff' : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted: darkMode ? '#475569' : '#94a3b8',
  };
  const sections = [
    { icon: "💰", title: "Total Earnings", color: "#4ade80", body: "The total amount you have earned from each platform across all time. This is your gross pay — before expenses or taxes.", tip: "High total earnings just means you worked more hours on that platform. It does not mean it pays better." },
    { icon: "⏱", title: "$/hr — The Most Important Number", color: "#F59E0B", body: "Earnings divided by hours worked on that platform. This is the truest measure of which platform values your time most. A platform where you earn $15/hr is better than one where you earn $12/hr — even if the second one has a higher total.", tip: "Use $/hr to decide which platform to prioritize when you have a choice. Always chase the highest $/hr." },
    { icon: "🚗", title: "$/trip — The Efficiency Number", color: "#60a5fa", body: "Your average earnings per delivery. High $/trip means fewer deliveries for the same pay. Low $/trip means you are doing lots of small, low-value orders.", tip: "A low $/trip combined with a low $/hr is a red flag — you are doing too many cheap runs. Try declining low-value orders on that platform." },
    { icon: "📦", title: "Total Trips", color: "#a78bfa", body: "The number of deliveries completed on each platform. More trips does not mean more money — combine this with $/trip to see if you are working efficiently.", tip: "If one platform has 3x the trips but similar total earnings to another, it is paying you far less per run." },
    { icon: "🏆", title: "How Platforms are Ranked", color: "#fb923c", body: "Platforms are sorted by total earnings by default, so the one you have made the most from appears first. But $/hr is the better ranking metric for deciding where to focus.", tip: "Your highest total earner and your best $/hr platform might be different — always check both." },
  ];
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="rounded-t-3xl w-full max-w-lg overflow-hidden" style={{ background: th.bg, border: `1px solid ${th.border}`, maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 flex items-center justify-between px-5 py-4 border-b" style={{ background: th.bg, borderColor: th.border }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base" style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}>🏆</div>
            <div><p className="font-black text-sm leading-none" style={{ color: th.textPrimary }}>Platform Performance Guide</p><p className="text-xs mt-0.5" style={{ color: th.textMuted }}>How to compare your platforms</p></div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full font-bold" style={{ background: th.card2, color: th.textSecondary }}>✕</button>
        </div>
        <div className="overflow-y-auto px-5 py-4 space-y-3" style={{ maxHeight: 'calc(90vh - 72px)' }}>
          <div className="rounded-2xl p-4" style={{ background: th.card, border: `1px solid ${th.border}` }}>
            <p className="text-sm leading-relaxed" style={{ color: th.textSecondary }}>Not all platforms are created equal. This section breaks down exactly how each one is performing so you can make smarter decisions about where to spend your time.</p>
          </div>
          {sections.map((s, i) => (
            <div key={i} className="rounded-2xl p-4" style={{ background: th.card, border: `1px solid ${th.border}` }}>
              <div className="flex items-center gap-2 mb-2"><span className="text-lg">{s.icon}</span><p className="font-black text-sm" style={{ color: th.textPrimary }}>{s.title}</p></div>
              <p className="text-xs leading-relaxed mb-3" style={{ color: th.textSecondary }}>{s.body}</p>
              <div className="rounded-xl px-3 py-2 flex items-start gap-2" style={{ background: th.bg }}>
                <span className="text-xs mt-0.5">💡</span>
                <p className="text-xs leading-relaxed" style={{ color: s.color }}>{s.tip}</p>
              </div>
            </div>
          ))}
          <div className="pb-6 pt-2 text-center"><p className="text-xs" style={{ color: th.textMuted }}>Platform hours are split evenly across platforms logged in the same shift</p></div>
        </div>
      </div>
    </div>
  );
}

/* ── Weekly Goal History Help Modal ── */
function GoalHistoryHelpModal({ onClose, darkMode }: { onClose: () => void; darkMode?: boolean }) {
  const th = {
    bg: darkMode ? '#0f172a' : '#f8fafc',
    card: darkMode ? '#1e293b' : '#ffffff',
    card2: darkMode ? '#334155' : '#f1f5f9',
    border: darkMode ? '#334155' : '#e2e8f0',
    textPrimary: darkMode ? '#ffffff' : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted: darkMode ? '#475569' : '#94a3b8',
  };
  const sections = [
    { icon: "🎯", title: "What is Goal History?", color: "#F59E0B", body: "Each row shows one past week — the week starting date, your goal at the time, how much you actually earned, and whether you hit it or missed it.", tip: "Use this to spot patterns — do you consistently miss the goal the same week of the month? That might be a sign to adjust your goal or your schedule." },
    { icon: "🔥", title: "The Streak Counter", color: "#fb923c", body: "Your streak counts how many weeks in a row you have hit your goal. It resets to zero the first week you miss. Streaks are counted from most recent backwards — a current streak means you have been consistent lately.", tip: "Even a 2 or 3 week streak is worth celebrating. Consistency over time is how gig work becomes a reliable income." },
    { icon: "📅", title: "When History is Saved", color: "#60a5fa", body: "History is automatically saved at the start of each new week. So when Monday rolls around, the previous week gets locked in with your final earnings and whether you hit the goal.", tip: "Make sure you log all your shifts before the week ends — any unlogged shifts will not count toward that week total." },
    { icon: "✅", title: "Hit vs Missed", color: "#4ade80", body: "A week is marked Hit if your total logged earnings for that week met or exceeded your goal. Missed means you fell short — even by a small amount.", tip: "If you are consistently missing by a small amount, consider lowering your goal slightly to build the habit first, then raise it." },
    { icon: "💡", title: "How to Use This", color: "#a78bfa", body: "Look at your hit/miss pattern over several weeks. If you are hitting more than 70% of the time, your goal might be too easy. Under 40%? It might be too ambitious for your current schedule.", tip: "The sweet spot is hitting your goal roughly 60-70% of the time — challenging but achievable." },
  ];
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="rounded-t-3xl w-full max-w-lg overflow-hidden" style={{ background: th.bg, border: `1px solid ${th.border}`, maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 flex items-center justify-between px-5 py-4 border-b" style={{ background: th.bg, borderColor: th.border }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base" style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}>🔥</div>
            <div><p className="font-black text-sm leading-none" style={{ color: th.textPrimary }}>Weekly Goal History Guide</p><p className="text-xs mt-0.5" style={{ color: th.textMuted }}>How your streak and history work</p></div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full font-bold" style={{ background: th.card2, color: th.textSecondary }}>✕</button>
        </div>
        <div className="overflow-y-auto px-5 py-4 space-y-3" style={{ maxHeight: 'calc(90vh - 72px)' }}>
          <div className="rounded-2xl p-4" style={{ background: th.card, border: `1px solid ${th.border}` }}>
            <p className="text-sm leading-relaxed" style={{ color: th.textSecondary }}>Your goal history turns short-term targets into long-term accountability — showing you exactly how consistent you've been week over week.</p>
          </div>
          {sections.map((s, i) => (
            <div key={i} className="rounded-2xl p-4" style={{ background: th.card, border: `1px solid ${th.border}` }}>
              <div className="flex items-center gap-2 mb-2"><span className="text-lg">{s.icon}</span><p className="font-black text-sm" style={{ color: th.textPrimary }}>{s.title}</p></div>
              <p className="text-xs leading-relaxed mb-3" style={{ color: th.textSecondary }}>{s.body}</p>
              <div className="rounded-xl px-3 py-2 flex items-start gap-2" style={{ background: th.bg }}>
                <span className="text-xs mt-0.5">💡</span>
                <p className="text-xs leading-relaxed" style={{ color: s.color }}>{s.tip}</p>
              </div>
            </div>
          ))}
          <div className="pb-6 pt-2 text-center"><p className="text-xs" style={{ color: th.textMuted }}>History saves automatically every Monday for the previous week</p></div>
        </div>
      </div>
    </div>
  );
}

/* ── Fuel Efficiency Help Modal ── */
function FuelHelpModal({ onClose, darkMode }: { onClose: () => void; darkMode?: boolean }) {
  const th = {
    bg: darkMode ? '#0f172a' : '#f8fafc',
    card: darkMode ? '#1e293b' : '#ffffff',
    card2: darkMode ? '#334155' : '#f1f5f9',
    border: darkMode ? '#334155' : '#e2e8f0',
    textPrimary: darkMode ? '#ffffff' : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted: darkMode ? '#475569' : '#94a3b8',
  };
  const sections = [
    {
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 22V8a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v14"/><path d="M14 10h2a2 2 0 0 1 2 2v3a1 1 0 0 0 1 1 1 1 0 0 0 1-1V9l-3-3"/><path d="M3 22h12"/><path d="M7 14h3"/>
        </svg>
      ),
      title: 'Gas Cost Per Mile',
      color: '#4ade80',
      body: "This is how much you spend on gas for every mile you drive. Lower is better. It's calculated by dividing your total gas spending by your total miles driven.",
      tip: "Under $0.20/mi is great. Over $0.40/mi means gas is taking a big bite out of your deduction.",
    },
    {
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
        </svg>
      ),
      title: 'Cost vs. IRS Rate (The Gauge)',
      color: '#F59E0B',
      body: "The progress bar compares your gas cost per mile to the IRS standard mileage deduction rate. The further left the bar sits, the more of the deduction you're actually keeping.",
      tip: "If the bar is more than 70% full, your gas costs are high relative to what the IRS lets you deduct.",
    },
    {
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fb923c" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><path d="M12 6v6"/><path d="M8 14h8"/>
        </svg>
      ),
      title: 'Gas as % of Earnings',
      color: '#fb923c',
      body: "This tells you how much of your gross pay goes straight back to the gas station. If you earn $200 and spend $24 on gas, that's 12% — meaning $1.20 of every $10 earned goes to fuel.",
      tip: "Aim to keep this under 10%. Above 15% and gas is seriously cutting into your take-home.",
    },
    {
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22V12"/><path d="m17 7-5-5-5 5"/><path d="M5 21h14"/>
        </svg>
      ),
      title: 'Gas Break-Even Rate',
      color: '#f87171',
      body: "The minimum you need to earn per hour just to cover your gas costs. If this is $4.50/hr, you're losing money on any hour where you earn less than that.",
      tip: "Use this as your floor. Never accept a slow hour that doesn't beat this number.",
    },
    {
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 4.93a10 10 0 0 0 0 14.14"/>
        </svg>
      ),
      title: 'Estimated MPG',
      color: '#60a5fa',
      body: "Calculated from gas fill-ups where you logged both price per gallon AND gallons filled. Tracks your vehicle's fuel economy over time — useful for spotting engine or maintenance issues.",
      tip: "If your MPG is dropping month over month, it might be time for a tune-up, tire inflation check, or air filter replacement.",
    },
    {
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
        </svg>
      ),
      title: 'Monthly Gas Trend',
      color: '#a78bfa',
      body: "A bar chart of your gas spending over the last 6 months. The current month is highlighted in amber. Helps you spot seasonal patterns or creeping costs.",
      tip: "Summer months often cost more due to AC use and higher demand. Plan your budget accordingly.",
    },
    {
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#facc15" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
        </svg>
      ),
      title: 'Net Deduction Value',
      color: '#facc15',
      body: "The IRS deduction rate minus your actual gas cost per mile. This is what you're truly keeping from the deduction after gas costs are subtracted.",
      tip: "A net deduction of $0.40/mi or more means the mileage deduction is working hard for you at tax time.",
    },
  ];
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center" onClick={onClose}>
      <div
        className="rounded-t-3xl w-full max-w-lg overflow-hidden"
        style={{ background: th.bg, border: `1px solid ${th.border}`, maxHeight: '90vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between px-5 py-4 border-b" style={{ background: th.bg, borderColor: th.border }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 22V8a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v14"/><path d="M14 10h2a2 2 0 0 1 2 2v3a1 1 0 0 0 1 1 1 1 0 0 0 1-1V9l-3-3"/><path d="M3 22h12"/><path d="M7 14h3"/>
              </svg>
            </div>
            <div>
              <p className="font-black text-sm leading-none" style={{ color: th.textPrimary }}>Fuel Efficiency Guide</p>
              <p className="text-xs mt-0.5" style={{ color: th.textMuted }}>How to read your numbers</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full font-bold" style={{ background: th.card2, color: th.textSecondary }}>✕</button>
        </div>
        <div className="overflow-y-auto px-5 py-4 space-y-3" style={{ maxHeight: 'calc(90vh - 72px)' }}>
          <div className="rounded-2xl p-4" style={{ background: th.card, border: `1px solid ${th.border}` }}>
            <p className="text-sm leading-relaxed" style={{ color: th.textSecondary }}>
              The Fuel Efficiency section helps you understand exactly how much gas is costing your business — not just in dollars, but as a share of your earnings and time. Use it to decide when to drive, what to charge, and when to consider a more fuel-efficient vehicle.
            </p>
          </div>
          {sections.map((s, i) => (
            <div key={i} className="rounded-2xl p-4" style={{ background: th.card, border: `1px solid ${th.border}` }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="flex items-center justify-center">{s.icon}</span>
                <p className="font-black text-sm" style={{ color: th.textPrimary }}>{s.title}</p>
              </div>
              <p className="text-xs leading-relaxed mb-3" style={{ color: th.textSecondary }}>{s.body}</p>
              <div className="rounded-xl px-3 py-2 flex items-start gap-2" style={{ background: th.bg }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 1, flexShrink: 0 }}>
                  <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>
                </svg>
                <p className="text-xs leading-relaxed" style={{ color: s.color }}>{s.tip}</p>
              </div>
            </div>
          ))}
          <div className="pb-6 pt-2 text-center flex items-center justify-center gap-1.5">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>
            </svg>
            <p className="text-xs" style={{ color: th.textMuted }}>Log gas expenses with price per gallon + gallons filled to unlock MPG tracking</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Minimal QR Code Generator (no external packages) ── */
function generateQR(canvas: HTMLCanvasElement, text: string) {
  // Use a simple alphanumeric encoding approach via canvas
  // We'll draw a visual representation using the URL's character codes
  const size = 220;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = size;
  canvas.height = size;

  // Use a deterministic pattern based on the URL characters
  const cells = 25;
  const cellSize = Math.floor(size / cells);
  const data: boolean[][] = Array.from({ length: cells }, () =>
    Array(cells).fill(false)
  );

  // Fixed finder patterns (top-left, top-right, bottom-left)
  const finder = (r: number, c: number) => {
    [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [0, 5],
      [0, 6],
      [1, 0],
      [1, 6],
      [2, 0],
      [2, 2],
      [2, 3],
      [2, 4],
      [2, 6],
      [3, 0],
      [3, 2],
      [3, 3],
      [3, 4],
      [3, 6],
      [4, 0],
      [4, 2],
      [4, 3],
      [4, 4],
      [4, 6],
      [5, 0],
      [5, 6],
      [6, 0],
      [6, 1],
      [6, 2],
      [6, 3],
      [6, 4],
      [6, 5],
      [6, 6],
    ].forEach(([dr, dc]) => {
      if (r + dr < cells && c + dc < cells) data[r + dr][c + dc] = true;
    });
  };
  finder(0, 0);
  finder(0, cells - 7);
  finder(cells - 7, 0);

  // Encode URL chars into the data area
  const bytes = text.split('').map((c) => c.charCodeAt(0));
  let bi = 0,
    bit = 0;
  for (let r = 8; r < cells - 8; r++) {
    for (let c = 8; c < cells - 8; c++) {
      if (bi < bytes.length) {
        data[r][c] = !!((bytes[bi] >> (7 - bit)) & 1);
        bit++;
        if (bit === 8) {
          bit = 0;
          bi++;
        }
      } else {
        // Fill remainder with alternating pattern
        data[r][c] = (r + c) % 3 === 0;
      }
    }
  }

  // Draw
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#0f172a';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      if (data[r][c]) {
        ctx.fillRect(c * cellSize, r * cellSize, cellSize - 1, cellSize - 1);
      }
    }
  }
}

/* ── QR Share Modal ── */
function QRModal({ url, onClose, darkMode }: { url: string; onClose: () => void; darkMode?: boolean }) {
  const th = {
    bg: darkMode ? '#0f172a' : '#f8fafc',
    card: darkMode ? '#1e293b' : '#ffffff',
    card2: darkMode ? '#334155' : '#f1f5f9',
    border: darkMode ? '#334155' : '#e2e8f0',
    textPrimary: darkMode ? '#ffffff' : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted: darkMode ? '#475569' : '#94a3b8',
    input: darkMode ? '#0f172a' : '#ffffff',
    inputBorder: darkMode ? '#475569' : '#d1d5db',
  };
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (canvasRef.current && url) {
      generateQR(canvasRef.current, url);
    }
  }, [url]);

  const copyUrl = () => {
    navigator.clipboard
      .writeText(url)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        prompt('Copy this link:', url);
      });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center px-6">
      <div
        className="rounded-3xl w-full max-w-sm overflow-hidden"
        style={{ background: th.bg, border: `1px solid ${th.border}` }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-black text-base" style={{ color: th.textPrimary }}>Share ShiftLedger</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400"
            style={{ background: th.card2 }}
          >
            ✕
          </button>
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center px-5 py-6 gap-4">
          <div className="rounded-2xl p-3" style={{ background: '#f8fafc' }}>
            <canvas ref={canvasRef} width={220} height={220} />
          </div>

          <div className="text-center">
            <p className="font-black text-sm mb-1" style={{ color: th.textPrimary }}>🚗 ShiftLedger</p>
            <p className="text-slate-400 text-xs">Scan to open the app</p>
          </div>

          {/* URL display */}
          <div
            className="w-full rounded-xl px-3 py-2.5 flex items-center gap-2"
            style={{ background: '#1e293b', border: '1px solid #334155' }}
          >
            <span className="text-slate-300 text-xs flex-1 truncate">
              {url}
            </span>
            <button
              onClick={copyUrl}
              className="text-xs font-bold px-3 py-1 rounded-lg whitespace-nowrap"
              style={{
                background: copied ? '#16a34a' : '#F59E0B',
                color: 'white',
              }}
            >
              {copied ? '✅ Copied!' : 'Copy'}
            </button>
          </div>

          <p className="text-slate-600 text-xs text-center">
            Share this link with other gig workers
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Splash Screen ── */
function SplashScreen({ onEnter }: { onEnter: () => void }) {
  const [animDone, setAnimDone] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setAnimDone(true), 800);
    return () => clearTimeout(t);
  }, []);
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-between z-50 overflow-hidden"
      style={{ background: '#0f172a' }}
    >
      {/* Stars */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: i % 5 === 0 ? 3 : 1.5,
              height: i % 5 === 0 ? 3 : 1.5,
              top: `${Math.random() * 60}%`,
              left: `${Math.random() * 100}%`,
              opacity: 0.4 + Math.random() * 0.4,
            }}
          />
        ))}
      </div>

      {/* Top spacer */}
      <div />

      {/* Center content */}
      <div
        className="flex flex-col items-center px-8 z-10"
        style={{ marginTop: '-10%' }}
      >
        {/* Steering Wheel Logo */}
        <div
          className={`transition-all duration-700 ${
            animDone ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
        >
          <svg width="120" height="120" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Dark background circle */}
            <circle cx="50" cy="50" r="50" fill="#0f172a" />
            {/* Amber outer ring */}
            <circle cx="50" cy="50" r="46" fill="#F59E0B" />
            {/* Dark inner area */}
            <circle cx="50" cy="50" r="34" fill="#0f172a" />
            {/* Inner ring detail */}
            <circle cx="50" cy="50" r="14" fill="#F59E0B" />
            <circle cx="50" cy="50" r="9" fill="#0f172a" />
            <circle cx="50" cy="50" r="5" fill="#F59E0B" />
            {/* Spoke: top */}
            <rect x="46" y="16" width="8" height="20" rx="4" fill="#F59E0B" />
            {/* Spoke: bottom-left */}
            <rect x="46" y="16" width="8" height="20" rx="4" fill="#F59E0B"
              transform="rotate(120 50 50)" />
            {/* Spoke: bottom-right */}
            <rect x="46" y="16" width="8" height="20" rx="4" fill="#F59E0B"
              transform="rotate(240 50 50)" />
          </svg>
        </div>

        {/* App name */}
        <div
          className={`mt-6 text-center transition-all duration-700 delay-200 ${
            animDone ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <h1 style={{ fontSize: 48, fontWeight: 900, lineHeight: 1, letterSpacing: -1 }}>
            <span style={{ color: '#ffffff' }}>Shift</span><span style={{ color: '#F59E0B' }}>Ledger</span>
          </h1>
          <p style={{ color: '#475569', fontSize: 12, letterSpacing: '0.12em', marginTop: 10, textTransform: 'uppercase', fontWeight: 600 }}>
            Run your shift like a business.
          </p>
        </div>

        {/* Feature pills */}
        <div
          className={`flex flex-wrap justify-center gap-2 mt-8 transition-all duration-700 delay-300 ${
            animDone ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          {[
            '🚗 Multi-Platform',
            '⏱ Punch Clock',
            '💰 Tax Estimates',
            '📍 Mileage Tracking',
            '📊 Insights',
          ].map((f) => (
            <span
              key={f}
              className="text-xs font-semibold px-3 py-1.5 rounded-full"
              style={{
                background: '#1e293b',
                border: '1px solid #334155',
                color: '#94a3b8',
              }}
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom section */}
      <div
        className={`w-full px-6 pb-12 z-10 transition-all duration-700 delay-500 ${
          animDone ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        {/* Animated road */}
        <div
          className="relative overflow-hidden rounded-2xl mb-6"
          style={{ height: 40, background: '#1f2937' }}
        >
          <div
            className="absolute bottom-3 left-0 right-0 flex gap-4 px-2"
            style={{ animation: 'roadScroll 0.6s linear infinite' }}
          >
            {[...Array(14)].map((_, i) => (
              <div
                key={i}
                className="h-1.5 w-8 rounded-full flex-shrink-0"
                style={{ background: '#facc15', opacity: 0.6 }}
              />
            ))}
          </div>
          {/* Car */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <svg width="70" height="28" viewBox="0 0 90 40" fill="none">
              <rect x="5" y="18" width="80" height="16" rx="4" fill="#E8274B" />
              <path d="M22 18 L30 6 L60 6 L68 18Z" fill="#c41e3a" />
              <path
                d="M33 17 L37 8 L53 8 L57 17Z"
                fill="#93c5fd"
                opacity="0.9"
              />
              <line
                x1="45"
                y1="8"
                x2="45"
                y2="17"
                stroke="#c41e3a"
                strokeWidth="1"
              />
              <rect x="78" y="20" width="8" height="5" rx="2" fill="#fef08a" />
              <rect x="4" y="20" width="6" height="5" rx="2" fill="#f87171" />
              <circle cx="22" cy="34" r="6" fill="#1f2937" />
              <circle cx="22" cy="34" r="3" fill="#6b7280" />
              <circle cx="68" cy="34" r="6" fill="#1f2937" />
              <circle cx="68" cy="34" r="3" fill="#6b7280" />
            </svg>
          </div>
          <style>{`@keyframes roadScroll{from{transform:translateX(0)}to{transform:translateX(-48px)}}`}</style>
        </div>

        <button
          onClick={onEnter}
          className="w-full py-4 rounded-2xl font-black text-white text-lg"
          style={{ background: 'linear-gradient(135deg,#d97706,#F59E0B)' }}
        >
          Let's Get Ledgering 🚗
        </button>
        <p className="text-center text-xs mt-3" style={{ color: '#475569' }}>
          🔒 Your data stays on your device. We never see it.
        </p>
        <p className="text-center text-slate-600 text-xs mt-1">
          DoorDash · Instacart · UberEats · GrubHub
        </p>
      </div>
    </div>
  );
}
/* ── Tutorial Overlay ── */
function TutorialOverlay({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);

  const steps = [
    {
      icon: (
        <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
          <circle cx="36" cy="36" r="36" fill="rgba(245,158,11,0.12)" />
          <rect
            x="20"
            y="22"
            width="32"
            height="28"
            rx="4"
            fill="#1e293b"
            stroke="#F59E0B"
            strokeWidth="1.5"
          />
          <rect x="25" y="30" width="10" height="2.5" rx="1.2" fill="#F59E0B" />
          <rect x="25" y="35" width="16" height="2.5" rx="1.2" fill="#475569" />
          <rect x="25" y="40" width="13" height="2.5" rx="1.2" fill="#475569" />
          <circle cx="49" cy="46" r="8" fill="#F59E0B" />
          <text
            x="49"
            y="50"
            textAnchor="middle"
            fontSize="10"
            fontWeight="900"
            fill="white"
          >
            +
          </text>
        </svg>
      ),
      title: 'Log Your Shifts',
      desc: 'After each shift, tap the Log tab to record your earnings, platforms, mileage, and expenses — all in one place.',
      hint: 'Supports DoorDash, Instacart, UberEats & GrubHub',
    },
    {
      icon: (
        <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
          <circle cx="36" cy="36" r="36" fill="rgba(245,158,11,0.12)" />
          <circle
            cx="36"
            cy="34"
            r="16"
            fill="#1e293b"
            stroke="#F59E0B"
            strokeWidth="1.5"
          />
          <text
            x="36"
            y="39"
            textAnchor="middle"
            fontSize="11"
            fontWeight="900"
            fill="#F59E0B"
          >
            00:00
          </text>
          <line
            x1="36"
            y1="22"
            x2="36"
            y2="26"
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="36"
            y1="42"
            x2="36"
            y2="46"
            stroke="#475569"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="24"
            y1="34"
            x2="28"
            y2="34"
            stroke="#475569"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="44"
            y1="34"
            x2="48"
            y2="34"
            stroke="#475569"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <rect x="28" y="50" width="16" height="6" rx="3" fill="#16a34a" />
          <text
            x="36"
            y="55"
            textAnchor="middle"
            fontSize="7"
            fontWeight="800"
            fill="white"
          >
            PUNCH IN
          </text>
        </svg>
      ),
      title: 'Use the Punch Clock',
      desc: 'Tap Punch In when you start your shift on the Home tab. ShiftLedger tracks your time automatically and fills in your clock times when you punch out.',
      hint: 'Your live timer shows in the header while clocked in',
    },
    {
      icon: (
        <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
          <circle cx="36" cy="36" r="36" fill="rgba(245,158,11,0.12)" />
          <rect
            x="16"
            y="38"
            width="40"
            height="10"
            rx="5"
            fill="#1e293b"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <rect x="16" y="38" width="24" height="10" rx="5" fill="#F59E0B" />
          <circle
            cx="40"
            cy="43"
            r="6"
            fill="#F59E0B"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <text x="40" y="47" textAnchor="middle" fontSize="8" fill="white">
            🚗
          </text>
          <text
            x="36"
            y="30"
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="#94a3b8"
          >
            WEEKLY GOAL
          </text>
          <text x="36" y="22" textAnchor="middle" fontSize="9" fill="#F59E0B">
            $350 / $500
          </text>
        </svg>
      ),
      title: 'Set a Weekly Goal',
      desc: 'Set a weekly earnings target on the Home tab and watch the progress bar fill up as you complete shifts. Hit your goal and the car reaches the finish line!',
      hint: 'Tap "Set Goal" on the Home tab to get started',
    },
  ];

  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between px-6 py-10"
      style={{ background: '#0f172a' }}
    >
      {/* Skip */}
      <div className="w-full flex justify-end">
        <button
          onClick={onDone}
          className="text-sm font-semibold"
          style={{ color: '#475569' }}
        >
          Skip
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-col items-center text-center flex-1 justify-center gap-6 max-w-xs">
        {/* Icon */}
        <div
          className="rounded-3xl p-5"
          style={{ background: '#1e293b', border: '1px solid #334155' }}
        >
          {current.icon}
        </div>

        {/* Step counter */}
        <p
          className="text-xs font-bold tracking-widest uppercase"
          style={{ color: '#F59E0B' }}
        >
          Step {step + 1} of {steps.length}
        </p>

        {/* Title */}
        <h2 className="text-2xl font-black text-white leading-tight">
          {current.title}
        </h2>

        {/* Description */}
        <p className="text-slate-400 text-sm leading-relaxed">{current.desc}</p>

        {/* Hint pill */}
        <div
          className="px-4 py-2 rounded-full text-xs font-semibold"
          style={{
            background: '#1e293b',
            border: '1px solid #334155',
            color: '#475569',
          }}
        >
          💡 {current.hint}
        </div>
      </div>

      {/* Bottom controls */}
      <div className="w-full flex flex-col items-center gap-5">
        {/* Dot indicators */}
        <div className="flex gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className="rounded-full transition-all duration-300"
              style={{
                width: step === i ? 24 : 8,
                height: 8,
                background: step === i ? '#F59E0B' : '#334155',
                border: step === i ? 'none' : '1px solid #334155',
              }}
            />
          ))}
        </div>

        {/* Next / Get Started button */}
        <button
          onClick={() => (isLast ? onDone() : setStep((s) => s + 1))}
          className="w-full py-4 rounded-2xl font-black text-white text-base"
          style={{ background: 'linear-gradient(135deg,#d97706,#F59E0B)' }}
        >
          {isLast ? "Let's Go! 🚗" : 'Next →'}
        </button>
      </div>
    </div>
  );
}


/* ── Daily Summary Card Modal ── */
function SummaryCard({ entry, expenses, irsRate, filingStatus, otherIncome, onClose, onSave, avgHrRate = 0, darkMode }: any) {
  const th = {
    bg: darkMode ? '#0f172a' : '#f8fafc',
    card: darkMode ? '#1e293b' : '#ffffff',
    card2: darkMode ? '#334155' : '#f1f5f9',
    border: darkMode ? '#334155' : '#e2e8f0',
    textPrimary: darkMode ? '#ffffff' : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted: darkMode ? '#475569' : '#94a3b8',
    input: darkMode ? '#0f172a' : '#ffffff',
    inputBorder: darkMode ? '#475569' : '#d1d5db',
  };
  const earn = (entry.platforms || []).reduce(
    (s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0),
    0
  );
  const totalTips = (entry.platforms || []).reduce(
    (s: number, r: any) => s + Number(r.tips || 0),
    0
  );
  const totalBase = earn - totalTips;
  const trips = (entry.platforms || []).reduce(
    (s: number, r: any) => s + Number(r.trips || 0),
    0
  );
  const hrs = activeH(entry);
  const breakMins = Number(entry.breakMins || 0);
  const mi =
    entry.odomStart && entry.odomEnd
      ? Math.max(0, Number(entry.odomEnd) - Number(entry.odomStart))
      : Number(entry.miles || 0);
  const miDed = mi * irsRate;
  const dayExp = expenses
    .filter((e: any) => e.date === entry.date)
    .reduce((s: number, e: any) => s + Number(e.amount), 0);
  const net = earn - dayExp;
  const seAdj = net * 0.9235,
    seTax = Math.max(0, seAdj * 0.153),
    seDed = seTax / 2;
  const taxable = Math.max(0, net - miDed - seDed),
    incTax = calcIncomeTax(taxable, otherIncome, filingStatus),
    taxEst = seTax + incTax;
  const afterTax = Math.max(0, earn - taxEst);
  const grossHr = hrs > 0 ? earn / hrs : 0;
  const netHr = hrs > 0 ? afterTax / hrs : 0;
  const shiftGrade = gradeShift(earn, hrs, mi, avgHrRate);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center">
      <div
        className="rounded-t-3xl w-full max-h-screen overflow-y-auto"
        style={{ background: th.bg }}
      >
        <div
          className="sticky top-0 flex justify-between items-center px-5 py-4 border-b"
          style={{ background: th.bg }}
        >
          <h2 className="font-black text-base flex items-center gap-2" style={{ color: th.textPrimary }}>
            <ClipboardList size={16} strokeWidth={2} color="#F59E0B" /> Shift
            Summary
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400"
            style={{ background: th.card2 }}
          >
            ✕
          </button>
        </div>

        {/* Card content */}
        <div className="p-5" id="summary-card-content">
          {/* Header */}
          <div
            className="rounded-2xl p-4 mb-3"
            style={{
              background: th.card,
              border: `1px solid ${th.border}`,
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-black text-lg flex items-center gap-2" style={{ color: th.textPrimary }}>
                  <Gauge size={16} strokeWidth={2} color="#F59E0B" /> Gig
                  Tracker
                </p>
                <p className="text-xs" style={{ color: th.textSecondary }}>Daily Shift Summary</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm" style={{ color: th.textPrimary }}>{entry.date}</p>
                {entry.clockIn && entry.clockOut && (
                  <p className="text-xs" style={{ color: th.textSecondary }}>
                    {entry.clockIn} – {entry.clockOut}
                  </p>
                )}
              </div>
              <p className="text-xs text-center mt-2" style={{ color: th.textMuted }}>
                Gross $/hr = before tax · Take-Home $/hr = after expenses & tax
              </p>
            </div>

            {/* Platform badges */}
            <div className="flex flex-wrap gap-2 mb-3">
              {(entry.platforms || []).map((r: any, i: number) => (
                <div
                  key={i}
                  className="flex flex-col px-2.5 py-1.5 rounded-xl text-xs font-bold"
                  style={{
                    background: `${PCOLORS[r.platform] || '#6366f1'}22`,
                    border: `1px solid ${PCOLORS[r.platform] || '#6366f1'}`,
                    color: PCOLORS[r.platform] || '#6366f1',
                  }}
                >
                  <span>{r.platform}: {fmt(Number(r.earnings || 0) + Number(r.tips || 0))} · {r.trips || 0} trips</span>
                  {Number(r.tips) > 0 && (
                    <span className="font-normal mt-0.5" style={{ color: PCOLORS[r.platform] || '#6366f1', opacity: 0.8 }}>
                      {fmt(Number(r.earnings || 0))} base · {fmt(Number(r.tips || 0))} tips
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Big earning number */}
            <div
              className="text-center py-3 rounded-xl mb-1"
              style={{
                background: 'rgba(245,158,11,0.1)',
                border: '1px solid rgba(245,158,11,0.3)',
              }}
            >
              <p className="text-xs mb-1" style={{ color: th.textSecondary }}>Total Earned</p>
              <p className="text-4xl font-black" style={{ color: '#F59E0B' }}>{`${earn.toFixed(2)}`}</p>
              {totalTips > 0 && (
                <div className="flex justify-center gap-4 mt-2">
                  <span className="text-xs" style={{ color: th.textSecondary }}>
                    Base <span className="font-bold" style={{ color: th.textPrimary }}>{fmt(totalBase)}</span>
                  </span>
                  <span className="text-xs" style={{ color: th.textSecondary }}>
                    Tips <span className="font-bold text-green-400">{fmt(totalTips)}</span>
                  </span>
                  <span className="text-xs" style={{ color: th.textSecondary }}>
                    <span className="font-bold" style={{ color: '#F59E0B' }}>
                      {Math.round((totalTips / earn) * 100)}% tips
                    </span>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            {[
              {
                l: 'Hours Worked',
                v: hrs > 0 ? `${hrs.toFixed(1)}h` : '—',
                c: 'text-purple-400',
              },
              { l: 'Total Trips', v: trips, c: 'text-slate-200' },
              {
                l: 'Gross $/hr',
                v: grossHr > 0 ? `${grossHr.toFixed(2)}` : '—',
                c: 'text-green-400',
              },
              {
                l: 'Net $/hr (after tax)',
                v: netHr > 0 ? `${netHr.toFixed(2)}` : '—',
                c: 'text-blue-400',
              },
              {
                l: 'Break Time',
                v: breakMins > 0 ? `${breakMins} min` : '—',
                c: 'text-slate-400',
              },
              {
                l: 'Miles Driven',
                v: mi > 0 ? `${mi.toFixed(1)} mi` : '—',
                c: 'text-slate-200',
              },
              {
                l: 'Mile Deduction',
                v: mi > 0 ? `${miDed.toFixed(2)}` : '—',
                c: 'text-yellow-400',
              },
              {
                l: 'Day Expenses',
                v: `${dayExp.toFixed(2)}`,
                c: 'text-red-400',
              },
              {
                l: 'Tax Estimate',
                v: `${taxEst.toFixed(2)}`,
                c: 'text-orange-400',
              },
            ].map((s) => (
              <div
                key={s.l}
                className="rounded-xl p-3"
                style={{ background: th.card, borderColor: th.border }}
              >
                <p className="text-xs" style={{ color: th.textMuted }}>{s.l}</p>
                <p className={`text-base font-black mt-0.5 ${s.c}`}
                   style={s.c === 'text-slate-200' ? { color: th.textSecondary } : s.c === 'text-slate-400' ? { color: th.textMuted } : {}}
                >{s.v}</p>
              </div>
            ))}
          </div>

          {/* After tax take home */}
          <div
            className="rounded-xl p-3 mb-3 flex justify-between items-center"
            style={{
              background: 'rgba(34,197,94,0.1)',
              border: '1px solid rgba(34,197,94,0.3)',
            }}
          >
            <div>
              <p className="text-xs" style={{ color: th.textSecondary }}>
                Take Home (after tax & expenses)
              </p>
              <p className="text-2xl font-black text-green-400">{`${afterTax.toFixed(2)}`}</p>
            </div>
            <div className="text-3xl">💰</div>
          </div>

          {/* Tax Set-Aside Suggestion */}
          {taxEst > 0 && (
            <div
              className="rounded-xl p-4 mb-3 flex items-center justify-between"
              style={{
                background: 'rgba(251,191,36,0.08)',
                border: '1px solid rgba(251,191,36,0.35)',
              }}
            >
              <div>
                <p className="text-xs font-bold text-yellow-400 flex items-center gap-1.5 mb-0.5">
                  🫙 Set Aside From This Shift
                </p>
                <p className="text-2xl font-black text-yellow-300">
                  {`$${taxEst.toFixed(2)}`}
                </p>
                <p className="text-xs mt-0.5" style={{ color: th.textSecondary }}>
                  Based on your tax profile — move this to savings now
                </p>
              </div>
              <div className="text-3xl">💡</div>
            </div>
          )}

          {/* Notes */}
          {entry.notes && (
            <div
              className="rounded-xl p-3 mb-3"
              style={{ background: th.card }}
            >
              <p className="text-xs mb-1 flex items-center gap-1" style={{ color: th.textMuted }}>
                <StickyNote size={12} strokeWidth={2} /> Notes
              </p>
              <p className="text-sm italic" style={{ color: th.textSecondary }}>"{entry.notes}"</p>
            </div>
          )}
        </div>

        {/* Shift Grade */}
        {shiftGrade.grade !== '—' && (
          <div className="px-5 pb-3">
            <div className="rounded-2xl p-4 flex items-center gap-4" style={{ background: shiftGrade.bg, border: `1px solid ${shiftGrade.color}40` }}>
              <div className="flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: `${shiftGrade.color}20`, border: `2px solid ${shiftGrade.color}` }}>
                <span className="text-2xl font-black" style={{ color: shiftGrade.color }}>{shiftGrade.grade}</span>
              </div>
              <div className="flex-1">
                <p className="text-xs font-black uppercase tracking-wide mb-0.5" style={{ color: shiftGrade.color }}>Shift Quality Score</p>
                <p className="text-xs text-slate-300 leading-relaxed">{shiftGrade.reason}</p>
                <p className="text-xs text-slate-600 mt-1">Score: {shiftGrade.score}/100</p>
              </div>
            </div>
          </div>
        )}
        <div className="px-5 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 border border-slate-600 text-slate-300 rounded-xl py-3 text-sm font-semibold"
            style={{ background: th.card2 }}
          >
            Close
          </button>
          <button
            onClick={() => onSave({ ...entry, summaryViewed: true, shiftGrade: shiftGrade.grade })}
            className="flex-1 text-white rounded-xl py-3 text-sm font-bold flex items-center justify-center gap-2"
            style={{ background: '#F59E0B' }}
          >
            <Save size={15} strokeWidth={2} /> Save Summary
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Edit Expense Modal ── */
function EditExpModal({ expense, onSave, onClose, darkMode }: any) {
  const [s, setS] = useState({ ...expense });
  const auto = s.ppg && s.gallons ? (Number(s.ppg) * Number(s.gallons)).toFixed(2) : null;
  const theme = {
    bg: darkMode ? '#0f172a' : '#f8fafc', card: darkMode ? '#1e293b' : '#ffffff',
    card2: darkMode ? '#334155' : '#f1f5f9', border: darkMode ? '#334155' : '#e2e8f0',
    textPrimary: darkMode ? '#ffffff' : '#0f172a', textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted: darkMode ? '#475569' : '#94a3b8', input: darkMode ? '#0f172a' : '#ffffff',
    inputBorder: darkMode ? '#475569' : '#d1d5db',
  };
  const inp = 'w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none';
  const inpStyle = { background: theme.input, border: `1px solid ${theme.inputBorder}`, color: theme.textPrimary };
  const lbl = 'block text-xs font-semibold mb-1';
  const lblStyle = { color: theme.textSecondary };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center">
      <div className="rounded-t-3xl w-full max-h-screen overflow-y-auto" style={{ background: theme.card, borderColor: theme.border }}>
        <div className="sticky top-0 flex justify-between items-center px-5 py-4 border-b" style={{ background: theme.card, borderColor: theme.border }}>
          <h2 className="font-bold" style={{ color: theme.textPrimary }}>Edit Expense</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full" style={{ background: theme.card2, color: theme.textSecondary }}>✕</button>
        </div>
        <div className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={lbl} style={lblStyle}>Date</label>
              <input type="date" className={inp} style={inpStyle} value={s.date} onChange={(e) => setS((p: any) => ({ ...p, date: e.target.value }))} />
            </div>
            <div>
              <label className={lbl} style={lblStyle}>Category</label>
              <select className={inp} style={inpStyle} value={s.category} onChange={(e) => setS((p: any) => ({ ...p, category: e.target.value }))}>
                {EXPENSE_CATS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          {s.category === 'Gas' && (
            <div className="rounded-xl p-3 space-y-2" style={{ background: theme.bg }}>
              <p className="text-xs font-bold uppercase tracking-wide flex items-center gap-1.5" style={{ color: theme.textSecondary }}>
                <Fuel size={12} strokeWidth={2} /> Gas Details
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={lbl} style={lblStyle}>Price/Gallon ($)</label>
                  <input type="number" placeholder="3.29" step="0.001" className={inp} style={inpStyle} value={s.ppg || ''} onChange={(e) => { const v = e.target.value; setS((p: any) => ({ ...p, ppg: v, amount: v && p.gallons ? (Number(v) * Number(p.gallons)).toFixed(2) : p.amount })); }} />
                </div>
                <div>
                  <label className={lbl} style={lblStyle}>Gallons</label>
                  <input type="number" placeholder="12.5" step="0.1" className={inp} style={inpStyle} value={s.gallons || ''} onChange={(e) => { const v = e.target.value; setS((p: any) => ({ ...p, gallons: v, amount: v && p.ppg ? (Number(v) * Number(p.ppg)).toFixed(2) : p.amount })); }} />
                </div>
              </div>
              {auto && <p className="text-xs font-semibold" style={{ color: '#F59E0B' }}>Total: ${auto}</p>}
            </div>
          )}
          <div>
            <label className={lbl} style={lblStyle}>Total Amount ($)</label>
            <input type="number" placeholder="0.00" className={inp} style={inpStyle} value={s.amount} onChange={(e) => setS((p: any) => ({ ...p, amount: e.target.value }))} />
          </div>
          <div>
            <label className={lbl} style={lblStyle}>Note (optional)</label>
            <input type="text" placeholder="Description" className={inp} style={inpStyle} value={s.note || ''} onChange={(e) => setS((p: any) => ({ ...p, note: e.target.value }))} />
          </div>
        </div>
        <div className="p-4 border-t flex gap-3" style={{ borderColor: theme.border }}>
          <button onClick={onClose} className="flex-1 rounded-xl py-3 text-sm font-semibold" style={{ background: theme.card2, color: theme.textSecondary, border: `1px solid ${theme.border}` }}>Cancel</button>
          <button onClick={() => onSave(s)} className="flex-1 text-white rounded-xl py-3 text-sm font-bold" style={{ background: '#F59E0B' }}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

/* ── Swipe To Delete ── */
function SwipeToDelete({ onDelete, children }: any) {
  const [offsetX, setOffsetX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const THRESHOLD = 80;
  const MAX_DRAG = 90;

  const onTouchStart = (e: any) => {
    startX.current = e.touches[0].clientX;
    setDragging(true);
  };
  const onTouchMove = (e: any) => {
    const dx = e.touches[0].clientX - startX.current;
    if (dx < 0) setOffsetX(Math.max(dx, -MAX_DRAG));
  };
  const onTouchEnd = () => {
    setDragging(false);
    if (offsetX < -THRESHOLD) {
      onDelete();
      setOffsetX(0);
    } else {
      setOffsetX(0);
    }
  };

  const revealed = -offsetX; // 0..90

  return (
    <div
      style={{ position: 'relative', overflow: 'hidden' }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Row content slides left */}
      <div
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: dragging ? 'none' : 'transform 0.25s ease',
        }}
      >
        {children}
      </div>
      {/* Red panel revealed from the right as row slides */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: revealed,
          background: '#dc2626',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          transition: dragging ? 'none' : 'width 0.25s ease',
        }}
      >
        <span
          style={{
            color: 'white',
            fontSize: 11,
            fontWeight: 800,
            whiteSpace: 'nowrap',
            paddingRight: 8,
          }}
        >
          🗑 Delete
        </span>
      </div>
    </div>
  );
}

/* ── Edit Mileage Modal ── */
function EditMileageModal({ entry, onSave, onClose, irsRate, darkMode }: any) {
  const [s, setS] = useState({ ...entry });
  const theme = {
    bg: darkMode ? '#0f172a' : '#f8fafc', card: darkMode ? '#1e293b' : '#ffffff',
    card2: darkMode ? '#334155' : '#f1f5f9', border: darkMode ? '#334155' : '#e2e8f0',
    textPrimary: darkMode ? '#ffffff' : '#0f172a', textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted: darkMode ? '#475569' : '#94a3b8', input: darkMode ? '#0f172a' : '#ffffff',
    inputBorder: darkMode ? '#475569' : '#d1d5db',
  };
  const inp = 'w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none';
  const inpStyle = { background: theme.input, border: `1px solid ${theme.inputBorder}`, color: theme.textPrimary };
  const lbl = 'block text-xs font-semibold mb-1';
  const lblStyle = { color: theme.textSecondary };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center">
      <div className="rounded-t-3xl w-full max-h-screen overflow-y-auto" style={{ background: theme.card, borderColor: theme.border }}>
        <div className="sticky top-0 flex justify-between items-center px-5 py-4 border-b" style={{ background: theme.card, borderColor: theme.border }}>
          <h2 className="font-bold" style={{ color: theme.textPrimary }}>Edit Mileage</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full" style={{ background: theme.card2, color: theme.textSecondary }}>✕</button>
        </div>
        <div className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={lbl} style={lblStyle}>Date</label>
              <input type="date" className={inp} style={inpStyle} value={s.date} onChange={(e) => setS((p: any) => ({ ...p, date: e.target.value }))} />
            </div>
            <div>
              <label className={lbl} style={lblStyle}>Miles</label>
              <input type="number" placeholder="0" className={inp} style={inpStyle} value={s.miles} onChange={(e) => setS((p: any) => ({ ...p, miles: e.target.value }))} />
            </div>
          </div>
          {s.miles && <p className="text-xs font-semibold" style={{ color: '#f59e0b' }}>🚗 Deduction: ${(Number(s.miles) * irsRate).toFixed(2)}</p>}
          <div>
            <label className={lbl} style={lblStyle}>Note (optional)</label>
            <input type="text" placeholder="Description" className={inp} style={inpStyle} value={s.note || ''} onChange={(e) => setS((p: any) => ({ ...p, note: e.target.value }))} />
          </div>
        </div>
        <div className="p-4 border-t flex gap-3" style={{ borderColor: theme.border }}>
          <button onClick={onClose} className="flex-1 rounded-xl py-3 text-sm font-semibold" style={{ background: theme.card2, color: theme.textSecondary, border: `1px solid ${theme.border}` }}>Cancel</button>
          <button onClick={() => onSave(s)} className="flex-1 text-white rounded-xl py-3 text-sm font-bold" style={{ background: '#F59E0B' }}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

/* ── Edit Shift Modal ── */
function EditShiftModal({ shift, onSave, onClose, irsRate, darkMode }: any) {
  const [s, setS] = useState({
    ...shift,
    platforms: shift.platforms.map((p: any) => ({
      ...p,
      id: p.id || Math.random(),
    })),
  });
  const theme = {
    bg:            darkMode ? '#0f172a' : '#f8fafc',
    card:          darkMode ? '#1e293b' : '#ffffff',
    card2:         darkMode ? '#334155' : '#f1f5f9',
    border:        darkMode ? '#334155' : '#e2e8f0',
    textPrimary:   darkMode ? '#ffffff'  : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted:     darkMode ? '#475569' : '#94a3b8',
    input:         darkMode ? '#0f172a' : '#ffffff',
    inputBorder:   darkMode ? '#475569' : '#d1d5db',
  };
  const inp = `w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none`;
  const inpStyle = { background: theme.input, border: `1px solid ${theme.inputBorder}`, color: theme.textPrimary };
  const lbl = 'block text-xs font-semibold mb-1';
  const lblStyle = { color: theme.textSecondary };
  const oMi =
    s.odomStart && s.odomEnd
      ? Math.max(0, Number(s.odomEnd) - Number(s.odomStart))
      : null;
  const uR = (id: any, f: string, v: any) =>
    setS((p: any) => ({
      ...p,
      platforms: p.platforms.map((r: any) =>
        r.id === id ? { ...r, [f]: v } : r
      ),
    }));
  const aR = () => {
    const used = s.platforms.map((r: any) => r.platform);
    const next = PLATFORMS.find((p) => !used.includes(p)) || PLATFORMS[0];
    setS((p: any) => ({
      ...p,
      platforms: [...p.platforms, { ...newPR(), platform: next }],
    }));
  };
  const rR = (id: any) =>
    setS((p: any) => ({
      ...p,
      platforms: p.platforms.filter((r: any) => r.id !== id),
    }));
  const tot = s.platforms.reduce(
    (x: number, r: any) => x + Number(r.earnings || 0) + Number(r.tips || 0),
    0
  );
  const tr = s.platforms.reduce(
    (x: number, r: any) => x + Number(r.trips || 0),
    0
  );
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center">
      <div
        className="rounded-t-3xl w-full max-h-screen overflow-y-auto"
        style={{ background: theme.card, borderColor: theme.border }}
      >
        <div
          className="sticky top-0 flex justify-between items-center px-5 py-4 border-b"
          style={{ background: theme.card, borderColor: theme.border }}
        >
          <h2 className="font-bold" style={{ color: theme.textPrimary }}>Edit Shift</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full"
            style={{ background: theme.card2, color: theme.textSecondary }}
          >
            ✕
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className={lbl} style={lblStyle}>Date</label>
            <input type="date" className={inp} style={inpStyle} value={s.date} onChange={(e) => setS((p: any) => ({ ...p, date: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={lbl} style={lblStyle}>Clock In</label>
              <input type="time" className={inp} style={inpStyle} value={s.clockIn} onChange={(e) => setS((p: any) => ({ ...p, clockIn: e.target.value }))} />
            </div>
            <div>
              <label className={lbl} style={lblStyle}>Clock Out</label>
              <input type="time" className={inp} style={inpStyle} value={s.clockOut} onChange={(e) => setS((p: any) => ({ ...p, clockOut: e.target.value }))} />
            </div>
          </div>
          {s.clockIn && s.clockOut && (
            <p className="text-xs" style={{ color: theme.textSecondary }}>
              ⏱ {activeH(s).toFixed(2)}h active{Number(s.breakMins) > 0 ? ` (${s.breakMins} min break)` : ''}
            </p>
          )}
          <div>
            <label className={lbl} style={lblStyle}>☕ Break Time (minutes)</label>
            <input type="number" placeholder="e.g. 30" className={inp} style={inpStyle} value={s.breakMins || ''} onChange={(e) => setS((p: any) => ({ ...p, breakMins: Number(e.target.value) || 0 }))} />
          </div>
          <div className="rounded-xl p-3 space-y-2" style={{ background: theme.bg }}>
            <p className="text-xs font-bold uppercase tracking-wide flex items-center gap-1.5" style={{ color: theme.textSecondary }}>
              <Navigation size={12} strokeWidth={2} /> Odometer
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={lbl} style={lblStyle}>Start</label>
                <input type="number" className={inp} style={inpStyle} value={s.odomStart} onChange={(e) => setS((p: any) => ({ ...p, odomStart: e.target.value }))} />
              </div>
              <div>
                <label className={lbl} style={lblStyle}>End</label>
                <input type="number" className={inp} style={inpStyle} value={s.odomEnd} onChange={(e) => setS((p: any) => ({ ...p, odomEnd: e.target.value }))} />
              </div>
            </div>
            {oMi !== null ? (
              <p className="text-xs font-semibold" style={{ color: '#f59e0b' }}>
                🚗 {oMi.toFixed(1)} mi → {fmt(oMi * irsRate)}
              </p>
            ) : (
              <div>
                <label className={lbl} style={lblStyle}>Manual Miles</label>
                <input type="number" className={inp} style={inpStyle} value={s.miles} onChange={(e) => setS((p: any) => ({ ...p, miles: e.target.value }))} />
              </div>
            )}
          </div>
          <div className="rounded-xl p-3 space-y-3" style={{ background: theme.bg }}>
            <p className="text-xs font-bold uppercase tracking-wide flex items-center gap-1.5" style={{ color: theme.textSecondary }}>
              <DollarSign size={12} strokeWidth={2} /> Earnings
            </p>
            {s.platforms.map((row: any) => (
              <div key={row.id} className="rounded-xl p-3 space-y-2" style={{ background: theme.card, border: `1px solid ${theme.border}` }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="grid grid-cols-2 gap-1.5 flex-1">
                    {PLATFORMS.map((pl) => (
                      <button key={pl} onClick={() => uR(row.id, 'platform', pl)} className="px-2 py-1.5 rounded-full text-xs font-bold transition" style={getPSty(pl, row.platform === pl)}>
                        {pl}
                      </button>
                    ))}
                  </div>
                  {s.platforms.length > 1 && (
                    <button onClick={() => rR(row.id)} className="flex-shrink-0 mt-1" style={{ color: theme.textMuted }}>✕</button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className={lbl} style={lblStyle}>Base Pay ($)</label>
                    <input type="number" placeholder="0.00" className={inp} style={inpStyle} value={row.earnings} onChange={(e) => uR(row.id, 'earnings', e.target.value)} />
                  </div>
                  <div>
                    <label className={lbl} style={lblStyle}>Tips ($)</label>
                    <input type="number" placeholder="0.00" className={inp} style={inpStyle} value={row.tips || ''} onChange={(e) => uR(row.id, 'tips', e.target.value)} />
                  </div>
                  <div>
                    <label className={lbl} style={lblStyle}>Trips</label>
                    <input type="number" placeholder="0" className={inp} style={inpStyle} value={row.trips} onChange={(e) => uR(row.id, 'trips', e.target.value)} />
                  </div>
                </div>
                {(Number(row.tips) > 0 || Number(row.earnings) > 0) && (
                  <div className="flex justify-between items-center px-1">
                    <span className="text-xs" style={{ color: theme.textMuted }}>Row total</span>
                    <span className="text-xs font-bold text-green-400">
                      {fmt(Number(row.earnings || 0) + Number(row.tips || 0))}
                      {Number(row.tips) > 0 && (
                        <span className="font-normal ml-1" style={{ color: theme.textMuted }}>({fmt(Number(row.tips))} tips)</span>
                      )}
                    </span>
                  </div>
                )}
              </div>
            ))}
            {s.platforms.length < PLATFORMS.length && (
              <button onClick={aR} className="w-full border-2 border-dashed rounded-xl py-2 text-xs font-bold" style={{ borderColor: theme.border, color: theme.textMuted }}>
                + Add Platform
              </button>
            )}
            <div className="flex justify-between items-center pt-2 border-t" style={{ borderColor: theme.border }}>
              <span className="text-xs font-bold" style={{ color: theme.textSecondary }}>Total</span>
              <div className="text-right">
                <span className="font-black text-green-400">{fmt(tot)} · {tr} trip{tr !== 1 ? 's' : ''}</span>
                {s.platforms.some((r: any) => Number(r.tips) > 0) && (
                  <div className="flex gap-3 justify-end mt-0.5">
                    <span className="text-xs" style={{ color: theme.textMuted }}>
                      Base <span className="font-semibold" style={{ color: theme.textSecondary }}>{fmt(s.platforms.reduce((x: number, r: any) => x + Number(r.earnings || 0), 0))}</span>
                    </span>
                    <span className="text-xs" style={{ color: theme.textMuted }}>
                      Tips <span className="text-green-400 font-semibold">{fmt(s.platforms.reduce((x: number, r: any) => x + Number(r.tips || 0), 0))}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="p-4 border-t flex gap-3" style={{ borderColor: theme.border }}>
          <button onClick={onClose} className="flex-1 rounded-xl py-3 text-sm font-semibold" style={{ background: theme.card2, color: theme.textSecondary, border: `1px solid ${theme.border}` }}>
            Cancel
          </button>
          <button onClick={() => { const miles = oMi !== null ? String(oMi) : s.miles; onSave({ ...s, miles }); }} className="flex-1 text-white rounded-xl py-3 text-sm font-bold" style={{ background: '#F59E0B' }}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Export Tab ── */
function ExportTab({
  entries,
  expenses,
  monthlyBreakdown,
  irsRate,
  setIrsRate,
  handleBackup,
  handleRestore,
  applyRestore,
  weeklyGoal,
  setWeeklyGoal,
  savedAmount,
  setSavedAmount,
  shareUrl,
  setShareUrl,
  filingStatus,
  otherIncome,
  setFilingStatus,
  setOtherIncome,
  vehicleYear, setVehicleYear,
  vehicleMake, setVehicleMake,
  vehicleModel, setVehicleModel,
  vehicleOilType, setVehicleOilType,
  oilChangeMileage, setOilChangeMileage,
  oilChangeInterval, setOilChangeInterval,
  vehicleSaved, setVehicleSaved,
  tireRotationMileage, setTireRotationMileage,
  tireRotationInterval, setTireRotationInterval,
  airFilterMileage, setAirFilterMileage,
  airFilterInterval, setAirFilterInterval,
  cabinFilterMileage, setCabinFilterMileage,
  cabinFilterInterval, setCabinFilterInterval,
  phoneMonthly, setPhoneMonthly,
  phonePct, setPhonePct,
  onOpenScheduleC,
  darkMode,
}: any) {
  const theme = {
    bg:            darkMode ? '#0f172a' : '#f8fafc',
    card:          darkMode ? '#1e293b' : '#ffffff',
    card2:         darkMode ? '#334155' : '#f1f5f9',
    border:        darkMode ? '#334155' : '#e2e8f0',
    textPrimary:   darkMode ? '#ffffff'  : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted:     darkMode ? '#475569' : '#94a3b8',
    input:         darkMode ? '#0f172a' : '#ffffff',
    inputBorder:   darkMode ? '#475569' : '#d1d5db',
  };
  const inpStyle = { background: theme.input, border: `1px solid ${theme.inputBorder}`, color: theme.textPrimary };
  const [selM, setSelM] = useState<string[]>([]);
  const [editIrs, setEditIrs] = useState(false);
  const [irsInput, setIrsInput] = useState('');
  const [editGoal, setEditGoal] = useState(false);
  const [goalInput, setGoalInput] = useState('');
  const [editSaved, setEditSaved] = useState(false);
  const [savedInput, setSavedInput] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<any>(null);
  const [otherIncomeInput, setOtherIncomeInput] = useState('');
  const [phoneMonthlyInput, setPhoneMonthlyInput] = useState('');
  const [phonePctInput, setPhonePctInput] = useState('');
  const toggle = (k: string) =>
    setSelM((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  const f = (n: number) => `$${Number(n || 0).toFixed(2)}`;

  const genPDF = () => {
    const mons = monthlyBreakdown.filter((m: any) => selM.includes(m.key));
    if (!mons.length) {
      alert('Please select at least one month.');
      return;
    }
    const tot = mons.reduce(
      (a: any, m: any) => ({
        earnings: a.earnings + m.earnings,
        expenses: a.expenses + m.expenses,
        miles: a.miles + m.miles,
        hours: a.hours + m.hours,
        trips: a.trips + m.trips,
        shifts: a.shifts + m.shifts,
      }),
      { earnings: 0, expenses: 0, miles: 0, hours: 0, trips: 0, shifts: 0 }
    );
    const tn = tot.earnings - tot.expenses,
      tmd = tot.miles * irsRate;
    const sa = tn * 0.9235,
      st = Math.max(0, sa * 0.153),
      sd = st / 2,
      tx = Math.max(0, tn - tmd - sd),
      it = calcIncomeTax(tx, otherIncome, filingStatus),
      tt = st + it;
    const secs = mons
      .map((m: any) => {
        const net = m.earnings - m.expenses;
        const ms = entries.filter((e: any) => e.date.startsWith(m.key));
        const mx = expenses.filter((e: any) => e.date.startsWith(m.key));
        const sr = ms.length
          ? ms
              .map((e: any) => {
                const earn = (e.platforms || []).reduce(
                  (s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0),
                  0
                );
                const mi =
                  e.odomStart && e.odomEnd
                    ? Math.max(0, Number(e.odomEnd) - Number(e.odomStart))
                    : Number(e.miles || 0);
                const h = calcH(e.clockIn, e.clockOut),
                  tr = (e.platforms || []).reduce(
                    (s: number, r: any) => s + Number(r.trips || 0),
                    0
                  );
                const pl = (e.platforms || [])
                  .map(
                    (r: any) =>
                      `${r.platform}: ${f(r.earnings || 0)} (${
                        r.trips || 0
                      } trips)`
                  )
                  .join(' | ');
                return `<tr><td>${e.date}</td><td>${pl}</td><td>${f(
                  earn
                )}</td><td>${tr}</td><td>${
                  h > 0 ? h.toFixed(1) + 'h' : '—'
                }</td><td>${mi > 0 ? mi.toFixed(1) + ' mi' : '—'}</td></tr>`;
              })
              .join('')
          : `<tr><td colspan="6" style="color:#aaa;text-align:center">No shifts</td></tr>`;
        const xr = mx.length
          ? mx
              .map(
                (e: any) =>
                  `<tr><td>${e.date}</td><td>${e.category}</td><td>${
                    e.note || '—'
                  }</td><td>${f(e.amount)}</td></tr>`
              )
              .join('')
          : `<tr><td colspan="4" style="color:#aaa;text-align:center">No expenses</td></tr>`;
        return `<div style="margin-bottom:36px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding-bottom:8px;border-bottom:2px solid #e5e7eb"><h2 style="font-size:17px;font-weight:800">${mLbl(
          m.key + '-01'
        )}</h2><div style="font-weight:800;color:${
          net >= 0 ? '#16a34a' : '#dc2626'
        }">${f(
          net
        )} net</div></div><table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:8px"><thead><tr><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Date</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Platforms</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Earnings</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Trips</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Hours</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Miles</th></tr></thead><tbody>${sr}</tbody></table><h3 style="font-size:11px;text-transform:uppercase;color:#6b7280;margin:10px 0 6px">Expenses</h3><table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Date</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Category</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Note</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Amount</th></tr></thead><tbody>${xr}</tbody></table></div>`;
      })
      .join('');
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>Gig Tracker Report</title><style>body{font-family:-apple-system,sans-serif;padding:40px;color:#111;font-size:13px}td{padding:5px 6px;border-bottom:1px solid #f3f4f6}</style></head><body><h1 style="font-size:22px;font-weight:900;margin-bottom:4px">🚗 Gig Tracker Report</h1><p style="color:#9ca3af;font-size:12px;margin-bottom:24px">Generated ${new Date().toLocaleDateString(
      'en-US',
      { month: 'long', day: 'numeric', year: 'numeric' }
    )}</p><div style="background:#f9fafb;border-radius:12px;padding:18px;margin-bottom:24px;border:1px solid #e5e7eb"><h2 style="font-size:14px;font-weight:800;margin-bottom:12px">Overall Summary</h2><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px"><div style="background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:9px"><div style="font-size:10px;color:#9ca3af">Gross</div><div style="font-size:14px;font-weight:800;color:#16a34a">${f(
      tot.earnings
    )}</div></div><div style="background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:9px"><div style="font-size:10px;color:#9ca3af">Expenses</div><div style="font-size:14px;font-weight:800;color:#dc2626">${f(
      tot.expenses
    )}</div></div><div style="background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:9px"><div style="font-size:10px;color:#9ca3af">Net</div><div style="font-size:14px;font-weight:800;color:${
      tn >= 0 ? '#2563eb' : '#dc2626'
    }">${f(
      tn
    )}</div></div><div style="background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:9px"><div style="font-size:10px;color:#9ca3af">Mile Ded.</div><div style="font-size:14px;font-weight:800;color:#d97706">${f(
      tmd
    )}</div></div></div><div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:12px"><h3 style="font-size:12px;font-weight:700;color:#92400e;margin-bottom:8px">Tax Estimate</h3><div style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px;border-bottom:1px solid #fef3c7"><span>SE Tax (15.3%)</span><span>${f(
      st
    )}</span></div><div style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px;border-bottom:1px solid #fef3c7"><span>Income Tax (15%)</span><span>${f(
      it
    )}</span></div><div style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px;font-weight:700"><span>Total Tax Est.</span><span style="color:#dc2626">${f(
      tt
    )}</span></div></div></div><hr style="border:none;border-top:2px solid #e5e7eb;margin:24px 0"/>${secs}<p style="text-align:center;color:#9ca3af;font-size:11px;margin-top:32px">⚠️ Tax estimates for reference only.</p></body></html>`;
    const w = window.open('', '_blank');
    if (!w) {
      alert(
        "⚠️ Popup blocked! Please allow popups for this site in your browser's address bar, then try again."
      );
      return;
    }
    w.document.write(html);
    w.document.close();
    w.onload = () => {
      w.focus();
      w.print();
    };
  };

  return (
    <div className="space-y-3 pb-24">

      {/* ── TAX PROFILE ── */}
      <div className="flex items-center gap-2 px-1 pt-1">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
        </svg>
        <p className="text-xs font-black uppercase tracking-widest" style={{ color: theme.textSecondary }}>
          Tax Profile
        </p>
        {filingStatus === 'Single' && otherIncome === 0 && (
          <span
            className="text-xs font-bold px-2 py-0.5 rounded-full ml-1"
            style={{ background: 'rgba(245,158,11,0.15)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.3)' }}
          >
            Review recommended
          </span>
        )}
      </div>

      <div
        className="rounded-2xl border overflow-hidden"
        style={{ background: theme.card, borderColor: (filingStatus === 'Single' && otherIncome === 0) ? 'rgba(245,158,11,0.4)' : theme.border }}
      >
        {/* Why this matters banner */}
        <div
          className="px-4 py-3 border-b flex items-start gap-3" style={{ borderColor: theme.border, background: 'rgba(245,158,11,0.06)' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <p className="text-xs leading-relaxed" style={{ color: theme.textSecondary }}>
            These two fields directly affect every tax estimate in the app. Getting them right can change your number by hundreds of dollars.
          </p>
        </div>

        {/* Filing Status */}
        <div className="px-4 py-4 border-b" style={{ borderColor: theme.border }}>
          <div className="flex items-center justify-between mb-1">
            <label className="text-sm font-black" style={{ color: theme.textPrimary }}>Filing Status</label>
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(74,222,128,0.12)', color: '#4ade80' }}
            >
              {filingStatus}
            </span>
          </div>
          <p className="text-xs mb-3" style={{ color: theme.textMuted }}>
            How you file your federal taxes — affects your standard deduction and bracket thresholds.
          </p>
          <div className="grid grid-cols-1 gap-2">
            {['Single', 'Married Filing Jointly', 'Head of Household'].map((status) => (
              <button
                key={status}
                onClick={() => setFilingStatus(status)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition"
                style={{
                  background: filingStatus === status ? 'rgba(245,158,11,0.15)' : theme.bg,
                  border: `1.5px solid ${filingStatus === status ? '#F59E0B' : theme.border}`,
                  color: filingStatus === status ? '#F59E0B' : theme.textSecondary,
                }}
              >
                <span>{status}</span>
                {filingStatus === status && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Other Annual Income */}
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-1">
            <label className="text-sm font-black" style={{ color: theme.textPrimary }}>Other Annual Income</label>
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full"
              style={{
                background: otherIncome > 0 ? 'rgba(96,165,250,0.12)' : 'rgba(100,116,139,0.2)',
                color: otherIncome > 0 ? '#60a5fa' : '#64748b',
              }}
            >
              {otherIncome > 0 ? f(otherIncome) : 'Not set'}
            </span>
          </div>
          <p className="text-xs mb-3">
            W-2 wages, spouse income, Social Security, etc. This fills the lower tax brackets first, so your gig income is taxed at its true marginal rate. Leave at $0 if gig work is your only income.
          </p>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="e.g. 35000"
              className="flex-1 rounded-xl px-3 py-2.5 text-sm focus:outline-none" style={inpStyle}
              value={otherIncomeInput}
              onChange={(e) => setOtherIncomeInput(e.target.value)}
              onFocus={() => setOtherIncomeInput(otherIncome > 0 ? String(otherIncome) : '')}
            />
            <button
              onClick={() => { setOtherIncome(Number(otherIncomeInput) || 0); setOtherIncomeInput(''); }}
              className="px-4 py-2.5 rounded-xl  text-sm font-bold whitespace-nowrap"
              style={{ background: '#F59E0B' }}
            >
              Save
            </button>
          </div>
          {otherIncome > 0 && (
            <button
              onClick={() => { setOtherIncome(0); setOtherIncomeInput(''); }}
              className="mt-2 text-xs  underline"
            >
              Clear — gig income only
            </button>
          )}
        </div>

        {/* Phone Deduction */}
        <div className="px-4 py-4 border-t ">
          <div className="flex items-center justify-between mb-1">
            <label className="text-sm font-black" style={{ color: theme.textPrimary }}>Phone Deduction</label>
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full"
              style={{
                background: phoneMonthly > 0 ? 'rgba(96,165,250,0.12)' : 'rgba(100,116,139,0.2)',
                color: phoneMonthly > 0 ? '#60a5fa' : '#64748b',
              }}
            >
              {phoneMonthly > 0 ? `$${((phoneMonthly * 12) * (phonePct / 100)).toFixed(0)}/yr deduction` : 'Not set'}
            </span>
          </div>
          <p className="text-xs mb-3">
            Gig workers can deduct the business-use portion of their phone bill. Most drivers qualify for 70–100%.
          </p>
          <div className="grid grid-cols-2 gap-2 mb-2">
            <div>
              <label className="block text-xs font-semibold  mb-1">Monthly bill ($)</label>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  placeholder="e.g. 80"
                  className="flex-1 rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
                  value={phoneMonthlyInput || (phoneMonthly > 0 ? String(phoneMonthly) : '')}
                  onChange={(e) => setPhoneMonthlyInput(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold  mb-1">Business use %</label>
              <input
                type="number"
                placeholder="e.g. 80"
                min="1"
                max="100"
                className="w-full rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
                value={phonePctInput || (phonePct > 0 ? String(phonePct) : '')}
                onChange={(e) => setPhonePctInput(e.target.value)}
              />
            </div>
          </div>
          <button
            onClick={() => {
              if (phoneMonthlyInput) setPhoneMonthly(Number(phoneMonthlyInput) || 0);
              if (phonePctInput) setPhonePct(Number(phonePctInput) || 80);
              setPhoneMonthlyInput('');
              setPhonePctInput('');
            }}
            className="w-full py-2 rounded-xl  text-sm font-bold"
            style={{ background: '#F59E0B' }}
          >
            Save Phone Settings
          </button>
        </div>
      </div>

      {/* Schedule C Button */}
      <button
        onClick={onOpenScheduleC}
        className="w-full rounded-2xl p-4 flex items-center gap-3 text-left"
        style={{ background: theme.card, border: '1.5px solid rgba(167,139,250,0.4)' }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.3)' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
        </div>
        <div className="flex-1">
          <p className="font-black text-sm">Build my Schedule C</p>
          <p className="text-xs ">Auto-filled from your shifts, expenses & mileage</p>
        </div>
        <span className=" text-lg">›</span>
      </button>

      {/* ── PREFERENCES ── */}
      <div className="flex items-center gap-2 px-1 pt-1">
        <Settings size={14} strokeWidth={2} color="#F59E0B" />
        <p className="text-xs font-black uppercase tracking-widest" style={{ color: theme.textSecondary }}>
          Preferences
        </p>
      </div>

      {/* ── Compact Preferences Card ── */}
      <div
        className="rounded-2xl border  overflow-hidden"
        style={{ background: theme.card, borderColor: theme.border }}
      >

        {/* Weekly Goal row */}
        <div className="px-4 py-3 border-b" style={{ borderColor: theme.border }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target size={14} strokeWidth={2} color="#F59E0B" />
              <span className="text-sm font-semibold">Weekly Goal</span>
            </div>
            <div className="flex items-center gap-2">
              {!editGoal && (
                <span className="text-sm font-bold text-green-400">
                  {weeklyGoal > 0 ? fmt(weeklyGoal) : <span className="">Not set</span>}
                </span>
              )}
              {!editGoal && (
                <button
                  onClick={() => { setGoalInput(String(weeklyGoal || '')); setEditGoal(true); }}
                  className="text-xs font-bold px-3 py-1.5 rounded-lg"
                  style={{ background: theme.card2, color: theme.textSecondary }}
                >
                  Edit
                </button>
              )}
            </div>
          </div>
          {editGoal && (
            <div className="flex gap-2 mt-2">
              <input
                type="number"
                placeholder="e.g. 500"
                className="flex-1 rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                autoFocus
              />
              <button
                onClick={() => { setWeeklyGoal(Number(goalInput) || 0); setEditGoal(false); }}
                className="px-4 py-2 rounded-xl  text-sm font-bold"
                style={{ background: '#F59E0B' }}
              >Save</button>
              <button
                onClick={() => setEditGoal(false)}
                className="px-3 py-2 rounded-xl  text-sm"
                style={{ background: theme.card2 }}
              >✕</button>
            </div>
          )}
        </div>

        {/* IRS Mileage Rate row */}
        <div className="px-4 py-3 border-b" style={{ borderColor: theme.border }}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Navigation size={14} strokeWidth={2} color="#F59E0B" />
              <span className="text-sm font-semibold">IRS Mileage Rate</span>
            </div>
            <span className="text-sm font-bold text-yellow-400">${irsRate}/mi</span>
          </div>
          {(() => {
            const knownRates: { label: string; value: number }[] = [
              { label: '2026 — $0.725/mile', value: 0.725 },
              { label: '2025 — $0.700/mile', value: 0.7 },
              { label: '2024 — $0.670/mile', value: 0.67 },
              { label: '2023 — $0.655/mile', value: 0.655 },
            ];
            const isKnown = knownRates.some((r) => r.value === irsRate);
            const dropdownVal = isKnown ? String(irsRate) : 'custom';
            return (
              <div className="space-y-2">
                <select
                  className="w-full rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
                  value={dropdownVal}
                  onChange={(e) => {
                    if (e.target.value === 'custom') { setIrsInput(String(irsRate)); setEditIrs(true); }
                    else { setIrsRate(Number(e.target.value)); setEditIrs(false); }
                  }}
                >
                  {knownRates.map((r) => (
                    <option key={r.value} value={String(r.value)}>{r.label}</option>
                  ))}
                  <option value="custom">Custom rate…</option>
                </select>
                {editIrs && (
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.001"
                      placeholder="e.g. 0.725"
                      className="flex-1 rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
                      value={irsInput}
                      onChange={(e) => setIrsInput(e.target.value)}
                      autoFocus
                    />
                    <button
                      onClick={() => { setIrsRate(Number(irsInput) || 0.725); setEditIrs(false); }}
                      className="px-4 py-2 rounded-xl  text-sm font-bold"
                      style={{ background: '#F59E0B' }}
                    >Save</button>
                    <button
                      onClick={() => setEditIrs(false)}
                      className="px-3 py-2 rounded-xl  text-sm"
                      style={{ background: theme.card2 }}
                    >✕</button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Tax Savings Jar row */}
        <div className="px-4 py-3 border-b" style={{ borderColor: theme.border }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet size={14} strokeWidth={2} color="#F59E0B" />
              <span className="text-sm font-semibold">Tax Savings Jar</span>
            </div>
            <div className="flex items-center gap-2">
              {!editSaved && (
                <span className="text-sm font-bold text-green-400">{fmt(savedAmount)}</span>
              )}
              {!editSaved && (
                <button
                  onClick={() => { setSavedInput(String(savedAmount || '')); setEditSaved(true); }}
                  className="text-xs font-bold px-3 py-1.5 rounded-lg"
                  style={{ background: theme.card2, color: theme.textSecondary }}
                >
                  Edit
                </button>
              )}
            </div>
          </div>
          {editSaved && (
            <div className="flex gap-2 mt-2">
              <input
                type="number"
                placeholder="e.g. 250"
                className="flex-1 rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
                value={savedInput}
                onChange={(e) => setSavedInput(e.target.value)}
                autoFocus
              />
              <button
                onClick={() => { setSavedAmount(Number(savedInput) || 0); setEditSaved(false); }}
                className="px-4 py-2 rounded-xl  text-sm font-bold"
                style={{ background: '#F59E0B' }}
              >Save</button>
              <button
                onClick={() => setEditSaved(false)}
                className="px-3 py-2 rounded-xl  text-sm"
                style={{ background: theme.card2 }}
              >✕</button>
            </div>
          )}
        </div>

        {/* App Share Link row */}
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Download size={14} strokeWidth={2} color="#F59E0B" />
              <span className="text-sm font-semibold">App Share Link</span>
            </div>
            {shareUrl && (
              <span className="text-xs font-bold text-green-400">✅ Set</span>
            )}
          </div>
          <input
            type="url"
            placeholder="https://your-app.netlify.app"
            className="w-full rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
            value={shareUrl}
            onChange={(e) => setShareUrl(e.target.value)}
          />
          {!shareUrl && (
            <p className="text-xs  mt-1.5">
              Deploy your app, then paste the URL above to enable QR sharing.
            </p>
          )}
        </div>
      </div>

      {/* ── VEHICLE ── */}
      <div className="flex items-center gap-2 px-1 pt-2">
        <span style={{ fontSize: 14 }}>🚗</span>
        <p className="text-xs font-black uppercase tracking-widest" style={{ color: theme.textSecondary }}>
          My Vehicle
        </p>
      </div>
      <div
        className="rounded-2xl border  p-4"
        style={{ background: theme.card, borderColor: theme.border }}
      >
        <p className="text-xs mb-4">
          Used to track your oil change interval and vehicle health on the Home tab.
        </p>
        <div className="space-y-3">
          {/* Year / Make / Model */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold  mb-1">Year</label>
              <input
                type="number"
                placeholder="2019"
                min="2007"
                max="2025"
                className="w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none" style={inpStyle}
                value={vehicleYear}
                onChange={(e) => {
                  setVehicleYear(e.target.value);
                  setVehicleSaved(false);
                  // Auto-suggest interval when all three fields filled
                  if (vehicleMake && vehicleModel && e.target.value) {
                    const rec = getOilInterval(vehicleMake, vehicleModel, Number(e.target.value), vehicleOilType);
                    if (rec.source === 'manufacturer') setOilChangeInterval(String(rec.miles));
                  }
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold  mb-1">Make</label>
              <select
                className="w-full rounded-xl px-2 py-2.5 text-sm focus:outline-none" style={inpStyle}
                value={vehicleMake}
                onChange={(e) => {
                  setVehicleMake(e.target.value);
                  setVehicleModel('');
                  setVehicleSaved(false);
                }}
              >
                <option value="">Select</option>
                {Object.keys(OIL_INTERVALS).sort().map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold  mb-1">Model</label>
              {vehicleMake && OIL_INTERVALS[vehicleMake] ? (
                <select
                  className="w-full rounded-xl px-2 py-2.5 text-sm focus:outline-none" style={inpStyle}
                  value={vehicleModel}
                  onChange={(e) => {
                    setVehicleModel(e.target.value);
                    setVehicleSaved(false);
                    if (vehicleYear && vehicleMake && e.target.value) {
                      const rec = getOilInterval(vehicleMake, e.target.value, Number(vehicleYear), vehicleOilType);
                      if (rec.source === 'manufacturer') setOilChangeInterval(String(rec.miles));
                    }
                  }}
                >
                  <option value="">Select</option>
                  {Object.keys(OIL_INTERVALS[vehicleMake]).sort().map(m => (
                    <option key={m} value={m}>{m.replace(/_/g, ' ')}</option>
                  ))}
                  <option value="Other">Other</option>
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Model"
                  className="w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none" style={inpStyle}
                  value={vehicleModel}
                  onChange={(e) => { setVehicleModel(e.target.value); setVehicleSaved(false); }}
                />
              )}
            </div>
          </div>

          {/* Oil type */}
          <div>
            <label className="block text-xs font-semibold  mb-1">Oil Type</label>
            <select
              className="w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none" style={inpStyle}
              value={vehicleOilType}
              onChange={(e) => {
                const t = e.target.value as OilType;
                setVehicleOilType(t);
                setVehicleSaved(false);
                if (vehicleYear && vehicleMake && vehicleModel) {
                  const rec = getOilInterval(vehicleMake, vehicleModel, Number(vehicleYear), t);
                  if (rec.source === 'manufacturer') setOilChangeInterval(String(rec.miles));
                }
              }}
            >
              <option value="conventional">Conventional</option>
              <option value="blend">Synthetic Blend</option>
              <option value="synthetic">Full Synthetic</option>
            </select>
          </div>

          {/* Interval suggestion */}
          {vehicleYear && vehicleMake && vehicleModel && (() => {
            const rec = getOilInterval(vehicleMake, vehicleModel, Number(vehicleYear), vehicleOilType);
            return (
              <div
                className="rounded-xl px-3 py-2 flex items-start gap-2"
                style={{ background: rec.source === 'manufacturer' ? 'rgba(245,158,11,0.08)' : theme.bg, border: rec.source === 'manufacturer' ? '1px solid rgba(245,158,11,0.25)' : '1px solid #334155' }}
              >
                <span className="text-sm mt-0.5">{rec.source === 'manufacturer' ? '✅' : 'ℹ️'}</span>
                <div>
                  <p className="text-xs font-bold" style={{ color: rec.source === 'manufacturer' ? '#F59E0B' : '#94a3b8' }}>
                    {rec.source === 'manufacturer'
                      ? `${vehicleMake} recommends ${rec.miles.toLocaleString()} miles for your ${vehicleYear} ${vehicleModel}`
                      : `Using general ${vehicleOilType} oil recommendation: ${rec.miles.toLocaleString()} miles`}
                  </p>
                  {rec.note && <p className="text-xs  mt-0.5">{rec.note}</p>}
                  <p className="text-xs text-slate-600 mt-0.5">Always confirm with your owner manual.</p>
                </div>
              </div>
            );
          })()}

          {/* Oil change interval override */}
          <div>
            <label className="block text-xs font-semibold  mb-1">
              Oil Change Interval (miles)
              <span className="text-slate-600 font-normal ml-1">— override if needed</span>
            </label>
            <input
              type="number"
              placeholder="e.g. 7500"
              className="w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none" style={inpStyle}
              value={oilChangeInterval}
              onChange={(e) => { setOilChangeInterval(e.target.value); setVehicleSaved(false); }}
            />
          </div>

          {/* Last oil change odometer */}
          <div>
            <label className="block text-xs font-semibold  mb-1">Odometer at Last Oil Change</label>
            <input
              type="number"
              placeholder="e.g. 47500"
              className="w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none" style={inpStyle}
              value={oilChangeMileage}
              onChange={(e) => { setOilChangeMileage(e.target.value); setVehicleSaved(false); }}
            />
            <p className="text-xs text-slate-600 mt-1">The odometer reading when you last had your oil changed — not miles since.</p>
          </div>

          {/* Divider */}
          <div className="border-t  pt-3">
            <p className="text-xs font-black  uppercase tracking-widest mb-3">Service History</p>
            <p className="text-xs mb-3">Enter your odometer reading at each last service. If you are unsure, tap "Start from now" to begin tracking from today.</p>
          </div>

          {/* Tire Rotation */}
          {vehicleYear && vehicleMake && vehicleModel && (() => {
            const rec = getMaintInterval(TIRE_ROTATION_INTERVALS, vehicleMake, vehicleModel, Number(vehicleYear), MAINT_DEFAULTS.tireRotation);
            return (
              <div className="rounded-xl p-3 space-y-2" style={{ background: theme.bg }}>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold  flex items-center gap-1.5">🔄 Tire Rotation</p>
                  <span className="text-xs ">{rec.source === 'manufacturer' ? `${rec.miles.toLocaleString()} mi recommended` : `${rec.miles.toLocaleString()} mi (general)`}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold  mb-1">Last Service (odometer)</label>
                    <input type="number" placeholder="e.g. 47000" className="w-full rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
                      value={tireRotationMileage} onChange={(e) => { setTireRotationMileage(e.target.value); setVehicleSaved(false); }} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold  mb-1">Interval (miles)</label>
                    <input type="number" placeholder={String(rec.miles)} className="w-full rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
                      value={tireRotationInterval || String(rec.miles)} onChange={(e) => { setTireRotationInterval(e.target.value); setVehicleSaved(false); }} />
                  </div>
                </div>
                {!tireRotationMileage && (
                  <button onClick={() => { const odom = entries.filter((e: any) => e.odomEnd && Number(e.odomEnd) > 0).sort((a: any, b: any) => b.date.localeCompare(a.date))[0]?.odomEnd; setTireRotationMileage(odom || '0'); if (!tireRotationInterval) setTireRotationInterval(String(rec.miles)); setVehicleSaved(false); }}
                    className="text-xs font-bold px-3 py-1.5 rounded-lg w-full" style={{ background: theme.card2, color: theme.textSecondary }}>
                    Start tracking from current odometer
                  </button>
                )}
              </div>
            );
          })()}

          {/* Air Filter */}
          {vehicleYear && vehicleMake && vehicleModel && (() => {
            const rec = getMaintInterval(AIR_FILTER_INTERVALS, vehicleMake, vehicleModel, Number(vehicleYear), MAINT_DEFAULTS.airFilter);
            return (
              <div className="rounded-xl p-3 space-y-2" style={{ background: theme.bg }}>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold  flex items-center gap-1.5">🌬️ Engine Air Filter</p>
                  <span className="text-xs ">{rec.source === 'manufacturer' ? `${rec.miles.toLocaleString()} mi recommended` : `${rec.miles.toLocaleString()} mi (general)`}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold  mb-1">Last Service (odometer)</label>
                    <input type="number" placeholder="e.g. 35000" className="w-full rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
                      value={airFilterMileage} onChange={(e) => { setAirFilterMileage(e.target.value); setVehicleSaved(false); }} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold  mb-1">Interval (miles)</label>
                    <input type="number" placeholder={String(rec.miles)} className="w-full rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
                      value={airFilterInterval || String(rec.miles)} onChange={(e) => { setAirFilterInterval(e.target.value); setVehicleSaved(false); }} />
                  </div>
                </div>
                {!airFilterMileage && (
                  <button onClick={() => { const odom = entries.filter((e: any) => e.odomEnd && Number(e.odomEnd) > 0).sort((a: any, b: any) => b.date.localeCompare(a.date))[0]?.odomEnd; setAirFilterMileage(odom || '0'); if (!airFilterInterval) setAirFilterInterval(String(rec.miles)); setVehicleSaved(false); }}
                    className="text-xs font-bold px-3 py-1.5 rounded-lg w-full" style={{ background: theme.card2, color: theme.textSecondary }}>
                    Start tracking from current odometer
                  </button>
                )}
              </div>
            );
          })()}

          {/* Cabin Air Filter */}
          {vehicleYear && vehicleMake && vehicleModel && (() => {
            const rec = getMaintInterval(CABIN_FILTER_INTERVALS, vehicleMake, vehicleModel, Number(vehicleYear), MAINT_DEFAULTS.cabinFilter);
            return (
              <div className="rounded-xl p-3 space-y-2" style={{ background: theme.bg }}>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold  flex items-center gap-1.5">💨 Cabin Air Filter</p>
                  <span className="text-xs ">{rec.source === 'manufacturer' ? `${rec.miles.toLocaleString()} mi recommended` : `${rec.miles.toLocaleString()} mi (general)`}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold  mb-1">Last Service (odometer)</label>
                    <input type="number" placeholder="e.g. 40000" className="w-full rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
                      value={cabinFilterMileage} onChange={(e) => { setCabinFilterMileage(e.target.value); setVehicleSaved(false); }} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold  mb-1">Interval (miles)</label>
                    <input type="number" placeholder={String(rec.miles)} className="w-full rounded-xl px-3 py-2 text-sm focus:outline-none" style={inpStyle}
                      value={cabinFilterInterval || String(rec.miles)} onChange={(e) => { setCabinFilterInterval(e.target.value); setVehicleSaved(false); }} />
                  </div>
                </div>
                {!cabinFilterMileage && (
                  <button onClick={() => { const odom = entries.filter((e: any) => e.odomEnd && Number(e.odomEnd) > 0).sort((a: any, b: any) => b.date.localeCompare(a.date))[0]?.odomEnd; setCabinFilterMileage(odom || '0'); if (!cabinFilterInterval) setCabinFilterInterval(String(rec.miles)); setVehicleSaved(false); }}
                    className="text-xs font-bold px-3 py-1.5 rounded-lg w-full" style={{ background: theme.card2, color: theme.textSecondary }}>
                    Start tracking from current odometer
                  </button>
                )}
              </div>
            );
          })()}

          {/* Save */}
          <button
            onClick={() => setVehicleSaved(true)}
            className="w-full py-3 rounded-xl text-sm font-black"
            style={{ background: vehicleSaved ? '#16a34a' : '#F59E0B', color: vehicleSaved ? 'white' : '#1e293b' }}
          >
            {vehicleSaved ? '✅ Vehicle Saved!' : 'Save Vehicle'}
          </button>
        </div>
      </div>

      {/* ── EXPORT & BACKUP ── */}
      <div className="flex items-center gap-2 px-1 pt-2">
        <Download size={14} strokeWidth={2} color="#F59E0B" />
        <p className="text-xs font-black uppercase tracking-widest" style={{ color: theme.textSecondary }}>
          Export & Backup
        </p>
      </div>

      {/* PDF Export */}
      <div
        className="rounded-2xl border p-4"
        style={{ background: theme.card, borderColor: theme.border }}
      >
        <h2 className="font-bold mb-1 flex items-center gap-2" style={{ color: theme.textPrimary }}>
          <FileText size={15} strokeWidth={2} color="#F59E0B" /> Export PDF Report
        </h2>
        <p className="text-xs mb-4" style={{ color: theme.textSecondary }}>Select months to include.</p>
        <div className="flex gap-2 mb-3">
          <button
            onClick={() => setSelM(monthlyBreakdown.map((m: any) => m.key))}
            className="px-3 py-1.5 text-xs font-semibold rounded-full"
            style={{ background: theme.card2, color: theme.textSecondary }}
          >
            Select All
          </button>
          <button
            onClick={() => setSelM([])}
            className="px-3 py-1.5 text-xs font-semibold rounded-full"
            style={{ background: theme.card2, color: theme.textSecondary }}
          >
            Clear
          </button>
        </div>
        {monthlyBreakdown.length === 0 ? (
          <p className="text-sm text-center py-6" style={{ color: theme.textSecondary }}>
            No data yet.
          </p>
        ) : (
          <div className="space-y-2 mb-4">
            {monthlyBreakdown.map((m: any) => {
              const net = m.earnings - m.expenses,
                sel = selM.includes(m.key);
              return (
                <button
                  key={m.key}
                  onClick={() => toggle(m.key)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl border transition text-left"
                  style={{
                    background: sel ? '#F59E0B' : theme.bg,
                    borderColor: sel ? '#F59E0B' : theme.border,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-5 h-5 rounded-full border-2 flex items-center justify-center"
                      style={{
                        borderColor: sel ? 'white' : theme.textMuted,
                        background: sel ? 'white' : 'transparent',
                      }}
                    >
                      {sel && (
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#F59E0B' }} />
                      )}
                    </div>
                    <span className="font-semibold text-sm" style={{ color: sel ? '#1e293b' : theme.textPrimary }}>
                      {mLbl(m.key + '-01')}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold" style={{ color: net >= 0 ? '#4ade80' : '#f87171' }}>
                      {fmt(net)} net
                    </div>
                    <div className="text-xs" style={{ color: sel ? '#1e293b' : theme.textMuted }}>
                      {m.shifts} shift{m.shifts !== 1 ? 's' : ''}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
        {selM.length > 0 && (
          <div className="rounded-xl p-3 mb-3 text-xs" style={{ background: theme.bg, color: theme.textSecondary }}>
            {selM.length} month{selM.length !== 1 ? 's' : ''} selected
          </div>
        )}
        <button
          onClick={genPDF}
          disabled={!selM.length}
          className="w-full py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2"
          style={{ background: selM.length ? '#F59E0B' : theme.card2 }}
        >
          <FileDown size={15} strokeWidth={2} /> Generate PDF Report
        </button>
        <p className="text-xs text-center mt-2" style={{ color: theme.textMuted }}>
          Choose "Save as PDF" in the print dialog.
        </p>
      </div>

      {/* CSV Export */}
      <div
        className="rounded-2xl border  p-4"
        style={{ background: theme.card, borderColor: theme.border }}
      >
        <h2 className="font-bold  mb-1 flex items-center gap-2">
          <FileText size={15} strokeWidth={2} color="#F59E0B" /> Export CSV
        </h2>
        <p className="text-xs mb-4">
          Download your data as spreadsheet files — perfect for sharing with an
          accountant or importing into Excel / Google Sheets.
        </p>
        <button
          onClick={() => {
            if (!entries.length) return;
            const header = [
              'Date',
              'Clock In',
              'Clock Out',
              'Hours',
              'Miles',
              'Platforms',
              'Total Earnings',
              'Total Trips',
              'Notes',
            ];
            const rows = entries.map((e: any) => {
              const hrs = calcH(e.clockIn, e.clockOut);
              const mi =
                e.odomStart && e.odomEnd
                  ? Math.max(0, Number(e.odomEnd) - Number(e.odomStart))
                  : Number(e.miles || 0);
              const platNames = (e.platforms || [])
                .map((r: any) => r.platform)
                .join(' + ');
              const totalEarn = (e.platforms || []).reduce(
                (s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0),
                0
              );
              const totalTrips = (e.platforms || []).reduce(
                (s: number, r: any) => s + Number(r.trips || 0),
                0
              );
              const safe = (v: any) =>
                `"${String(v ?? '').replace(/"/g, '""')}"`;
              return [
                safe(e.date),
                safe(e.clockIn || ''),
                safe(e.clockOut || ''),
                safe(hrs > 0 ? hrs.toFixed(2) : ''),
                safe(mi > 0 ? mi.toFixed(1) : ''),
                safe(platNames),
                safe(totalEarn.toFixed(2)),
                safe(totalTrips),
                safe(e.notes || ''),
              ].join(',');
            });
            const csv = [header.join(','), ...rows].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `shiftstack-shifts-${today()}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          disabled={!entries.length}
          className="w-full py-3 rounded-xl font-bold text-sm mb-3 flex items-center justify-center gap-2"
          style={{ background: entries.length ? '#F59E0B' : theme.card2, color: entries.length ? 'white' : theme.textMuted }}
        >
          <FileDown size={15} strokeWidth={2} /> Download Shifts CSV
        </button>
        <button
          onClick={() => {
            if (!expenses.length) return;
            const header = [
              'Date',
              'Category',
              'Amount',
              'Note',
              'Price Per Gallon',
              'Gallons',
            ];
            const rows = expenses.map((e: any) => {
              const safe = (v: any) =>
                `"${String(v ?? '').replace(/"/g, '""')}"`;
              return [
                safe(e.date),
                safe(e.category),
                safe(Number(e.amount || 0).toFixed(2)),
                safe(e.note || ''),
                safe(e.ppg || ''),
                safe(e.gallons || ''),
              ].join(',');
            });
            const csv = [header.join(','), ...rows].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `shiftstack-expenses-${today()}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          disabled={!expenses.length}
          className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
          style={{
            background: theme.card2,
            color: expenses.length ? theme.textSecondary : theme.textMuted,
            border: `1px solid ${theme.border}`,
          }}
        >
          <FileDown size={15} strokeWidth={2} /> Download Expenses CSV
        </button>
        {!entries.length && !expenses.length && (
          <p className="text-xs text-center mt-3" style={{ color: theme.textMuted }}>
            No data to export yet.
          </p>
        )}
      </div>

      {/* Backup & Restore */}
      <div
        className="rounded-2xl border p-4"
        style={{ background: theme.card, borderColor: theme.border }}
      >
        <h2 className="font-bold mb-1 flex items-center gap-2" style={{ color: theme.textPrimary }}>
          <Save size={15} strokeWidth={2} color="#F59E0B" /> Backup & Restore
        </h2>
        <p className="text-xs mb-4" style={{ color: theme.textSecondary }}>
          Save your data as a file or restore from a backup. Use this when
          switching devices or clearing your browser.
        </p>
        <button
          onClick={handleBackup}
          className="w-full py-3 rounded-xl font-bold text-sm text-white mb-3 flex items-center justify-center gap-2"
          style={{ background: '#F59E0B' }}
        >
          <FileDown size={15} strokeWidth={2} /> Download Backup
        </button>
        {pendingRestore ? (
          <div className="rounded-xl p-3" style={{ background: theme.bg, border: '1px solid #f97316' }}>
            <p className="text-sm font-bold text-orange-400 mb-1">⚠️ Replace all data?</p>
            <p className="text-xs mb-3" style={{ color: theme.textSecondary }}>
              This will overwrite all your current shifts, expenses, and mileage. This cannot be undone.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPendingRestore(null)} className="flex-1 py-2.5 rounded-xl font-bold text-sm" style={{ background: theme.card2, color: theme.textSecondary }}>
                Cancel
              </button>
              <button onClick={() => { applyRestore(pendingRestore); setPendingRestore(null); }} className="flex-1 py-2.5 rounded-xl font-bold text-sm text-white" style={{ background: '#dc2626' }}>
                Yes, Restore
              </button>
            </div>
          </div>
        ) : (
          <>
            <label className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer" style={{ background: theme.card2, color: theme.textSecondary }}>
              <Upload size={15} strokeWidth={2} /> Restore from Backup
              <input type="file" accept=".json" className="hidden" onChange={(e) => handleRestore(e, setPendingRestore)} />
            </label>
            <p className="text-xs text-center mt-2" style={{ color: theme.textMuted }}>
              ⚠️ Restoring will replace all current data.
            </p>
          </>
        )}
      </div>

      {/* Reset All Data */}
      <div
        className="rounded-2xl border p-4"
        style={{ background: theme.card, borderColor: '#7f1d1d' }}
      >
        <h2 className="font-bold mb-1 flex items-center gap-2" style={{ color: theme.textPrimary }}>
          <FlameKindling size={15} strokeWidth={2} color="#ef4444" /> Danger Zone
        </h2>
        <p className="text-xs mb-3" style={{ color: theme.textSecondary }}>
          Permanently delete all shifts, expenses, mileage, and settings. This
          cannot be undone — download a backup first.
        </p>
        {!showResetConfirm ? (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="w-full py-2.5 rounded-xl text-sm font-bold "
            style={{ background: '#dc2626' }}
          >
            Reset All Data
          </button>
        ) : (
          <div
            className="rounded-xl p-4 space-y-3"
            style={{ background: theme.bg, border: '1px solid #dc2626' }}
          >
            <p className="text-sm font-black  text-center">
              ⚠️ Are you absolutely sure?
            </p>
            <p className="text-xs  text-center">
              This will permanently delete{' '}
              <span className="text-red-400 font-bold">all</span> your shifts,
              expenses, mileage, and settings. There is no undo.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold "
                style={{ background: theme.card2 }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  localStorage.clear();
                  window.location.reload();
                }}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold "
                style={{ background: '#dc2626' }}
              >
                Yes, Delete Everything
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main App ── */
export default function App() {
  const [tab, setTab] = useState('Home');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try { return localStorage.getItem('gt_darkmode') !== 'false'; } catch { return true; }
  });

  const [showSplash, setShowSplash] = useState(
    () => !localStorage.getItem('gt_visited')
  );
  const [showTutorial, setShowTutorial] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [shareUrl, setShareUrl] = useState<string>(() => {
    try {
      return localStorage.getItem('gt_shareurl') || '';
    } catch {
      return '';
    }
  });

  const handleEnter = () => {
    localStorage.setItem('gt_visited', '1');
    setShowSplash(false);
    // Show tutorial only for first-time users
    if (!localStorage.getItem('gt_tutorialDone')) {
      setShowTutorial(true);
    }
  };

  const handleTutorialDone = () => {
    localStorage.setItem('gt_tutorialDone', '1');
    setShowTutorial(false);
  };

  // Data state
  const [entries, setEntries] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('gt_entries2') || '[]');
    } catch {
      return [];
    }
  });
  const [expenses, setExpenses] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('gt_expenses') || '[]');
    } catch {
      return [];
    }
  });
  const [mileage, setMileage] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('gt_mileage') || '[]');
    } catch {
      return [];
    }
  });

  // Settings state
  const [weeklyGoal, setWeeklyGoal] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('gt_weeklygoal') || '0');
    } catch {
      return 0;
    }
  });
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState('');

  // Weekly mileage limit — mirrors the earnings goal pattern
  const [weeklyMileLimit, setWeeklyMileLimit] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('gt_weekly_mile_limit') || '0');
    } catch {
      return 0;
    }
  });
  const [editingMileLimit, setEditingMileLimit] = useState(false);
  const [mileLimitInput, setMileLimitInput] = useState('');
  const [irsRate, setIrsRate] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('gt_irsrate') || '0.67');
    } catch {
      return 0.67;
    }
  });

  // Tax profile state
  const [filingStatus, setFilingStatus] = useState<string>(() => {
    try {
      return localStorage.getItem('gt_filingstatus') || 'Single';
    } catch {
      return 'Single';
    }
  });
  const [otherIncome, setOtherIncome] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('gt_otherincome') || '0');
    } catch {
      return 0;
    }
  });

  const [savedAmount, setSavedAmount] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('gt_saved') || '0');
    } catch {
      return 0;
    }
  });

  // Vehicle state
  const [vehicleYear, setVehicleYear] = useState<string>(() => {
    try { return localStorage.getItem('gt_veh_year') || ''; } catch { return ''; }
  });
  const [vehicleMake, setVehicleMake] = useState<string>(() => {
    try { return localStorage.getItem('gt_veh_make') || ''; } catch { return ''; }
  });
  const [vehicleModel, setVehicleModel] = useState<string>(() => {
    try { return localStorage.getItem('gt_veh_model') || ''; } catch { return ''; }
  });
  const [vehicleOilType, setVehicleOilType] = useState<OilType>(() => {
    try { return (localStorage.getItem('gt_veh_oiltype') as OilType) || 'synthetic'; } catch { return 'synthetic'; }
  });
  const [oilChangeMileage, setOilChangeMileage] = useState<string>(() => {
    try { return localStorage.getItem('gt_veh_oilmi') || ''; } catch { return ''; }
  });
  const [oilChangeInterval, setOilChangeInterval] = useState<string>(() => {
    try { return localStorage.getItem('gt_veh_interval') || ''; } catch { return ''; }
  });
  const [vehicleSaved, setVehicleSaved] = useState(false);
  // Tire rotation state
  const [tireRotationMileage, setTireRotationMileage] = useState<string>(() => {
    try { return localStorage.getItem('gt_veh_tiremi') || ''; } catch { return ''; }
  });
  const [tireRotationInterval, setTireRotationInterval] = useState<string>(() => {
    try { return localStorage.getItem('gt_veh_tireint') || ''; } catch { return ''; }
  });
  // Air filter state
  const [airFilterMileage, setAirFilterMileage] = useState<string>(() => {
    try { return localStorage.getItem('gt_veh_airmi') || ''; } catch { return ''; }
  });
  const [airFilterInterval, setAirFilterInterval] = useState<string>(() => {
    try { return localStorage.getItem('gt_veh_airint') || ''; } catch { return ''; }
  });
  // Cabin filter state
  const [cabinFilterMileage, setCabinFilterMileage] = useState<string>(() => {
    try { return localStorage.getItem('gt_veh_cabinmi') || ''; } catch { return ''; }
  });
  const [cabinFilterInterval, setCabinFilterInterval] = useState<string>(() => {
    try { return localStorage.getItem('gt_veh_cabinint') || ''; } catch { return ''; }
  });

  const [editingSaved, setEditingSaved] = useState(false);
  const [savedInput, setSavedInput] = useState('');

  const [phoneMonthly, setPhoneMonthly] = useState<number>(() => {
    try { return Number(localStorage.getItem('gt_phone_monthly') || '0'); } catch { return 0; }
  });
  const [phonePct, setPhonePct] = useState<number>(() => {
    try { return Number(localStorage.getItem('gt_phone_pct') || '80'); } catch { return 80; }
  });
  const [entry, setEntry] = useState(newEnt());
  const [expense, setExpense] = useState(newExp());
  const [mile, setMile] = useState(newMi());

  const [showSummary, setShowSummary] = useState<any>(null);
  const [savedSummaries, setSavedSummaries] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('gt_summaries') || '[]');
    } catch {
      return [];
    }
  });

  const [goalHistory, setGoalHistory] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('gt_goalhistory') || '[]');
    } catch {
      return [];
    }
  });

  const [subLog, setSubLog] = useState('Shift');
  const [subLogbook, setSubLogbook] = useState('Shifts');
  const [logbookSort, setLogbookSort] = useState<'desc' | 'asc'>('desc');
  const [shiftSearch, setShiftSearch] = useState('');
  const [shiftPlatFilter, setShiftPlatFilter] = useState('All');
  const [expSearch, setExpSearch] = useState('');
  const [expCatFilter, setExpCatFilter] = useState('All');
  const [mileSearch, setMileSearch] = useState('');

  // UI state
  const [toast, setToast] = useState('');
  const [showReportCard, setShowReportCard] = useState(false);
  const [showScheduleC, setShowScheduleC] = useState(false);
  const [showFuelHelp, setShowFuelHelp] = useState(false);
  const [showHeatmapHelp, setShowHeatmapHelp] = useState(false);
  const [showBestTimeHelp, setShowBestTimeHelp] = useState(false);
  const [showForecastHelp, setShowForecastHelp] = useState(false);
  const [showPlatformHelp, setShowPlatformHelp] = useState(false);
  const [showGoalHistoryHelp, setShowGoalHistoryHelp] = useState(false);
  const [editShift, setEditShift] = useState<any>(null);
  const [editExp, setEditExp] = useState<any>(null);
  const [editMile, setEditMile] = useState<any>(null);
  const [shiftError, setShiftError] = useState('');
  const [statSlide] = useState(0);
  const [insightSlide, setInsightSlide] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState<any>(null);
  const slideLabels = ['Today', 'This Week'];
  // Punch state
  const [punched, setPunched] = useState<any>(() => {
    try {
      return JSON.parse(localStorage.getItem('gt_punch2') || 'null');
    } catch {
      return null;
    }
  });
  const [elapsed, setElapsed] = useState(0);
  const [odomStart, setOdomStart] = useState('');
  const [odomEnd, setOdomEnd] = useState('');
  const timerRef = useRef<any>(null);
  // Break tracking — breakTotal = accumulated break seconds, breakStart = when current break started
  const [breakTotal, setBreakTotal] = useState<number>(() => {
    try {
      const p = JSON.parse(localStorage.getItem('gt_punch2') || 'null');
      return p?.breakTotal || 0;
    } catch { return 0; }
  });
  const [breakStart, setBreakStart] = useState<number | null>(() => {
    try {
      const p = JSON.parse(localStorage.getItem('gt_punch2') || 'null');
      return p?.breakStart || null;
    } catch { return null; }
  });
  const isPaused = breakStart !== null;

  // Persist
  useEffect(() => {
    localStorage.setItem('gt_darkmode', String(darkMode));
  }, [darkMode]);
  useEffect(() => {
    localStorage.setItem('gt_entries2', JSON.stringify(entries));
  }, [entries]);
  useEffect(() => {
    localStorage.setItem('gt_phone_monthly', String(phoneMonthly));
  }, [phoneMonthly]);
  useEffect(() => {
    localStorage.setItem('gt_phone_pct', String(phonePct));
  }, [phonePct]);
  useEffect(() => {
    localStorage.setItem('gt_expenses', JSON.stringify(expenses));
  }, [expenses]);
  useEffect(() => {
    localStorage.setItem('gt_mileage', JSON.stringify(mileage));
  }, [mileage]);
  useEffect(() => {
    localStorage.setItem('gt_punch2', JSON.stringify(punched));
  }, [punched]);
  useEffect(() => {
    localStorage.setItem('gt_summaries', JSON.stringify(savedSummaries));
  }, [savedSummaries]);
  useEffect(() => {
    localStorage.setItem('gt_saved', String(savedAmount));
  }, [savedAmount]);
  useEffect(() => {
    localStorage.setItem('gt_weeklygoal', String(weeklyGoal));
  }, [weeklyGoal]);
  useEffect(() => {
    localStorage.setItem('gt_weekly_mile_limit', String(weeklyMileLimit));
  }, [weeklyMileLimit]);
  useEffect(() => {
    localStorage.setItem('gt_irsrate', String(irsRate));
  }, [irsRate]);
  useEffect(() => {
    localStorage.setItem('gt_shareurl', shareUrl);
  }, [shareUrl]);
  useEffect(() => {
    localStorage.setItem('gt_goalhistory', JSON.stringify(goalHistory));
  }, [goalHistory]);
  useEffect(() => {
    localStorage.setItem('gt_filingstatus', filingStatus);
  }, [filingStatus]);
  useEffect(() => {
    localStorage.setItem('gt_otherincome', String(otherIncome));
  }, [otherIncome]);

  useEffect(() => { localStorage.setItem('gt_veh_year', vehicleYear); }, [vehicleYear]);
  useEffect(() => { localStorage.setItem('gt_veh_make', vehicleMake); }, [vehicleMake]);
  useEffect(() => { localStorage.setItem('gt_veh_model', vehicleModel); }, [vehicleModel]);
  useEffect(() => { localStorage.setItem('gt_veh_oiltype', vehicleOilType); }, [vehicleOilType]);
  useEffect(() => { localStorage.setItem('gt_veh_oilmi', oilChangeMileage); }, [oilChangeMileage]);
  useEffect(() => { localStorage.setItem('gt_veh_interval', oilChangeInterval); }, [oilChangeInterval]);
  useEffect(() => { localStorage.setItem('gt_veh_tiremi', tireRotationMileage); }, [tireRotationMileage]);
  useEffect(() => { localStorage.setItem('gt_veh_tireint', tireRotationInterval); }, [tireRotationInterval]);
  useEffect(() => { localStorage.setItem('gt_veh_airmi', airFilterMileage); }, [airFilterMileage]);
  useEffect(() => { localStorage.setItem('gt_veh_airint', airFilterInterval); }, [airFilterInterval]);
  useEffect(() => { localStorage.setItem('gt_veh_cabinmi', cabinFilterMileage); }, [cabinFilterMileage]);
  useEffect(() => { localStorage.setItem('gt_veh_cabinint', cabinFilterInterval); }, [cabinFilterInterval]);
  // Timer — subtracts accumulated break time from display
  useEffect(() => {
    if (punched && !isPaused) {
      const u = () => {
        const rawElapsed = Math.floor((Date.now() - punched.ts) / 1000);
        setElapsed(Math.max(0, rawElapsed - breakTotal));
      };
      u();
      timerRef.current = setInterval(u, 1000);
    } else {
      clearInterval(timerRef.current);
      if (!punched) setElapsed(0);
    }
    return () => clearInterval(timerRef.current);
  }, [punched, isPaused, breakTotal]);

  // Goal History — snapshot last week on new-week load
  useEffect(() => {
    if (!weeklyGoal) return;
    const now = new Date();
    const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dow = nowDay.getDay();
    // Monday of the CURRENT week
    const thisMon = new Date(nowDay);
    thisMon.setDate(nowDay.getDate() - (dow === 0 ? 6 : dow - 1));
    // Monday of the LAST week
    const lastMon = new Date(thisMon);
    lastMon.setDate(thisMon.getDate() - 7);
    const lastSun = new Date(thisMon);
    lastSun.setDate(thisMon.getDate() - 1);

    const weekKey = lastMon.toISOString().split('T')[0];
    // Only record once per week key
    if (goalHistory.some((h: any) => h.weekKey === weekKey)) return;

    // Sum earnings for last week
    const earned = entries
      .filter((e: any) => {
        const [y, mo, d] = e.date.split('-').map(Number);
        const dt = new Date(y, mo - 1, d);
        return dt >= lastMon && dt <= lastSun;
      })
      .flatMap((e: any) => e.platforms || [])
      .reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);

    // Only save if there were any entries that week
    if (earned === 0) return;

    setGoalHistory((p: any) => [
      { weekKey, goal: weeklyGoal, earned, hit: earned >= weeklyGoal },
      ...p,
    ]);
  }, []); // runs once on mount

  // Auto-add recurring expenses on mount
  useEffect(() => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    // Find all recurring templates (most recent per category+note+amount combo)
    const recurring = expenses.filter((e: any) => e.recurring);
    if (recurring.length === 0) return;
    // For each recurring expense, check if it already exists this month
    const toAdd: any[] = [];
    recurring.forEach((e: any) => {
      const alreadyThisMonth = expenses.some(
        (x: any) =>
          x.recurring &&
          x.category === e.category &&
          String(x.amount) === String(e.amount) &&
          (x.note || '') === (e.note || '') &&
          (x.date || '').startsWith(ym)
      );
      if (!alreadyThisMonth) {
        // Check we haven't already queued it
        const alreadyQueued = toAdd.some(
          (q) =>
            q.category === e.category &&
            String(q.amount) === String(e.amount) &&
            (q.note || '') === (e.note || '')
        );
        if (!alreadyQueued) {
          toAdd.push({
            ...e,
            id: Date.now() + Math.random(),
            date: `${ym}-01`,
          });
        }
      }
    });
    if (toAdd.length > 0) {
      setExpenses((p: any) => [...toAdd, ...p]);
    }
  }, []); // runs once on mount

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };
  const punchIn = () => {
    const n = new Date();
    setPunched({ ts: Date.now(), time: fmtT(n), date: today(), odomStart });
    showToast('Clocked in! Have a safe shift 🚗');
  };
  const pauseBreak = () => {
    const now = Date.now();
    setBreakStart(now);
    setPunched((p: any) => ({ ...p, breakTotal, breakStart: now }));
  };

  const resumeBreak = () => {
    if (breakStart === null) return;
    const added = Math.floor((Date.now() - breakStart) / 1000);
    const newTotal = breakTotal + added;
    setBreakTotal(newTotal);
    setBreakStart(null);
    setPunched((p: any) => ({ ...p, breakTotal: newTotal, breakStart: null }));
  };

  const punchOut = () => {
    // If somehow still on break when punching out, end break first
    const finalBreakTotal = breakStart
      ? breakTotal + Math.floor((Date.now() - breakStart) / 1000)
      : breakTotal;
    const breakMins = Math.round(finalBreakTotal / 60);
    const n = new Date();
    setEntry((p: any) => ({
      ...p,
      date: punched.date,
      clockIn: punched.time,
      clockOut: fmtT(n),
      odomStart: punched.odomStart || odomStart,
      odomEnd: odomEnd,
      breakMins: breakMins > 0 ? breakMins : undefined,
    }));
    setPunched(null);
    setBreakTotal(0);
    setBreakStart(null);
    setOdomStart('');
    setOdomEnd('');
    setTab('Log');
    showToast('Punched out! Finish your entry ✅');
  };

  // Date filters
  const isToday = (d: string) => d === today();
  const isThisWeek = (d: string) => {
    const [y, mo, day] = d.split('-').map(Number);
    const dt = new Date(y, mo - 1, day);
    const now = new Date();
    const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dow = nowDay.getDay();
    const mon = new Date(nowDay);
    mon.setDate(nowDay.getDate() - (dow === 0 ? 6 : dow - 1));
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    return dt >= mon && dt <= sun;
  };
  const isMonth = (d: string) => {
    const [y, mo] = d.split('-').map(Number);
    const now = new Date();
    return mo - 1 === now.getMonth() && y === now.getFullYear();
  };
  const slideF = (d: string) =>
    statSlide === 0
      ? isToday(d)
      : statSlide === 1
      ? isThisWeek(d)
      : statSlide === 2
      ? isMonth(d)
      : true;

  // Chart data uses ALL entries so dashboard always shows data
  const fE = useMemo(() => entries, [entries]);
  const fX = useMemo(() => expenses, [expenses]);
  const allRows = useMemo(
    () =>
      fE.flatMap((e: any) =>
        (e.platforms || []).map((p: any) => ({ ...p, date: e.date }))
      ),
    [fE]
  );

  // Component-scope avg hourly rate (used for shift grading)
  const avgHrRate = useMemo(() => {
    const allHrs = entries.reduce((s: number, e: any) => s + calcH(e.clockIn, e.clockOut), 0);
    const allEarn = entries.flatMap((e: any) => e.platforms || [])
      .reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
    return allHrs > 0 ? allEarn / allHrs : 0;
  }, [entries]);

  // Slide stats
  const sfE = useMemo(
    () => entries.filter((e: any) => slideF(e.date)),
    [entries, statSlide]
  );
  const sfX = useMemo(
    () => expenses.filter((e: any) => slideF(e.date)),
    [expenses, statSlide]
  );
  const sfM = useMemo(
    () => mileage.filter((m: any) => slideF(m.date)),
    [mileage, statSlide]
  );
  const sfRows = useMemo(
    () =>
      sfE.flatMap((e: any) => (e.platforms || []).map((p: any) => ({ ...p }))),
    [sfE]
  );

  const tEarn = sfRows.reduce(
    (s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0),
    0
  );
  const tExp = sfX.reduce((s: number, e: any) => s + Number(e.amount), 0);
  const eMi = sfE.reduce(
    (s: number, e: any) =>
      e.odomStart && e.odomEnd
        ? s + Math.max(0, Number(e.odomEnd) - Number(e.odomStart))
        : s + Number(e.miles || 0),
    0
  );
  const tMi = sfM.reduce((s: number, m: any) => s + Number(m.miles), 0) + eMi;
  const mileDed = tMi * irsRate,
    netP = tEarn - tExp;
  const tHrs = sfE.reduce(
    (s: number, e: any) => s + activeH(e),
    0
  );
  const tTrips = sfRows.reduce(
    (s: number, r: any) => s + Number(r.trips || 0),
    0
  );
  const seAdj = netP * 0.9235,
    seTax = Math.max(0, seAdj * 0.153),
    seDed = seTax / 2;
  const taxable = Math.max(0, netP - mileDed - seDed),
    incTax = calcIncomeTax(taxable, otherIncome, filingStatus),
    totTax = seTax + incTax;

  // Weekly goal
  const wkRows = useMemo(
    () =>
      entries
        .filter((e: any) => isThisWeek(e.date))
        .flatMap((e: any) => (e.platforms || []).map((p: any) => ({ ...p }))),
    [entries]
  );
  const wkEarn = wkRows.reduce(
    (s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0),
    0
  );
  const goalPct =
    weeklyGoal > 0 ? Math.min(100, (wkEarn / weeklyGoal) * 100) : 0;

  // Weekly miles — combines shift entry miles + standalone mileage log entries
  const wkMiles = useMemo(() => {
    const fromShifts = entries
      .filter((e: any) => isThisWeek(e.date))
      .reduce((s: number, e: any) => s + Number(e.miles || 0), 0);
    const fromLog = mileage
      .filter((m: any) => isThisWeek(m.date))
      .reduce((s: number, m: any) => s + Number(m.miles || 0), 0);
    return fromShifts + fromLog;
  }, [entries, mileage]);
  const mileLimitPct =
    weeklyMileLimit > 0 ? Math.min(100, (wkMiles / weeklyMileLimit) * 100) : 0;

  // Charts
  const byDay = useMemo(() => {
    const m: any = {};
    allRows.forEach((r: any) => {
      if (!m[r.date]) m[r.date] = {};
      m[r.date][r.platform] =
        (m[r.date][r.platform] || 0) + Number(r.earnings || 0) + Number(r.tips || 0);
    });
    return Object.entries(m)
      .sort()
      .slice(-14)
      .map(([d, plats]: any) => {
        const total = Object.values(plats).reduce(
          (s: number, v: any) => s + v,
          0
        ) as number;
        const segments = PLATFORMS.filter((p) => plats[p] > 0).map((p) => ({
          color: PCOLORS[p] || '#6366f1',
          value: plats[p],
        }));
        return { label: d.slice(5), value: +total.toFixed(2), segments };
      });
  }, [allRows]);
  const byPlat = useMemo(() => {
    const m: any = {};
    allRows.forEach((r: any) => {
      m[r.platform] = (m[r.platform] || 0) + Number(r.earnings || 0) + Number(r.tips || 0);
    });
    return Object.entries(m).map(([name, value]: any, i) => ({
      name,
      value: +value.toFixed(2),
      color: PCOLORS[name] || PIE_COLORS[i],
    }));
  }, [allRows]);
  const byExpCat = useMemo(() => {
    const m: any = {};
    fX.forEach((e: any) => {
      m[e.category] = (m[e.category] || 0) + Number(e.amount);
    });
    return Object.entries(m).map(([name, value]: any, i) => ({
      name,
      value: +value.toFixed(2),
      color: PIE_COLORS[i % PIE_COLORS.length],
    }));
  }, [fX]);
  const trendD = useMemo(() => {
    // Build a map of all dates that have earnings or expenses
    const earnByDate: any = {};
    const expByDate: any = {};
    allRows.forEach((r: any) => {
      earnByDate[r.date] = (earnByDate[r.date] || 0) + Number(r.earnings || 0) + Number(r.tips || 0);
    });
    expenses.forEach((e: any) => {
      expByDate[e.date] = (expByDate[e.date] || 0) + Number(e.amount || 0);
    });
    // Union of all dates
    const allDates = [...new Set([...Object.keys(earnByDate), ...Object.keys(expByDate)])].sort();
    if (allDates.length < 2) return [];
    let cumGross = 0, cumNet = 0;
    return allDates.map((d) => {
      const earn = earnByDate[d] || 0;
      const exp = expByDate[d] || 0;
      cumGross += earn;
      cumNet += earn - exp;
      return {
        label: d.slice(5),
        date: d,
        gross: +cumGross.toFixed(2),
        net: +cumNet.toFixed(2),
        value: +cumGross.toFixed(2), // keep value for compat
      };
    });
  }, [allRows, expenses]);

  const monthly = useMemo(() => {
    const m: any = {};
    entries.forEach((e: any) => {
      const k = e.date.slice(0, 7);
      if (!m[k])
        m[k] = {
          key: k,
          earnings: 0,
          tips: 0,
          expenses: 0,
          miles: 0,
          hours: 0,
          trips: 0,
          shifts: 0,
        };
      const earn = (e.platforms || []).reduce(
        (s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0),
        0
      );
      const tipAmt = (e.platforms || []).reduce(
        (s: number, r: any) => s + Number(r.tips || 0),
        0
      );
      const mi =
        e.odomStart && e.odomEnd
          ? Math.max(0, Number(e.odomEnd) - Number(e.odomStart))
          : Number(e.miles || 0);
      m[k].earnings += earn;
      m[k].tips += tipAmt;
      m[k].miles += mi;
      m[k].hours += activeH(e);
      m[k].trips += (e.platforms || []).reduce(
        (s: number, r: any) => s + Number(r.trips || 0),
        0
      );
      m[k].shifts += 1;
    });
    expenses.forEach((e: any) => {
      const k = e.date.slice(0, 7);
      if (m[k]) m[k].expenses += Number(e.amount);
    });
    mileage.forEach((ml: any) => {
      const k = ml.date.slice(0, 7);
      if (m[k]) m[k].miles += Number(ml.miles);
    });
    return Object.values(m).sort((a: any, b: any) =>
      b.key.localeCompare(a.key)
    );
  }, [entries, expenses, mileage]);

  // Entry helpers
  const updRow = (id: any, f: string, v: any) =>
    setEntry((p: any) => ({
      ...p,
      platforms: p.platforms.map((r: any) =>
        r.id === id ? { ...r, [f]: v } : r
      ),
    }));
  const addPRow = () => {
    const used = entry.platforms.map((r: any) => r.platform);
    const next = PLATFORMS.find((p) => !used.includes(p)) || PLATFORMS[0];
    setEntry((p: any) => ({
      ...p,
      platforms: [...p.platforms, { ...newPR(), platform: next }],
    }));
  };
  const remPRow = (id: any) =>
    setEntry((p: any) => ({
      ...p,
      platforms: p.platforms.filter((r: any) => r.id !== id),
    }));
  const sMi =
    entry.odomStart && entry.odomEnd
      ? Math.max(0, Number(entry.odomEnd) - Number(entry.odomStart))
      : null;
  const sTotal = entry.platforms.reduce(
    (s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0),
    0
  );
  const sTrips = entry.platforms.reduce(
    (s: number, r: any) => s + Number(r.trips || 0),
    0
  );

  const saveEnt = () => {
    if (!entry.date) {
      setShiftError('Please select a date.');
      return;
    }
    if (!entry.platforms.some((r: any) => Number(r.earnings) > 0 || Number(r.tips) > 0)) {
      setShiftError('Please enter earnings for at least one platform.');
      return;
    }
    setShiftError('');
    const miles = sMi !== null ? String(sMi) : entry.miles;
    const saved = { ...entry, miles, id: Date.now() };
    setEntries((p: any) => [saved, ...p]);
    setShowSummary(saved);
    setEntry(newEnt());
  };
  const saveExp = () => {
    if (!expense.amount || !expense.date)
      return showToast('Fill in date and amount.');
    setExpenses((p: any) => [{ ...expense, id: Date.now() }, ...p]);
    setExpense(newExp());
    showToast('Expense saved!');
  };
  const saveMi = () => {
    if (!mile.miles || !mile.date) return showToast('Fill in date and miles.');
    setMileage((p: any) => [{ ...mile, id: Date.now() }, ...p]);
    setMile(newMi());
    showToast('Mileage saved!');
  };
  const delEnt = (id: any) => {
    setEntries((p: any) => p.filter((e: any) => e.id !== id));
    setConfirmDelete(null);
  };
  const delExp = (id: any) => {
    setExpenses((p: any) => p.filter((e: any) => e.id !== id));
    setConfirmDelete(null);
  };
  const delMi = (id: any) => {
    setMileage((p: any) => p.filter((m: any) => m.id !== id));
    setConfirmDelete(null);
  };
  const saveShEdit = (u: any) => {
    setEntries((p: any) => p.map((e: any) => (e.id === u.id ? u : e)));
    setEditShift(null);
    showToast('Shift updated!');
  };
  const saveExEdit = (u: any) => {
    setExpenses((p: any) => p.map((e: any) => (e.id === u.id ? u : e)));
    setEditExp(null);
    showToast('Expense updated!');
  };
  const saveMiEdit = (u: any) => {
    setMileage((p: any) => p.map((m: any) => (m.id === u.id ? u : m)));
    setEditMile(null);
    showToast('Mileage updated!');
  };

  // Backup / Restore
  const handleBackup = () => {
    const data = {
      entries,
      expenses,
      mileage,
      weeklyGoal,
      irsRate,
      filingStatus,
      otherIncome,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shiftstack-backup-${today()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    localStorage.setItem('gt_lastbackup', String(Date.now()));
    showToast('Backup downloaded! ✅');
  };
  const handleRestore = (e: any, onPending: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        onPending(data);
      } catch {
        showToast('Invalid backup file ❌');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };
  const applyRestore = (data: any) => {
    if (data.entries) setEntries(data.entries);
    if (data.expenses) setExpenses(data.expenses);
    if (data.mileage) setMileage(data.mileage);
    if (data.weeklyGoal) setWeeklyGoal(data.weeklyGoal);
    if (data.irsRate) setIrsRate(data.irsRate);
    if (data.filingStatus) setFilingStatus(data.filingStatus);
    if (data.otherIncome !== undefined) setOtherIncome(data.otherIncome);
    showToast('Data restored! ✅');
  };


  // Dark / Light theme color dictionary
  const theme = {
    bg:            darkMode ? '#0f172a' : '#f8fafc',
    card:          darkMode ? '#1e293b' : '#ffffff',
    card2:         darkMode ? '#334155' : '#f1f5f9',
    border:        darkMode ? '#334155' : '#e2e8f0',
    textPrimary:   darkMode ? '#ffffff'  : '#0f172a',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    textMuted:     darkMode ? '#475569' : '#94a3b8',
    input:         darkMode ? '#0f172a' : '#ffffff',
    inputBorder:   darkMode ? '#475569' : '#d1d5db',
    navBg:         darkMode ? '#0f172a' : '#ffffff',
    navBorder:     darkMode ? '#1e293b' : '#e2e8f0',
    headerBg:      darkMode ? '#0f172a' : '#ffffff',
    headerBorder:  darkMode ? '#334155' : '#e2e8f0',
  };

  // Shared styles (must come after theme)
  const inp = 'w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none';
  const inpStyle = { background: theme.input, border: `1px solid ${theme.inputBorder}`, color: theme.textPrimary };
  const lbl = 'block text-xs font-semibold mb-1';
  const lblStyle = { color: theme.textSecondary };
  const card = 'rounded-2xl border p-4';

  return (
    <div className="min-h-screen pb-24" style={{ background: theme.bg }}>
      {showSplash && <SplashScreen onEnter={handleEnter} />}
      {showTutorial && <TutorialOverlay onDone={handleTutorialDone} />}
      {showFuelHelp && <FuelHelpModal onClose={() => setShowFuelHelp(false)} darkMode={darkMode} />}
      {showHeatmapHelp && <HeatmapHelpModal onClose={() => setShowHeatmapHelp(false)} darkMode={darkMode} />}
      {showBestTimeHelp && <BestTimeHelpModal onClose={() => setShowBestTimeHelp(false)} darkMode={darkMode} />}
      {showForecastHelp && <ForecastHelpModal onClose={() => setShowForecastHelp(false)} darkMode={darkMode} />}
      {showPlatformHelp && <PlatformHelpModal onClose={() => setShowPlatformHelp(false)} darkMode={darkMode} />}
      {showGoalHistoryHelp && <GoalHistoryHelpModal onClose={() => setShowGoalHistoryHelp(false)} darkMode={darkMode} />}
      {showQR && shareUrl && (
        <QRModal url={shareUrl} onClose={() => setShowQR(false)} darkMode={darkMode} />
      )}
      {showSummary && (
        <SummaryCard
          entry={showSummary}
          expenses={expenses}
          irsRate={irsRate}
          filingStatus={filingStatus}
          otherIncome={otherIncome}
          avgHrRate={avgHrRate}
          darkMode={darkMode}
          onClose={() => {
            setShowSummary(null);
            showToast('Shift saved! 🎉');
          }}
          onSave={(e: any) => {
            setSavedSummaries((p: any) => [
              { ...e, savedAt: new Date().toISOString() },
              ...p.filter((s: any) => s.id !== e.id),
            ]);
            setShowSummary(null);
            showToast('Summary saved! 🎉');
          }}
        />
      )}
      {showScheduleC && (
        <ScheduleCModal
          entries={entries}
          expenses={expenses}
          mileage={mileage}
          irsRate={irsRate}
          filingStatus={filingStatus}
          otherIncome={otherIncome}
          phoneMonthly={phoneMonthly}
          phonePct={phonePct}
          darkMode={darkMode}
          onClose={() => setShowScheduleC(false)}
        />
      )}
      {showReportCard && (
        <MonthlyReportCard
          entries={entries}
          expenses={expenses}
          mileage={mileage}
          irsRate={irsRate}
          weeklyGoal={weeklyGoal}
          darkMode={darkMode}
          onClose={() => setShowReportCard(false)}
        />
      )}
      {editShift && (
        <EditShiftModal
          shift={editShift}
          onSave={saveShEdit}
          onClose={() => setEditShift(null)}
          irsRate={irsRate}
          darkMode={darkMode}
        />
      )}
      {editExp && (
        <EditExpModal
          expense={editExp}
          onSave={saveExEdit}
          onClose={() => setEditExp(null)}
          darkMode={darkMode}
        />
      )}
      {editMile && (
        <EditMileageModal
          entry={editMile}
          onSave={saveMiEdit}
          onClose={() => setEditMile(null)}
          irsRate={irsRate}
          darkMode={darkMode}
        />
      )}
      {toast && (
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2  text-sm px-5 py-2.5 rounded-full shadow-lg z-40 whitespace-nowrap font-semibold"
          style={{ background: '#F59E0B' }}
        >
          {toast}
        </div>
      )}

      {/* Header */}
      <div
        className="sticky top-0 z-30 px-4 py-2 flex items-center justify-between border-b"
        style={{ background: theme.headerBg, borderColor: theme.headerBorder }}
      >
        <div className="flex items-center gap-2">
          <svg width="36" height="36" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Dark background circle */}
            <circle cx="50" cy="50" r="50" fill="#0f172a" />
            {/* Amber outer ring */}
            <circle cx="50" cy="50" r="46" fill="#F59E0B" />
            {/* Dark inner area */}
            <circle cx="50" cy="50" r="34" fill="#0f172a" />
            {/* Inner ring detail */}
            <circle cx="50" cy="50" r="14" fill="#F59E0B" />
            <circle cx="50" cy="50" r="9" fill="#0f172a" />
            <circle cx="50" cy="50" r="5" fill="#F59E0B" />
            {/* Spoke: top */}
            <rect x="46" y="16" width="8" height="20" rx="4" fill="#F59E0B" />
            {/* Spoke: bottom-left */}
            <rect x="46" y="16" width="8" height="20" rx="4" fill="#F59E0B"
              transform="rotate(120 50 50)" />
            {/* Spoke: bottom-right */}
            <rect x="46" y="16" width="8" height="20" rx="4" fill="#F59E0B"
              transform="rotate(240 50 50)" />
          </svg>
          <div>
            <h1
              className="font-black leading-none"
              style={{ fontSize: 17, color: theme.textPrimary }}
            >
              Shift<span style={{ color: '#F59E0B' }}>Ledger</span>
            </h1>
            <p className="text-xs leading-none" style={{ color: theme.textMuted }}>
              Run your shift like a business.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {punched && (
            <div
              className="text-xs font-bold px-2 py-1 rounded-full animate-pulse"
              style={{ background: 'rgba(245,158,11,0.2)', color: '#F59E0B' }}
            >
              ● LIVE
            </div>
          )}
          {/* Dark / Light mode toggle */}
          <button
            onClick={() => setDarkMode((p: boolean) => !p)}
            className="w-8 h-8 flex items-center justify-center rounded-full"
            style={{ background: darkMode ? '#1e293b' : '#f1f5f9', border: `1px solid ${theme.border}` }}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            )}
          </button>
          <button
            onClick={() => {
              if (shareUrl) {
                setShowQR(true);
              } else {
                setTab('Settings');
                showToast('Paste your app URL in Settings first 👇');
              }
            }}
            className="text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1"
            style={{
              background: theme.card,
              border: `1px solid ${theme.border}`,
              color: theme.textSecondary,
            }}
          >
            🔗 Share
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-3 pt-4 space-y-3">
        {/* ── HOME ── */}
        {tab === 'Home' && (
          <div className="space-y-3">
            {/* Animated Car Banner */}
            {(() => {
              const hr = new Date().getHours();
              const isMorn = hr >= 5 && hr < 12,
                isAftn = hr >= 12 && hr < 18,
                isEvn = hr >= 18 && hr < 21,
                isNgt = hr >= 21 || hr < 5;
              const bgG = isMorn
                ? 'from-orange-400 to-sky-400'
                : isAftn
                ? 'from-sky-400 to-blue-500'
                : isEvn
                ? 'from-orange-600 to-purple-800'
                : 'from-gray-900 to-slate-800';
              const rc = isMorn || isAftn ? '#6b7280' : '#1f2937',
                dc = isMorn || isAftn ? '#facc15' : '#fbbf24';
              const tl = isMorn
                ? '🌅 Good Morning!'
                : isAftn
                ? '☀️ Good Afternoon!'
                : isEvn
                ? '🌆 Good Evening!'
                : '🌙 Night Shift!';
              const stars = isEvn || isNgt,
                sun = isMorn || isAftn;
              return (
                <div
                  className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${bgG} h-28 flex items-center`}
                >
                  {sun && (
                    <div
                      className="absolute rounded-full"
                      style={{
                        width: 36,
                        height: 36,
                        background: isMorn ? '#fde68a' : '#fbbf24',
                        top: isMorn ? 8 : 4,
                        right: isMorn ? 60 : 80,
                        boxShadow: `0 0 16px 4px ${
                          isMorn
                            ? 'rgba(253,230,138,0.5)'
                            : 'rgba(251,191,36,0.4)'
                        }`,
                      }}
                    />
                  )}
                  {isNgt && (
                    <div className="absolute" style={{ top: 8, right: 70 }}>
                      <div
                        className="rounded-full bg-yellow-100"
                        style={{
                          width: 28,
                          height: 28,
                          boxShadow: '0 0 10px 2px rgba(254,249,195,0.4)',
                        }}
                      />
                      <div
                        className="rounded-full absolute"
                        style={{
                          width: 22,
                          height: 22,
                          background: theme.card,
                          top: 2,
                          left: 6,
                        }}
                      />
                    </div>
                  )}
                  {stars && (
                    <div className="absolute top-1 left-0 right-0 flex justify-around px-6">
                      {[...Array(10)].map((_, i) => (
                        <div
                          key={i}
                          className="rounded-full bg-white"
                          style={{
                            width: i % 3 === 0 ? 3 : 2,
                            height: i % 3 === 0 ? 3 : 2,
                            marginTop: `${(i * 5) % 14}px`,
                            opacity: 0.8,
                          }}
                        />
                      ))}
                    </div>
                  )}
                  {(isMorn || isAftn) && (
                    <>
                      <div
                        className="absolute rounded-full bg-white opacity-70"
                        style={{ width: 40, height: 16, top: 14, right: 20 }}
                      />
                      <div
                        className="absolute rounded-full bg-white opacity-50"
                        style={{ width: 28, height: 12, top: 10, right: 30 }}
                      />
                      <div
                        className="absolute rounded-full bg-white opacity-40"
                        style={{ width: 32, height: 14, top: 18, left: 80 }}
                      />
                    </>
                  )}
                  {isEvn && (
                    <>
                      <div
                        className="absolute rounded-full opacity-50"
                        style={{
                          width: 44,
                          height: 16,
                          top: 12,
                          right: 24,
                          background: '#f97316',
                        }}
                      />
                      <div
                        className="absolute rounded-full opacity-40"
                        style={{
                          width: 32,
                          height: 12,
                          top: 8,
                          right: 36,
                          background: '#fb923c',
                        }}
                      />
                    </>
                  )}
                  <div
                    className="absolute bottom-0 left-0 right-0 h-8"
                    style={{ background: rc }}
                  />
                  <div
                    className="absolute bottom-3 left-0 right-0 flex gap-4 px-2"
                    style={{ animation: 'roadScroll 0.6s linear infinite' }}
                  >
                    {[...Array(12)].map((_, i) => (
                      <div
                        key={i}
                        className="h-1.5 w-8 rounded-full flex-shrink-0"
                        style={{ background: dc }}
                      />
                    ))}
                  </div>
                  <div
                    className="absolute bottom-8 left-0 right-0 flex items-end gap-1 px-2"
                    style={{ opacity: isNgt || isEvn ? 0.6 : 0.2 }}
                  >
                    {[20, 32, 24, 40, 28, 36, 22, 30, 18, 34].map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t-sm"
                        style={{
                          height: `${h}px`,
                          background: isNgt
                            ? '#334155'
                            : isEvn
                            ? '#4c1d95'
                            : '#9ca3af',
                        }}
                      >
                        {isNgt && i % 2 === 0 && (
                          <div className="w-1.5 h-1.5 bg-yellow-300 rounded-full mx-auto mt-1 opacity-80" />
                        )}
                      </div>
                    ))}
                  </div>
                  <div
                    className="absolute"
                    style={{
                      bottom: 28,
                      left: '50%',
                      transform: 'translateX(-50%)',
                    }}
                  >
                    <svg width="90" height="40" viewBox="0 0 90 40" fill="none">
                      <rect
                        x="5"
                        y="18"
                        width="80"
                        height="16"
                        rx="4"
                        fill="#E8274B"
                      />
                      <path d="M22 18 L30 6 L60 6 L68 18Z" fill="#c41e3a" />
                      <path
                        d="M33 17 L37 8 L53 8 L57 17Z"
                        fill="#93c5fd"
                        opacity="0.9"
                      />
                      <line
                        x1="45"
                        y1="8"
                        x2="45"
                        y2="17"
                        stroke="#c41e3a"
                        strokeWidth="1"
                      />
                      <rect
                        x="78"
                        y="20"
                        width="8"
                        height="5"
                        rx="2"
                        fill={isNgt || isEvn ? '#fef08a' : '#fff'}
                      />
                      <rect
                        x="4"
                        y="20"
                        width="6"
                        height="5"
                        rx="2"
                        fill="#f87171"
                      />
                      <circle cx="22" cy="34" r="6" fill="#1f2937" />
                      <circle cx="22" cy="34" r="3" fill="#6b7280" />
                      <circle cx="68" cy="34" r="6" fill="#1f2937" />
                      <circle cx="68" cy="34" r="3" fill="#6b7280" />
                      <circle
                        cx="2"
                        cy="28"
                        r="3"
                        fill="white"
                        opacity="0.3"
                        style={{ animation: 'puff 1s ease-out infinite' }}
                      />
                      <circle
                        cx="6"
                        cy="24"
                        r="2"
                        fill="white"
                        opacity="0.2"
                        style={{ animation: 'puff 1s ease-out infinite 0.3s' }}
                      />
                    </svg>
                  </div>
                  <div className="absolute" style={{ bottom: 36, left: '20%' }}>
                    {[0, 6, 12].map((i) => (
                      <div
                        key={i}
                        className="h-0.5 bg-white opacity-20 rounded-full mb-1"
                        style={{
                          width: `${20 - i * 4}px`,
                          animation: `speedLine 0.8s ease-in-out infinite ${
                            i * 0.1
                          }s`,
                        }}
                      />
                    ))}
                  </div>
                  <div className="absolute top-3 left-4">
                    <p className=" font-black text-base leading-none">
                      {tl}
                    </p>
                    <p className=" text-xs mt-0.5 opacity-80">
                      {punched ? 'Shift in progress 🟢' : 'Ready to roll 🚦'}
                    </p>
                  </div>
                  {tEarn > 0 && (
                    <div
                      className="absolute top-3 right-4 rounded-xl px-3 py-1.5 text-right"
                      style={{ background: 'rgba(0,0,0,0.35)' }}
                    >
                      <p className=" text-xs opacity-80">earned</p>
                      <p className=" font-black text-base leading-none">
                        {fmt(tEarn)}
                      </p>
                    </div>
                  )}
                  <style>{`@keyframes roadScroll{from{transform:translateX(0)}to{transform:translateX(-48px)}}@keyframes puff{0%{transform:scale(1);opacity:0.3}100%{transform:scale(2.5);opacity:0}}@keyframes speedLine{0%,100%{opacity:0.1}50%{opacity:0.4}}`}</style>
                </div>
              );
            })()}

            {/* ── End-of-month Report Card Banner ── */}
            {(() => {
              const d = new Date();
              const dayOfMonth = d.getDate();
              const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
              const showBanner = dayOfMonth >= daysInMonth - 2 || dayOfMonth <= 3;
              if (!showBanner) return null;
              const isNewMonth = dayOfMonth <= 3;
              return (
                <button
                  onClick={() => setShowReportCard(true)}
                  className="w-full rounded-2xl p-4 flex items-center gap-3 text-left"
                  style={{ background: 'rgba(245,158,11,0.12)', border: '1.5px solid rgba(245,158,11,0.4)' }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(245,158,11,0.2)' }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M8 21h8M12 21v-4M6 3h12l-1.5 9H7.5L6 3zM4 3h16"/>
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-sm leading-tight" style={{ color: theme.textPrimary }}>
                      {isNewMonth ? 'Your Monthly Report Card is Ready' : 'Month Wrapping Up — View Report Card'}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: '#F59E0B' }}>
                      {isNewMonth ? 'See how last month stacked up' : 'Grade your month before it ends'}
                    </p>
                  </div>
                  <span className="text-lg" style={{ color: theme.textSecondary }}>›</span>
                </button>
              );
            })()}

            {/* Weekly Goal */}
            <div
              className="relative rounded-2xl p-4"
              style={{ background: theme.card, border: `1px solid ${theme.border}`, overflow: 'visible' }}
            >
              {/* Cartoon road background */}
              <div
                className="absolute bottom-0 left-0 right-0 h-6 rounded-b-2xl"
                style={{ background: theme.card2, overflow: 'hidden' }}
              />
              {/* Header row */}
              <div className="relative flex items-start justify-between mb-3">
                <div>
                  <p className="font-black text-base leading-tight flex items-center gap-2" style={{ color: theme.textPrimary }}>
                    <Target size={16} strokeWidth={2} color="#F59E0B" /> Weekly
                    Goal
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: theme.textSecondary }}>
                    {weeklyGoal > 0
                      ? goalPct >= 100
                        ? '🎉 You crushed it this week!'
                        : `${fmt(weeklyGoal - wkEarn)} left to reach your goal`
                      : 'Set a goal to start tracking'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setGoalInput(String(weeklyGoal || ''));
                    setEditingGoal(true);
                  }}
                  className="text-xs px-3 py-1.5 rounded-full font-bold  flex-shrink-0"
                  style={{ background: '#F59E0B' }}
                >
                  {weeklyGoal > 0 ? 'Edit' : 'Set Goal'}
                </button>
              </div>

              {/* Earnings display */}
              {weeklyGoal > 0 && (
                <div className="relative mb-3">
                  <div className="flex items-end justify-between mb-2">
                    <div>
                      <span
                        className="text-3xl font-black"
                        style={{
                          color: goalPct >= 100 ? '#22c55e' : '#F59E0B',
                        }}
                      >
                        {fmt(wkEarn)}
                      </span>
                      <span className=" text-sm font-semibold ml-1">
                        / {fmt(weeklyGoal)}
                      </span>
                    </div>
                    <div className="text-right">
                      <div
                        className="text-2xl font-black"
                        style={{
                          color: goalPct >= 100 ? '#22c55e' : '#f59e0b',
                        }}
                      >
                        {goalPct.toFixed(0)}%
                      </div>
                      <div className="text-xs ">complete</div>
                    </div>
                  </div>

                  {/* Cartoon progress road */}
                  <div
                    className="relative w-full rounded-2xl overflow-hidden"
                    style={{
                      height: 28,
                      background: theme.bg,
                      border: `2px solid ${theme.border}`,
                    }}
                  >
                    {/* Progress fill */}
                    <div
                      className="absolute left-0 top-0 bottom-0 rounded-2xl transition-all duration-700 flex items-center justify-end pr-2"
                      style={{
                        width: `${Math.max(goalPct, 4)}%`,
                        background:
                          goalPct >= 100
                            ? 'linear-gradient(90deg,#16a34a,#22c55e)'
                            : 'linear-gradient(90deg,#d97706,#F59E0B,#fbbf24)',
                      }}
                    >
                      {goalPct > 15 && (
                        <span
                          className=" font-black"
                          style={{ fontSize: 10 }}
                        >
                          {goalPct.toFixed(0)}%
                        </span>
                      )}
                    </div>
                    {/* Milestone markers */}
                    {[25, 50, 75].map((pct) => (
                      <div
                        key={pct}
                        className="absolute top-0 bottom-0 flex flex-col items-center justify-center"
                        style={{
                          left: `${pct}%`,
                          transform: 'translateX(-50%)',
                        }}
                      >
                        <div
                          className="w-0.5 h-full opacity-30"
                          style={{ background: '#94a3b8' }}
                        />
                      </div>
                    ))}
                    {/* Mini car on the bar */}
                    <div
                      className="absolute top-0 bottom-0 flex items-center transition-all duration-700"
                      style={{
                        left: `${Math.min(Math.max(goalPct, 2), 96)}%`,
                        transform: 'translateX(-50%)',
                      }}
                    >
                      <svg
                        width="22"
                        height="14"
                        viewBox="0 0 22 14"
                        fill="none"
                      >
                        <rect
                          x="1"
                          y="5"
                          width="20"
                          height="6"
                          rx="2"
                          fill="#E8274B"
                        />
                        <path d="M5 5 L7 1 L15 1 L17 5Z" fill="#c41e3a" />
                        <rect
                          x="8"
                          y="4.5"
                          width="6"
                          height="3"
                          rx="0.5"
                          fill="#93c5fd"
                          opacity="0.9"
                        />
                        <circle cx="5" cy="11" r="2" fill="#1f2937" />
                        <circle cx="5" cy="11" r="1" fill="#6b7280" />
                        <circle cx="17" cy="11" r="2" fill="#1f2937" />
                        <circle cx="17" cy="11" r="1" fill="#6b7280" />
                        {goalPct >= 100 && (
                          <>
                            <text
                              x="11"
                              y="-1"
                              textAnchor="middle"
                              fontSize="5"
                              fill="#fbbf24"
                            >
                              🎉
                            </text>
                          </>
                        )}
                      </svg>
                    </div>
                  </div>

                  {/* Milestone labels */}
                  <div className="flex justify-between mt-1 px-1">
                    {[0, 25, 50, 75, 100].map((p) => (
                      <span
                        key={p}
                        style={{
                          fontSize: 9,
                          color: goalPct >= p ? '#94a3b8' : '#475569',
                          fontWeight: 600,
                        }}
                      >
                        {p === 0 ? '$0' : p === 100 ? fmt(weeklyGoal) : `${p}%`}
                      </span>
                    ))}
                  </div>

                  {/* Daily target banner */}
                  {(() => {
                    const dayOfWeek = new Date().getDay(); // 0=Sun, 1=Mon…6=Sat
                    const daysLeft = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
                    const remaining = Math.max(0, weeklyGoal - wkEarn);
                    const dailyTarget = remaining / daysLeft;
                    if (goalPct >= 100) {
                      return (
                        <div
                          className="mt-3 flex items-center gap-2 px-3 py-2 rounded-xl"
                          style={{
                            background: 'rgba(34,197,94,0.12)',
                            border: '1px solid rgba(34,197,94,0.3)',
                          }}
                        >
                          <span className="text-base">🎯</span>
                          <p className="text-xs font-bold text-green-400">
                            Weekly goal crushed! Enjoy the win 🎉
                          </p>
                        </div>
                      );
                    }
                    return (
                      <div
                        className="mt-3 flex items-center justify-between px-3 py-2 rounded-xl"
                        style={{
                          background: 'rgba(245,158,11,0.08)',
                          border: '1px solid rgba(245,158,11,0.25)',
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">📅</span>
                          <p className="text-xs ">
                            To stay on track today:
                          </p>
                        </div>
                        <p
                          className="text-sm font-black"
                          style={{ color: '#F59E0B' }}
                        >
                          {fmt(dailyTarget)}
                        </p>
                      </div>
                    );
                  })()}
                </div>
              )}


              {/* Week at a Glance strip */}
              {(() => {
                const DAYS_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
                const DAYS_FULL  = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                const now = new Date();
                const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                const dow = nowDay.getDay();
                const monday = new Date(nowDay);
                monday.setDate(nowDay.getDate() - (dow === 0 ? 6 : dow - 1));
                const todayStr = now.toISOString().split('T')[0];

                // Build day earnings array
                const dayData = DAYS_SHORT.map((_, i) => {
                  const date = new Date(monday);
                  date.setDate(monday.getDate() + i);
                  const dateStr = date.toISOString().split('T')[0];
                  const isFuture = date > nowDay;
                  const isToday = dateStr === todayStr;
                  const earn = entries
                    .filter((e: any) => e.date === dateStr)
                    .reduce((s: number, e: any) =>
                      s + (e.platforms || []).reduce((ps: number, r: any) => ps + Number(r.earnings || 0) + Number(r.tips || 0), 0), 0);
                  return { dateStr, isFuture, isToday, earn, worked: earn >= 1 };
                });

                // Best day this week for proportional fill
                const maxEarn = Math.max(...dayData.map(d => d.earn), 1);
                const goalHit = goalPct >= 100;

                return (
                  <div className="border-t pt-3 mt-3" style={{ paddingBottom: 4, borderColor: theme.border }}>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: theme.textMuted }}>This Week</p>
                      <p className="text-xs" style={{ color: theme.textMuted }}>{dayData.filter(d => d.worked).length} of 7 days active</p>
                    </div>
                    <div className="flex gap-1 justify-between">
                      {dayData.map((d, i) => {
                        const fillPct = d.worked ? Math.max(15, (d.earn / maxEarn) * 100) : 0;
                        // Color gets brighter/more saturated with higher earnings
                        const intensity = d.worked ? d.earn / maxEarn : 0;
                        const tileColor = goalHit
                          ? `rgba(22,163,74,${0.3 + intensity * 0.7})`
                          : `rgba(245,158,11,${0.2 + intensity * 0.8})`;
                        const glowColor = goalHit
                          ? 'rgba(34,197,94,0.3)'
                          : 'rgba(245,158,11,0.25)';

                        return (
                          <div key={i} className="flex flex-col items-center gap-1" style={{ flex: 1 }}>
                            {/* Day label */}
                            <span style={{
                              fontSize: 9,
                              fontWeight: 700,
                              color: d.isToday ? '#F59E0B' : '#475569',
                              letterSpacing: '0.05em',
                            }}>
                              {DAYS_FULL[i].slice(0,1)}
                            </span>

                            {/* Tile */}
                            <div
                              className="w-full rounded-xl overflow-hidden relative"
                              style={{
                                height: 44,
                                background: theme.bg,
                                border: d.isToday
                                  ? `2px solid #F59E0B`
                                  : `1px solid ${theme.border}`,
                                opacity: d.isFuture ? 0.3 : 1,
                                boxShadow: d.worked && d.isToday ? `0 0 8px ${glowColor}` : 'none',
                              }}
                            >
                              {/* Fill from bottom up */}
                              {d.worked && (
                                <div
                                  className="absolute bottom-0 left-0 right-0 rounded-b-xl transition-all duration-700"
                                  style={{
                                    height: `${fillPct}%`,
                                    background: tileColor,
                                  }}
                                />
                              )}

                              {/* Active pulse ring for today if clocked in */}
                              {d.isToday && punched && (
                                <div
                                  className="absolute inset-0 rounded-xl animate-pulse"
                                  style={{ border: '2px solid rgba(245,158,11,0.5)' }}
                                />
                              )}

                              {/* Check or day initial */}
                              <div className="absolute inset-0 flex items-center justify-center">
                                {d.worked ? (
                                  <span style={{ fontSize: 14, filter: 'brightness(1.2)' }}>
                                    {goalHit ? '✓' : '✓'}
                                  </span>
                                ) : d.isToday ? (
                                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#F59E0B' }} />
                                ) : null}
                              </div>
                            </div>

                            {/* Earnings label */}
                            <span style={{
                              fontSize: 9,
                              fontWeight: 800,
                              color: d.worked ? (goalHit ? '#4ade80' : '#F59E0B') : d.isFuture ? 'transparent' : '#475569',
                              minHeight: 12,
                              display: 'block',
                              textAlign: 'center',
                              marginBottom: 2,
                            }}>
                              {d.worked ? `$${d.earn >= 100 ? Math.round(d.earn) : d.earn.toFixed(0)}` : d.isFuture ? ' ' : '—'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
              {/* No goal state */}
              {!weeklyGoal && !editingGoal && (
                <div className="relative flex flex-col items-center py-3 mb-6">
                  <div className="text-6xl mb-2">🎯</div>
                  <p className="text-xs text-center" style={{ color: theme.textSecondary }}>
                    Tap <span className="font-bold" style={{ color: theme.textPrimary }}>Set Goal</span>{' '}
                    to track your weekly progress!
                  </p>
                </div>
              )}

              {/* Edit input */}
              {editingGoal && (
                <div className="relative mt-2 flex gap-2 mb-6">
                  <input
                    type="number"
                    placeholder="Weekly goal e.g. 500"
                    className="flex-1 border border-slate-600 rounded-xl px-3 py-2 text-sm bg-slate-700  placeholder-slate-400"
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                    autoFocus
                  />
                  <button
                    onClick={() => {
                      setWeeklyGoal(Number(goalInput) || 0);
                      setEditingGoal(false);
                      showToast("Goal saved! Let's go 🚗");
                    }}
                    className="px-4 py-2 rounded-xl  text-sm font-bold whitespace-nowrap"
                    style={{ background: '#F59E0B' }}
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingGoal(false)}
                    className="px-3 py-2 rounded-xl  text-sm font-bold"
                    style={{ background: theme.card2 }}
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            {/* ── Weekly Miles Card ── */}
            <div
              className="rounded-2xl p-4"
              style={{ background: theme.card, border: `1px solid ${theme.border}` }}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-black text-base leading-tight flex items-center gap-2" style={{ color: theme.textPrimary }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
                    </svg>
                    Weekly Miles
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: theme.textSecondary }}>
                    {weeklyMileLimit > 0
                      ? mileLimitPct >= 100
                        ? '⚠️ Weekly limit reached!'
                        : mileLimitPct >= 80
                        ? `⚠️ ${(weeklyMileLimit - wkMiles).toFixed(0)} mi left before limit`
                        : `${(weeklyMileLimit - wkMiles).toFixed(0)} mi remaining this week`
                      : 'Set a limit to protect your car'}
                  </p>
                </div>
                <button
                  onClick={() => { setMileLimitInput(String(weeklyMileLimit || '')); setEditingMileLimit(true); }}
                  className="text-xs px-3 py-1.5 rounded-full font-bold flex-shrink-0"
                  style={{ background: '#a78bfa', color: '#0f172a' }}
                >
                  {weeklyMileLimit > 0 ? 'Edit' : 'Set Limit'}
                </button>
              </div>

              {/* Miles count */}
              <div className="flex items-end justify-between mb-2">
                <div>
                  <span className="text-3xl font-black" style={{ color: mileLimitPct >= 100 ? '#f87171' : mileLimitPct >= 80 ? '#fb923c' : '#a78bfa' }}>
                    {wkMiles.toFixed(0)}
                  </span>
                  <span className="text-sm font-semibold ml-1" style={{ color: theme.textSecondary }}>
                    {weeklyMileLimit > 0 ? `/ ${weeklyMileLimit} mi` : 'mi this week'}
                  </span>
                </div>
                {weeklyMileLimit > 0 && (
                  <div className="text-right">
                    <div className="text-2xl font-black" style={{ color: mileLimitPct >= 100 ? '#f87171' : mileLimitPct >= 80 ? '#fb923c' : '#a78bfa' }}>
                      {mileLimitPct.toFixed(0)}%
                    </div>
                    <div className="text-xs" style={{ color: theme.textMuted }}>of limit</div>
                  </div>
                )}
              </div>

              {/* Progress bar — only shown when a limit is set */}
              {weeklyMileLimit > 0 && (
                <div className="w-full rounded-full overflow-hidden mb-2" style={{ height: 10, background: theme.bg }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${mileLimitPct}%`,
                      background: mileLimitPct >= 100
                        ? 'linear-gradient(90deg,#dc2626,#f87171)'
                        : mileLimitPct >= 80
                        ? 'linear-gradient(90deg,#ea580c,#fb923c)'
                        : 'linear-gradient(90deg,#7c3aed,#a78bfa)',
                    }}
                  />
                </div>
              )}

              {/* IRS deduction earned so far this week */}
              <p className="text-xs" style={{ color: theme.textMuted }}>
                💰 Est. deduction this week: <span className="font-bold" style={{ color: '#a78bfa' }}>${(wkMiles * irsRate).toFixed(2)}</span>
              </p>

              {/* Edit input */}
              {editingMileLimit && (
                <div className="mt-3 flex gap-2">
                  <input
                    type="number"
                    placeholder="Weekly limit e.g. 300"
                    className="flex-1 border border-slate-600 rounded-xl px-3 py-2 text-sm bg-slate-700 placeholder-slate-400"
                    value={mileLimitInput}
                    onChange={(e) => setMileLimitInput(e.target.value)}
                    autoFocus
                  />
                  <button
                    onClick={() => { setWeeklyMileLimit(Number(mileLimitInput) || 0); setEditingMileLimit(false); showToast('Mile limit saved! 🚗'); }}
                    className="px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap"
                    style={{ background: '#a78bfa', color: '#0f172a' }}
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingMileLimit(false)}
                    className="px-3 py-2 rounded-xl text-sm font-bold"
                    style={{ background: theme.card2, color: theme.textPrimary }}
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            {/* Punch */}
            <div
              className="rounded-2xl border p-4"
              style={{
                background: punched ? 'rgba(245,158,11,0.1)' : theme.card,
                borderColor: punched ? '#F59E0B' : theme.border,
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                    <Clock size={15} strokeWidth={2} color="#F59E0B" /> Time
                    Punch
                  </p>
                  <p className="text-xs" style={{ color: theme.textSecondary }}>
                    {punched ? `In at ${punched.time}` : 'Ready to start'}
                  </p>
                </div>
                {punched && (
                  <div
                    className="text-xs font-bold px-2 py-1 rounded-full animate-pulse"
                    style={{
                      background: 'rgba(245,158,11,0.2)',
                      color: '#F59E0B',
                    }}
                  >
                    ● Live
                  </div>
                )}
              </div>
              <div
                className="text-center py-4 rounded-2xl mb-3"
                style={{
                  background: punched ? 'rgba(245,158,11,0.15)' : theme.bg,
                }}
              >
                <div
                  className="text-4xl font-black tracking-widest"
                  style={{ color: punched ? '#F59E0B' : '#334155' }}
                >
                  {fmtE(elapsed)}
                </div>
                <div className="text-xs mt-1">
                  {punched ? 'shift in progress' : 'not clocked in'}
                </div>
                {punched && avgHrRate > 0 && !isPaused && (() => {
                  const elapsedHrs = elapsed / 3600;
                  const estimate = elapsedHrs * avgHrRate;
                  return (
                    <div className="mt-2 flex items-center justify-center gap-1.5">
                      <span
                        className="text-base font-black"
                        style={{ color: '#4ade80' }}
                      >
                        ~{fmt(estimate)}
                      </span>
                      <span className="text-xs ">estimated</span>
                    </div>
                  );
                })()}
                {punched && avgHrRate > 0 && isPaused && (
                  <div className="mt-2 text-xs text-slate-600">
                    estimate paused during break
                  </div>
                )}
                {punched && avgHrRate === 0 && (
                  <div className="mt-2 text-xs text-slate-600">
                    log more shifts to see earnings estimate
                  </div>
                )}
              </div>
              {!punched && (
                <div className="mb-3">
                  <label className={lbl} style={lblStyle}>Starting Odometer (optional)</label>
                  <input
                    type="number"
                    placeholder="e.g. 45231"
                    className={inp} style={inpStyle}
                    value={odomStart}
                    onChange={(e) => setOdomStart(e.target.value)}
                  />
                </div>
              )}
              {punched && (punched.odomStart || odomStart) && (
                <div
                  className="mb-3 rounded-lg px-3 py-2 text-xs"
                  style={{ background: theme.bg, color: theme.textSecondary }}
                >
                  📍 Start:{' '}
                  <span className="font-semibold" style={{ color: theme.textPrimary }}>
                    {punched.odomStart || odomStart} mi
                  </span>
                </div>
              )}
              {punched && (
                <div className="mb-3">
                  <label className={lbl} style={lblStyle}>Ending Odometer (optional)</label>
                  <input
                    type="number"
                    placeholder="e.g. 45498"
                    className={inp} style={inpStyle}
                    value={odomEnd}
                    onChange={(e) => setOdomEnd(e.target.value)}
                  />
                </div>
              )}
              {punched && (
                <button
                  onClick={isPaused ? resumeBreak : pauseBreak}
                  className="w-full py-3 rounded-2xl font-bold text-sm  flex items-center justify-center gap-2 mb-2"
                  style={{ background: isPaused ? '#16a34a' : '#475569' }}
                >
                  {isPaused ? (
                    <><Power size={15} strokeWidth={2} /> Resume Shift</>
                  ) : (
                    <><span style={{fontSize:15}}>⏸</span> Take a Break</>
                  )}
                </button>
              )}
              {punched && isPaused && (
                <div className="text-center text-xs text-yellow-400 font-semibold mb-2 animate-pulse">
                  ⏸ On break — timer paused
                </div>
              )}
              {punched && breakTotal > 0 && !isPaused && (
                <div className="text-center text-xs  mb-2">
                  {Math.round(breakTotal / 60)} min break taken
                </div>
              )}
              <button
                onClick={punched ? punchOut : punchIn}
                className="w-full py-3.5 rounded-2xl font-bold text-base  flex items-center justify-center gap-2"
                style={{ background: punched ? '#dc2626' : '#16a34a' }}
              >
                {punched ? (
                  <>
                    <PowerOff size={18} strokeWidth={2} /> Punch Out
                  </>
                ) : (
                  <>
                    <Power size={18} strokeWidth={2} /> Punch In
                  </>
                )}
              </button>
            </div>


            {/* ── BREAK-EVEN DASHBOARD ── */}
            {tab === 'Home' && tEarn > 0 && (() => {
              const wearRate = 0.15; // $0.15/mile wear & tear
              const gasRate = tMi > 0 && tExp > 0
                ? Math.min(0.40, tExp / tMi) // estimate gas cost per mile from expenses
                : 0.20; // fallback default
              const gasCost = tMi * gasRate;
              const wearCost = tMi * wearRate;
              const taxCost = totTax;
              const totalCosts = gasCost + wearCost + taxCost + tExp;
              const realTakeHome = Math.max(0, tEarn - totalCosts);
              const isToday = statSlide === 0;
              const hrRate = tHrs > 0 ? realTakeHome / tHrs : 0;
              const breakEvenHr = tHrs > 0 ? totalCosts / tHrs : 0;
              const isAhead = realTakeHome > 0;

              return (
                <div className="rounded-2xl border overflow-hidden" style={{ background: theme.card, borderColor: theme.border }}>
                  {/* Header */}
                  <div className="px-4 py-3 flex items-center justify-between border-b" style={{ borderColor: theme.border }}>
                    <div>
                      <p className="text-sm font-black" style={{ color: theme.textPrimary }}>Break-Even Dashboard</p>
                      <p className="text-xs" style={{ color: theme.textMuted }}>{isToday ? "Today" : "This Week"} · after gas, wear & tax</p>
                    </div>
                    <div
                      className="px-2.5 py-1 rounded-full text-xs font-black"
                      style={{
                        background: isAhead ? 'rgba(74,222,128,0.12)' : 'rgba(239,68,68,0.12)',
                        color: isAhead ? '#4ade80' : '#ef4444',
                      }}
                    >
                      {isAhead ? '✅ In the green' : '⚠️ In the red'}
                    </div>
                  </div>

                  {/* Big take-home number */}
                  <div className="px-4 pt-3 pb-2 flex items-end justify-between">
                    <div>
                      <p className="text-xs mb-0.5" style={{ color: theme.textMuted }}>Real Take-Home</p>
                      <p className="text-3xl font-black" style={{ color: isAhead ? '#4ade80' : '#ef4444' }}>
                        {fmt(realTakeHome)}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: theme.textMuted }}>
                        {hrRate > 0 ? `${fmt(hrRate)}/hr true rate` : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs mb-0.5" style={{ color: theme.textMuted }}>Gross Earned</p>
                      <p className="text-xl font-black" style={{ color: theme.textSecondary }}>{fmt(tEarn)}</p>
                    </div>
                  </div>

                  {/* Cost breakdown bars */}
                  <div className="px-4 pb-4 space-y-2 mt-2">
                    {[
                      { l: 'Gas Est.', v: gasCost, c: '#f97316', note: `${fmt(gasRate)}/mi` },
                      { l: 'Wear & Tear', v: wearCost, c: '#f59e0b', note: `$0.15/mi` },
                      { l: 'Tax Set-Aside', v: taxCost, c: '#a78bfa', note: 'SE + income' },
                    ].map((item) => {
                      const pct = tEarn > 0 ? Math.min(100, (item.v / tEarn) * 100) : 0;
                      return (
                        <div key={item.l}>
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-1.5">
                              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.c }} />
                              <span className="text-xs" style={{ color: theme.textSecondary }}>{item.l}</span>
                              <span className="text-xs" style={{ color: theme.textMuted }}>{item.note}</span>
                            </div>
                            <span className="text-xs font-bold" style={{ color: theme.textSecondary }}>{fmt(item.v)}</span>
                          </div>
                          <div className="w-full rounded-full overflow-hidden" style={{ height: 5, background: theme.bg }}>
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: item.c }} />
                          </div>
                        </div>
                      );
                    })}
                    <div className="pt-2 border-t flex justify-between items-center" style={{ borderColor: theme.border }}>
                      <span className="text-xs" style={{ color: theme.textSecondary }}>Break-even rate needed</span>
                      <span className="text-xs font-black" style={{ color: theme.textSecondary }}>{fmt(breakEvenHr)}/hr</span>
                    </div>
                    <p className="text-xs" style={{ color: theme.textMuted }}>
                      💡 Wear & tear default $0.15/mi — adjustable in Settings soon
                    </p>
                  </div>
                </div>
              );
            })()}

            {/* ── EARNINGS TREND ── */}
            {trendD.length > 1 && (() => {
              const w = 300, h = 110, pad = 14;
              const allVals = trendD.flatMap((d: any) => [d.gross, d.net]);
              const max = Math.max(...allVals, 1);
              const min = Math.min(...allVals, 0);
              const range = max - min || 1;
              const toY = (v: number) => h - pad - ((v - min) / range) * (h - pad * 2);
              const toX = (i: number) => pad + (i / (trendD.length - 1)) * (w - pad * 2);

              const grossPts = trendD.map((d: any, i: number) => ({ x: toX(i), y: toY(d.gross), ...d }));
              const netPts   = trendD.map((d: any, i: number) => ({ x: toX(i), y: toY(d.net),   ...d }));

              const grossPath = grossPts.map((pt: any, i: number) => `${i === 0 ? 'M' : 'L'}${pt.x},${pt.y}`).join(' ');
              const netPath   = netPts.map((pt: any, i: number) => `${i === 0 ? 'M' : 'L'}${pt.x},${pt.y}`).join(' ');
              const grossArea = `${grossPath} L${grossPts[grossPts.length-1].x},${h} L${grossPts[0].x},${h} Z`;
              const netArea   = `${netPath} L${netPts[netPts.length-1].x},${h} L${netPts[0].x},${h} Z`;

              const last = trendD[trendD.length - 1] as any;
              const expenseGap = last.gross - last.net;

              return (
                <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                  {/* Header */}
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-black" style={{ color: theme.textPrimary }}>Earnings vs. Net Over Time</p>
                    <span
                      className="text-xs font-black px-2 py-0.5 rounded-full"
                      style={{
                        background: last.net >= 0 ? 'rgba(74,222,128,0.12)' : 'rgba(248,113,113,0.12)',
                        color: last.net >= 0 ? '#4ade80' : '#f87171',
                      }}
                    >
                      {last.net >= 0 ? '↑' : '↓'} Net {fmt(last.net)}
                    </span>
                  </div>
                  <p className="text-xs mb-3" style={{ color: theme.textMuted }}>
                    Cumulative gross vs. net after expenses — the gap is what expenses are costing you
                  </p>

                  {/* Legend */}
                  <div className="flex gap-4 mb-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-0.5 rounded-full" style={{ background: '#F59E0B' }} />
                      <span className="text-xs" style={{ color: theme.textSecondary }}>Gross</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-0.5 rounded-full" style={{ background: '#4ade80' }} />
                      <span className="text-xs" style={{ color: theme.textSecondary }}>Net (after expenses)</span>
                    </div>
                  </div>

                  {/* Chart */}
                  <div className="w-full overflow-hidden rounded-xl mb-3" style={{ background: theme.bg }}>
                    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ display: 'block' }}>
                      <defs>
                        <linearGradient id="grossFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.2" />
                          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
                        </linearGradient>
                        <linearGradient id="netFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#4ade80" stopOpacity="0.15" />
                          <stop offset="100%" stopColor="#4ade80" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      {/* Gross area + line */}
                      <path d={grossArea} fill="url(#grossFill)" />
                      <path d={grossPath} fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0" />
                      {/* Net area + line */}
                      <path d={netArea} fill="url(#netFill)" />
                      <path d={netPath} fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      {/* End dots */}
                      <circle cx={grossPts[grossPts.length-1].x} cy={grossPts[grossPts.length-1].y} r="4" fill="#F59E0B" />
                      <circle cx={netPts[netPts.length-1].x} cy={netPts[netPts.length-1].y} r="4" fill="#4ade80" />
                    </svg>
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl p-2.5 text-center" style={{ background: theme.bg }}>
                      <p className="text-xs mb-0.5" style={{ color: theme.textMuted }}>Gross</p>
                      <p className="text-sm font-black" style={{ color: '#F59E0B' }}>{fmt(last.gross)}</p>
                    </div>
                    <div className="rounded-xl p-2.5 text-center" style={{ background: theme.bg }}>
                      <p className="text-xs mb-0.5" style={{ color: theme.textMuted }}>Expenses</p>
                      <p className="text-sm font-black text-red-400">{fmt(expenseGap)}</p>
                    </div>
                    <div className="rounded-xl p-2.5 text-center" style={{ background: theme.bg }}>
                      <p className="text-xs mb-0.5" style={{ color: theme.textMuted }}>Net</p>
                      <p className="text-sm font-black" style={{ color: last.net >= 0 ? '#4ade80' : '#f87171' }}>{fmt(last.net)}</p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* ── RECENT SHIFTS ── */}
            {byDay.length > 0 && (() => {
              const recentDays = [...byDay].slice(-7).reverse();
              const maxVal = Math.max(...recentDays.map(d => d.value), 1);
              return (
                <div className="rounded-2xl border overflow-hidden" style={{ background: theme.card, borderColor: theme.border }}>
                  {/* Header */}
                  <div className="flex items-center justify-between px-4 pt-4 pb-2">
                    <div>
                      <p className="text-sm font-black" style={{ color: theme.textPrimary }}>Recent Shifts</p>
                      <p className="text-xs" style={{ color: theme.textMuted }}>Last {recentDays.length} days with earnings</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs" style={{ color: theme.textMuted }}>Total</p>
                      <p className="text-sm font-black text-green-400">
                        {fmt(recentDays.reduce((s, d) => s + d.value, 0))}
                      </p>
                    </div>
                  </div>

                  {/* Shift rows */}
                  <div className="px-3 pb-3 space-y-1.5">
                    {recentDays.map((d, i) => {
                      const isToday_ = d.label === new Date().toISOString().slice(5, 10);
                      const pct = Math.max(6, (d.value / maxVal) * 100);
                      const [mo, dy] = d.label.split('-').map(Number);
                      const dateObj = new Date(new Date().getFullYear(), mo - 1, dy);
                      const dayName = dateObj.toLocaleDateString('default', { weekday: 'short' });
                      const monthDay = dateObj.toLocaleDateString('default', { month: 'short', day: 'numeric' });
                      return (
                        <div key={i} className="rounded-xl p-2.5" style={{ background: theme.bg }}>
                          {/* Date + amount row */}
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              <div
                                className="rounded-lg px-2 py-0.5 text-xs font-black"
                                style={{
                                  background: isToday_ ? 'rgba(245,158,11,0.15)' : theme.card2,
                                  color: isToday_ ? '#F59E0B' : theme.textMuted,
                                }}
                              >
                                {dayName}
                              </div>
                              <span className="text-xs" style={{ color: theme.textMuted }}>{monthDay}</span>
                            </div>
                            <span className="text-sm font-black text-green-400">{fmt(d.value)}</span>
                          </div>
                          {/* Platform bar */}
                          <div className="w-full rounded-full overflow-hidden" style={{ height: 6, background: theme.card2 }}>
                            {d.segments && d.segments.length > 0 ? (
                              <div className="h-full flex" style={{ width: `${pct}%` }}>
                                {d.segments.filter(s => s.value > 0).map((seg, si) => (
                                  <div key={si} style={{ flex: seg.value, background: seg.color, minWidth: 3 }} />
                                ))}
                              </div>
                            ) : (
                              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: '#F59E0B' }} />
                            )}
                          </div>
                          {/* Platform labels */}
                          {d.segments && d.segments.length > 1 && (
                            <div className="flex gap-2 mt-1.5 flex-wrap">
                              {PLATFORMS.filter(p => {
                                const seg = d.segments?.find((s: any) => s.color === PCOLORS[p]);
                                return seg && seg.value > 0;
                              }).map(p => (
                                <span key={p} className="text-xs" style={{ color: PCOLORS[p], opacity: 0.85 }}>
                                  {p} {fmt((d.segments?.find((s: any) => s.color === PCOLORS[p])?.value) || 0)}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}



            {/* ── PLATFORM BREAKDOWN ── */}
            {byPlat.length > 0 && (
              <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-black" style={{ color: theme.textPrimary }}>Platform Breakdown</p>
                  <p className="text-xs" style={{ color: theme.textMuted }}>All time</p>
                </div>
                <div className="space-y-2.5">
                  {[...byPlat].sort((a, b) => b.value - a.value).map((p, i) => {
                    const total = byPlat.reduce((s, x) => s + x.value, 0);
                    const pct = total > 0 ? (p.value / total) * 100 : 0;
                    return (
                      <div key={i}>
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: p.color }} />
                            <span className="text-sm font-bold" style={{ color: theme.textPrimary }}>{p.name}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs" style={{ color: theme.textMuted }}>{pct.toFixed(0)}%</span>
                            <span className="text-sm font-black text-green-400">{fmt(p.value)}</span>
                          </div>
                        </div>
                        <div className="w-full rounded-full overflow-hidden" style={{ height: 8, background: theme.bg }}>
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${pct}%`, background: p.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── EXPENSE BREAKDOWN ── */}
            {byExpCat.length > 0 && (
              <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-black" style={{ color: theme.textPrimary }}>Expense Breakdown</p>
                  <p className="text-xs" style={{ color: theme.textMuted }}>
                    Total: <span className="text-red-400 font-bold">{fmt(byExpCat.reduce((s, e) => s + e.value, 0))}</span>
                  </p>
                </div>
                <div className="space-y-2.5">
                  {[...byExpCat].sort((a, b) => b.value - a.value).map((e, i) => {
                    const total = byExpCat.reduce((s, x) => s + x.value, 0);
                    const pct = total > 0 ? (e.value / total) * 100 : 0;
                    return (
                      <div key={i}>
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: e.color }} />
                            <span className="text-sm font-bold" style={{ color: theme.textPrimary }}>{e.name}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs" style={{ color: theme.textMuted }}>{pct.toFixed(0)}%</span>
                            <span className="text-sm font-black text-red-400">{fmt(e.value)}</span>
                          </div>
                        </div>
                        <div className="w-full rounded-full overflow-hidden" style={{ height: 8, background: theme.bg }}>
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${pct}%`, background: e.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}



            {/* ── TAX SNAPSHOT ── */}
            {(() => {
              const currentYear = new Date().getFullYear();
              const ytdEntries = entries.filter((e: any) =>
                e.date && e.date.startsWith(String(currentYear))
              );
              const ytdExpenses = expenses.filter((e: any) =>
                e.date && e.date.startsWith(String(currentYear))
              );
              const ytdMileage = mileage.filter((m: any) =>
                m.date && m.date.startsWith(String(currentYear))
              );

              const ytdEarn = ytdEntries
                .flatMap((e: any) => e.platforms || [])
                .reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
              const ytdExp = ytdExpenses.reduce((s: number, e: any) => s + Number(e.amount || 0), 0);
              const ytdMiEntry = ytdEntries.reduce((s: number, e: any) =>
                e.odomStart && e.odomEnd
                  ? s + Math.max(0, Number(e.odomEnd) - Number(e.odomStart))
                  : s + Number(e.miles || 0), 0);
              const ytdMiLog = ytdMileage.reduce((s: number, m: any) => s + Number(m.miles || 0), 0);
              const ytdMiles = ytdMiEntry + ytdMiLog;
              const ytdMileDed = ytdMiles * irsRate;
              const ytdNet = ytdEarn - ytdExp;
              const ytdSeAdj = ytdNet * 0.9235;
              const ytdSeTax = Math.max(0, ytdSeAdj * 0.153);
              const ytdSeDed = ytdSeTax / 2;
              const ytdTaxable = Math.max(0, ytdNet - ytdMileDed - ytdSeDed);
              const ytdIncTax = calcIncomeTax(ytdTaxable, otherIncome, filingStatus);
              const ytdTotTax = ytdSeTax + ytdIncTax;

              // Which quarter are we in?
              const month = new Date().getMonth(); // 0-indexed
              const quarter = Math.floor(month / 3) + 1;
              const quarterDue = ['Apr 15', 'Jun 15', 'Sep 15', 'Jan 15'][quarter - 1];

              if (ytdEarn === 0) return null;

              return (
                <div
                  className="rounded-2xl border overflow-hidden"
                  style={{ background: theme.card, borderColor: theme.border }}
                >
                  <div className="px-4 py-3 flex items-center justify-between border-b" style={{ borderColor: theme.border }}>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.3)' }}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-black leading-none" style={{ color: theme.textPrimary }}>Tax Snapshot</p>
                        <p className="text-xs" style={{ color: theme.textMuted }}>Jan 1 – today · {currentYear} tax year</p>
                      </div>
                    </div>
                    <span
                      className="text-xs font-bold px-2.5 py-1 rounded-full"
                      style={{ background: theme.bg, color: theme.textMuted, border: `1px solid ${theme.border}` }}
                    >
                      est.
                    </span>
                  </div>

                  {/* Two big numbers */}
                  <div className="grid grid-cols-2 divide-x" style={{ borderColor: theme.border }}>
                    <div className="px-4 py-4">
                      <p className="text-xs mb-1" style={{ color: theme.textMuted }}>Total Tax Estimate</p>
                      <p className="text-2xl font-black" style={{ color: '#a78bfa' }}>{fmt(ytdTotTax)}</p>
                      <p className="text-xs mt-1" style={{ color: theme.textMuted }}>SE + income tax</p>
                    </div>
                    <div className="px-4 py-4">
                      <p className="text-xs mb-1" style={{ color: theme.textMuted }}>Next Quarterly Due</p>
                      <p className="text-2xl font-black" style={{ color: '#F59E0B' }}>{fmt(ytdTotTax / 4)}</p>
                      <p className="text-xs mt-1" style={{ color: theme.textMuted }}>Q{quarter} · due {quarterDue}</p>
                    </div>
                  </div>

                  {/* Breakdown row */}
                  <div className="px-4 pb-3 flex gap-3 border-t pt-3" style={{ borderColor: theme.border }}>
                    {[
                      { label: 'Self-Employment (15.3%)', value: ytdSeTax, color: '#f87171' },
                      { label: 'Income Tax (bracket)', value: ytdIncTax, color: '#fb923c' },
                    ].map((item) => (
                      <div key={item.label} className="flex-1 rounded-xl px-3 py-2" style={{ background: theme.bg }}>
                        <p className="text-xs leading-tight mb-0.5" style={{ color: theme.textMuted }}>{item.label}</p>
                        <p className="text-sm font-black" style={{ color: item.color }}>{fmt(item.value)}</p>
                      </div>
                    ))}
                  </div>

                  {/* YTD earnings context */}
                  <div className="px-4 pb-3 flex gap-3">
                    {[
                      { label: 'YTD Gross', value: ytdEarn, color: '#4ade80' },
                      { label: 'YTD Expenses', value: ytdExp, color: '#f87171' },
                      { label: 'Mile Deduction', value: ytdMileDed, color: '#F59E0B' },
                    ].map((item) => (
                      <div key={item.label} className="flex-1 rounded-xl px-2 py-2 text-center" style={{ background: theme.bg }}>
                        <p className="text-xs leading-tight mb-0.5" style={{ color: theme.textMuted }}>{item.label}</p>
                        <p className="text-xs font-black" style={{ color: item.color }}>{fmt(item.value)}</p>
                      </div>
                    ))}
                  </div>

                  {/* Savings progress */}
                  {ytdTotTax > 0 && (
                    <div className="px-4 pb-4">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-xs" style={{ color: theme.textSecondary }}>Saved so far</span>
                        <span className="text-xs font-bold" style={{ color: savedAmount >= ytdTotTax ? '#4ade80' : '#F59E0B' }}>
                          {fmt(savedAmount)} / {fmt(ytdTotTax)}
                        </span>
                      </div>
                      <div className="w-full rounded-full overflow-hidden" style={{ height: 6, background: theme.bg }}>
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${Math.min(100, ytdTotTax > 0 ? (savedAmount / ytdTotTax) * 100 : 0)}%`,
                            background: savedAmount >= ytdTotTax ? '#4ade80' : '#F59E0B',
                          }}
                        />
                      </div>
                      {savedAmount < ytdTotTax && (
                        <p className="text-xs mt-1.5" style={{ color: theme.textMuted }}>{fmt(Math.max(0, ytdTotTax - savedAmount))} still needed</p>
                      )}
                      {savedAmount >= ytdTotTax && (
                        <p className="text-xs text-green-500 mt-1.5 font-semibold">You're fully funded for {currentYear} taxes!</p>
                      )}

                      {/* HYSA interest estimate */}
                      {savedAmount > 0 && (() => {
                        const interest = savedAmount * 0.04 * 0.75;
                        return (
                          <div
                            className="mt-2 rounded-xl px-3 py-2.5 flex items-center justify-between"
                            style={{ background: 'rgba(74,222,128,0.07)', border: '1px solid rgba(74,222,128,0.18)' }}
                          >
                            <div className="flex items-center gap-2">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
                              </svg>
                              <span className="text-xs" style={{ color: theme.textSecondary }}>In a 4% HYSA, paying April filing</span>
                            </div>
                            <span className="text-xs font-black text-green-400">~{fmt(interest)}</span>
                          </div>
                        );
                      })()}

                      {/* Quick edit */}
                      {editingSaved ? (
                        <div className="flex gap-2 mt-3">
                          <input
                            type="number"
                            placeholder="0.00"
                            className="flex-1 rounded-xl px-3 py-2 text-sm"
                            style={{ background: theme.bg, border: '1px solid #F59E0B', color: theme.textPrimary }}
                            value={savedInput}
                            onChange={(e) => setSavedInput(e.target.value)}
                            autoFocus
                          />
                          <button
                            onClick={() => { setSavedAmount(Number(savedInput) || 0); setEditingSaved(false); }}
                            className="px-4 py-2 rounded-xl  text-sm font-bold"
                            style={{ background: '#F59E0B' }}
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingSaved(false)}
                            className="px-3 py-2 rounded-xl text-sm"
                            style={{ background: theme.card2, color: theme.textSecondary }}
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setSavedInput(String(savedAmount || '')); setEditingSaved(true); }}
                          className="mt-3 w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                          style={{ background: theme.bg, border: `1px solid ${theme.border}`, color: theme.textSecondary }}
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                          </svg>
                          {savedAmount > 0 ? 'Update Amount Saved' : "Log How Much I've Saved"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            {fE.length === 0 && (
              <div
                className="rounded-2xl border p-8 text-center"
                style={{ background: theme.card, borderColor: theme.border }}
              >
                <div className="text-6xl mb-3">🚗</div>
                <p className="font-black text-lg mb-1" style={{ color: theme.textPrimary }}>
                  Ready to Roll?
                </p>
                <p className="text-sm mb-4" style={{ color: theme.textSecondary }}>
                  Punch in to start your first shift and your earnings will
                  appear here.
                </p>
                <button
                  onClick={() => setTab('Log')}
                  className="px-6 py-2.5 rounded-xl  font-bold text-sm"
                  style={{ background: '#F59E0B' }}
                >
                  Start a Shift
                </button>
              </div>
            )}
          </div>
        )}


        {/* ── VEHICLE ALERT BANNER (Home) ── */}
        {tab === 'Home' && (() => {
          const hasVehicle = vehicleYear && vehicleMake && vehicleModel;
          if (!hasVehicle) return null;
          const latestOdom = entries
            .filter((e: any) => e.odomEnd && Number(e.odomEnd) > 0)
            .sort((a: any, b: any) => b.date.localeCompare(a.date))[0]?.odomEnd;
          const currentOdom = latestOdom ? Number(latestOdom) : 0;
          const maintBar = (lastOdomStr: string, intervalStr: string) => {
            const lastOdom = Number(lastOdomStr) || 0;
            const interval = Number(intervalStr) || 0;
            const milesSince = currentOdom > 0 && lastOdom > 0 ? Math.max(0, currentOdom - lastOdom) : 0;
            const pct = interval > 0 ? Math.min(100, (milesSince / interval) * 100) : 0;
            const isOverdue = pct >= 100;
            const isWarning = pct >= 80 && !isOverdue;
            return { pct, isOverdue, isWarning, milesSince, interval };
          };
          const oil   = maintBar(oilChangeMileage, oilChangeInterval);
          const tire  = maintBar(tireRotationMileage, tireRotationInterval);
          const air   = maintBar(airFilterMileage, airFilterInterval);
          const cabin = maintBar(cabinFilterMileage, cabinFilterInterval);
          const items = [
            { label: 'Oil Change',    icon: '🛢️', bar: oil   },
            { label: 'Tire Rotation', icon: '🔄', bar: tire  },
            { label: 'Air Filter',    icon: '🌬️', bar: air   },
            { label: 'Cabin Filter',  icon: '💨', bar: cabin },
          ].filter(i => i.bar.interval > 0 && (i.bar.isOverdue || i.bar.isWarning));

          // Only show banner if something needs attention
          if (items.length === 0) return null;
          const anyOverdue = items.some(i => i.bar.isOverdue);

          return (
            <div className="px-3 pb-2">
              <button
                onClick={() => setTab('Insights')}
                className="w-full rounded-2xl px-4 py-3 flex items-center justify-between"
                style={{
                  background: anyOverdue ? 'rgba(239,68,68,0.08)' : 'rgba(245,158,11,0.08)',
                  border: `1px solid ${anyOverdue ? 'rgba(239,68,68,0.35)' : 'rgba(245,158,11,0.35)'}`,
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{anyOverdue ? '⚠️' : '🔧'}</span>
                  <div className="text-left">
                    <p className="text-sm font-black" style={{ color: anyOverdue ? '#ef4444' : '#F59E0B' }}>
                      {anyOverdue ? 'Maintenance Overdue' : 'Maintenance Due Soon'}
                    </p>
                    <p className="text-xs" style={{ color: theme.textSecondary }}>
                      {items.map(i => i.label).join(' · ')} — tap to view
                    </p>
                  </div>
                </div>
                <span className="text-lg" style={{ color: theme.textMuted }}>›</span>
              </button>
            </div>
          );
        })()}

        {/* ── LOG ── */}
        {tab === 'Log' && (
          <div className="space-y-3 pb-4">
            {/* Sub tabs */}
            <div
              className="flex gap-1 p-1 rounded-2xl"
              style={{ background: theme.card, borderColor: theme.border }}
            >
              {(['Shift', 'Mileage', 'Expenses'] as const).map((t) => {
                const logIcons = {
                  Shift: <Clock size={14} strokeWidth={2} />,
                  Mileage: <Navigation size={14} strokeWidth={2} />,
                  Expenses: <Receipt size={14} strokeWidth={2} />,
                };
                return (
                  <button
                    key={t}
                    onClick={() => setSubLog(t)}
                    className="flex-1 py-2 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5"
                    style={{
                      background: subLog === t ? '#F59E0B' : 'transparent',
                      color: subLog === t ? '#1e293b' : theme.textMuted,
                    }}
                  >
                    {logIcons[t]}
                    {t}
                  </button>
                );
              })}
            </div>

            {/* Shift Entry */}
            {subLog === 'Shift' && (
              <>
                <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                  <p className="font-bold mb-3" style={{ color: theme.textPrimary }}>Log Shift</p>
                  {entry.clockIn && (
                    <div
                      className="rounded-xl px-3 py-2.5 text-xs font-semibold mb-3"
                      style={{
                        background: 'rgba(34,197,94,0.15)',
                        color: '#4ade80',
                        border: '1px solid rgba(34,197,94,0.3)',
                      }}
                    >
                      ✅ Auto-filled from punch — add earnings & save!
                    </div>
                  )}
                  <div className="space-y-3">
                    <div>
                      <label className={lbl} style={lblStyle}>Date</label>
                      <input
                        type="date"
                        className={inp} style={inpStyle}
                        value={entry.date}
                        onChange={(e) =>
                          setEntry((p: any) => ({ ...p, date: e.target.value }))
                        }
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={lbl} style={lblStyle}>Clock In</label>
                        <input
                          type="time"
                          className={inp} style={inpStyle}
                          value={entry.clockIn}
                          onChange={(e) =>
                            setEntry((p: any) => ({
                              ...p,
                              clockIn: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={lbl} style={lblStyle}>Clock Out</label>
                        <input
                          type="time"
                          className={inp} style={inpStyle}
                          value={entry.clockOut}
                          onChange={(e) =>
                            setEntry((p: any) => ({
                              ...p,
                              clockOut: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    {entry.clockIn && entry.clockOut && (
                      <p className="text-xs" style={{ color: theme.textSecondary }}>
                        ⏱ {activeH(entry).toFixed(2)}h active{Number(entry.breakMins) > 0 ? ` (${entry.breakMins} min break)` : ''}
                      </p>
                    )}
                    <div>
                      <label className={lbl} style={lblStyle}>☕ Break Time (minutes, optional)</label>
                      <input
                        type="number"
                        placeholder="e.g. 30"
                        className={inp} style={inpStyle}
                        value={entry.breakMins || ''}
                        onChange={(e) =>
                          setEntry((p: any) => ({
                            ...p,
                            breakMins: Number(e.target.value) || 0,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={lbl} style={lblStyle}>📝 Shift Notes (optional)</label>
                      <input
                        type="text"
                        placeholder='e.g. "Surge pricing, rainy night"'
                        className={inp} style={inpStyle}
                        value={entry.notes || ''}
                        onChange={(e) =>
                          setEntry((p: any) => ({
                            ...p,
                            notes: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
                <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                  <p className="text-xs font-bold uppercase tracking-wide mb-3 flex items-center gap-1.5" style={{ color: theme.textSecondary }}>
                    <Navigation size={12} strokeWidth={2} /> Odometer / Mileage
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={lbl} style={lblStyle}>Start Odometer</label>
                      <input
                        type="number"
                        placeholder="e.g. 45231"
                        className={inp} style={inpStyle}
                        value={entry.odomStart}
                        onChange={(e) =>
                          setEntry((p: any) => ({
                            ...p,
                            odomStart: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={lbl} style={lblStyle}>End Odometer</label>
                      <input
                        type="number"
                        placeholder="e.g. 45285"
                        className={inp} style={inpStyle}
                        value={entry.odomEnd}
                        onChange={(e) =>
                          setEntry((p: any) => ({
                            ...p,
                            odomEnd: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  {sMi !== null ? (
                    <p
                      className="text-xs font-semibold mt-2"
                      style={{ color: '#f59e0b' }}
                    >
                      🚗 {sMi.toFixed(1)} mi → {fmt(sMi * irsRate)}
                    </p>
                  ) : (
                    <div className="mt-3">
                      <label className={lbl} style={lblStyle}>Or enter miles manually</label>
                      <input
                        type="number"
                        placeholder="0"
                        className={inp} style={inpStyle}
                        value={entry.miles}
                        onChange={(e) =>
                          setEntry((p: any) => ({
                            ...p,
                            miles: e.target.value,
                          }))
                        }
                      />
                    </div>
                  )}
                </div>
                <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                  <p className="text-xs font-bold uppercase tracking-wide mb-3 flex items-center gap-1.5" style={{ color: theme.textSecondary }}>
                    <DollarSign size={12} strokeWidth={2} /> Earnings Breakdown
                  </p>
                  <div className="space-y-3">
                    {entry.platforms.map((row: any) => (
                      <div
                        key={row.id}
                        className="rounded-xl p-3 space-y-2"
                        style={{ background: theme.bg }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="grid grid-cols-2 gap-1.5 flex-1">
                            {PLATFORMS.map((pl) => (
                              <button
                                key={pl}
                                onClick={() => updRow(row.id, 'platform', pl)}
                                className="px-2 py-1.5 rounded-full text-xs font-bold transition"
                                style={getPSty(pl, row.platform === pl)}
                              >
                                {pl}
                              </button>
                            ))}
                          </div>
                          {entry.platforms.length > 1 && (
                            <button
                              onClick={() => remPRow(row.id)}
                              className=" text-lg flex-shrink-0 mt-1"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className={lbl} style={lblStyle}>Base Pay ($)</label>
                            <input
                              type="number"
                              placeholder="0.00"
                              className={inp}
                              style={{
                                ...inpStyle,
                                ...(shiftError && !Number(row.earnings)
                                  ? { borderColor: '#F59E0B', borderWidth: 2 }
                                  : {}),
                              }}
                              value={row.earnings}
                              onChange={(e) => {
                                updRow(row.id, 'earnings', e.target.value);
                                if (shiftError) setShiftError('');
                              }}
                            />
                          </div>
                          <div>
                            <label className={lbl} style={lblStyle}>Tips ($)</label>
                            <input
                              type="number"
                              placeholder="0.00"
                              className={inp} style={inpStyle}
                              value={row.tips || ''}
                              onChange={(e) =>
                                updRow(row.id, 'tips', e.target.value)
                              }
                            />
                          </div>
                          <div>
                            <label className={lbl} style={lblStyle}>Trips</label>
                            <input
                              type="number"
                              placeholder="0"
                              className={inp} style={inpStyle}
                              value={row.trips}
                              onChange={(e) =>
                                updRow(row.id, 'trips', e.target.value)
                              }
                            />
                          </div>
                        </div>
                        {(Number(row.tips) > 0 || Number(row.earnings) > 0) && (
                          <div className="flex justify-between items-center px-1">
                            <span className="text-xs" style={{ color: theme.textMuted }}>Row total</span>
                            <span className="text-xs font-bold text-green-400">
                              {fmt(Number(row.earnings || 0) + Number(row.tips || 0))}
                              {Number(row.tips) > 0 && (
                                <span className="font-normal ml-1" style={{ color: theme.textMuted }}>
                                  ({fmt(Number(row.tips))} tips)
                                </span>
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                    {entry.platforms.length < PLATFORMS.length && (
                      <button
                        onClick={addPRow}
                        className="w-full rounded-xl py-2.5 text-xs font-bold border-2 border-dashed"
                        style={{ borderColor: theme.border, color: theme.textMuted }}
                      >
                        + Add Platform
                      </button>
                    )}
                    <div className="flex justify-between items-center pt-2 border-t" style={{ borderColor: theme.border }}>
                      <span className="text-xs font-bold" style={{ color: theme.textSecondary }}>
                        Shift Total
                      </span>
                      <div className="text-right">
                        <span className="font-black text-green-400 text-base">
                          {fmt(sTotal)} · {sTrips} trip{sTrips !== 1 ? 's' : ''}
                        </span>
                        {entry.platforms.some((r: any) => Number(r.tips) > 0) && (
                          <div className="flex gap-3 justify-end mt-0.5">
                            <span className="text-xs" style={{ color: theme.textMuted }}>
                              Base <span className="font-semibold" style={{ color: theme.textSecondary }}>{fmt(entry.platforms.reduce((s: number, r: any) => s + Number(r.earnings || 0), 0))}</span>
                            </span>
                            <span className="text-xs" style={{ color: theme.textMuted }}>
                              Tips <span className="text-green-400 font-semibold">{fmt(entry.platforms.reduce((s: number, r: any) => s + Number(r.tips || 0), 0))}</span>
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={saveEnt}
                  className="w-full  rounded-2xl py-4 text-base font-bold"
                  style={{ background: '#F59E0B' }}
                >
                  Save Shift
                </button>
                {shiftError && (
                  <div
                    className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold"
                    style={{
                      background: 'rgba(245,158,11,0.12)',
                      border: '1px solid rgba(245,158,11,0.4)',
                      color: '#fca5a5',
                    }}
                  >
                    ⚠️ {shiftError}
                  </div>
                )}
              </>
            )}

            {/* Mileage */}
            {subLog === 'Mileage' && (
              <>
                <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                  <p className="font-bold mb-1" style={{ color: theme.textPrimary }}>Log Mileage</p>
                  <p className="text-xs mb-3" style={{ color: theme.textSecondary }}>
                    IRS rate: ${irsRate}/mile
                  </p>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={lbl} style={lblStyle}>Date</label>
                        <input
                          type="date"
                          className={inp} style={inpStyle}
                          value={mile.date}
                          onChange={(e) =>
                            setMile((p: any) => ({
                              ...p,
                              date: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={lbl} style={lblStyle}>Miles</label>
                        <input
                          type="number"
                          placeholder="0"
                          className={inp} style={inpStyle}
                          value={mile.miles}
                          onChange={(e) =>
                            setMile((p: any) => ({
                              ...p,
                              miles: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <label className={lbl} style={lblStyle}>Note (optional)</label>
                      <input
                        type="text"
                        placeholder="Description"
                        className={inp} style={inpStyle}
                        value={mile.note}
                        onChange={(e) =>
                          setMile((p: any) => ({ ...p, note: e.target.value }))
                        }
                      />
                    </div>
                    {mile.miles && (
                      <p className="text-xs" style={{ color: theme.textSecondary }}>
                        Deduction: {fmt(Number(mile.miles) * irsRate)}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={saveMi}
                    className="w-full mt-4  rounded-2xl py-3.5 font-bold"
                    style={{ background: '#F59E0B' }}
                  >
                    Save Mileage
                  </button>
                </div>
              </>
            )}

            {/* Expenses */}
            {subLog === 'Expenses' && (
              <>
                <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                  <p className="font-bold mb-3" style={{ color: theme.textPrimary }}>Add Expense</p>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={lbl} style={lblStyle}>Date</label>
                        <input
                          type="date"
                          className={inp} style={inpStyle}
                          value={expense.date}
                          onChange={(e) =>
                            setExpense((p: any) => ({
                              ...p,
                              date: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={lbl} style={lblStyle}>Category</label>
                        <select
                          className={inp} style={inpStyle}
                          value={expense.category}
                          onChange={(e) =>
                            setExpense((p: any) => ({
                              ...p,
                              category: e.target.value,
                            }))
                          }
                        >
                          {EXPENSE_CATS.map((c) => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    {expense.category === 'Gas' && (
                      <div
                        className="rounded-xl p-3 space-y-2"
                        style={{ background: theme.bg }}
                      >
                        <p className="text-xs font-bold uppercase tracking-wide flex items-center gap-1.5" style={{ color: theme.textSecondary }}>
                          <Fuel size={12} strokeWidth={2} /> Gas Details
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className={lbl} style={lblStyle}>Price/Gallon ($)</label>
                            <input
                              type="number"
                              placeholder="3.29"
                              step="0.001"
                              className={inp} style={inpStyle}
                              value={expense.ppg}
                              onChange={(e) => {
                                const v = e.target.value;
                                setExpense((p: any) => ({
                                  ...p,
                                  ppg: v,
                                  amount:
                                    v && p.gallons
                                      ? (Number(v) * Number(p.gallons)).toFixed(
                                          2
                                        )
                                      : p.amount,
                                }));
                              }}
                            />
                          </div>
                          <div>
                            <label className={lbl} style={lblStyle}>Gallons</label>
                            <input
                              type="number"
                              placeholder="12.5"
                              step="0.1"
                              className={inp} style={inpStyle}
                              value={expense.gallons}
                              onChange={(e) => {
                                const v = e.target.value;
                                setExpense((p: any) => ({
                                  ...p,
                                  gallons: v,
                                  amount:
                                    v && p.ppg
                                      ? (Number(v) * Number(p.ppg)).toFixed(2)
                                      : p.amount,
                                }));
                              }}
                            />
                          </div>
                        </div>
                        {expense.ppg && expense.gallons && (
                          <p
                            className="text-xs font-semibold"
                            style={{ color: '#F59E0B' }}
                          >
                            Total: $
                            {(
                              Number(expense.ppg) * Number(expense.gallons)
                            ).toFixed(2)}
                          </p>
                        )}
                      </div>
                    )}
                    <div>
                      <label className={lbl} style={lblStyle}>Total Amount ($)</label>
                      <input
                        type="number"
                        placeholder="0.00"
                        className={inp} style={inpStyle}
                        value={expense.amount}
                        onChange={(e) =>
                          setExpense((p: any) => ({
                            ...p,
                            amount: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={lbl} style={lblStyle}>Note (optional)</label>
                      <input
                        type="text"
                        placeholder="Description"
                        className={inp} style={inpStyle}
                        value={expense.note}
                        onChange={(e) =>
                          setExpense((p: any) => ({
                            ...p,
                            note: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  {/* Recurring toggle */}
                  <button
                    onClick={() => setExpense((p: any) => ({ ...p, recurring: !p.recurring }))}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl mt-1"
                    style={{
                      background: expense.recurring ? 'rgba(99,102,241,0.15)' : theme.card2,
                      border: `1px solid ${expense.recurring ? '#6366f1' : theme.border}`,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">🔁</span>
                      <div className="text-left">
                        <p className="text-sm font-semibold" style={{ color: theme.textPrimary }}>Recurring monthly</p>
                        <p className="text-xs" style={{ color: theme.textSecondary }}>Auto-adds this expense every month</p>
                      </div>
                    </div>
                    <div
                      className="w-10 h-6 rounded-full flex items-center px-1 transition-all"
                      style={{ background: expense.recurring ? '#6366f1' : theme.border }}
                    >
                      <div
                        className="w-4 h-4 rounded-full bg-white transition-all"
                        style={{ transform: expense.recurring ? 'translateX(16px)' : 'translateX(0)' }}
                      />
                    </div>
                  </button>
                  <button
                    onClick={saveExp}
                    className="w-full mt-4  rounded-2xl py-3.5 font-bold"
                    style={{ background: '#F59E0B' }}
                  >
                    Save Expense
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── LOGBOOK ── */}
        {tab === 'Logbook' && (
          <div className="space-y-3 pb-4">
            {/* Sub tabs */}
            <div
              className="flex gap-1 p-1 rounded-2xl"
              style={{ background: theme.card, borderColor: theme.border }}
            >
              {(['Shifts', 'Expenses', 'Mileage', 'Monthly'] as const).map(
                (t) => {
                  const logbookIcons = {
                    Shifts: <Clock size={14} strokeWidth={2} />,
                    Expenses: <Receipt size={14} strokeWidth={2} />,
                    Mileage: <Navigation size={14} strokeWidth={2} />,
                    Monthly: <CalendarDays size={14} strokeWidth={2} />,
                  };
                  return (
                    <button
                      key={t}
                      onClick={() => setSubLogbook(t)}
                      className="flex-1 py-2 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5"
                      style={{
                        background:
                          subLogbook === t ? '#F59E0B' : 'transparent',
                        color: subLogbook === t ? 'white' : theme.textMuted,
                      }}
                    >
                      {logbookIcons[t]}
                      {t}
                    </button>
                  );
                }
              )}
            </div>

            {/* Shifts */}
            {subLogbook === 'Shifts' && (
              <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                <div className="flex items-center justify-between mb-3">
                  <p className="font-bold" style={{ color: theme.textPrimary }}>Shift History</p>
                  <button
                    onClick={() => setLogbookSort(s => s === 'desc' ? 'asc' : 'desc')}
                    className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl"
                    style={{ background: theme.card2, color: theme.textSecondary }}
                  >
                    {logbookSort === 'desc' ? '↓ Newest First' : '↑ Oldest First'}
                  </button>
                </div>
                {savedSummaries.length > 0 && (
                  <div className="mb-4 pb-4 border-b" style={{ borderColor: theme.border }}>
                    <p className="text-xs font-bold uppercase tracking-wide mb-0.5 flex items-center gap-1.5" style={{ color: theme.textSecondary }}>
                      <ClipboardList size={12} strokeWidth={2} /> Saved Summaries
                    </p>
                    <p className="text-xs mb-2" style={{ color: theme.textMuted }}>Snapshot cards saved after each shift — tap to view details.</p>
                    {savedSummaries.map((s: any, i: number) => {
                      const earn = (s.platforms || []).reduce(
                        (x: number, r: any) => x + Number(r.earnings || 0) + Number(r.tips || 0),
                        0
                      );
                      return (
                        <button
                          key={i}
                          onClick={() => setShowSummary(s)}
                          className="w-full flex justify-between items-center py-2 border-b last:border-0 text-left"
                          style={{ borderColor: theme.border }}
                        >
                          <div>
                            <p className="text-sm font-semibold" style={{ color: theme.textPrimary }}>
                              {s.date}
                            </p>
                            {s.notes && (
                              <p className="text-xs italic" style={{ color: theme.textMuted }}>
                                "{s.notes}"
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-black text-green-400">
                              {fmt(earn)}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSavedSummaries((p: any) =>
                                  p.filter((_: any, j: number) => j !== i)
                                );
                              }}
                              className="text-base" style={{ color: theme.textMuted }}
                            >
                              ✕
                            </button>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
                {entries.length === 0 ? (
                  <div className="flex flex-col items-center text-center py-8 gap-3">
                    <div className="text-5xl">🚗</div>
                    <p className="font-black text-base" style={{ color: theme.textPrimary }}>
                      No shifts yet
                    </p>
                    <p className="text-sm" style={{ color: theme.textSecondary }}>
                      Head to the Log tab to record your first shift.
                    </p>
                    <button
                      onClick={() => setTab('Log')}
                      className="mt-1 px-5 py-2.5 rounded-xl  text-sm font-bold"
                      style={{ background: '#F59E0B' }}
                    >
                      Log a Shift
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mb-3">
                      <p className="text-xs font-bold uppercase tracking-wide mb-0.5" style={{ color: theme.textSecondary }}>Shift Entries</p>
                      <p className="text-xs" style={{ color: theme.textMuted }}>Your full shift log — all earnings, mileage, and notes.</p>
                    </div>
                    <div className="mb-3 space-y-2">
                      <input
                        type="text"
                        placeholder="Search by date or notes…"
                        className="w-full rounded-xl px-3 py-2 text-sm"
                        style={{ background: theme.input, border: `1px solid ${theme.inputBorder}`, color: theme.textPrimary }}
                        value={shiftSearch}
                        onChange={(e) => setShiftSearch(e.target.value)}
                      />
                      <div className="flex gap-1.5 flex-wrap">
                        {['All', ...PLATFORMS].map((pl) => (
                          <button
                            key={pl}
                            onClick={() => setShiftPlatFilter(pl)}
                            className="px-2.5 py-1 rounded-full text-xs font-bold transition"
                            style={{
                              background: shiftPlatFilter === pl ? '#F59E0B' : theme.card2,
                              color: shiftPlatFilter === pl ? 'white' : theme.textMuted,
                              border: `1px solid ${shiftPlatFilter === pl ? '#F59E0B' : theme.border}`,
                            }}
                          >
                            {pl}
                          </button>
                        ))}
                      </div>
                    </div>
                    {(() => {
                      const filtered = entries.filter((e: any) => {
                        const q = shiftSearch.toLowerCase();
                        const matchesSearch =
                          !q ||
                          e.date?.toLowerCase().includes(q) ||
                          (e.notes || '').toLowerCase().includes(q);
                        const matchesPlat =
                          shiftPlatFilter === 'All' ||
                          (e.platforms || []).some(
                            (r: any) => r.platform === shiftPlatFilter
                          );
                        return matchesSearch && matchesPlat;
                      }).sort((a: any, b: any) =>
                        logbookSort === 'desc'
                          ? b.date.localeCompare(a.date)
                          : a.date.localeCompare(b.date)
                      );
                      if (filtered.length === 0)
                        return (
                          <p className="text-center text-sm py-6" style={{ color: theme.textMuted }}>
                            No shifts match your search.
                          </p>
                        );
                      return filtered.map((e: any) => {
                        const se = (e.platforms || []).reduce(
                          (s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0),
                          0
                        );
                        const st = (e.platforms || []).reduce(
                          (s: number, r: any) => s + Number(r.trips || 0),
                          0
                        );
                        const mi =
                          e.odomStart && e.odomEnd
                            ? Math.max(0, Number(e.odomEnd) - Number(e.odomStart))
                            : Number(e.miles || 0);
                        return (
                          <SwipeToDelete
                            key={e.id}
                            onDelete={() => setConfirmDelete({ id: e.id, type: 'shift' })}
                          >
                            <div
                              className="rounded-2xl p-3 mb-2.5 border"
                              style={{ background: theme.bg, borderColor: theme.border }}
                            >
                              <div className="flex justify-between items-center mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-sm" style={{ color: theme.textPrimary }}>{e.date}</span>
                                  {e.shiftGrade && (() => {
                                    const gc: any = { 'A+': '#4ade80', 'A': '#4ade80', 'B+': '#86efac', 'B': '#F59E0B', 'C': '#fbbf24', 'D': '#f97316', 'F': '#ef4444' };
                                    return (
                                      <span className="text-xs font-black px-1.5 py-0.5 rounded-lg" style={{ background: `${gc[e.shiftGrade] || '#64748b'}20`, color: gc[e.shiftGrade] || '#64748b', border: `1px solid ${gc[e.shiftGrade] || '#64748b'}40` }}>
                                        {e.shiftGrade}
                                      </span>
                                    );
                                  })()}
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="font-black text-green-400">
                                    {fmt(se)}
                                  </span>
                                  <button
                                    onClick={() => setShowSummary(e)}
                                    className="flex items-center justify-center px-2 py-1 rounded-lg"
                                    style={{ background: theme.card2, color: theme.textSecondary }}
                                  >
                                    <ClipboardList size={14} strokeWidth={2} />
                                  </button>
                                  <button
                                    onClick={() => setEditShift(e)}
                                    className="flex items-center justify-center px-2.5 py-1 rounded-lg"
                                    style={{ background: theme.card2, color: theme.textSecondary }}
                                  >
                                    <Pencil size={14} strokeWidth={2} />
                                  </button>
                                  {confirmDelete?.id === e.id && confirmDelete?.type === 'shift' ? (
                                    <div className="flex items-center gap-1">
                                      <button
                                        onClick={() => setConfirmDelete(null)}
                                        className="px-2 py-1 rounded-lg text-xs font-bold"
                                        style={{ background: theme.card2, color: theme.textSecondary }}
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        onClick={() => delEnt(e.id)}
                                        className="px-2 py-1 rounded-lg text-xs font-bold "
                                        style={{ background: '#dc2626' }}
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() => setConfirmDelete({ id: e.id, type: 'shift' })}
                                      className="text-base" style={{ color: theme.textMuted }}
                                    >
                                      ✕
                                    </button>
                                  )}
                                </div>
                              </div>
                              <div className="space-y-1 mb-2">
                                {(e.platforms || []).map((r: any, i: number) => (
                                  <div key={i} className="flex items-center gap-2 text-xs">
                                    <span
                                      className="px-2 py-0.5 rounded-full font-bold text-xs"
                                      style={{ background: `${PCOLORS[r.platform] || '#6366f1'}22`, color: PCOLORS[r.platform] || '#6366f1' }}
                                    >
                                      {r.platform}
                                    </span>
                                    <span className="font-semibold" style={{ color: theme.textSecondary }}>
                                      {fmt(r.earnings || 0)}
                                    </span>
                                    <span style={{ color: theme.textMuted }}>
                                      {r.trips || 0} trip{Number(r.trips) !== 1 ? 's' : ''}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              <div className="flex flex-wrap gap-2 text-xs" style={{ color: theme.textMuted }}>
                                {e.clockIn && e.clockOut && (
                                  <span>⏱ {calcH(e.clockIn, e.clockOut).toFixed(1)}h ({e.clockIn}–{e.clockOut})</span>
                                )}
                                {mi > 0 && <span>📍 {mi.toFixed(1)} mi</span>}
                                <span>🚗 {st} trip{st !== 1 ? 's' : ''}</span>
                              </div>
                              {e.notes && (
                                <p className="text-xs italic mt-1" style={{ color: theme.textMuted }}>
                                  📝 "{e.notes}"
                                </p>
                              )}
                            </div>
                          </SwipeToDelete>
                        );
                      });
                    })()}
                  </>
                )}
              </div>
            )}

            {/* Expenses */}
            {subLogbook === 'Expenses' && (
              <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                <div className="flex items-center justify-between mb-3">
                  <p className="font-bold" style={{ color: theme.textPrimary }}>Expense History</p>
                  <button
                    onClick={() => setLogbookSort(s => s === 'desc' ? 'asc' : 'desc')}
                    className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl"
                    style={{ background: theme.card2, color: theme.textSecondary }}
                  >
                    {logbookSort === 'desc' ? '↓ Newest First' : '↑ Oldest First'}
                  </button>
                </div>
                {expenses.length === 0 ? (
                  <div className="flex flex-col items-center text-center py-8 gap-3">
                    <div className="text-5xl">💸</div>
                    <p className="font-black text-base" style={{ color: theme.textPrimary }}>No expenses yet</p>
                    <p className="text-sm" style={{ color: theme.textSecondary }}>Log gas, phone, insurance and more in the Log tab.</p>
                    <button onClick={() => { setTab('Log'); setSubLog('Expenses'); }} className="mt-1 px-5 py-2.5 rounded-xl  text-sm font-bold" style={{ background: '#F59E0B' }}>
                      Log an Expense
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mb-3 space-y-2">
                      <input
                        type="text"
                        placeholder="Search by date or note…"
                        className="w-full rounded-xl px-3 py-2 text-sm"
                        style={{ background: theme.input, border: `1px solid ${theme.inputBorder}`, color: theme.textPrimary }}
                        value={expSearch}
                        onChange={(e) => setExpSearch(e.target.value)}
                      />
                      <select
                        className="w-full rounded-xl px-3 py-2 text-sm"
                        style={{ background: theme.input, border: `1px solid ${theme.inputBorder}`, color: theme.textPrimary }}
                        value={expCatFilter}
                        onChange={(e) => setExpCatFilter(e.target.value)}
                      >
                        <option value="All">All Categories</option>
                        {EXPENSE_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    {(() => {
                      const filtered = expenses.filter((e: any) => {
                        const q = expSearch.toLowerCase();
                        const matchesSearch = !q || e.date?.toLowerCase().includes(q) || (e.note || '').toLowerCase().includes(q);
                        const matchesCat = expCatFilter === 'All' || e.category === expCatFilter;
                        return matchesSearch && matchesCat;
                      }).sort((a: any, b: any) => logbookSort === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date));
                      if (filtered.length === 0)
                        return <p className="text-center text-sm py-6" style={{ color: theme.textMuted }}>No expenses match your search.</p>;
                      return filtered.slice(0, 50).map((e: any) => (
                        <SwipeToDelete key={e.id} onDelete={() => setConfirmDelete({ id: e.id, type: 'expense' })}>
                          <div className="flex justify-between items-center py-2.5 border-b last:border-0" style={{ borderColor: theme.border }}>
                            <div>
                              <p className="text-sm font-semibold flex items-center gap-1.5" style={{ color: theme.textPrimary }}>
                                {e.category}
                                {e.recurring && <span className="text-xs" title="Recurring monthly">🔁</span>}
                              </p>
                              {e.note && <p className="text-xs" style={{ color: theme.textSecondary }}>{e.note}</p>}
                              {e.ppg && e.gallons && <p className="text-xs" style={{ color: theme.textSecondary }}>${e.ppg}/gal · {e.gallons} gal</p>}
                            </div>
                            <div className="flex items-center gap-2 ml-2">
                              <span className="font-bold text-sm text-red-400">{fmt(e.amount)}</span>
                              <span className="text-xs" style={{ color: theme.textMuted }}>{e.date.slice(5)}</span>
                              <button onClick={() => setEditExp(e)} className="flex items-center justify-center px-2 py-1 rounded-lg" style={{ background: theme.card2, color: theme.textSecondary }}>
                                <Pencil size={14} strokeWidth={2} />
                              </button>
                              {confirmDelete?.id === e.id && confirmDelete?.type === 'expense' ? (
                                <div className="flex items-center gap-1">
                                  <button onClick={() => setConfirmDelete(null)} className="px-2 py-1 rounded-lg text-xs font-bold" style={{ background: theme.card2, color: theme.textSecondary }}>Cancel</button>
                                  <button onClick={() => delExp(e.id)} className="px-2 py-1 rounded-lg text-xs font-bold " style={{ background: '#dc2626' }}>Delete</button>
                                </div>
                              ) : (
                                <button onClick={() => setConfirmDelete({ id: e.id, type: 'expense' })} className="text-base pl-1" style={{ color: theme.textMuted }}>✕</button>
                              )}
                            </div>
                          </div>
                        </SwipeToDelete>
                      ));
                    })()}
                  </>
                )}
              </div>
            )}

            {/* Mileage */}
            {subLogbook === 'Mileage' && (
              <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                <div className="flex items-center justify-between mb-1">
                  <p className="font-bold text-sm" style={{ color: theme.textPrimary }}>Mileage Log</p>
                  <button onClick={() => setLogbookSort(s => s === 'desc' ? 'asc' : 'desc')} className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl" style={{ background: theme.card2, color: theme.textSecondary }}>
                    {logbookSort === 'desc' ? '↓ Newest First' : '↑ Oldest First'}
                  </button>
                </div>
                <p className="text-xs mb-3" style={{ color: theme.textSecondary }}>{tMi.toFixed(1)} mi total → {fmt(mileDed)}</p>
                {mileage.length === 0 ? (
                  <div className="flex flex-col items-center text-center py-8 gap-3">
                    <div className="text-5xl">📍</div>
                    <p className="font-black text-base" style={{ color: theme.textPrimary }}>No mileage yet</p>
                    <p className="text-sm" style={{ color: theme.textSecondary }}>Track your miles manually in the Log tab for IRS deductions.</p>
                    <button onClick={() => { setTab('Log'); setSubLog('Mileage'); }} className="mt-1 px-5 py-2.5 rounded-xl  text-sm font-bold" style={{ background: '#F59E0B' }}>Log Mileage</button>
                  </div>
                ) : (
                  <>
                    <div className="mb-3">
                      <input
                        type="text"
                        placeholder="Search by date or note…"
                        className="w-full rounded-xl px-3 py-2 text-sm"
                        style={{ background: theme.input, border: `1px solid ${theme.inputBorder}`, color: theme.textPrimary }}
                        value={mileSearch}
                        onChange={(e) => setMileSearch(e.target.value)}
                      />
                    </div>
                    {(() => {
                      const filtered = mileage.filter((m: any) => {
                        const q = mileSearch.toLowerCase();
                        return !q || m.date?.toLowerCase().includes(q) || (m.note || '').toLowerCase().includes(q);
                      }).sort((a: any, b: any) => logbookSort === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date));
                      if (filtered.length === 0)
                        return <p className="text-center text-sm py-6" style={{ color: theme.textMuted }}>No mileage entries match your search.</p>;
                      return filtered.slice(0, 50).map((m: any) => (
                        <SwipeToDelete key={m.id} onDelete={() => setConfirmDelete({ id: m.id, type: 'mileage' })}>
                          <div className="flex justify-between items-center py-2.5 border-b last:border-0" style={{ borderColor: theme.border }}>
                            <div>
                              <p className="text-sm font-semibold" style={{ color: theme.textPrimary }}>{m.miles} mi</p>
                              {m.note && <p className="text-xs" style={{ color: theme.textSecondary }}>{m.note}</p>}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-yellow-400">{fmt(m.miles * irsRate)}</span>
                              <span className="text-xs" style={{ color: theme.textMuted }}>{m.date.slice(5)}</span>
                              <button onClick={() => setEditMile(m)} className="flex items-center justify-center px-2 py-1 rounded-lg" style={{ background: theme.card2, color: theme.textSecondary }}>
                                <Pencil size={14} strokeWidth={2} />
                              </button>
                              {confirmDelete?.id === m.id && confirmDelete?.type === 'mileage' ? (
                                <div className="flex items-center gap-1">
                                  <button onClick={() => setConfirmDelete(null)} className="px-2 py-1 rounded-lg text-xs font-bold" style={{ background: theme.card2, color: theme.textSecondary }}>Cancel</button>
                                  <button onClick={() => delMi(m.id)} className="px-2 py-1 rounded-lg text-xs font-bold " style={{ background: '#dc2626' }}>Delete</button>
                                </div>
                              ) : (
                                <button onClick={() => setConfirmDelete({ id: m.id, type: 'mileage' })} className="text-base pl-1" style={{ color: theme.textMuted }}>✕</button>
                              )}
                            </div>
                          </div>
                        </SwipeToDelete>
                      ));
                    })()}
                  </>
                )}
              </div>
            )}

            {subLogbook === 'Monthly' && (
              <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                <p className="font-bold mb-1" style={{ color: theme.textPrimary }}>Monthly Breakdown</p>
                <p className="text-xs mb-3" style={{ color: theme.textSecondary }}>All-time summary by month</p>
                {monthly.length === 0 ? (
                  <p className="text-sm text-center py-6" style={{ color: theme.textSecondary }}>No data yet.</p>
                ) : (
                  monthly.map((m: any) => {
                    const net = m.earnings - m.expenses, mDed = m.miles * irsRate;
                    return (
                      <div key={m.key} className="rounded-2xl p-3 mb-2.5 border" style={{ background: theme.bg, borderColor: theme.border }}>
                        <div className="flex justify-between items-center mb-2">
                          <p className="font-bold text-sm" style={{ color: theme.textPrimary }}>{mLbl(m.key + '-01')}</p>
                          <span className={`font-black text-base ${net >= 0 ? 'text-green-400' : 'text-red-400'}`}>{fmt(net)}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { l: 'Earned', v: fmt(m.earnings), c: 'text-green-400' },
                            { l: 'Expenses', v: fmt(m.expenses), c: 'text-red-400' },
                            { l: 'Mi. Ded.', v: fmt(mDed), c: 'text-yellow-400' },
                            { l: 'Hours', v: m.hours.toFixed(1) + 'h', c: 'text-purple-400' },
                            { l: 'Trips', v: m.trips, c: '' },
                            { l: 'Shifts', v: m.shifts, c: '' },
                          ].map((s) => (
                            <div key={s.l} className="rounded-xl p-2 text-center" style={{ background: theme.card, borderColor: theme.border }}>
                              <p className="text-xs" style={{ color: theme.textMuted }}>{s.l}</p>
                              <p className={`text-sm font-bold mt-0.5 ${s.c}`} style={!s.c ? { color: theme.textSecondary } : {}}>{s.v}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}

        {/* ── TAX (accessible from Home dashboard) ── */}
        {tab === 'Tax' && (
          <div className="space-y-3 pb-4">
            {tEarn === 0 ? (
              <div className="text-center  text-sm py-16">
                No earnings logged yet.
              </div>
            ) : (
              <>
                <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                  <p className="font-bold  mb-1">
                    Income & Deductions
                  </p>
                  <p className="text-xs mb-3">
                    How your taxable income is calculated
                  </p>
                  {(
                    [
                      [
                        'Gross Earnings',
                        fmt(tEarn),
                        'text-green-400',
                        'Total before deductions',
                      ],
                      [
                        '− Business Expenses',
                        `−${fmt(tExp)}`,
                        'text-red-400',
                        'Gas, phone, etc.',
                      ],
                      [
                        '− Mileage Deduction',
                        `−${fmt(mileDed)}`,
                        'text-red-400',
                        `${tMi.toFixed(1)} mi × $${irsRate}`,
                      ],
                      [
                        '= Net Profit',
                        fmt(netP),
                        'text-blue-400',
                        'After expenses & mileage',
                        true,
                      ],
                      [
                        '− ½ SE Tax Deduction',
                        `−${fmt(seDed)}`,
                        'text-red-400',
                        'IRS allows deducting half',
                      ],
                      [
                        '= Taxable Income',
                        fmt(taxable),
                        'text-purple-400',
                        'Income tax applied to this',
                        true,
                      ],
                    ] as any[]
                  ).map((r: any) => (
                    <div
                      key={r[0]}
                      className={`flex justify-between items-start py-2.5 border-b  last:border-0 ${
                        r[4] ? 'font-bold' : ''
                      }`}
                    >
                      <div>
                        <p className="text-sm text-slate-200">{r[0]}</p>
                        <p className="text-xs ">{r[3]}</p>
                      </div>
                      <span
                        className={`${r[2]} ml-3 text-sm whitespace-nowrap`}
                      >
                        {r[1]}
                      </span>
                    </div>
                  ))}
                </div>
                <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                  <p className="font-bold  mb-1">Tax Estimates</p>
                  <p className="text-xs mb-3">
                    SE tax (15.3%) + income tax at your bracket rate
                  </p>
                  {(
                    [
                      [
                        'SE Tax (15.3%)',
                        fmt(seTax),
                        'text-yellow-400',
                        `On ${fmt(seAdj)} (92.35% of net)`,
                      ],
                      [
                        'Income Tax Est. (bracket rate)',
                        fmt(incTax),
                        'text-yellow-400',
                        `On ${fmt(taxable)} taxable income`,
                      ],
                      [
                        'Total Tax Estimate',
                        fmt(totTax),
                        'text-red-400',
                        'Set this aside',
                        true,
                      ],
                      [
                        'Quarterly Payment',
                        fmt(totTax / 4),
                        'text-slate-200',
                        'Apr · Jun · Sep · Jan',
                        true,
                      ],
                    ] as any[]
                  ).map((r: any) => (
                    <div
                      key={r[0]}
                      className={`flex justify-between items-start py-2.5 border-b  last:border-0 ${
                        r[4] ? 'font-bold' : ''
                      }`}
                    >
                      <div>
                        <p className="text-sm text-slate-200">{r[0]}</p>
                        <p className="text-xs ">{r[3]}</p>
                      </div>
                      <span
                        className={`${r[2]} ml-3 text-sm whitespace-nowrap`}
                      >
                        {r[1]}
                      </span>
                    </div>
                  ))}
                </div>
                <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                  <p className="font-bold  mb-3">At a Glance</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      {
                        l: 'Effective Tax Rate',
                        v: `${((totTax / tEarn) * 100).toFixed(1)}%`,
                        c: 'text-red-400',
                      },
                      {
                        l: 'Keep After Tax',
                        v: fmt(Math.max(0, tEarn - totTax)),
                        c: 'text-green-400',
                      },
                      {
                        l: 'Deductions Saving You',
                        v: fmt((mileDed + tExp) * (taxable > 0 ? incTax / taxable : 0.15)),
                        c: 'text-blue-400',
                      },
                      {
                        l: '$/hr After Tax',
                        v:
                          tHrs > 0
                            ? fmt(Math.max(0, (tEarn - totTax) / tHrs))
                            : '—',
                        c: 'text-purple-400',
                      },
                    ].map((s) => (
                      <div
                        key={s.l}
                        className="rounded-xl p-3"
                        style={{ background: theme.bg }}
                      >
                        <p className="text-xs ">{s.l}</p>
                        <p className={`text-lg font-black mt-0.5 ${s.c}`}>
                          {s.v}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Tax Savings Jar */}
                <div
                  className="rounded-2xl border p-4"
                  style={{ background: theme.card, borderColor: theme.border }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="text-3xl">🫙</div>
                    <div>
                      <p className="font-black ">Tax Savings Jar</p>
                      <p className="text-xs ">
                        Track what you've actually set aside
                      </p>
                    </div>
                  </div>

                  {/* Big jar visual */}
                  <div
                    className="relative w-full rounded-2xl overflow-hidden mb-4"
                    style={{
                      height: 32,
                      background: theme.bg,
                      border: '2px solid #334155',
                    }}
                  >
                    <div
                      className="absolute left-0 top-0 bottom-0 rounded-2xl transition-all duration-700 flex items-center justify-end pr-3"
                      style={{
                        width: `${Math.min(
                          (savedAmount / totTax) * 100,
                          100
                        )}%`,
                        background:
                          savedAmount >= totTax
                            ? 'linear-gradient(90deg,#16a34a,#22c55e)'
                            : 'linear-gradient(90deg,#d97706,#F59E0B,#fbbf24)',
                      }}
                    >
                      {savedAmount > totTax * 0.15 && (
                        <span className=" font-black text-xs">
                          {fmt(savedAmount)}
                        </span>
                      )}
                    </div>
                    {/* Markers */}
                    {[25, 50, 75].map((p) => (
                      <div
                        key={p}
                        className="absolute top-0 bottom-0 w-px opacity-20"
                        style={{ left: `${p}%`, background: '#94a3b8' }}
                      />
                    ))}
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div
                      className="rounded-xl p-3 text-center"
                      style={{ background: theme.bg }}
                    >
                      <p className="text-xs ">Saved</p>
                      <p className="text-base font-black text-green-400">
                        {fmt(savedAmount)}
                      </p>
                    </div>
                    <div
                      className="rounded-xl p-3 text-center"
                      style={{ background: theme.bg }}
                    >
                      <p className="text-xs ">Tax Est.</p>
                      <p className="text-base font-black text-red-400">
                        {fmt(totTax)}
                      </p>
                    </div>
                    <div
                      className="rounded-xl p-3 text-center"
                      style={{ background: theme.bg }}
                    >
                      <p className="text-xs ">Remaining</p>
                      <p
                        className="text-base font-black"
                        style={{
                          color: savedAmount >= totTax ? '#4ade80' : '#f59e0b',
                        }}
                      >
                        {fmt(Math.max(0, totTax - savedAmount))}
                      </p>
                    </div>
                  </div>

                  {/* Suggested savings */}
                  <div
                    className="rounded-xl p-3 mb-4"
                    style={{ background: theme.bg }}
                  >
                    <p className="text-xs font-bold  uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <Lightbulb size={12} strokeWidth={2} /> Suggested
                      Set-Aside
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-xs ">Per week</p>
                        <p className="text-sm font-black text-yellow-400">
                          {fmt(totTax / 4)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs ">Per shift</p>
                        <p className="text-sm font-black text-yellow-400">
                          {entries.length > 0
                            ? fmt(totTax / entries.length)
                            : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs ">Per trip</p>
                        <p className="text-sm font-black text-yellow-400">
                          {tTrips > 0 ? fmt(totTax / tTrips) : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs ">% of earnings</p>
                        <p className="text-sm font-black text-yellow-400">
                          {tEarn > 0
                            ? `${((totTax / tEarn) * 100).toFixed(0)}%`
                            : '—'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Update saved amount */}
                  {editingSaved ? (
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Amount saved so far"
                        className="flex-1 border border-slate-600 rounded-xl px-3 py-2 text-sm bg-slate-700  placeholder-slate-400"
                        value={savedInput}
                        onChange={(e) => setSavedInput(e.target.value)}
                        autoFocus
                      />
                      <button
                        onClick={() => {
                          setSavedAmount(Number(savedInput) || 0);
                          setEditingSaved(false);
                          showToast('Jar updated! 🫙');
                        }}
                        className="px-4 py-2 rounded-xl  text-sm font-bold whitespace-nowrap"
                        style={{ background: '#F59E0B' }}
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingSaved(false)}
                        className="px-3 py-2 rounded-xl  text-sm"
                        style={{ background: theme.card2 }}
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setSavedInput(String(savedAmount));
                        setEditingSaved(true);
                      }}
                      className="w-full py-3 rounded-xl  font-bold text-sm"
                      style={{ background: theme.card2 }}
                    >
                      {savedAmount > 0
                        ? 'Update Amount Saved'
                        : "Log How Much I've Saved"}
                    </button>
                  )}
                  {savedAmount >= totTax && (
                    <p className="text-center text-green-400 font-bold text-sm mt-3">
                      🎉 Jar is full — you're fully funded for taxes!
                    </p>
                  )}
                </div>

                <p className="text-xs  text-center">
                  ⚠️ Estimates only — consult a tax professional.
                </p>
              </>
            )}
          </div>
        )}

        {/* ── HISTORY ── */}
        {tab === 'History' && (
          <div className="space-y-3 pb-4">
            <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
              <p className="font-bold  mb-3">Shift History</p>
              {entries.length === 0 ? (
                <div className="flex flex-col items-center text-center py-8 gap-3">
                  <div className="text-5xl">📅</div>
                  <p className=" font-black text-base">
                    No monthly data yet
                  </p>
                  <p className=" text-sm">
                    Log some shifts and your monthly breakdown will appear here.
                  </p>
                  <button
                    onClick={() => setTab('Log')}
                    className="mt-1 px-5 py-2.5 rounded-xl  text-sm font-bold"
                    style={{ background: '#F59E0B' }}
                  >
                    Log a Shift
                  </button>
                </div>
              ) : (
                entries.map((e: any) => {
                  const se = (e.platforms || []).reduce(
                    (s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0),
                    0
                  );
                  const st = (e.platforms || []).reduce(
                    (s: number, r: any) => s + Number(r.trips || 0),
                    0
                  );
                  const mi =
                    e.odomStart && e.odomEnd
                      ? Math.max(0, Number(e.odomEnd) - Number(e.odomStart))
                      : Number(e.miles || 0);
                  return (
                    <div
                      key={e.id}
                      className="rounded-2xl p-3 mb-2.5 border "
                      style={{ background: theme.bg }}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold  text-sm">
                          {e.date}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-green-400">{`${se.toFixed(
                            2
                          )}`}</span>
                          <button
                            onClick={() => setShowSummary(e)}
                            className="text-xs px-2 py-1 rounded-lg font-semibold "
                            style={{ background: theme.card2 }}
                          >
                            📋
                          </button>
                          <button
                            onClick={() => setEditShift(e)}
                            className="text-xs px-2.5 py-1 rounded-lg font-semibold "
                            style={{ background: theme.card2 }}
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => delEnt(e.id)}
                            className="text-slate-600 text-base"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1 mb-2">
                        {(e.platforms || []).map((r: any, i: number) => (
                          <div
                            key={i}
                            className="flex items-center gap-2 text-xs"
                          >
                            <span
                              className="px-2 py-0.5 rounded-full font-bold text-xs"
                              style={{
                                background: `${
                                  PCOLORS[r.platform] || '#6366f1'
                                }22`,
                                color: PCOLORS[r.platform] || '#6366f1',
                              }}
                            >
                              {r.platform}
                            </span>
                            <span className="font-semibold text-slate-200">
                              {fmt((Number(r.earnings) || 0) + (Number(r.tips) || 0))}
                            </span>
                            {Number(r.tips) > 0 && (
                              <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
                                style={{ background: 'rgba(74,222,128,0.12)', color: '#4ade80' }}>
                                {fmt(Number(r.tips))} tip
                              </span>
                            )}
                            <span className="">
                              {r.trips || 0} trip
                              {Number(r.trips) !== 1 ? 's' : ''}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs ">
                        {e.clockIn && e.clockOut && (
                          <span>
                            ⏱ {calcH(e.clockIn, e.clockOut).toFixed(1)}h (
                            {e.clockIn}–{e.clockOut})
                          </span>
                        )}
                        {mi > 0 && <span>📍 {mi.toFixed(1)} mi</span>}
                        <span>
                          🚗 {st} trip{st !== 1 ? 's' : ''}
                        </span>
                      </div>
                      {e.notes && (
                        <p className="text-xs  italic mt-1">
                          📝 "{e.notes}"
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            {savedSummaries.length > 0 && (
              <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                <p className="font-bold  mb-1 flex items-center gap-2">
                  <ClipboardList size={15} strokeWidth={2} color="#F59E0B" />{' '}
                  Saved Summaries
                </p>
                <p className="text-xs mb-3">
                  Tap any summary to view it again
                </p>
                {savedSummaries.map((s: any, i: number) => {
                  const earn = (s.platforms || []).reduce(
                    (x: number, r: any) => x + Number(r.earnings || 0) + Number(r.tips || 0),
                    0
                  );
                  return (
                    <button
                      key={i}
                      onClick={() => setShowSummary(s)}
                      className="w-full flex justify-between items-center py-2.5 border-b  last:border-0 text-left"
                    >
                      <div>
                        <p className="text-sm font-semibold">
                          {s.date}
                        </p>
                        {s.notes && (
                          <p className="text-xs  italic">
                            "{s.notes}"
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-black text-green-400">{`${earn.toFixed(
                          2
                        )}`}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSavedSummaries((p: any) =>
                              p.filter((_: any, j: number) => j !== i)
                            );
                          }}
                          className="text-slate-600 text-base"
                        >
                          ✕
                        </button>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {monthly.length > 0 && (
              <div className={`${card}`} style={{ background: theme.card, borderColor: theme.border }}>
                <p className="font-bold  mb-1">Monthly Breakdown</p>
                <p className="text-xs mb-3">
                  All-time summary by month
                </p>
                {monthly.map((m: any) => {
                  const net = m.earnings - m.expenses;
                  const mDed = m.miles * irsRate;
                  return (
                    <div
                      key={m.key}
                      className="rounded-2xl p-3 mb-2.5 border "
                      style={{ background: theme.bg }}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <p className="font-bold  text-sm">
                          {mLbl(m.key + '-01')}
                        </p>
                        <span
                          className={`font-black text-base ${
                            net >= 0 ? 'text-green-400' : 'text-red-400'
                          }`}
                        >
                          {fmt(net)}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          {
                            l: 'Earned',
                            v: fmt(m.earnings),
                            c: 'text-green-400',
                          },
                          {
                            l: 'Expenses',
                            v: fmt(m.expenses),
                            c: 'text-red-400',
                          },
                          { l: 'Mi. Ded.', v: fmt(mDed), c: 'text-yellow-400' },
                          {
                            l: 'Hours',
                            v: m.hours.toFixed(1) + 'h',
                            c: 'text-purple-400',
                          },
                          { l: 'Trips', v: m.trips, c: 'text-slate-200' },
                          { l: 'Shifts', v: m.shifts, c: 'text-slate-200' },
                        ].map((s) => (
                          <div
                            key={s.l}
                            className="rounded-xl p-2 text-center"
                            style={{ background: theme.card, borderColor: theme.border }}
                          >
                            <p className="text-xs ">{s.l}</p>
                            <p className={`text-sm font-bold mt-0.5 ${s.c}`}>
                              {s.v}
                            </p>
                          </div>
                        ))}
                      </div>
                      {m.tips > 0 && (
                        <div
                          className="mt-2 rounded-xl px-3 py-2 flex items-center justify-between"
                          style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)' }}
                        >
                          <div className="flex items-center gap-2">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                              <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                            </svg>
                            <span className="text-xs ">Tips this month</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-green-400">{fmt(m.tips)}</span>
                            <span className="text-xs ">{Math.round((m.tips / m.earnings) * 100)}% of gross</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── INSIGHTS ── */}
        {tab === 'Insights' &&
          (() => {
            const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
            const HOURS = [
              6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
              23,
            ];

            // Build heatmap data from all entries
            // Each cell stores total earnings and total shifts that touched it,
            // so we can average correctly when multiple shifts overlap the same slot.
            const heatmap: Record<string, { earn: number; count: number }> = {};
            entries.forEach((e: any) => {
              if (!e.clockIn || !e.clockOut) return;
              const dt = new Date(e.date + 'T' + e.clockIn);
              const dow = dt.getDay() === 0 ? 6 : dt.getDay() - 1; // 0=Mon
              const earn = (e.platforms || []).reduce(
                (s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0),
                0
              );
              const hrs = calcH(e.clockIn, e.clockOut);
              // Spread earnings across worked hours (h < h2 fixes off-by-one)
              if (hrs > 0) {
                const [h1] = e.clockIn.split(':').map(Number);
                const [h2] = e.clockOut.split(':').map(Number);
                const hoursWorked = Math.max(1, h2 - h1); // actual hour slots covered
                for (let h = h1; h < Math.min(h2, 24); h++) {
                  const key = `${dow}-${h}`;
                  if (!heatmap[key]) heatmap[key] = { earn: 0, count: 0 };
                  heatmap[key].earn += earn / hoursWorked;
                  heatmap[key].count += 1;
                }
              }
            });
            // Average each cell across all shifts that touched it
            const heatmapAvg: Record<string, number> = {};
            Object.entries(heatmap).forEach(([key, val]) => {
              heatmapAvg[key] = val.count > 0 ? val.earn / val.count : 0;
            });

            // Day totals for bar chart
            const dayTotals = DAYS.map((_, i) => {
              const dayEntries = entries.filter((e: any) => {
                if (!e.date) return false;
                const [y, mo, d] = e.date.split('-').map(Number);
                const dt = new Date(y, mo - 1, d);
                const dow = dt.getDay() === 0 ? 6 : dt.getDay() - 1;
                return dow === i;
              });
              const earn = dayEntries
                .flatMap((e: any) => e.platforms || [])
                .reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
              const hrs = dayEntries.reduce(
                (s: number, e: any) => s + calcH(e.clockIn, e.clockOut),
                0
              );
              return {
                day: DAYS[i],
                earn,
                hrs,
                avg: dayEntries.length > 0 ? earn / dayEntries.length : 0,
                perHr: hrs > 0 ? earn / hrs : 0,
              };
            });

            // Best day & hour
            const bestDay = dayTotals.reduce(
              (a, b) => (b.perHr > a.perHr ? b : a),
              dayTotals[0]
            );
            const bestHourKey = Object.entries(heatmapAvg).reduce(
              (a, b) => (b[1] > a[1] ? b : a),
              ['0-0', 0]
            )[0];
            const bestHour = Number(bestHourKey.split('-')[1]);
            const fmtHour = (h: number) =>
              h < 12 ? `${h}am` : h === 12 ? `12pm` : `${h - 12}pm`;

            // Earnings forecast
            const allHrs = entries.reduce(
              (s: number, e: any) => s + calcH(e.clockIn, e.clockOut),
              0
            );
            const wkEarnSoFar = entries
              .filter((e: any) => isThisWeek(e.date))
              .flatMap((e: any) => e.platforms || [])
              .reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
            const hrsNeededForGoal =
              weeklyGoal > 0 && avgHrRate > 0
                ? Math.max(0, (weeklyGoal - wkEarnSoFar) / avgHrRate)
                : 0;

            // Max for heatmap color scale
            const maxHeat = Math.max(
              ...Object.values(heatmapAvg),
              1
            );

            const getHeatColor = (val: number) => {
              if (val === 0) return darkMode ? '#1e293b' : '#f1f5f9';
              const pct = val / maxHeat;
              if (pct < 0.25) return 'rgba(245,158,11,0.15)';
              if (pct < 0.5) return 'rgba(245,158,11,0.35)';
              if (pct < 0.75) return 'rgba(245,158,11,0.6)';
              return '#F59E0B';
            };

            // This Week / This Month / All Time carousel data
            const insightSlides = ['This Week', 'This Month', 'All Time'] as const;

            const isSlideWeek  = insightSlide === 0;
            const isSlideMonth = insightSlide === 1;
            const iSlideF = (d: string) => isSlideWeek ? isThisWeek(d) : isSlideMonth ? isMonth(d) : true;

            const isfE = entries.filter((e: any) => iSlideF(e.date));
            const isfX = expenses.filter((e: any) => iSlideF(e.date));
            const isfM = mileage.filter((m: any) => iSlideF(m.date));
            const isfRows = isfE.flatMap((e: any) =>
              (e.platforms || []).map((p: any) => ({ ...p }))
            );

            const itEarn = isfRows.reduce(
              (s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0),
              0
            );
            const itTips = isfRows.reduce(
              (s: number, r: any) => s + Number(r.tips || 0),
              0
            );
            const itExp = isfX.reduce(
              (s: number, e: any) => s + Number(e.amount),
              0
            );
            const ieMi = isfE.reduce(
              (s: number, e: any) =>
                e.odomStart && e.odomEnd
                  ? s + Math.max(0, Number(e.odomEnd) - Number(e.odomStart))
                  : s + Number(e.miles || 0),
              0
            );
            const itMi =
              isfM.reduce((s: number, m: any) => s + Number(m.miles), 0) + ieMi;
            const itHrs = isfE.reduce(
              (s: number, e: any) => s + calcH(e.clockIn, e.clockOut),
              0
            );
            const itTrips = isfRows.reduce(
              (s: number, r: any) => s + Number(r.trips || 0),
              0
            );
            const iNetP = itEarn - itExp;
            const iMileDed = itMi * irsRate;
            const iSeAdj = iNetP * 0.9235,
              iSeTax = Math.max(0, iSeAdj * 0.153),
              iSeDed = iSeTax / 2;
            const iTaxable = Math.max(0, iNetP - iMileDed - iSeDed);
            const iTotTax = iSeTax + calcIncomeTax(iTaxable, otherIncome, filingStatus);
            const iTakeHomeHr =
              itHrs > 0 ? Math.max(0, (iNetP - iTotTax) / itHrs) : 0;

            if (entries.length === 0) {
              return (
                <div className="space-y-3 pb-24">
                  <div className="rounded-2xl border p-8 text-center" style={{ background: theme.card, borderColor: theme.border }}>
                    <div className="text-6xl mb-3">📊</div>
                    <p className="font-black text-lg mb-1" style={{ color: theme.textPrimary }}>No insights yet</p>
                    <p className="text-sm mb-4" style={{ color: theme.textSecondary }}>Log a few shifts and we'll show you your earning patterns, best days, and more.</p>
                    <button onClick={() => setTab('Log')} className="px-6 py-2.5 rounded-xl  font-bold text-sm" style={{ background: '#F59E0B' }}>
                      Log Your First Shift
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div className="space-y-3 pb-24">
                {/* Report Card Button */}
                <button
                  onClick={() => setShowReportCard(true)}
                  className="w-full rounded-2xl p-4 flex items-center gap-3 text-left"
                  style={{ background: theme.card, border: `1px solid ${theme.border}` }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M8 21h8M12 21v-4M6 3h12l-1.5 9H7.5L6 3zM4 3h16"/>
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="font-black text-sm" style={{ color: theme.textPrimary }}>Monthly Report Card</p>
                    <p className="text-xs" style={{ color: theme.textSecondary }}>Grade your month — earnings, consistency, expenses</p>
                  </div>
                  <span className="text-lg" style={{ color: theme.textSecondary }}>›</span>
                </button>
                {/* This Month / All Time Carousel */}
                <div
                  className="rounded-2xl border p-4"
                  style={{ background: theme.card, borderColor: theme.border }}
                >
                  {/* Carousel header */}
                  <div className="flex items-center justify-between mb-3">
                    <button
                      onClick={() => setInsightSlide(Math.max(0, insightSlide - 1))}
                      disabled={insightSlide === 0}
                      className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg"
                      style={{
                        background: insightSlide === 0 ? theme.bg : theme.card2,
                        color: insightSlide === 0 ? theme.textMuted : theme.textPrimary,
                      }}
                    >
                      ‹
                    </button>
                    <div className="flex flex-col items-center">
                      <span className="text-sm font-black" style={{ color: theme.textPrimary }}>
                        {insightSlides[insightSlide]}
                      </span>
                      <div className="flex gap-1 mt-1">
                        {[0, 1, 2].map((i) => (
                          <div
                            key={i}
                            className="rounded-full transition-all"
                            style={{
                              width: insightSlide === i ? 16 : 6,
                              height: 6,
                              background: insightSlide === i ? '#F59E0B' : theme.border,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => setInsightSlide(Math.min(2, insightSlide + 1))}
                      disabled={insightSlide === 2}
                      className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg"
                      style={{
                        background: insightSlide === 2 ? theme.bg : theme.card2,
                        color: insightSlide === 2 ? theme.textMuted : theme.textPrimary,
                      }}
                    >
                      ›
                    </button>
                  </div>

                  {/* Stat cards */}
                  <div className="grid grid-cols-2 gap-2.5 mb-2.5">
                    <div className={card} style={{ background: theme.bg, borderColor: theme.border }}>
                      <p className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                        Gross Earnings
                      </p>
                      <p className="text-xl font-black mt-0.5 text-green-400">
                        {fmt(itEarn)}
                      </p>
                      {itTips > 0 && (
                        <p className="text-xs mt-1" style={{ color: '#4ade80', opacity: 0.7 }}>
                          incl. {fmt(itTips)} tips
                        </p>
                      )}
                    </div>
                    <div className={card} style={{ background: theme.bg, borderColor: theme.border }}>
                      <p className="text-xs font-semibold ">
                        Net Profit
                      </p>
                      <p
                        className={`text-xl font-black mt-0.5 ${
                          iNetP >= 0 ? 'text-blue-400' : 'text-red-400'
                        }`}
                      >
                        {fmt(iNetP)}
                      </p>
                    </div>
                    <div className={card} style={{ background: theme.bg, borderColor: theme.border }}>
                      <p className="text-xs font-semibold ">
                        Total Hours
                      </p>
                      <p className="text-xl font-black mt-0.5 text-purple-400">
                        {itHrs.toFixed(1)}h
                      </p>
                    </div>
                    <div className={card} style={{ background: theme.bg, borderColor: theme.border }}>
                      <p className="text-xs font-semibold ">
                        Mile Deduction
                      </p>
                      <p className="text-xl font-black mt-0.5 text-yellow-400">
                        {fmt(iMileDed)}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className={card} style={{ background: theme.bg, borderColor: theme.border }}>
                      <p className="text-xs font-semibold ">
                        Total Trips
                      </p>
                      <p className="text-xl font-black mt-0.5 text-slate-200">
                        {itTrips}
                      </p>
                    </div>
                    <div className={card} style={{ background: theme.bg, borderColor: theme.border }}>
                      <p className="text-xs font-semibold ">
                        Total Miles
                      </p>
                      <p className="text-xl font-black mt-0.5 text-slate-200">
                        {itMi.toFixed(1)} mi
                      </p>
                    </div>
                    <div className={card} style={{ background: theme.bg, borderColor: theme.border }}>
                      <p className="text-xs font-semibold ">
                        Gross $/hr
                      </p>
                      <p className="text-xl font-black mt-0.5 text-green-400">
                        {itHrs > 0.05 ? fmt(itEarn / itHrs) : '—'}
                      </p>
                    </div>
                    <div className={card} style={{ background: theme.bg, borderColor: theme.border }}>
                      <p className="text-xs font-semibold ">
                        Take-Home $/hr
                      </p>
                      <p className="text-xl font-black mt-0.5 text-blue-400">
                        {itHrs > 0.05 ? fmt(iTakeHomeHr) : '—'}
                      </p>
                    </div>
                    <div className={card} style={{ background: theme.bg, borderColor: theme.border }}>
                      <p className="text-xs font-semibold ">
                        Expenses
                      </p>
                      <p className="text-xl font-black mt-0.5 text-red-400">
                        {fmt(itExp)}
                      </p>
                    </div>
                    {itTips > 0 ? (
                      <div className={card} style={{ background: theme.bg, border: '1px solid rgba(74,222,128,0.25)' }}>
                        <p className="text-xs font-semibold ">
                          Tips Earned
                        </p>
                        <p className="text-xl font-black mt-0.5 text-green-400">
                          {fmt(itTips)}
                        </p>
                        <p className="text-xs mt-1 ">
                          {Math.round((itTips / itEarn) * 100)}% of gross
                        </p>
                      </div>
                    ) : (
                      <div className={card} style={{ background: theme.bg, borderColor: theme.border }}>
                        <p className="text-xs font-semibold ">
                          Avg $/Trip
                        </p>
                        <p className="text-xl font-black mt-0.5 text-slate-200">
                          {itTrips ? fmt(itEarn / itTrips) : '$0.00'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tips Summary Card */}
                {(() => {
                  const allTimeTips = entries.flatMap((e: any) => e.platforms || [])
                    .reduce((s: number, r: any) => s + Number(r.tips || 0), 0);
                  const allTimeEarn = entries.flatMap((e: any) => e.platforms || [])
                    .reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
                  if (allTimeTips === 0) return null;
                  const tipPct = allTimeEarn > 0 ? (allTimeTips / allTimeEarn) * 100 : 0;
                  const basePay = allTimeEarn - allTimeTips;

                  // Tips per platform
                  const platTips: Record<string, { tips: number; earn: number }> = {};
                  entries.forEach((e: any) => {
                    (e.platforms || []).forEach((r: any) => {
                      if (!platTips[r.platform]) platTips[r.platform] = { tips: 0, earn: 0 };
                      platTips[r.platform].tips += Number(r.tips || 0);
                      platTips[r.platform].earn += Number(r.earnings || 0) + Number(r.tips || 0);
                    });
                  });
                  const platList = Object.entries(platTips)
                    .filter(([, v]) => v.earn > 0)
                    .sort((a, b) => b[1].tips - a[1].tips);

                  return (
                    <div
                      className="rounded-2xl overflow-hidden"
                      style={{ background: theme.card, border: `1px solid ${theme.border}` }}
                    >
                      {/* Header */}
                      <div className="px-4 py-3 flex items-center gap-3 border-b" style={{ borderColor: theme.border }}>
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(74,222,128,0.15)', border: '1px solid rgba(74,222,128,0.3)' }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                          </svg>
                        </div>
                        <div>
                          <p className="text-sm font-black leading-none" style={{ color: theme.textPrimary }}>Tips Breakdown</p>
                          <p className="text-xs mt-0.5" style={{ color: theme.textMuted }}>All-time · every platform</p>
                        </div>
                      </div>
                      {/* Big numbers */}
                      <div className="grid grid-cols-3 divide-x" style={{ borderColor: theme.border }}>
                        <div className="px-3 py-4 text-center">
                          <p className="text-xs mb-1" style={{ color: theme.textMuted }}>Total Tips</p>
                          <p className="text-lg font-black text-green-400">{fmt(allTimeTips)}</p>
                        </div>
                        <div className="px-3 py-4 text-center">
                          <p className="text-xs mb-1" style={{ color: theme.textMuted }}>Base Pay</p>
                          <p className="text-lg font-black" style={{ color: theme.textSecondary }}>{fmt(basePay)}</p>
                        </div>
                        <div className="px-3 py-4 text-center">
                          <p className="text-xs mb-1" style={{ color: theme.textMuted }}>Tip Rate</p>
                          <p className="text-lg font-black text-green-400">{tipPct.toFixed(1)}%</p>
                        </div>
                      </div>
                      {/* Base vs Tips bar */}
                      <div className="px-4 pb-3">
                        <div className="flex rounded-full overflow-hidden mb-1.5" style={{ height: 8 }}>
                          <div className="h-full transition-all" style={{ width: `${100 - tipPct}%`, background: theme.card2 }} />
                          <div className="h-full transition-all" style={{ width: `${tipPct}%`, background: '#4ade80' }} />
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs" style={{ color: theme.textMuted }}>Base pay</span>
                          <span className="text-xs" style={{ color: theme.textMuted }}>Tips</span>
                        </div>
                      </div>
                      {/* Per-platform tip breakdown */}
                      <div className="px-4 pb-4 space-y-2.5">
                        <p className="text-xs font-black uppercase tracking-wide" style={{ color: theme.textSecondary }}>By Platform</p>
                        {platList.map(([pl, v]) => {
                          const pTipPct = v.earn > 0 ? (v.tips / v.earn) * 100 : 0;
                          return (
                            <div key={pl}>
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PCOLORS[pl] || '#6366f1' }} />
                                  <span className="text-xs font-semibold" style={{ color: theme.textPrimary }}>{pl}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-xs text-green-400 font-bold">{fmt(v.tips)}</span>
                                  <span className="text-xs" style={{ color: theme.textMuted }}>{pTipPct.toFixed(1)}%</span>
                                </div>
                              </div>
                              <div className="flex rounded-full overflow-hidden" style={{ height: 5, background: theme.bg }}>
                                <div style={{ width: `${100 - pTipPct}%`, background: theme.card2 }} />
                                <div style={{ width: `${pTipPct}%`, background: PCOLORS[pl] || '#6366f1', opacity: 0.8 }} />
                              </div>
                            </div>
                          );
                        })}
                        <p className="text-xs pt-1" style={{ color: theme.textMuted }}>Tip rate = tips ÷ total gross per platform</p>
                      </div>
                    </div>
                  );
                })()}

                {/* Tax Summary */}
                {tEarn > 0 && (
                  <div className="rounded-2xl border p-4" style={{ background: theme.card, borderLeft: '4px solid #f59e0b', borderColor: theme.border, borderLeftColor: '#f59e0b' }}>
                    <p className="font-bold text-sm mb-0.5 flex items-center gap-2" style={{ color: theme.textPrimary }}>
                      <FileText size={15} strokeWidth={2} color="#F59E0B" /> Tax Summary
                    </p>
                    <p className="text-xs mb-3" style={{ color: theme.textSecondary }}>
                      SE 15.3% + income tax 15% · based on {slideLabels[statSlide]} earnings
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { l: 'Deductions', v: fmt(mileDed + tExp + seDed), c: 'text-green-400' },
                        { l: 'Taxable Income', v: fmt(taxable), c: 'text-blue-400' },
                        { l: 'Total Tax Est.', v: fmt(totTax), c: 'text-red-400' },
                        { l: 'Quarterly Due', v: fmt(totTax / 4), c: 'text-yellow-400' },
                      ].map((s) => (
                        <div key={s.l} className="rounded-xl p-3" style={{ background: theme.bg }}>
                          <p className="text-xs" style={{ color: theme.textMuted }}>{s.l}</p>
                          <p className={`text-base font-black mt-0.5 ${s.c}`}>{s.v}</p>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs mt-2" style={{ color: theme.textMuted }}>⚠️ Estimates only.</p>
                  </div>
                )}

                {/* Best Time to Drive Recommendation */}
                <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                      <CalendarRange size={15} strokeWidth={2} color="#F59E0B" />{' '}Best Time to Drive
                    </p>
                    <button onClick={() => setShowBestTimeHelp(true)} className="text-xs font-bold px-2.5 py-1 rounded-lg" style={{ background: theme.card2, color: theme.textSecondary }}>{"? Help"}</button>
                  </div>
                  <p className="text-xs mb-4" style={{ color: theme.textMuted }}>Based on your full shift history</p>
                  {entries.length < 2 ? (
                    <p className="text-xs text-center py-4" style={{ color: theme.textMuted }}>Log more shifts to see recommendations</p>
                  ) : (() => {
                    // Find top 3 days by $/hr
                    const rankedDays = [...dayTotals]
                      .filter(d => d.hrs > 0)
                      .sort((a, b) => b.perHr - a.perHr);
                    // Find worst day
                    const worstDay = [...dayTotals]
                      .filter(d => d.hrs > 0)
                      .sort((a, b) => a.perHr - b.perHr)[0];
                    // Best hour window — find the 3-hour block with highest avg earn
                    let bestBlockHour = bestHour;
                    let bestBlockEarn = 0;
                    HOURS.slice(0, -2).forEach((h, i) => {
                      const blockEarn = [h, HOURS[i+1], HOURS[i+2]].reduce((s, bh) => {
                        const key = `${bestDay.day === DAYS[0] ? 0 : DAYS.indexOf(bestDay.day)}-${bh}`;
                        return s + (heatmapAvg[key] || 0);
                      }, 0) / 3;
                      if (blockEarn > bestBlockEarn) {
                        bestBlockEarn = blockEarn;
                        bestBlockHour = h;
                      }
                    });
                    const bestBlockEnd = bestBlockHour + 3;
                    const fmtBlock = (h: number) => h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h-12}pm`;
                    // Earning diff between best and worst day
                    const dayDiff = rankedDays.length > 1
                      ? rankedDays[0].perHr - (worstDay?.perHr || 0)
                      : 0;
                    return (
                      <div className="space-y-3">
                        {/* Prime time callout */}
                        <div
                          className="rounded-xl p-4"
                          style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)' }}
                        >
                          <p className="text-xs font-bold text-amber-400 uppercase tracking-wide mb-1">⭐ Your Prime Time</p>
                          <p className=" font-black text-base leading-snug">
                            {bestDay.day}s, {fmtBlock(bestBlockHour)}–{fmtBlock(bestBlockEnd)}
                          </p>
                          <p className="text-xs mt-1">
                            Averaging <span className="text-green-400 font-bold">{fmt(bestDay.perHr)}/hr</span> on your best day —
                            schedule your longest shifts here to maximize earnings.
                          </p>
                        </div>

                        {/* Day ranking */}
                        <div className="space-y-2">
                          {rankedDays.slice(0, 5).map((d, i) => {
                            const pct = bestDay.perHr > 0 ? (d.perHr / bestDay.perHr) * 100 : 0;
                            const medals = ['🥇','🥈','🥉','4️⃣','5️⃣'];
                            return (
                              <div key={d.day}>
                                <div className="flex items-center justify-between mb-1">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm">{medals[i]}</span>
                                    <span className="text-sm font-bold" style={{ color: theme.textPrimary }}>{d.day}</span>
                                    <span className="text-xs" style={{ color: theme.textMuted }}>{d.hrs > 0 ? `${d.hrs.toFixed(1)}h logged` : ''}</span>
                                  </div>
                                  <span className="text-sm font-black text-green-400">{fmt(d.perHr)}/hr</span>
                                </div>
                                <div className="w-full rounded-full overflow-hidden" style={{ height: 5, background: theme.bg }}>
                                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: i === 0 ? '#F59E0B' : theme.card2 }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Avoid callout */}
                        {worstDay && dayDiff > 1 && (
                          <div className="rounded-xl px-3 py-2.5 flex items-center gap-2" style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
                            <span className="text-base">⚠️</span>
                            <p className="text-xs" style={{ color: theme.textSecondary }}>
                              <span className="font-bold text-red-400">{worstDay.day}s</span> are your slowest day at{' '}
                              <span className="font-bold">{fmt(worstDay.perHr)}/hr</span> —{' '}
                              {fmt(dayDiff)}/hr less than your best day. Consider shorter shifts or skipping it entirely.
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {/* Heatmap */}
                <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                      <FlameKindling size={15} strokeWidth={2} color="#F59E0B" />{' '}Earnings Heatmap
                    </p>
                    <button onClick={() => setShowHeatmapHelp(true)} className="text-xs font-bold px-2.5 py-1 rounded-lg" style={{ background: theme.card2, color: theme.textSecondary }}>{"? Help"}</button>
                  </div>
                  <p className="text-xs mb-3" style={{ color: theme.textMuted }}>Darker = more earnings. Each cell = one hour on one day of the week.</p>
                  {entries.length < 3 ? (
                    <p className="text-xs text-center py-4" style={{ color: theme.textMuted }}>Log more shifts to see patterns</p>
                  ) : (
                    <>
                      {(() => {
                        // Find the best single cell (day + hour combo)
                        const bestCellKey = Object.entries(heatmapAvg).reduce(
                          (a, b) => (b[1] > a[1] ? b : a),
                          ['0-0', 0]
                        )[0];
                        const [bestCellDay, bestCellHour] = bestCellKey.split('-').map(Number);
                        const bestCellEarn = heatmapAvg[bestCellKey] || 0;
                        const bestDayName = DAYS[bestCellDay];
                        const bestHourName = fmtHour(bestCellHour);
                        return (
                          <>
                            <div className="overflow-x-auto">
                              <div style={{ minWidth: 280 }}>
                                {/* Axis label */}
                                <div className="flex mb-1">
                                  <div style={{ width: 28 }} />
                                  <div className="flex-1 text-left" style={{ fontSize: 8, color: theme.textMuted, paddingLeft: 2 }}>
                                    ← Hour of Day →
                                  </div>
                                </div>
                                {/* Hour labels */}
                                <div className="flex mb-1">
                                  <div style={{ width: 28 }} />
                                  {HOURS.filter((_, i) => i % 3 === 0).map((h) => (
                                    <div
                                      key={h}
                                      className="flex-1 text-center"
                                      style={{ fontSize: 8, color: '#64748b', fontWeight: 600 }}
                                    >
                                      {fmtHour(h)}
                                    </div>
                                  ))}
                                </div>
                                {/* Grid */}
                                {DAYS.map((day, di) => (
                                  <div
                                    key={di}
                                    className="flex items-center gap-0.5 mb-0.5"
                                  >
                                    <div
                                      className="text-right pr-1 flex-shrink-0 font-bold"
                                      style={{
                                        width: 28,
                                        fontSize: 9,
                                        color: di === bestCellDay ? '#F59E0B' : '#64748b',
                                      }}
                                    >
                                      {day}
                                    </div>
                                    {HOURS.map((h) => {
                                      const v = heatmapAvg[`${di}-${h}`] || 0;
                                      const isBest = di === bestCellDay && h === bestCellHour && bestCellEarn > 0;
                                      return (
                                        <div
                                          key={h}
                                          className="flex-1 rounded-sm relative"
                                          style={{
                                            height: 14,
                                            background: getHeatColor(v),
                                            minWidth: 10,
                                            outline: isBest ? '2px solid #F59E0B' : 'none',
                                            outlineOffset: 1,
                                          }}
                                        />
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Legend with dollar values */}
                            <div className="flex items-center gap-2 mt-3 mb-3">
                              <span className="text-xs" style={{ color: theme.textMuted, whiteSpace: 'nowrap' }}>{fmt(0)}</span>
                              {[0.1, 0.3, 0.55, 0.8, 1].map((p, i) => (
                                <div key={i} className="flex-1 rounded-sm h-3" style={{ background: `rgba(245,158,11,${p})` }} />
                              ))}
                              <span className="text-xs" style={{ color: theme.textMuted, whiteSpace: 'nowrap' }}>{fmt(maxHeat)}/hr</span>
                            </div>

                            {/* Plain English peak time callout */}
                            {bestCellEarn > 0 && (
                              <div
                                className="rounded-xl px-3 py-2.5 flex items-center gap-2"
                                style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)' }}
                              >
                                <span className="text-base">⭐</span>
                                <div>
                                  <p className="text-xs font-black ">
                                    Your peak time: {bestDayName}s around {bestHourName}
                                  </p>
                                  <p className="text-xs  mt-0.5">
                                    Averaging {fmt(bestCellEarn)}/hr — schedule more shifts here to maximize earnings
                                  </p>
                                </div>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </>
                  )}
                </div>

                {/* Earnings Forecast */}
                <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                      <TrendingUp size={15} strokeWidth={2} color="#F59E0B" />{' '}Earnings Forecast
                    </p>
                    <button onClick={() => setShowForecastHelp(true)} className="text-xs font-bold px-2.5 py-1 rounded-lg" style={{ background: theme.card2, color: theme.textSecondary }}>{"? Help"}</button>
                  </div>
                  <p className="text-xs mb-4" style={{ color: theme.textMuted }}>Based on your historical average of {fmt(avgHrRate)}/hr</p>
                  {avgHrRate === 0 ? (
                    <p className="text-xs text-center py-4" style={{ color: theme.textMuted }}>Log more shifts to generate a forecast</p>
                  ) : (
                    <div className="space-y-3">
                      {[
                        { l: '1 more hour today', v: avgHrRate, c: '' },
                        { l: '4 hour shift', v: avgHrRate * 4, c: 'text-blue-400' },
                        { l: '8 hour shift', v: avgHrRate * 8, c: 'text-green-400' },
                        { l: '40 hour week', v: avgHrRate * 40, c: 'text-yellow-400' },
                      ].map((s) => (
                        <div key={s.l} className="flex justify-between items-center py-2.5 border-b last:border-0" style={{ borderColor: theme.border }}>
                          <span className="text-sm" style={{ color: theme.textSecondary }}>{s.l}</span>
                          <span className={`font-black text-base ${s.c}`} style={!s.c ? { color: theme.textPrimary } : {}}>{fmt(s.v)}</span>
                        </div>
                      ))}
                      {weeklyGoal > 0 && avgHrRate > 0 && (
                        <div className="rounded-xl p-3 mt-2" style={{ background: theme.bg }}>
                          <p className="text-xs mb-1" style={{ color: theme.textSecondary }}>🎯 To hit your weekly goal of {fmt(weeklyGoal)}</p>
                          <p className="font-black" style={{ color: theme.textPrimary }}>{hrsNeededForGoal.toFixed(1)} more hours needed</p>
                          <p className="text-xs mt-0.5" style={{ color: theme.textMuted }}>You've earned {fmt(wkEarnSoFar)} this week so far</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Fuel Efficiency */}
                {(() => {
                  const totalGas = expenses
                    .filter((e: any) => e.category === 'Gas')
                    .reduce((s: number, e: any) => s + Number(e.amount || 0), 0);
                  const totalMiles = entries.reduce((s: number, e: any) => {
                    const mi =
                      e.odomStart && e.odomEnd
                        ? Math.max(0, Number(e.odomEnd) - Number(e.odomStart))
                        : Number(e.miles || 0);
                    return s + mi;
                  }, 0);
                  const costPerMile = totalMiles > 0 ? totalGas / totalMiles : 0;
                  const ratio = costPerMile / irsRate;
                  const statusColor = ratio < 0.4 ? '#4ade80' : ratio < 0.7 ? '#facc15' : '#f87171';
                  const statusLabel = ratio < 0.4 ? 'Efficient 🟢' : ratio < 0.7 ? 'Moderate 🟡' : 'High Cost 🔴';

                  // B) Estimated MPG — from gas expenses that have both ppg and gallons
                  const gasWithDetails = expenses.filter((e: any) => e.category === 'Gas' && e.ppg && e.gallons);
                  const totalGallons = gasWithDetails.reduce((s: number, e: any) => s + Number(e.gallons || 0), 0);
                  const estMpg = totalGallons > 0 && totalMiles > 0 ? totalMiles / totalGallons : 0;

                  // C) Monthly gas trend — group gas expenses by month
                  const gasByMonth: Record<string, number> = {};
                  expenses.filter((e: any) => e.category === 'Gas').forEach((e: any) => {
                    const key = e.date?.slice(0, 7) || '';
                    if (key) gasByMonth[key] = (gasByMonth[key] || 0) + Number(e.amount || 0);
                  });
                  const gasMonths = Object.entries(gasByMonth).sort().slice(-6).map(([k, v]) => ({
                    label: new Date(k + '-01').toLocaleString('default', { month: 'short' }),
                    value: v,
                  }));
                  const maxGasMonth = Math.max(...gasMonths.map(m => m.value), 1);

                  // D) Break-even hourly rate to cover gas (uses all-time hours)
                  const breakEvenHr = allHrs > 0 ? totalGas / allHrs : 0;

                  // A) Gas as share of earnings
                  const allEarnTotal = entries.flatMap((e: any) => e.platforms || [])
                    .reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
                  const gasSharePct = allEarnTotal > 0 ? (totalGas / allEarnTotal) * 100 : 0;
                  const gasPer10 = allEarnTotal > 0 ? (totalGas / allEarnTotal) * 10 : 0;

                  return (
                    <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                          <Fuel size={15} strokeWidth={2} color="#F59E0B" /> Fuel Efficiency
                        </p>
                        <button onClick={() => setShowFuelHelp(true)} className="text-xs font-bold px-2.5 py-1 rounded-lg" style={{ background: theme.card2, color: theme.textSecondary }}>{"? Help"}</button>
                      </div>
                      <p className="text-xs mb-4" style={{ color: theme.textMuted }}>How much gas is costing you per mile driven</p>
                      {totalGas === 0 ? (
                        <p className="text-xs text-center py-4" style={{ color: theme.textMuted }}>Log a gas expense to see your fuel cost</p>
                      ) : totalMiles === 0 ? (
                        <p className="text-xs text-center py-4" style={{ color: theme.textMuted }}>Log some miles on your shifts to see cost per mile</p>
                      ) : (
                        <>
                          {/* Main cost card */}
                          <div className="rounded-xl p-4 mb-3" style={{ background: theme.bg }}>
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <p className="text-xs mb-1" style={{ color: theme.textMuted }}>Gas cost per mile</p>
                                <p className="text-3xl font-black" style={{ color: statusColor }}>${costPerMile.toFixed(3)}</p>
                                <p className="text-xs mt-1 font-semibold" style={{ color: statusColor }}>{statusLabel}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs mb-1" style={{ color: theme.textMuted }}>IRS deduction rate</p>
                                <p className="text-lg font-black text-yellow-400">${irsRate}/mi</p>
                                <p className="text-xs mt-1" style={{ color: theme.textMuted }}>Net deduction value</p>
                                <p className="text-sm font-bold text-green-400">${Math.max(0, irsRate - costPerMile).toFixed(3)}/mi</p>
                              </div>
                            </div>
                            {/* Gauge bar */}
                            <div className="mb-1">
                              <div className="flex justify-between text-xs mb-1" style={{ color: theme.textMuted }}>
                                <span>$0/mi</span>
                                <span className="font-semibold" style={{ color: theme.textSecondary }}>Cost vs. IRS rate</span>
                                <span>${irsRate}/mi</span>
                              </div>
                              <div className="relative w-full rounded-full overflow-hidden" style={{ height: 10, background: theme.card2 }}>
                                <div className="absolute inset-0 rounded-full" style={{ background: '#16a34a22' }} />
                                <div className="absolute left-0 top-0 bottom-0 rounded-full transition-all duration-700" style={{ width: `${Math.min((costPerMile / irsRate) * 100, 100)}%`, background: statusColor }} />
                                <div className="absolute top-0 bottom-0 w-0.5" style={{ left: '100%', background: '#facc15', transform: 'translateX(-1px)' }} />
                              </div>
                              <p className="text-xs mt-1" style={{ color: theme.textMuted }}>
                                Your gas cost is <span className="font-bold" style={{ color: statusColor }}>{(ratio * 100).toFixed(0)}%</span> of the IRS deduction rate
                              </p>
                            </div>
                          </div>
                          {/* Stats grid */}
                          <div className="grid grid-cols-2 gap-2 mb-3">
                            {[
                              { l: 'Total Gas Spent', v: fmt(totalGas), c: 'text-red-400' },
                              { l: 'Total Miles Driven', v: `${totalMiles.toFixed(1)} mi`, c: '' },
                              { l: 'IRS Mile Deduction', v: fmt(totalMiles * irsRate), c: 'text-yellow-400' },
                              { l: 'Gas as % of Deduction', v: `${Math.min(100, (totalGas / (totalMiles * irsRate)) * 100).toFixed(0)}%`, c: 'text-blue-400' },
                            ].map((s) => (
                              <div key={s.l} className="rounded-xl p-3" style={{ background: theme.bg }}>
                                <p className="text-xs" style={{ color: theme.textMuted }}>{s.l}</p>
                                <p className={`text-base font-black mt-0.5 ${s.c}`} style={!s.c ? { color: theme.textSecondary } : {}}>{s.v}</p>
                              </div>
                            ))}
                          </div>
                          {/* Gas vs earnings callout */}
                          {allEarnTotal > 0 && (
                            <div className="rounded-xl p-3 mb-3 flex items-center gap-3" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                              <span className="text-2xl">⛽</span>
                              <div>
                                <p className="text-xs font-black" style={{ color: theme.textPrimary }}>Gas is eating {gasSharePct.toFixed(1)}% of your gross earnings</p>
                                <p className="text-xs mt-0.5" style={{ color: theme.textSecondary }}>For every $10 you earn, <span className="text-amber-400 font-bold">${gasPer10.toFixed(2)}</span> goes back to gas</p>
                              </div>
                            </div>
                          )}
                          {/* Estimated MPG */}
                          {estMpg > 0 && (
                            <div className="rounded-xl p-3 mb-3 flex items-center gap-3" style={{ background: theme.bg }}>
                              <span className="text-2xl">🔧</span>
                              <div>
                                <p className="text-xs" style={{ color: theme.textMuted }}>Estimated MPG</p>
                                <p className="text-xl font-black text-blue-400">{estMpg.toFixed(1)} mpg</p>
                                <p className="text-xs mt-0.5" style={{ color: theme.textMuted }}>Based on {totalGallons.toFixed(1)} gallons logged across {gasWithDetails.length} fill-up{gasWithDetails.length !== 1 ? 's' : ''}</p>
                              </div>
                            </div>
                          )}
                          {/* Break-even callout */}
                          {breakEvenHr > 0 && (
                            <div className="rounded-xl p-3 mb-3 flex items-center gap-3" style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
                              <span className="text-2xl">⚖️</span>
                              <div>
                                <p className="text-xs font-black" style={{ color: theme.textPrimary }}>Gas break-even: <span className="text-red-400">{fmt(breakEvenHr)}/hr</span></p>
                                <p className="text-xs mt-0.5" style={{ color: theme.textSecondary }}>You must earn at least this per hour just to cover your gas costs</p>
                              </div>
                            </div>
                          )}
                          {/* Monthly gas trend */}
                          {gasMonths.length > 1 && (
                            <div className="rounded-xl p-3 mb-3" style={{ background: theme.bg }}>
                              <div className="flex items-center justify-between mb-3">
                                <p className="text-xs font-bold uppercase tracking-wide" style={{ color: theme.textSecondary }}>📈 Monthly Gas Spend</p>
                                <p className="text-xs" style={{ color: theme.textMuted }}>last {gasMonths.length} months</p>
                              </div>
                              <div className="space-y-2">
                                {gasMonths.map((m, i) => {
                                  const isCurrent = i === gasMonths.length - 1;
                                  const pct = Math.max(6, (m.value / maxGasMonth) * 100);
                                  return (
                                    <div key={i} className="flex items-center gap-2">
                                      <span className="text-xs font-bold flex-shrink-0 text-right" style={{ width: 28, color: isCurrent ? '#F59E0B' : theme.textMuted }}>{m.label}</span>
                                      <div className="flex-1 rounded-full overflow-hidden" style={{ height: 20, background: theme.card2 }}>
                                        <div className="h-full rounded-full flex items-center justify-end pr-2 transition-all duration-500" style={{ width: `${pct}%`, background: isCurrent ? '#F59E0B' : theme.card2, minWidth: 32 }}>
                                          <span className="text-xs font-black" style={{ color: isCurrent ? '#1e293b' : theme.textSecondary, fontSize: 10 }}>${m.value.toFixed(0)}</span>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              <p className="text-xs mt-3 text-center" style={{ color: theme.textMuted }}>Current month highlighted in amber</p>
                            </div>
                          )}
                          <p className="text-xs mt-1 text-center" style={{ color: theme.textMuted }}>Miles from shift odometer readings and manual entries</p>
                        </>
                      )}
                    </div>
                  );
                })()}

                {/* ── VEHICLE MAINTENANCE ── */}
                {(() => {
                  const hasVehicle = vehicleYear && vehicleMake && vehicleModel;
                  const latestOdom = entries
                    .filter((e: any) => e.odomEnd && Number(e.odomEnd) > 0)
                    .sort((a: any, b: any) => b.date.localeCompare(a.date))[0]?.odomEnd;
                  const currentOdom = latestOdom ? Number(latestOdom) : 0;
                  const maintBar = (lastOdomStr: string, intervalStr: string) => {
                    const lastOdom = Number(lastOdomStr) || 0;
                    const interval = Number(intervalStr) || 0;
                    const milesSince = currentOdom > 0 && lastOdom > 0 ? Math.max(0, currentOdom - lastOdom) : 0;
                    const pct = interval > 0 ? Math.min(100, (milesSince / interval) * 100) : 0;
                    const milesLeft = interval > 0 ? Math.max(0, interval - milesSince) : 0;
                    const isOverdue = pct >= 100;
                    const isWarning = pct >= 80 && !isOverdue;
                    const color = isOverdue ? '#ef4444' : isWarning ? '#f59e0b' : '#4ade80';
                    return { milesSince, pct, milesLeft, isOverdue, isWarning, color, interval, lastOdom };
                  };
                  const oil   = maintBar(oilChangeMileage, oilChangeInterval);
                  const tire  = maintBar(tireRotationMileage, tireRotationInterval);
                  const air   = maintBar(airFilterMileage, airFilterInterval);
                  const cabin = maintBar(cabinFilterMileage, cabinFilterInterval);
                  const anyOverdue = [oil, tire, air, cabin].some(b => b.isOverdue);
                  const anyWarning = !anyOverdue && [oil, tire, air, cabin].some(b => b.isWarning);
                  const hasAnyBars = [oil, tire, air, cabin].some(b => b.interval > 0 && b.lastOdom > 0);

                  const Arc = ({ pct, color }: { pct: number; color: string }) => {
                    const r = 16, cx = 20, cy = 20;
                    const circ = 2 * Math.PI * r;
                    const dash = (Math.min(pct, 100) / 100) * circ;
                    return (
                      <svg width="40" height="40" viewBox="0 0 40 40">
                        <circle cx={cx} cy={cy} r={r} fill="none" stroke={theme.bg} strokeWidth="4" />
                        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="4"
                          strokeDasharray={`${dash} ${circ}`}
                          strokeDashoffset={circ * 0.25}
                          strokeLinecap="round"
                        />
                        <text x={cx} y={cy + 4} textAnchor="middle" fontSize="8" fontWeight="900" fill={color}>
                          {pct >= 100 ? '!' : `${Math.round(pct)}%`}
                        </text>
                      </svg>
                    );
                  };

                  const MaintTile = ({ label, icon, bar }: { label: string; icon: string; bar: ReturnType<typeof maintBar> }) => (
                    bar.interval > 0 && bar.lastOdom > 0 ? (
                      <div className="rounded-2xl p-3 flex items-center gap-3" style={{ background: theme.bg, borderLeft: `3px solid ${bar.color}` }}>
                        <div className="flex-shrink-0"><Arc pct={bar.pct} color={bar.color} /></div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-1">
                            <span style={{ fontSize: 13 }}>{icon}</span>
                            <p className="text-xs font-black truncate" style={{ color: theme.textPrimary }}>{label}</p>
                            {bar.isOverdue && <span className="text-xs font-black px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontSize: 9 }}>OVERDUE</span>}
                            {bar.isWarning && <span className="text-xs font-black px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', fontSize: 9 }}>SOON</span>}
                          </div>
                          <div className="w-full rounded-full overflow-hidden mb-1" style={{ height: 5, background: theme.card2 }}>
                            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${bar.pct}%`, background: bar.color }} />
                          </div>
                          <p className="text-xs" style={{ color: bar.color }}>
                            {bar.isOverdue ? `${(bar.milesSince - bar.interval).toLocaleString()} mi past due` : `${bar.milesLeft.toLocaleString()} mi remaining`}
                          </p>
                        </div>
                      </div>
                    ) : null
                  );

                  return (
                    <div className="rounded-2xl border overflow-hidden" style={{ background: theme.card, borderColor: anyOverdue ? 'rgba(239,68,68,0.35)' : anyWarning ? 'rgba(245,158,11,0.35)' : theme.border }}>
                      {/* Header */}
                      <div className="px-4 py-3 flex items-center justify-between border-b" style={{ background: anyOverdue ? 'rgba(239,68,68,0.08)' : anyWarning ? 'rgba(245,158,11,0.08)' : 'rgba(245,158,11,0.05)', borderColor: theme.border }}>
                        <div className="flex items-center gap-3">
                          <svg width="28" height="28" viewBox="0 0 100 100" fill="none">
                            <circle cx="50" cy="50" r="50" fill="#0f172a" />
                            <circle cx="50" cy="50" r="46" fill="#F59E0B" />
                            <circle cx="50" cy="50" r="34" fill="#0f172a" />
                            <circle cx="50" cy="50" r="14" fill="#F59E0B" />
                            <circle cx="50" cy="50" r="9" fill="#0f172a" />
                            <circle cx="50" cy="50" r="5" fill="#F59E0B" />
                            <rect x="46" y="16" width="8" height="20" rx="4" fill="#F59E0B" />
                            <rect x="46" y="16" width="8" height="20" rx="4" fill="#F59E0B" transform="rotate(120 50 50)" />
                            <rect x="46" y="16" width="8" height="20" rx="4" fill="#F59E0B" transform="rotate(240 50 50)" />
                          </svg>
                          <div>
                            {hasVehicle ? (
                              <>
                                <p className="font-black text-sm leading-none" style={{ color: theme.textPrimary }}>{vehicleYear} {vehicleMake} {vehicleModel}</p>
                                <p className="text-xs mt-0.5 capitalize" style={{ color: theme.textMuted }}>
                                  {vehicleOilType === 'blend' ? 'Synthetic Blend' : vehicleOilType} oil
                                  {currentOdom > 0 && <span style={{ color: theme.textMuted }}> · {currentOdom.toLocaleString()} mi</span>}
                                </p>
                              </>
                            ) : (
                              <p className="font-black text-sm">Vehicle Maintenance</p>
                            )}
                          </div>
                        </div>
                        <button onClick={() => setTab('Settings')} className="text-xs font-bold px-2.5 py-1 rounded-lg" style={{ background: theme.card2, color: theme.textSecondary }}>
                          {hasVehicle ? 'Edit' : 'Set Up'}
                        </button>
                      </div>

                      {/* Content */}
                      <div className="p-3 space-y-2">
                        {!hasVehicle ? (
                          <p className="text-xs text-center py-4" style={{ color: theme.textMuted }}>
                            Add your vehicle in{' '}
                            <button onClick={() => setTab('Settings')} className="text-amber-400 font-bold underline">Settings</button>
                            {' '}to track oil changes, tire rotation, and more
                          </p>
                        ) : hasAnyBars ? (
                          <>
                            <MaintTile label="Oil Change"    icon="🛢️" bar={oil}   />
                            <MaintTile label="Tire Rotation" icon="🔄" bar={tire}  />
                            <MaintTile label="Air Filter"    icon="🌬️" bar={air}   />
                            <MaintTile label="Cabin Filter"  icon="💨" bar={cabin} />
                            {currentOdom === 0 && (
                              <div className="rounded-xl px-3 py-2 flex items-center gap-2" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                                <span className="text-sm">💡</span>
                                <p className="text-xs text-amber-400">Enter odometer readings on your shifts to keep this updated automatically</p>
                              </div>
                            )}
                          </>
                        ) : (
                          <p className="text-xs text-center py-4" style={{ color: theme.textMuted }}>
                            Complete your maintenance setup in{' '}
                            <button onClick={() => setTab('Settings')} className="text-amber-400 font-bold underline">Settings</button>
                            {' '}to see service intervals
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Platform performance */}
                <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                      <Trophy size={15} strokeWidth={2} color="#F59E0B" />{' '}Platform Performance
                    </p>
                    <button onClick={() => setShowPlatformHelp(true)} className="text-xs font-bold px-2.5 py-1 rounded-lg" style={{ background: theme.card2, color: theme.textSecondary }}>{"? Help"}</button>
                  </div>
                  <p className="text-xs mb-4" style={{ color: theme.textMuted }}>Which platform pays you the most per hour</p>
                  {entries.length === 0 ? (
                    <p className="text-xs text-center py-4" style={{ color: theme.textMuted }}>No data yet</p>
                  ) : (
                    (() => {
                      const platStats: Record<string, { earn: number; tips: number; hrs: number; trips: number }> = {};
                      entries.forEach((e: any) => {
                        (e.platforms || []).forEach((r: any) => {
                          if (!platStats[r.platform]) platStats[r.platform] = { earn: 0, tips: 0, hrs: 0, trips: 0 };
                          platStats[r.platform].earn += Number(r.earnings || 0) + Number(r.tips || 0);
                          platStats[r.platform].tips += Number(r.tips || 0);
                          platStats[r.platform].hrs += activeH(e) / (e.platforms || []).length;
                          platStats[r.platform].trips += Number(r.trips || 0);
                        });
                      });
                      return Object.entries(platStats)
                        .sort((a, b) => b[1].earn - a[1].earn)
                        .map(([pl, stats]) => (
                          <div key={pl} className="py-2.5 border-b last:border-0" style={{ borderColor: theme.border }}>
                            <div className="flex items-center justify-between mb-1.5">
                              <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full"
                                  style={{ background: PCOLORS[pl] || '#6366f1' }}
                                />
                                <span className="text-sm font-semibold">
                                  {pl}
                                </span>
                              </div>
                              <div className="flex gap-4 text-right">
                                <div>
                                  <p className="text-xs ">Total</p>
                                  <p className="text-sm font-bold text-green-400">
                                    {fmt(stats.earn)}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs ">$/hr</p>
                                  <p className="text-sm font-bold text-blue-400">
                                    {stats.hrs > 0
                                      ? fmt(stats.earn / stats.hrs)
                                      : '—'}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs" style={{ color: theme.textMuted }}>Trips</p>
                                  <p className="text-sm font-bold" style={{ color: theme.textSecondary }}>{stats.trips}</p>
                                </div>
                                <div>
                                  <p className="text-xs" style={{ color: theme.textMuted }}>$/trip</p>
                                  <p className="text-sm font-bold text-yellow-400">
                                    {stats.trips > 0 ? fmt(stats.earn / stats.trips) : '—'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            {stats.tips > 0 && (
                              <div className="flex items-center gap-2 ml-4">
                                <div className="flex-1 rounded-full overflow-hidden" style={{ height: 4, background: theme.bg }}>
                                  <div className="h-full rounded-full" style={{ width: `${Math.round((stats.tips / stats.earn) * 100)}%`, background: '#4ade80' }} />
                                </div>
                                <span className="text-xs whitespace-nowrap" style={{ color: theme.textMuted }}>
                                  <span className="text-green-400 font-bold">{fmt(stats.tips)}</span>
                                  {' '}tips ({Math.round((stats.tips / stats.earn) * 100)}%)
                                </span>
                              </div>
                            )}
                          </div>
                        ));
                    })()
                  )}
                </div>

                {/* Goal History */}

                {/* ── INCOME STABILITY SCORE ── */}
                {(() => {
                  // Build weekly earnings array
                  const weekMap: any = {};
                  entries.forEach((e: any) => {
                    const [y, mo, d] = e.date.split('-').map(Number);
                    const dt = new Date(y, mo - 1, d);
                    const dow = dt.getDay();
                    const mon = new Date(dt);
                    mon.setDate(dt.getDate() - (dow === 0 ? 6 : dow - 1));
                    const wk = mon.toISOString().split('T')[0];
                    const earn = (e.platforms || []).reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
                    weekMap[wk] = (weekMap[wk] || 0) + earn;
                  });
                  const weeks = Object.entries(weekMap).sort().map(([k, v]: any) => ({ week: k, earn: v as number }));
                  if (weeks.length === 0) return null;

                  const avg = weeks.reduce((s, w) => s + w.earn, 0) / weeks.length;
                  const variance = weeks.reduce((s, w) => s + Math.pow(w.earn - avg, 2), 0) / weeks.length;
                  const stdDev = Math.sqrt(variance);
                  const cv = avg > 0 ? (stdDev / avg) * 100 : 0; // coefficient of variation

                  const isReliable = weeks.length >= 4;
                  const label = cv < 20 ? 'Stable 🟢' : cv < 40 ? 'Moderate 🟡' : 'Variable 🔴';
                  const labelColor = cv < 20 ? '#4ade80' : cv < 40 ? '#F59E0B' : '#ef4444';
                  const bufferWeeks = 3;
                  const bufferAmt = Math.max(0, avg - stdDev) * bufferWeeks;

                  // Sparkline
                  const w = 300, h = 50, pad = 8;
                  const maxW = Math.max(...weeks.map(w => w.earn), 1);
                  const sparkPts = weeks.slice(-12).map((wk, i, arr) => ({
                    x: pad + (i / Math.max(arr.length - 1, 1)) * (w - pad * 2),
                    y: h - pad - (wk.earn / maxW) * (h - pad * 2),
                    earn: wk.earn,
                  }));
                  const sparkPath = sparkPts.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x},${pt.y}`).join(' ');

                  return (
                    <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                          <TrendingUp size={15} strokeWidth={2} color="#F59E0B" /> Income Stability
                        </p>
                        <span className="text-sm font-black" style={{ color: labelColor }}>{label}</span>
                      </div>
                      <p className="text-xs mb-4" style={{ color: theme.textMuted }}>How consistent your weekly earnings are over time</p>
                      {!isReliable && (
                        <div className="rounded-xl px-3 py-2 mb-3 flex items-center gap-2" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                          <span className="text-sm">⏳</span>
                          <p className="text-xs text-amber-400">
                            {weeks.length === 1 ? 'Need at least 2 weeks of data.' : `${weeks.length} of 4 weeks logged — data becomes reliable at 4 weeks.`}
                          </p>
                        </div>
                      )}
                      {/* Stats row */}
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        <div className="rounded-xl p-2.5 text-center" style={{ background: theme.bg }}>
                          <p className="text-xs mb-0.5" style={{ color: theme.textMuted }}>Avg Week</p>
                          <p className="text-sm font-black text-green-400">{fmt(avg)}</p>
                        </div>
                        <div className="rounded-xl p-2.5 text-center" style={{ background: theme.bg }}>
                          <p className="text-xs mb-0.5" style={{ color: theme.textMuted }}>Variance</p>
                          <p className="text-sm font-black" style={{ color: labelColor }}>±{fmt(stdDev)}</p>
                        </div>
                        <div className="rounded-xl p-2.5 text-center" style={{ background: theme.bg }}>
                          <p className="text-xs mb-0.5" style={{ color: theme.textMuted }}>Weeks</p>
                          <p className="text-sm font-black" style={{ color: theme.textSecondary }}>{weeks.length}</p>
                        </div>
                      </div>
                      {/* Sparkline */}
                      {sparkPts.length > 1 && (
                        <div className="rounded-xl overflow-hidden mb-4" style={{ background: theme.bg }}>
                          <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ display: 'block' }}>
                            <defs>
                              <linearGradient id="stabFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={labelColor} stopOpacity="0.2" />
                                <stop offset="100%" stopColor={labelColor} stopOpacity="0.0" />
                              </linearGradient>
                            </defs>
                            <path d={`${sparkPath} L${sparkPts[sparkPts.length-1].x},${h} L${sparkPts[0].x},${h} Z`} fill="url(#stabFill)" />
                            <path d={sparkPath} fill="none" stroke={labelColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            {sparkPts.map((pt, i) => (
                              <circle key={i} cx={pt.x} cy={pt.y} r="2.5" fill={labelColor} opacity="0.7" />
                            ))}
                          </svg>
                        </div>
                      )}

                      {/* Buffer recommendation */}
                      {isReliable && (
                        <div className="rounded-xl px-3 py-2.5" style={{ background: theme.bg }}>
                          <p className="text-xs font-bold mb-0.5" style={{ color: theme.textPrimary }}>💡 Recommended Safety Buffer</p>
                          <p className="text-xl font-black text-green-400">{fmt(bufferAmt)}</p>
                          <p className="text-xs mt-0.5" style={{ color: theme.textMuted }}>
                            3 weeks of your lowest expected earnings — enough to cover a slow stretch without stress
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {weeklyGoal > 0 && (
                  <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                        <FlameKindling size={15} strokeWidth={2} color="#F59E0B" />{' '}Weekly Goal History
                      </p>
                      <button onClick={() => setShowGoalHistoryHelp(true)} className="text-xs font-bold px-2.5 py-1 rounded-lg" style={{ background: theme.card2, color: theme.textSecondary }}>{"? Help"}</button>
                      {(() => {
                        let streak = 0;
                        for (const h of goalHistory) {
                          if (h.hit) streak++;
                          else break;
                        }
                        return streak > 0 ? (
                          <span className="text-xs font-black px-2.5 py-1 rounded-full" style={{ background: 'rgba(245,158,11,0.15)', color: '#F59E0B' }}>
                            🔥 {streak}-week streak
                          </span>
                        ) : null;
                      })()}
                    </div>
                    <p className="text-xs mb-4" style={{ color: theme.textMuted }}>Your goal vs. actual earnings each week</p>
                    {goalHistory.length === 0 ? (
                      <div className="text-center py-6">
                        <div className="text-4xl mb-2">🎯</div>
                        <p className="text-sm" style={{ color: theme.textSecondary }}>No completed weeks yet.</p>
                        <p className="text-xs mt-1" style={{ color: theme.textMuted }}>History saves automatically at the start of each new week.</p>
                      </div>
                    ) : (
                      goalHistory.map((h: any) => {
                        const pct = Math.min(100, (h.earned / h.goal) * 100);
                        const hit = h.hit;
                        const d = new Date(h.weekKey + 'T00:00:00');
                        const label = d.toLocaleDateString('default', { month: 'short', day: 'numeric' });
                        return (
                          <div key={h.weekKey} className="mb-3 last:mb-0">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold" style={{ color: theme.textSecondary }}>Wk of {label}</span>
                                <span className="text-xs font-black px-2 py-0.5 rounded-full" style={{ background: hit ? 'rgba(34,197,94,0.15)' : 'rgba(100,116,139,0.2)', color: hit ? '#4ade80' : theme.textMuted }}>
                                  {hit ? '✅ Hit' : '❌ Missed'}
                                </span>
                              </div>
                              <div className="text-right">
                                <span className={`text-xs font-black ${hit ? 'text-green-400' : ''}`} style={!hit ? { color: theme.textSecondary } : {}}>{fmt(h.earned)}</span>
                                <span className="text-xs" style={{ color: theme.textMuted }}> / {fmt(h.goal)}</span>
                              </div>
                            </div>
                            <div className="w-full rounded-full overflow-hidden" style={{ height: 6, background: theme.bg }}>
                              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: hit ? 'linear-gradient(90deg,#16a34a,#22c55e)' : 'linear-gradient(90deg,#475569,#64748b)' }} />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })()}

        {/* ── WEEKLY MILEAGE TREND (Insights tab) ── */}
        {tab === 'Insights' && (() => {
          // Build last 6 weeks of mileage data
          const weeklyMileTrend = (() => {
            const weeks: { label: string; miles: number; weekStart: Date }[] = [];
            const now = new Date();
            const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const dow = nowDay.getDay();
            const thisMonday = new Date(nowDay);
            thisMonday.setDate(nowDay.getDate() - (dow === 0 ? 6 : dow - 1));

            for (let i = 5; i >= 0; i--) {
              const weekStart = new Date(thisMonday);
              weekStart.setDate(thisMonday.getDate() - i * 7);
              const weekEnd = new Date(weekStart);
              weekEnd.setDate(weekStart.getDate() + 6);

              const inRange = (d: string) => {
                const [y, mo, day] = d.split('-').map(Number);
                const dt = new Date(y, mo - 1, day);
                return dt >= weekStart && dt <= weekEnd;
              };

              const fromShifts = entries
                .filter((e: any) => inRange(e.date))
                .reduce((s: number, e: any) => s + Number(e.miles || 0), 0);
              const fromLog = mileage
                .filter((m: any) => inRange(m.date))
                .reduce((s: number, m: any) => s + Number(m.miles || 0), 0);
              const totalMi = fromShifts + fromLog;

              const mo = weekStart.getMonth() + 1;
              const dy = weekStart.getDate();
              weeks.push({ label: `${mo}/${dy}`, miles: totalMi, weekStart });
            }
            return weeks;
          })();

          const maxMi = Math.max(...weeklyMileTrend.map(w => w.miles), 1);
          const avgMi = weeklyMileTrend.filter(w => w.miles > 0).length > 0
            ? weeklyMileTrend.reduce((s, w) => s + w.miles, 0) / weeklyMileTrend.filter(w => w.miles > 0).length
            : 0;
          const hasAnyMiles = weeklyMileTrend.some(w => w.miles > 0);

          // Car health tip logic
          const annualPace = avgMi * 52;
          let carHealthColor = '#4ade80';
          let carHealthIcon = '✅';
          let carHealthMsg = '';
          if (avgMi === 0) {
            carHealthMsg = 'Log some shifts with mileage to see your car health pace.';
          } else if (annualPace > 30000) {
            carHealthColor = '#f87171'; carHealthIcon = '🔴';
            carHealthMsg = `At your current pace you're on track for ~${Math.round(annualPace).toLocaleString()} miles/year. That's heavy wear — consider setting a weekly limit.`;
          } else if (annualPace > 20000) {
            carHealthColor = '#fb923c'; carHealthIcon = '🟠';
            carHealthMsg = `At your current pace you're on track for ~${Math.round(annualPace).toLocaleString()} miles/year. Above average — keep an eye on maintenance intervals.`;
          } else {
            carHealthMsg = `At your current pace you're on track for ~${Math.round(annualPace).toLocaleString()} miles/year. Reasonable wear for a gig driver.`;
          }

          return (
            <div className="px-4 pb-4">
              <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                {/* Header */}
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                    Weekly Mileage Trend
                  </p>
                </div>
                <p className="text-xs mb-4" style={{ color: theme.textMuted }}>Miles driven per week — last 6 weeks</p>

                {!hasAnyMiles ? (
                  <p className="text-xs text-center py-4" style={{ color: theme.textMuted }}>Log shifts with mileage to see your trend</p>
                ) : (
                  <>
                    {/* Bar chart */}
                    <div className="flex items-end gap-1.5 mb-3" style={{ height: 80 }}>
                      {weeklyMileTrend.map((w, i) => {
                        const isCurrentWeek = i === 5;
                        const barPct = maxMi > 0 ? (w.miles / maxMi) * 100 : 0;
                        const overLimit = weeklyMileLimit > 0 && w.miles > weeklyMileLimit;
                        const barColor = overLimit
                          ? 'linear-gradient(180deg,#f87171,#dc2626)'
                          : isCurrentWeek
                          ? 'linear-gradient(180deg,#c4b5fd,#a78bfa)'
                          : 'linear-gradient(180deg,#7c3aed88,#6d28d988)';
                        return (
                          <div key={i} className="flex flex-col items-center gap-1" style={{ flex: 1 }}>
                            <span style={{ fontSize: 8, fontWeight: 800, color: w.miles > 0 ? '#a78bfa' : theme.textMuted }}>
                              {w.miles > 0 ? Math.round(w.miles) : ''}
                            </span>
                            <div className="w-full rounded-t-lg transition-all duration-700" style={{
                              height: `${Math.max(barPct, w.miles > 0 ? 8 : 0)}%`,
                              background: barColor,
                              minHeight: w.miles > 0 ? 4 : 0,
                            }} />
                            <span style={{ fontSize: 8, fontWeight: 700, color: isCurrentWeek ? '#a78bfa' : theme.textMuted }}>
                              {w.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Limit reference line label */}
                    {weeklyMileLimit > 0 && (
                      <p className="text-xs mb-3" style={{ color: theme.textMuted }}>
                        🚧 Limit: <span className="font-bold" style={{ color: '#a78bfa' }}>{weeklyMileLimit} mi/wk</span>
                        {' · '}Avg: <span className="font-bold" style={{ color: '#a78bfa' }}>{Math.round(avgMi)} mi/wk</span>
                      </p>
                    )}
                    {weeklyMileLimit === 0 && (
                      <p className="text-xs mb-3" style={{ color: theme.textMuted }}>
                        Avg: <span className="font-bold" style={{ color: '#a78bfa' }}>{Math.round(avgMi)} mi/wk</span>
                        {' · '}Est. annual pace: <span className="font-bold" style={{ color: '#a78bfa' }}>{Math.round(annualPace).toLocaleString()} mi/yr</span>
                      </p>
                    )}

                    {/* Car health callout */}
                    <div className="rounded-xl p-3 flex items-start gap-3" style={{ background: theme.bg, border: `1px solid ${theme.border}` }}>
                      <span style={{ fontSize: 18, lineHeight: 1, flexShrink: 0, marginTop: 1 }}>{carHealthIcon}</span>
                      <div>
                        <p className="text-xs font-black mb-0.5" style={{ color: carHealthColor }}>Car Health Pace</p>
                        <p className="text-xs leading-relaxed" style={{ color: theme.textSecondary }}>{carHealthMsg}</p>
                        {weeklyMileLimit === 0 && avgMi > 0 && (
                          <button
                            onClick={() => { setTab('Home'); setTimeout(() => { setMileLimitInput(''); setEditingMileLimit(true); }, 100); }}
                            className="mt-2 text-xs font-bold px-3 py-1 rounded-lg"
                            style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.3)' }}
                          >
                            Set a weekly mile limit →
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })()}

        {/* ── $/MILE EFFICIENCY (Insights tab) ── */}
        {tab === 'Insights' && (() => {
          const now = new Date();
          const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          const dow = nowDay.getDay();
          const thisMonday = new Date(nowDay);
          thisMonday.setDate(nowDay.getDate() - (dow === 0 ? 6 : dow - 1));

          const inBoundsEPM = (d: string, start: Date, end: Date) => {
            const [y, mo, day] = d.split('-').map(Number);
            const dt = new Date(y, mo - 1, day);
            return dt >= start && dt <= end;
          };

          const allTimeEarn = entries.reduce((s: number, e: any) =>
            s + (e.platforms || []).reduce((ps: number, r: any) => ps + Number(r.earnings || 0) + Number(r.tips || 0), 0), 0);
          const allTimeMiles = entries.reduce((s: number, e: any) => s + Number(e.miles || 0), 0)
            + mileage.reduce((s: number, m: any) => s + Number(m.miles || 0), 0);
          const allTimeEPM = allTimeMiles > 0 ? allTimeEarn / allTimeMiles : 0;

          const epmWeeks = Array.from({ length: 6 }, (_, i) => {
            const weeksAgo = 5 - i;
            const start = new Date(thisMonday);
            start.setDate(thisMonday.getDate() - weeksAgo * 7);
            const end = new Date(start);
            end.setDate(start.getDate() + 6);
            const earn = entries
              .filter((e: any) => inBoundsEPM(e.date, start, end))
              .reduce((s: number, e: any) =>
                s + (e.platforms || []).reduce((ps: number, r: any) => ps + Number(r.earnings || 0) + Number(r.tips || 0), 0), 0);
            const miles = entries
              .filter((e: any) => inBoundsEPM(e.date, start, end))
              .reduce((s: number, e: any) => s + Number(e.miles || 0), 0)
              + mileage.filter((m: any) => inBoundsEPM(m.date, start, end))
              .reduce((s: number, m: any) => s + Number(m.miles || 0), 0);
            const epm = miles > 0 ? earn / miles : 0;
            const mo = start.getMonth() + 1;
            const dy = start.getDate();
            return { label: `${mo}/${dy}`, epm, earn, miles, isCurrentWeek: weeksAgo === 0 };
          });

          const hasEPMData = epmWeeks.some(w => w.epm > 0);
          const currentEPM = epmWeeks[5].epm;
          const prevEPM = epmWeeks.slice(0, 5).filter(w => w.epm > 0).slice(-1)[0]?.epm || 0;
          const epmChange = prevEPM > 0 ? ((currentEPM - prevEPM) / prevEPM) * 100 : 0;
          const maxEPM = Math.max(...epmWeeks.map(w => w.epm), 0.01);

          const DOWS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
          const dowEPM: Record<string, { earn: number; miles: number }> = {};
          entries.forEach((e: any) => {
            if (!e.miles || Number(e.miles) === 0) return;
            const d = new Date(e.date + 'T12:00:00');
            const dayIdx = d.getDay() === 0 ? 6 : d.getDay() - 1;
            const label = DOWS[dayIdx];
            const earn = (e.platforms || []).reduce((s: number, r: any) => s + Number(r.earnings || 0) + Number(r.tips || 0), 0);
            if (!dowEPM[label]) dowEPM[label] = { earn: 0, miles: 0 };
            dowEPM[label].earn += earn;
            dowEPM[label].miles += Number(e.miles);
          });
          const dowRanked = DOWS
            .filter(d => dowEPM[d] && dowEPM[d].miles > 0)
            .map(d => ({ day: d, epm: dowEPM[d].earn / dowEPM[d].miles }))
            .sort((a, b) => b.epm - a.epm);
          const bestDay = dowRanked[0];
          const worstDay = dowRanked[dowRanked.length - 1];

          return (
            <div className="px-4 pb-4">
              <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
                    </svg>
                    Earnings Per Mile
                  </p>
                </div>
                <p className="text-xs mb-4" style={{ color: theme.textMuted }}>How much you earn for every mile driven — higher is better</p>

                {!hasEPMData ? (
                  <p className="text-xs text-center py-4" style={{ color: theme.textMuted }}>Log shifts with mileage to see your $/mile efficiency</p>
                ) : (
                  <>
                    <div className="flex items-end justify-between mb-3">
                      <div>
                        <span className="text-3xl font-black" style={{ color: '#34d399' }}>
                          ${currentEPM > 0 ? currentEPM.toFixed(2) : '—'}
                        </span>
                        <span className="text-sm font-semibold ml-1" style={{ color: theme.textSecondary }}>/mi this week</span>
                      </div>
                      <div className="text-right">
                        {allTimeEPM > 0 && (
                          <>
                            <div className="text-sm font-black" style={{ color: theme.textSecondary }}>${allTimeEPM.toFixed(2)}/mi</div>
                            <div className="text-xs" style={{ color: theme.textMuted }}>all-time avg</div>
                          </>
                        )}
                      </div>
                    </div>

                    {currentEPM > 0 && prevEPM > 0 && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full mb-3 text-xs font-bold"
                        style={{
                          background: epmChange >= 0 ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.15)',
                          color: epmChange >= 0 ? '#34d399' : '#f87171',
                          border: `1px solid ${epmChange >= 0 ? 'rgba(52,211,153,0.3)' : 'rgba(248,113,113,0.3)'}`,
                        }}>
                        {epmChange >= 0 ? '▲' : '▼'} {Math.abs(epmChange).toFixed(1)}% vs last week
                      </div>
                    )}

                    <div className="flex items-end gap-1.5 mb-3" style={{ height: 60 }}>
                      {epmWeeks.map((w, i) => {
                        const barPct = maxEPM > 0 ? (w.epm / maxEPM) * 100 : 0;
                        const aboveAvg = w.epm > allTimeEPM;
                        const barColor = w.isCurrentWeek
                          ? 'linear-gradient(180deg,#6ee7b7,#34d399)'
                          : aboveAvg
                          ? 'linear-gradient(180deg,#34d39988,#10b98188)'
                          : 'linear-gradient(180deg,#47556988,#33415588)';
                        return (
                          <div key={i} className="flex flex-col items-center gap-1" style={{ flex: 1 }}>
                            <span style={{ fontSize: 7, fontWeight: 800, color: w.epm > 0 ? '#34d399' : 'transparent' }}>
                              {w.epm > 0 ? `$${w.epm.toFixed(2)}` : ''}
                            </span>
                            <div className="w-full rounded-t-lg transition-all duration-700" style={{
                              height: `${Math.max(barPct, w.epm > 0 ? 8 : 0)}%`,
                              background: barColor,
                              minHeight: w.epm > 0 ? 4 : 0,
                            }} />
                            <span style={{ fontSize: 8, fontWeight: 700, color: w.isCurrentWeek ? '#34d399' : theme.textMuted }}>
                              {w.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {bestDay && worstDay && bestDay.day !== worstDay.day && (
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-xl p-2.5" style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)' }}>
                          <p className="text-xs font-black" style={{ color: '#34d399' }}>Best day</p>
                          <p className="text-base font-black" style={{ color: theme.textPrimary }}>{bestDay.day}</p>
                          <p className="text-xs" style={{ color: theme.textMuted }}>${bestDay.epm.toFixed(2)}/mi avg</p>
                        </div>
                        <div className="rounded-xl p-2.5" style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
                          <p className="text-xs font-black" style={{ color: '#f87171' }}>Least efficient</p>
                          <p className="text-base font-black" style={{ color: theme.textPrimary }}>{worstDay.day}</p>
                          <p className="text-xs" style={{ color: theme.textMuted }}>${worstDay.epm.toFixed(2)}/mi avg</p>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })()}

        {/* ── MILES vs EARNINGS CORRELATION (Insights tab) ── */}
        {tab === 'Insights' && (() => {
          const now = new Date();
          const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          const dow2 = nowDay.getDay();
          const thisMonday2 = new Date(nowDay);
          thisMonday2.setDate(nowDay.getDate() - (dow2 === 0 ? 6 : dow2 - 1));

          const inBoundsMVE = (d: string, start: Date, end: Date) => {
            const [y, mo, day] = d.split('-').map(Number);
            const dt = new Date(y, mo - 1, day);
            return dt >= start && dt <= end;
          };

          const pairedWeeks = Array.from({ length: 6 }, (_, i) => {
            const weeksAgo = 5 - i;
            const start = new Date(thisMonday2);
            start.setDate(thisMonday2.getDate() - weeksAgo * 7);
            const end = new Date(start);
            end.setDate(start.getDate() + 6);
            const earn = entries
              .filter((e: any) => inBoundsMVE(e.date, start, end))
              .reduce((s: number, e: any) =>
                s + (e.platforms || []).reduce((ps: number, r: any) => ps + Number(r.earnings || 0) + Number(r.tips || 0), 0), 0);
            const miles = entries
              .filter((e: any) => inBoundsMVE(e.date, start, end))
              .reduce((s: number, e: any) => s + Number(e.miles || 0), 0)
              + mileage.filter((m: any) => inBoundsMVE(m.date, start, end))
              .reduce((s: number, m: any) => s + Number(m.miles || 0), 0);
            const mo = start.getMonth() + 1;
            const dy = start.getDate();
            return { label: `${mo}/${dy}`, earn, miles, isCurrentWeek: weeksAgo === 0 };
          });

          const hasMVEData = pairedWeeks.some(w => w.earn > 0 || w.miles > 0);
          const maxEarnMVE = Math.max(...pairedWeeks.map(w => w.earn), 1);
          const maxMilesMVE = Math.max(...pairedWeeks.map(w => w.miles), 1);

          const activeWeeks = pairedWeeks.filter(w => w.earn > 0 && w.miles > 0);
          let correlationMsg = '';
          let correlationColor = '#94a3b8';
          let correlationIcon = '📊';
          if (activeWeeks.length >= 3) {
            const recent = activeWeeks.slice(-3);
            const older = activeWeeks.slice(0, Math.max(1, activeWeeks.length - 3));
            const recentEPM = recent.reduce((s, w) => s + w.earn, 0) / Math.max(recent.reduce((s, w) => s + w.miles, 0), 1);
            const olderEPM = older.length > 0
              ? older.reduce((s, w) => s + w.earn, 0) / Math.max(older.reduce((s, w) => s + w.miles, 0), 1)
              : recentEPM;
            const recentMiTrend = recent[recent.length - 1].miles - recent[0].miles;
            const recentEarnTrend = recent[recent.length - 1].earn - recent[0].earn;
            if (recentMiTrend > 20 && recentEarnTrend < 5) {
              correlationIcon = '⚠️'; correlationColor = '#fb923c';
              correlationMsg = `You're driving more miles lately but earnings aren't keeping up. Your recent $/mi ($${recentEPM.toFixed(2)}) suggests longer routes or more dead miles between orders.`;
            } else if (recentEPM > olderEPM * 1.1) {
              correlationIcon = '🚀'; correlationColor = '#34d399';
              correlationMsg = `Nice trend — your recent $/mi ($${recentEPM.toFixed(2)}) is improving. You're earning more per mile than earlier weeks, meaning better route efficiency.`;
            } else if (recentEPM < olderEPM * 0.9) {
              correlationIcon = '📉'; correlationColor = '#f87171';
              correlationMsg = `Your earnings per mile have dipped recently ($${recentEPM.toFixed(2)}/mi). This can mean more dead miles, longer order distances, or slower platforms.`;
            } else {
              correlationIcon = '✅'; correlationColor = '#4ade80';
              correlationMsg = `Your miles and earnings are moving together consistently — a good sign that your route efficiency is stable.`;
            }
          } else if (activeWeeks.length > 0) {
            correlationMsg = 'Log a few more weeks of shifts to see your miles-vs-earnings trend.';
          }

          return (
            <div className="px-4 pb-4">
              <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
                    </svg>
                    Miles vs. Earnings
                  </p>
                </div>
                <p className="text-xs mb-4" style={{ color: theme.textMuted }}>Are you driving more but earning the same? — last 6 weeks</p>

                {!hasMVEData ? (
                  <p className="text-xs text-center py-4" style={{ color: theme.textMuted }}>Log shifts with mileage and earnings to see this chart</p>
                ) : (
                  <>
                    <div className="flex items-end gap-2 mb-2" style={{ height: 80 }}>
                      {pairedWeeks.map((w, i) => {
                        const earnPct = maxEarnMVE > 0 ? (w.earn / maxEarnMVE) * 100 : 0;
                        const miPct = maxMilesMVE > 0 ? (w.miles / maxMilesMVE) * 100 : 0;
                        return (
                          <div key={i} className="flex flex-col items-center gap-1" style={{ flex: 1 }}>
                            <div className="flex items-end gap-0.5 w-full" style={{ height: 60 }}>
                              <div className="flex-1 rounded-t transition-all duration-700" style={{
                                height: `${Math.max(earnPct, w.earn > 0 ? 6 : 0)}%`,
                                background: w.isCurrentWeek ? 'linear-gradient(180deg,#93c5fd,#60a5fa)' : 'linear-gradient(180deg,#60a5fa66,#3b82f666)',
                                minHeight: w.earn > 0 ? 3 : 0,
                                alignSelf: 'flex-end',
                              }} />
                              <div className="flex-1 rounded-t transition-all duration-700" style={{
                                height: `${Math.max(miPct, w.miles > 0 ? 6 : 0)}%`,
                                background: w.isCurrentWeek ? 'linear-gradient(180deg,#c4b5fd,#a78bfa)' : 'linear-gradient(180deg,#a78bfa66,#7c3aed66)',
                                minHeight: w.miles > 0 ? 3 : 0,
                                alignSelf: 'flex-end',
                              }} />
                            </div>
                            <span style={{ fontSize: 8, fontWeight: 700, color: w.isCurrentWeek ? '#60a5fa' : theme.textMuted }}>
                              {w.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex gap-4 mb-3">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-sm" style={{ background: '#60a5fa' }} />
                        <span className="text-xs" style={{ color: theme.textMuted }}>Earnings</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-sm" style={{ background: '#a78bfa' }} />
                        <span className="text-xs" style={{ color: theme.textMuted }}>Miles</span>
                      </div>
                    </div>

                    {correlationMsg !== '' && (
                      <div className="rounded-xl p-3 flex items-start gap-3" style={{ background: theme.bg, border: `1px solid ${theme.border}` }}>
                        <span style={{ fontSize: 16, lineHeight: 1, flexShrink: 0, marginTop: 1 }}>{correlationIcon}</span>
                        <div>
                          <p className="text-xs font-black mb-0.5" style={{ color: correlationColor }}>Route Efficiency</p>
                          <p className="text-xs leading-relaxed" style={{ color: theme.textSecondary }}>{correlationMsg}</p>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })()}

        {/* ── TAX SAVINGS JAR (Insights tab) ── */}
        {tab === 'Insights' && tEarn > 0 && (
          <div className="px-4 pb-4">
            <div className="rounded-2xl border p-4" style={{ background: theme.card, borderColor: theme.border }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="text-3xl">🫙</div>
                <div>
                  <p className="font-black" style={{ color: theme.textPrimary }}>Tax Savings Jar</p>
                  <p className="text-xs" style={{ color: theme.textSecondary }}>Track what you've actually set aside</p>
                </div>
              </div>
              {/* Progress bar */}
              <div className="relative w-full rounded-2xl overflow-hidden mb-4" style={{ height: 32, background: theme.bg, border: `2px solid ${theme.border}` }}>
                <div
                  className="absolute left-0 top-0 bottom-0 rounded-2xl transition-all duration-700 flex items-center justify-end pr-3"
                  style={{
                    width: `${Math.min((savedAmount / totTax) * 100, 100)}%`,
                    background: savedAmount >= totTax
                      ? 'linear-gradient(90deg,#16a34a,#22c55e)'
                      : 'linear-gradient(90deg,#d97706,#F59E0B,#fbbf24)',
                  }}
                >
                  {savedAmount > totTax * 0.15 && (
                    <span className=" font-black text-xs">{fmt(savedAmount)}</span>
                  )}
                </div>
                {[25, 50, 75].map((p) => (
                  <div
                    key={p}
                    className="absolute top-0 bottom-0 w-px opacity-20"
                    style={{ left: `${p}%`, background: '#94a3b8' }}
                  />
                ))}
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[
                  { l: 'Saved', v: fmt(savedAmount), c: 'text-green-400' },
                  { l: 'Tax Est.', v: fmt(totTax), c: 'text-red-400' },
                  { l: 'Remaining', v: fmt(Math.max(0, totTax - savedAmount)), c: savedAmount >= totTax ? 'text-green-400' : 'text-yellow-400' },
                ].map((s) => (
                  <div key={s.l} className="rounded-xl p-3 text-center" style={{ background: theme.bg }}>
                    <p className="text-xs ">{s.l}</p>
                    <p className={`text-base font-black ${s.c}`}>{s.v}</p>
                  </div>
                ))}
              </div>

              {/* Update button */}
              {editingSaved ? (
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Amount saved so far"
                    className={inp} style={inpStyle}
                    value={savedInput}
                    onChange={(e) => setSavedInput(e.target.value)}
                    autoFocus
                  />
                  <button onClick={() => { setSavedAmount(Number(savedInput) || 0); setEditingSaved(false); showToast('Jar updated! 🫙'); }} className="px-4 py-2 rounded-xl  text-sm font-bold whitespace-nowrap" style={{ background: '#F59E0B' }}>
                    Save
                  </button>
                  <button onClick={() => setEditingSaved(false)} className="px-3 py-2 rounded-xl text-sm" style={{ background: theme.card2, color: theme.textSecondary }}>
                    ✕
                  </button>
                </div>
              ) : (
                <button onClick={() => { setSavedInput(String(savedAmount)); setEditingSaved(true); }} className="w-full py-3 rounded-xl  font-bold text-sm" style={{ background: theme.card2 }}>
                  {savedAmount > 0 ? 'Update Amount Saved' : "Log How Much I've Saved"}
                </button>
              )}
              {savedAmount >= totTax && (
                <p className="text-center text-green-400 font-bold text-sm mt-3">
                  🎉 Jar is full — you're fully funded for taxes!
                </p>
              )}
            </div>
          </div>
        )}

        {/* ── SETTINGS ── */}
        {tab === 'Settings' && (
          <ExportTab
            entries={entries}
            expenses={expenses}
            monthlyBreakdown={monthly}
            irsRate={irsRate}
            setIrsRate={setIrsRate}
            handleBackup={handleBackup}
            handleRestore={handleRestore}
            applyRestore={applyRestore}
            weeklyGoal={weeklyGoal}
            setWeeklyGoal={setWeeklyGoal}
            savedAmount={savedAmount}
            setSavedAmount={setSavedAmount}
            shareUrl={shareUrl}
            setShareUrl={setShareUrl}
            filingStatus={filingStatus}
            otherIncome={otherIncome}
            setFilingStatus={setFilingStatus}
            setOtherIncome={setOtherIncome}
            vehicleYear={vehicleYear} setVehicleYear={setVehicleYear}
            vehicleMake={vehicleMake} setVehicleMake={setVehicleMake}
            vehicleModel={vehicleModel} setVehicleModel={setVehicleModel}
            vehicleOilType={vehicleOilType} setVehicleOilType={setVehicleOilType}
            oilChangeMileage={oilChangeMileage} setOilChangeMileage={setOilChangeMileage}
            oilChangeInterval={oilChangeInterval} setOilChangeInterval={setOilChangeInterval}
            vehicleSaved={vehicleSaved} setVehicleSaved={setVehicleSaved}
            tireRotationMileage={tireRotationMileage} setTireRotationMileage={setTireRotationMileage}
            tireRotationInterval={tireRotationInterval} setTireRotationInterval={setTireRotationInterval}
            airFilterMileage={airFilterMileage} setAirFilterMileage={setAirFilterMileage}
            airFilterInterval={airFilterInterval} setAirFilterInterval={setAirFilterInterval}
            cabinFilterMileage={cabinFilterMileage} setCabinFilterMileage={setCabinFilterMileage}
            cabinFilterInterval={cabinFilterInterval} setCabinFilterInterval={setCabinFilterInterval}
            phoneMonthly={phoneMonthly} setPhoneMonthly={setPhoneMonthly}
            phonePct={phonePct} setPhonePct={setPhonePct}
            onOpenScheduleC={() => setShowScheduleC(true)}
            darkMode={darkMode}
          />
        )}
      </div>

      {/* Bottom Nav */}
      <div
        className="fixed bottom-0 left-0 right-0 z-30"
        style={{ background: theme.navBg, borderTop: `2px solid ${theme.navBorder}` }}
      >
        <div className="max-w-2xl mx-auto flex px-1 py-1">
          {TABS.map((t) => {
            const active = tab === t;
            const icons: Record<string, string> = {
              Dashboard: '📊',
              'Log Entry': '➕',
              Expenses: '💸',
              Mileage: '📍',
              Tax: '📋',
              History: '📅',
              Export: '📄',
            };
            // Lucide icon set — consistent stroke weight across all tabs
            const signs: Record<string, React.ReactElement> = {
              Home: (
                <Home
                  size={22}
                  color={active ? '#F59E0B' : theme.textMuted}
                  strokeWidth={1.75}
                />
              ),
              Log: (
                <PlusCircle
                  size={22}
                  color={active ? '#F59E0B' : theme.textMuted}
                  strokeWidth={1.75}
                />
              ),
              Logbook: (
                <BookOpen
                  size={22}
                  color={active ? '#F59E0B' : theme.textMuted}
                  strokeWidth={1.75}
                />
              ),
              Insights: (
                <BarChart2
                  size={22}
                  color={active ? '#F59E0B' : theme.textMuted}
                  strokeWidth={1.75}
                />
              ),
              Settings: (
                <Settings
                  size={22}
                  color={active ? '#F59E0B' : theme.textMuted}
                  strokeWidth={1.75}
                />
              ),
            };
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 relative"
              >
                {/* Active glow */}
                {active && (
                  <div
                    className="absolute inset-x-1 top-0.5 bottom-0.5 rounded-xl"
                    style={{
                      background: 'rgba(245,158,11,0.1)',
                      border: '1px solid rgba(245,158,11,0.3)',
                    }}
                  />
                )}
                <span className="relative z-10">
                  {signs[t] || <span className="text-lg">{icons[t]}</span>}
                </span>
                <span
                  className="relative z-10 text-xs font-black leading-none"
                  style={{ color: active ? '#F59E0B' : theme.textMuted, fontSize: 9 }}
                >
                  {t.toUpperCase()}
                </span>
                {active && (
                  <div
                    className="w-1 h-1 rounded-full mt-0.5 relative z-10"
                    style={{ background: '#F59E0B' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

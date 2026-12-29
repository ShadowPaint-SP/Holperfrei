/**
 * Single source of truth for the Holperfrei Numbers Presentation (/numbers).
 * Every figure is either anchored to docs/cost revenue model.md, docs/tentative cost model.md,
 * and docs/road-networks/municipalities.csv, or derived by explicit formula.
 */

export type EvidenceTag = "verified" | "model" | "scenario";

export interface YearMetrics {
  year: number;
  yearIndex: number;
  wave: string;
  pilotKm: number;
  customers: number;
  soldKm: number;
  effectiveRate: number;
  grossNewCustomers: number;
  pilotRevenue: number;
  dataRevenue: number;
  varCostPerKm: number;
  kmPerTruck: number;
  // Computed fields
  subscriptionRevenue: number;
  setupRevenue: number;
  totalRevenue: number;
  variableCosts: number;
  grossProfit: number;
  grossMarginPct: number;
  trucks: number;
  avgKmPerCustomer: number;
  euSharePct: number;
  dataSharePct: number;
}

export interface ScenarioSpec {
  id: "conservative" | "base" | "upside";
  label: string;
  badge: string;
  summary: string;
  churnPct: number;
  y10Price: string;
  y10Hardware: string;
  kmPerTruckLabel: string;
  rows: YearMetrics[];
}

export const EU_MUNICIPAL_TAM_KM = 4_500_000;
export const GERMANY_MUNICIPAL_TAM_KM = 714_000; // Difu Impulse 7/2023 (verified)
export const SAXONY_TOTAL_KM = 36_678; // sachsen.de total network (verified)
export const SAXONY_LOCAL_KM = 21_068; // municipalities.csv sum of local_km across 418 municipalities
export const SAXONY_BROADER_KM = 35_456; // municipalities.csv sum of broader_km across 418 municipalities
export const SETUP_FEE_EUR = 2_500;

export const VAR_COST_SETUP_A = (650 + 300) / 3 / 50 + 300 / 50 + (5 * 12) / 50 + 8 + 5; // 26.5333
export const VAR_COST_SETUP_B = (1350 + 400) / 3 / 50 + 300 / 50 + (3 * 5 * 12) / 50 + 8 + 5; // 34.2667

interface RawYearInput {
  year: number;
  yearIndex: number;
  wave: string;
  pilotKm: number;
  customers: number;
  soldKm: number;
  effectiveRate: number;
  pilotRevenue: number;
  dataRevenue: number;
  varCostPerKm: number;
  kmPerTruck: number;
  churnOverride?: number;
}

/** Builds a formula-consistent 10-year series so totals, trucks, margins, and shares never drift. */
function buildSeries(inputs: RawYearInput[], annualChurnRate: number): YearMetrics[] {
  let prevCustomers = 0;
  return inputs.map((r) => {
    const churnRate = r.churnOverride ?? annualChurnRate;
    const churned = Math.round(prevCustomers * churnRate);
    const grossNewCustomers = r.customers === 0 ? 0 : Math.max(0, r.customers - prevCustomers + churned);
    const subscriptionRevenue = Math.round(r.soldKm * r.effectiveRate);
    const setupRevenue = grossNewCustomers * SETUP_FEE_EUR;
    const totalRevenue = subscriptionRevenue + setupRevenue + r.pilotRevenue + r.dataRevenue;
    const totalKm = r.soldKm + r.pilotKm;
    const variableCosts = Math.round(totalKm * r.varCostPerKm);
    const grossProfit = totalRevenue - variableCosts;
    const grossMarginPct = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
    const trucks = Math.round(totalKm / r.kmPerTruck);
    const avgKmPerCustomer = r.customers > 0 ? Math.round(r.soldKm / r.customers) : 0;
    const euSharePct = (r.soldKm / EU_MUNICIPAL_TAM_KM) * 100;
    const dataSharePct = totalRevenue > 0 ? (r.dataRevenue / totalRevenue) * 100 : 0;
    prevCustomers = r.customers;
    return {
      year: r.year,
      yearIndex: r.yearIndex,
      wave: r.wave,
      pilotKm: r.pilotKm,
      customers: r.customers,
      soldKm: r.soldKm,
      effectiveRate: r.effectiveRate,
      grossNewCustomers,
      pilotRevenue: r.pilotRevenue,
      dataRevenue: r.dataRevenue,
      varCostPerKm: r.varCostPerKm,
      kmPerTruck: r.kmPerTruck,
      subscriptionRevenue,
      setupRevenue,
      totalRevenue,
      variableCosts,
      grossProfit,
      grossMarginPct,
      trucks,
      avgKmPerCustomer,
      euSharePct,
      dataSharePct,
    };
  });
}

// Base Case: Years 1-5 match docs/cost revenue model.md (0% churn booked in Y1-5 table, 5% churn applied from Y6 onward).
const baseRaw: RawYearInput[] = [
  { year: 2027, yearIndex: 1, wave: "DE (Pilot)",     pilotKm: 300, customers: 0,   soldKm: 0,       effectiveRate: 75.0,   pilotRevenue: 40_000, dataRevenue: 0,         varCostPerKm: VAR_COST_SETUP_A, kmPerTruck: 50, churnOverride: 0 },
  { year: 2028, yearIndex: 2, wave: "DE (Saxony)",    pilotKm: 0,   customers: 7,   soldKm: 2_750,   effectiveRate: 75.0,   pilotRevenue: 0,      dataRevenue: 0,         varCostPerKm: VAR_COST_SETUP_A, kmPerTruck: 50, churnOverride: 0 },
  { year: 2029, yearIndex: 3, wave: "DE (Saxony+)",   pilotKm: 0,   customers: 28,  soldKm: 10_100,  effectiveRate: 75.0,   pilotRevenue: 0,      dataRevenue: 25_000,    varCostPerKm: VAR_COST_SETUP_A, kmPerTruck: 50, churnOverride: 0 },
  { year: 2030, yearIndex: 4, wave: "Germany",        pilotKm: 0,   customers: 62,  soldKm: 22_650,  effectiveRate: 75.0,   pilotRevenue: 0,      dataRevenue: 80_000,    varCostPerKm: VAR_COST_SETUP_A, kmPerTruck: 50, churnOverride: 0 },
  { year: 2031, yearIndex: 5, wave: "DE + DACH",      pilotKm: 0,   customers: 108, soldKm: 40_900,  effectiveRate: 73.533, pilotRevenue: 0,      dataRevenue: 200_000,   varCostPerKm: VAR_COST_SETUP_A, kmPerTruck: 50, churnOverride: 0 },
  { year: 2032, yearIndex: 6, wave: "DACH",           pilotKm: 0,   customers: 175, soldKm: 62_000,  effectiveRate: 73.5,   pilotRevenue: 0,      dataRevenue: 330_000,   varCostPerKm: 26.0,             kmPerTruck: 50 },
  { year: 2033, yearIndex: 7, wave: "+Benelux/FR/NO", pilotKm: 0,   customers: 270, soldKm: 88_000,  effectiveRate: 73.5,   pilotRevenue: 0,      dataRevenue: 590_000,   varCostPerKm: 25.0,             kmPerTruck: 50 },
  { year: 2034, yearIndex: 8, wave: "+PL/CZ/EU Core", pilotKm: 0,   customers: 385, soldKm: 116_000, effectiveRate: 73.5,   pilotRevenue: 0,      dataRevenue: 950_000,   varCostPerKm: 24.0,             kmPerTruck: 50 },
  { year: 2035, yearIndex: 9, wave: "+UK / Pan-EU",   pilotKm: 0,   customers: 515, soldKm: 145_000, effectiveRate: 73.5,   pilotRevenue: 0,      dataRevenue: 1_400_000, varCostPerKm: 23.0,             kmPerTruck: 50 },
  { year: 2036, yearIndex: 10, wave: "+NA Pilot",     pilotKm: 0,   customers: 660, soldKm: 175_000, effectiveRate: 73.5,   pilotRevenue: 0,      dataRevenue: 1_980_000, varCostPerKm: 22.0,             kmPerTruck: 50 },
];

// Conservative: Municipality-data-adjusted town sizes (~222 km avg), €0 grant-only Y1 pilot revenue, 7% churn, Setup B cost floor.
const conservativeRaw: RawYearInput[] = [
  { year: 2027, yearIndex: 1, wave: "DE (Grant Pilot)", pilotKm: 300, customers: 0,   soldKm: 0,      effectiveRate: 75.0, pilotRevenue: 0, dataRevenue: 0,       varCostPerKm: VAR_COST_SETUP_B, kmPerTruck: 45 },
  { year: 2028, yearIndex: 2, wave: "DE (Saxony)",      pilotKm: 0,   customers: 5,   soldKm: 1_200,  effectiveRate: 72.0, pilotRevenue: 0, dataRevenue: 0,       varCostPerKm: VAR_COST_SETUP_B, kmPerTruck: 45 },
  { year: 2029, yearIndex: 3, wave: "DE (Saxony+)",     pilotKm: 0,   customers: 18,  soldKm: 4_400,  effectiveRate: 72.0, pilotRevenue: 0, dataRevenue: 10_000,  varCostPerKm: VAR_COST_SETUP_B, kmPerTruck: 45 },
  { year: 2030, yearIndex: 4, wave: "Germany",          pilotKm: 0,   customers: 40,  soldKm: 9_600,  effectiveRate: 71.0, pilotRevenue: 0, dataRevenue: 30_000,  varCostPerKm: 34.0,             kmPerTruck: 45 },
  { year: 2031, yearIndex: 5, wave: "Germany",          pilotKm: 0,   customers: 72,  soldKm: 17_000, effectiveRate: 71.0, pilotRevenue: 0, dataRevenue: 70_000,  varCostPerKm: 33.5,             kmPerTruck: 45 },
  { year: 2032, yearIndex: 6, wave: "DE + DACH",        pilotKm: 0,   customers: 115, soldKm: 26_500, effectiveRate: 70.0, pilotRevenue: 0, dataRevenue: 120_000, varCostPerKm: 33.0,             kmPerTruck: 45 },
  { year: 2033, yearIndex: 7, wave: "DACH",             pilotKm: 0,   customers: 165, soldKm: 37_500, effectiveRate: 70.0, pilotRevenue: 0, dataRevenue: 180_000, varCostPerKm: 32.5,             kmPerTruck: 45 },
  { year: 2034, yearIndex: 8, wave: "+Benelux/Nordics", pilotKm: 0,   customers: 225, soldKm: 50_500, effectiveRate: 70.0, pilotRevenue: 0, dataRevenue: 260_000, varCostPerKm: 32.0,             kmPerTruck: 45 },
  { year: 2035, yearIndex: 9, wave: "+FR / PL",         pilotKm: 0,   customers: 290, soldKm: 65_000, effectiveRate: 70.0, pilotRevenue: 0, dataRevenue: 350_000, varCostPerKm: 31.5,             kmPerTruck: 45 },
  { year: 2036, yearIndex: 10, wave: "EU Core",         pilotKm: 0,   customers: 360, soldKm: 80_000, effectiveRate: 70.0, pilotRevenue: 0, dataRevenue: 440_000, varCostPerKm: 31.0,             kmPerTruck: 45 },
];

// Upside: Multi-country waste-group partnerships (Remondis/Veolia/PreZero), Enterprise mix & indexation (€80/km), 3% churn, 60 km/truck at scale.
const upsideRaw: RawYearInput[] = [
  { year: 2027, yearIndex: 1, wave: "DE (Pilot)",     pilotKm: 300, customers: 0,     soldKm: 0,       effectiveRate: 75.0, pilotRevenue: 40_000, dataRevenue: 0,         varCostPerKm: VAR_COST_SETUP_A, kmPerTruck: 50 },
  { year: 2028, yearIndex: 2, wave: "DE (Saxony+)",   pilotKm: 0,   customers: 10,    soldKm: 3_800,   effectiveRate: 76.0, pilotRevenue: 0,      dataRevenue: 0,         varCostPerKm: VAR_COST_SETUP_A, kmPerTruck: 50 },
  { year: 2029, yearIndex: 3, wave: "Germany",        pilotKm: 0,   customers: 42,    soldKm: 14_500,  effectiveRate: 77.0, pilotRevenue: 0,      dataRevenue: 50_000,    varCostPerKm: 26.0,             kmPerTruck: 52 },
  { year: 2030, yearIndex: 4, wave: "DE + DACH",      pilotKm: 0,   customers: 95,    soldKm: 33_000,  effectiveRate: 78.0, pilotRevenue: 0,      dataRevenue: 160_000,   varCostPerKm: 25.0,             kmPerTruck: 54 },
  { year: 2031, yearIndex: 5, wave: "DACH + Benelux", pilotKm: 0,   customers: 175,   soldKm: 60_000,  effectiveRate: 78.0, pilotRevenue: 0,      dataRevenue: 400_000,   varCostPerKm: 24.0,             kmPerTruck: 55 },
  { year: 2032, yearIndex: 6, wave: "+FR / Nordics",  pilotKm: 0,   customers: 290,   soldKm: 96_000,  effectiveRate: 79.0, pilotRevenue: 0,      dataRevenue: 800_000,   varCostPerKm: 23.0,             kmPerTruck: 56 },
  { year: 2033, yearIndex: 7, wave: "+PL/CZ/UK",      pilotKm: 0,   customers: 445,   soldKm: 142_000, effectiveRate: 79.0, pilotRevenue: 0,      dataRevenue: 1_400_000, varCostPerKm: 22.0,             kmPerTruck: 57 },
  { year: 2034, yearIndex: 8, wave: "Pan-EU + UK",    pilotKm: 0,   customers: 635,   soldKm: 195_000, effectiveRate: 80.0, pilotRevenue: 0,      dataRevenue: 2_200_000, varCostPerKm: 21.0,             kmPerTruck: 58 },
  { year: 2035, yearIndex: 9, wave: "+NA Launch",     pilotKm: 0,   customers: 855,   soldKm: 252_000, effectiveRate: 80.0, pilotRevenue: 0,      dataRevenue: 3_150_000, varCostPerKm: 20.5,             kmPerTruck: 59 },
  { year: 2036, yearIndex: 10, wave: "EU + UK + NA",  pilotKm: 0,   customers: 1_100, soldKm: 310_000, effectiveRate: 80.0, pilotRevenue: 0,      dataRevenue: 4_250_000, varCostPerKm: 20.0,             kmPerTruck: 60 },
];

export const SCENARIOS: Record<ScenarioSpec["id"], ScenarioSpec> = {
  conservative: {
    id: "conservative",
    label: "Conservative",
    badge: "SCENARIO · CONSERVATIVE",
    summary: "Municipality-adjusted town sizes, Setup B cost floor, slower municipal buying, 7% churn, grant-only Y1 pilot.",
    churnPct: 7,
    y10Price: "€70",
    y10Hardware: "Setup B · €31",
    kmPerTruckLabel: "45 km / truck",
    rows: buildSeries(conservativeRaw, 0.07),
  },
  base: {
    id: "base",
    label: "Base",
    badge: "SCENARIO · BASE (ANCHORED Y1–5)",
    summary: "Matches existing Y1–5 financial model, then expands across DACH, EU Core, UK and first NA pilot with 5% churn.",
    churnPct: 5,
    y10Price: "€73.50",
    y10Hardware: "Setup A · €22",
    kmPerTruckLabel: "50 km / truck",
    rows: buildSeries(baseRaw, 0.05),
  },
  upside: {
    id: "upside",
    label: "Upside",
    badge: "SCENARIO · UPSIDE",
    summary: "Multi-country waste-operator partnerships accelerate rollout; higher Enterprise mix (€80/km) and 3% churn.",
    churnPct: 3,
    y10Price: "€80",
    y10Hardware: "Setup A · €20",
    kmPerTruckLabel: "50 → 60 km / truck",
    rows: buildSeries(upsideRaw, 0.03),
  },
};

/** Years 1–3 three-lens comparison for Slide 3 (shows how accounting & town-size adjustments move Y1–3). */
export interface Years1to3Lens {
  id: "base" | "muni" | "recognised";
  label: string;
  tag: string;
  note: string;
  years: {
    year: number;
    pilotKm: number;
    customers: number;
    soldKm: number;
    subRevenue: number;
    pilotRevenue: number;
    /** Setup fees and data licensing */
    otherRevenue: number;
    totalRevenue: number;
  }[];
}

export const YEARS_1_TO_3_LENSES: Record<Years1to3Lens["id"], Years1to3Lens> = {
  base: {
    id: "base",
    label: "Base model (Year-end ARR)",
    tag: "Base model",
    note: "Every customer billed for a full year.",
    years: [
      { year: 2027, pilotKm: 300, customers: 0, soldKm: 0, subRevenue: 0, pilotRevenue: 40_000, otherRevenue: 0, totalRevenue: 40_000 },
      { year: 2028, pilotKm: 0, customers: 7, soldKm: 2_750, subRevenue: 206_250, pilotRevenue: 0, otherRevenue: 17_500, totalRevenue: 223_750 },
      { year: 2029, pilotKm: 0, customers: 28, soldKm: 10_100, subRevenue: 757_500, pilotRevenue: 0, otherRevenue: 77_500, totalRevenue: 835_000 },
    ],
  },
  muni: {
    id: "muni",
    label: "Municipality-data adjusted",
    tag: "Stress case",
    note: "Same customers, measured road lengths. Grant-only pilot.",
    years: [
      { year: 2027, pilotKm: 300, customers: 0, soldKm: 0, subRevenue: 0, pilotRevenue: 0, otherRevenue: 0, totalRevenue: 0 },
      { year: 2028, pilotKm: 0, customers: 7, soldKm: 1_830, subRevenue: 137_250, pilotRevenue: 0, otherRevenue: 17_500, totalRevenue: 154_750 },
      { year: 2029, pilotKm: 0, customers: 28, soldKm: 6_800, subRevenue: 510_000, pilotRevenue: 0, otherRevenue: 77_500, totalRevenue: 587_500 },
    ],
  },
  recognised: {
    id: "recognised",
    label: "Mid-year recognised revenue",
    tag: "Timing view",
    note: "New customers billed for 6 months. Grant-only pilot.",
    years: [
      { year: 2027, pilotKm: 300, customers: 0, soldKm: 0, subRevenue: 0, pilotRevenue: 0, otherRevenue: 0, totalRevenue: 0 },
      { year: 2028, pilotKm: 0, customers: 7, soldKm: 2_750, subRevenue: 103_125, pilotRevenue: 0, otherRevenue: 17_500, totalRevenue: 120_625 },
      { year: 2029, pilotKm: 0, customers: 28, soldKm: 10_100, subRevenue: 481_875, pilotRevenue: 0, otherRevenue: 77_500, totalRevenue: 559_375 },
    ],
  },
};

/** Years 1–4 P&L and cash runway (Setup A vs Setup B) from docs/cost revenue model.md */
export const RUNWAY_Y1_TO_Y4 = [
  { year: 2027, label: "Y1 · 2027", rev: 40_000,    varA: 7_960,   fixed: 135_000,  team: 7,  funding: 125_000, fundingLabel: "EXIST €125k", ebitdaA: -102_960, cashA: 22_040,  ebitdaB: -105_280, cashB: 19_720 },
  { year: 2028, label: "Y2 · 2028", rev: 223_750,   varA: 72_967,  fixed: 600_000,  team: 7,  funding: 750_000, fundingLabel: "Seed €750k",  ebitdaA: -449_217, cashA: 322_823, ebitdaB: -470_483, cashB: 299_237 },
  { year: 2029, label: "Y3 · 2029", rev: 835_000,   varA: 267_987, fixed: 710_000,  team: 7,  funding: 0,       fundingLabel: "—",           ebitdaA: -142_987, cashA: 179_837, ebitdaB: -221_093, cashB: 78_143 },
  { year: 2030, label: "Y4 · 2030", rev: 1_863_750, varA: 600_980, fixed: 1_200_000,team: 12, funding: 0,       fundingLabel: "Break-even", ebitdaA: 62_770,   cashA: 242_607, ebitdaB: -112_390, cashB: -34_247 },
];

/** Real examples for 20 km and 100 km derived directly from docs/road-networks/municipalities.csv */
export const KM_EXAMPLES = [
  {
    km: 20,
    example: "Like Dommitzsch, 2,206 residents",
    essentials: 1_000,
    pro: 1_500,
    enterprise: 2_000,
    setup: 2_500,
    setupRatio: "1.67× Pro ARR",
    firstYearPro: 4_000,
    dedicatedTrucks: 1,
    dedicatedCost: 937,
    dedicatedPerKm: "€46.83/km",
    dedicatedGm: "38%",
    sharedCost: 531,
    sharedPerKm: "€26.53/km",
    sharedGm: "65%",
    setupBCost: 685,
    setupBGm: "54%",
    verdict: "Sell through a shared fleet",
  },
  {
    km: 100,
    example: "Like Reichenbach, 19,510 residents",
    essentials: 5_000,
    pro: 7_500,
    enterprise: 10_000,
    setup: 2_500,
    setupRatio: "0.33× Pro ARR",
    firstYearPro: 10_000,
    dedicatedTrucks: 2,
    dedicatedCost: 2_653,
    dedicatedPerKm: "€26.53/km",
    dedicatedGm: "65%",
    sharedCost: 2_653,
    sharedPerKm: "€26.53/km",
    sharedGm: "65%",
    setupBCost: 3_427,
    setupBGm: "54%",
    verdict: "Sell direct",
  },
];

export function formatEurCompact(amount: number): string {
  const sign = amount < 0 ? "−" : "";
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) return `${sign}€${(Math.round(abs / 10_000) / 100).toFixed(2)}m`;
  if (abs >= 10_000) return `${sign}€${Math.round(abs / 1_000)}k`;
  if (abs >= 1_000) return `${sign}€${(Math.round(abs / 100) / 10).toFixed(1).replace(/\.0$/, "")}k`;
  return `${sign}€${Math.round(abs)}`;
}

export function formatEurExact(amount: number): string {
  const sign = amount < 0 ? "−" : "";
  return `${sign}€${Math.round(Math.abs(amount)).toLocaleString("en-GB")}`;
}

export function formatKm(km: number): string {
  return Math.round(km).toLocaleString("en-GB");
}

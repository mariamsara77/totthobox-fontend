export type TaxCategory =
  | "general"
  | "female_senior"
  | "disabled"
  | "freedom_fighter";

export type LocationZone = "metro" | "other_city" | "rural";

export interface TaxSlabConfig {
  limit: number | null;
  rate: number;
  label: string;
}

/**
 * Single source of truth for Bangladesh Income Tax & VAT parameters.
 *
 * TODO (OWNER MUST SUPPLY from current official NBR Finance Act / SRO):
 * 1. Set `fiscalYearLabel` and `lastUpdatedLabel`
 * 2. Verify `thresholds` by taxpayer category
 * 3. Verify `slabs` (limits and percentage rates)
 * 4. Verify `minimumTaxByZone` (metro, other_city, rural)
 * 5. Verify `rebateRule` (taxableIncomeRatio, investmentRatio, maxCapAmount)
 * 6. Verify `vatRates`
 * 7. Once all values are verified against the official NBR notification, set `verified: true`.
 */
export const TAX_RATES_CONFIG = {
  verified: false,
  fiscalYearLabel: "যাচাই-অপেক্ষমাণ (অনানুষ্ঠানিক রেফারেন্স)",
  lastUpdatedLabel: "যাচাই-অপেক্ষমাণ",
  nbrUrl: "https://nbr.gov.bd",
  thresholds: {
    general: 350000,
    female_senior: 400000,
    disabled: 475000,
    freedom_fighter: 500000,
  } as Record<TaxCategory, number>,
  minimumTaxByZone: {
    metro: 5000,
    other_city: 4000,
    rural: 3000,
  } as Record<LocationZone, number>,
  slabs: [
    { limit: 100000, rate: 0.05, label: "পরবর্তী ১,০০,০০০ টাকা" },
    { limit: 400000, rate: 0.1, label: "পরবর্তী ৪,০০,০০০ টাকা" },
    { limit: 500000, rate: 0.15, label: "পরবর্তী ৫,০০,০০০ টাকা" },
    { limit: 500000, rate: 0.2, label: "পরবর্তী ৫,০০,০০০ টাকা" },
    { limit: null, rate: 0.25, label: "অবশিষ্ট আয়ের ওপর" },
  ] as TaxSlabConfig[],
  rebateRule: {
    taxableIncomeRatio: 0.03,
    investmentRatio: 0.15,
    maxCapAmount: 1000000,
  },
  vatRates: [15, 10, 7.5, 5, 0],
} as const;

export function calculateBangladeshIncomeTax(params: {
  income: number;
  category: TaxCategory;
  zone: LocationZone;
  investment: number;
}) {
  const { income, category, zone, investment } = params;
  const threshold = TAX_RATES_CONFIG.thresholds[category];
  const minTax = TAX_RATES_CONFIG.minimumTaxByZone[zone];

  if (income <= threshold) {
    return {
      taxableIncome: 0,
      grossTax: 0,
      rebate: 0,
      netTax: 0,
      slabs: [] as { label: string; amount: number; rate: number; tax: number }[],
      effectiveRate: 0,
      isZeroTax: true,
    };
  }

  let remaining = income - threshold;
  const taxableIncome = remaining;
  let grossTax = 0;
  const slabs: { label: string; amount: number; rate: number; tax: number }[] = [];

  for (const slab of TAX_RATES_CONFIG.slabs) {
    if (remaining <= 0) break;
    const chunk = slab.limit === null ? remaining : Math.min(remaining, slab.limit);
    const tax = chunk * slab.rate;
    grossTax += tax;
    slabs.push({
      label: slab.label,
      amount: chunk,
      rate: Math.round(slab.rate * 100),
      tax,
    });
    remaining -= chunk;
  }

  // Unified rebate formula matching lib/content/tools/tax-vat-calculator.ts:
  // min(3% of taxable income, 15% of eligible investment, 10,00,000), capped at grossTax.
  const { taxableIncomeRatio, investmentRatio, maxCapAmount } =
    TAX_RATES_CONFIG.rebateRule;
  const rawRebate = Math.min(
    taxableIncome * taxableIncomeRatio,
    Math.max(0, investment) * investmentRatio,
    maxCapAmount,
  );
  const rebate = Math.min(rawRebate, grossTax);

  let netTax = grossTax - rebate;
  if (netTax > 0 && netTax < minTax) {
    netTax = minTax;
  }

  const effectiveRate = income > 0 ? (netTax / income) * 100 : 0;

  return {
    taxableIncome,
    grossTax,
    rebate,
    netTax,
    slabs,
    effectiveRate,
    isZeroTax: false,
  };
}

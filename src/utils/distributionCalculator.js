/**
 * Accrual-to-Cash Distribution Calculator
 * Converts accrual-based P&L into cash-basis distributable amount
 */

/**
 * Parse a numeric value from various formats (handles currency, commas, parentheses for negatives)
 */
export function parseNumber(value) {
  if (typeof value === 'number') return value;
  if (value === null || value === undefined || value === '') return 0;

  let str = String(value).trim();

  // Handle parentheses for negative numbers: (1,234) -> -1234
  const isNegative = str.startsWith('(') && str.endsWith(')');
  if (isNegative) {
    str = str.slice(1, -1);
  }

  // Remove currency symbols and commas
  str = str.replace(/[$,]/g, '');

  const num = parseFloat(str);
  if (isNaN(num)) return 0;

  return isNegative ? -num : num;
}

/**
 * Format number as currency
 */
export function formatCurrency(value) {
  if (value === null || value === undefined) return '-';
  const absValue = Math.abs(value);
  const formatted = absValue.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
  return value < 0 ? `(${formatted})` : formatted;
}

/**
 * Format number as percentage
 */
export function formatPercent(value) {
  if (value === null || value === undefined || !isFinite(value)) return '-';
  return `${value.toFixed(1)}%`;
}

/**
 * Calculate distribution from accrual P&L with cash adjustments
 *
 * Formula:
 * Net Operating Income (from P&L)
 * + Beginning Cash Balance
 * - Change in AR (increase = cash not collected)
 * + Change in AP (increase = cash not paid out)
 * - Real Estate Tax Reserve
 * - Insurance Reserve
 * - CapEx/Replacement Reserve
 * - Debt Service (Principal + Interest)
 * - Operating Reserve Buffer
 * = Cash Available for Distribution
 */
export function calculateDistribution(inputs) {
  const {
    // P&L Items (from Excel or manual entry)
    totalRevenue = 0,
    totalExpenses = 0,
    noi = null, // If provided, use directly; otherwise calculate from revenue - expenses

    // Balance Sheet Adjustments
    beginningCash = 0,
    arBeginning = 0,
    arEnding = 0,
    apBeginning = 0,
    apEnding = 0,

    // Reserve Holdbacks
    realEstateTaxReserve = 0,
    insuranceReserve = 0,
    capexReserve = 0,

    // Debt Service
    debtServicePrincipal = 0,
    debtServiceInterest = 0,

    // Operating Reserve
    operatingReservePercent = 0,
    minimumCashBalance = 0,

    // Property Info (optional)
    propertyName = '',
    quarter = '',
    unitCount = 0
  } = inputs;

  // Calculate NOI if not provided directly
  const calculatedNOI = noi !== null ? parseNumber(noi) : (parseNumber(totalRevenue) - parseNumber(totalExpenses));

  // Cash adjustments
  const arChange = parseNumber(arEnding) - parseNumber(arBeginning); // Positive = cash not collected
  const apChange = parseNumber(apEnding) - parseNumber(apBeginning); // Positive = cash not paid out

  // AR increase means less cash collected, so subtract
  // AP increase means less cash paid out, so add
  const arAdjustment = -arChange; // Negative because AR increase = less cash
  const apAdjustment = apChange;  // Positive because AP increase = more cash retained

  // Total reserves
  const totalReserves = parseNumber(realEstateTaxReserve) +
                        parseNumber(insuranceReserve) +
                        parseNumber(capexReserve);

  // Total debt service
  const totalDebtService = parseNumber(debtServicePrincipal) + parseNumber(debtServiceInterest);

  // Calculate cash flow before distribution
  const cashFlowBeforeDistribution =
    calculatedNOI +
    parseNumber(beginningCash) +
    arAdjustment +
    apAdjustment -
    totalReserves -
    totalDebtService;

  // Operating reserve (% of NOI or fixed amount)
  const operatingReserve = calculatedNOI * (parseNumber(operatingReservePercent) / 100);

  // Cash available after all holdbacks
  const cashAfterHoldbacks = cashFlowBeforeDistribution - operatingReserve;

  // Ensure minimum cash balance maintained
  const minCash = parseNumber(minimumCashBalance);
  const distributableCash = Math.max(0, cashAfterHoldbacks - minCash);

  // Ending cash balance (what remains after distribution)
  const endingCashBalance = cashAfterHoldbacks - distributableCash;

  // Per-unit calculations (if unit count provided)
  const perUnitNOI = unitCount > 0 ? calculatedNOI / unitCount : null;
  const perUnitDistribution = unitCount > 0 ? distributableCash / unitCount : null;

  // Distribution yield (annualized if quarterly)
  const annualizedDistribution = distributableCash * 4; // Assuming quarterly

  return {
    // Summary
    propertyName,
    quarter,
    unitCount: parseNumber(unitCount),

    // P&L to Cash Bridge
    breakdown: {
      totalRevenue: parseNumber(totalRevenue),
      totalExpenses: parseNumber(totalExpenses),
      netOperatingIncome: calculatedNOI,

      beginningCash: parseNumber(beginningCash),

      arBeginning: parseNumber(arBeginning),
      arEnding: parseNumber(arEnding),
      arChange: arChange,
      arAdjustment: arAdjustment,

      apBeginning: parseNumber(apBeginning),
      apEnding: parseNumber(apEnding),
      apChange: apChange,
      apAdjustment: apAdjustment,

      cashFromOperations: calculatedNOI + arAdjustment + apAdjustment,

      realEstateTaxReserve: parseNumber(realEstateTaxReserve),
      insuranceReserve: parseNumber(insuranceReserve),
      capexReserve: parseNumber(capexReserve),
      totalReserves: totalReserves,

      debtServicePrincipal: parseNumber(debtServicePrincipal),
      debtServiceInterest: parseNumber(debtServiceInterest),
      totalDebtService: totalDebtService,

      operatingReservePercent: parseNumber(operatingReservePercent),
      operatingReserve: operatingReserve,

      minimumCashBalance: minCash,

      cashFlowBeforeDistribution: cashFlowBeforeDistribution,
      cashAfterHoldbacks: cashAfterHoldbacks,
      distributableCash: distributableCash,
      endingCashBalance: endingCashBalance
    },

    // Key Metrics
    metrics: {
      noiMargin: parseNumber(totalRevenue) > 0
        ? (calculatedNOI / parseNumber(totalRevenue)) * 100
        : 0,
      distributionYield: calculatedNOI > 0
        ? (distributableCash / calculatedNOI) * 100
        : 0,
      perUnitNOI,
      perUnitDistribution,
      annualizedDistribution,
      cashRetentionRate: calculatedNOI > 0
        ? ((calculatedNOI - distributableCash) / calculatedNOI) * 100
        : 0
    },

    // Confidence indicators
    confidence: {
      hasArApAdjustments: arChange !== 0 || apChange !== 0,
      reservesSet: totalReserves > 0,
      debtServiceIncluded: totalDebtService > 0,
      operatingReserveIncluded: operatingReserve > 0,
      minimumCashMaintained: endingCashBalance >= minCash,
      isPositiveDistribution: distributableCash > 0
    }
  };
}

/**
 * Extract P&L values from Excel data by searching for common line item names
 */
export function extractPLValues(data, columnIndex) {
  const { headers, rows } = data;

  // Common P&L line item patterns
  const patterns = {
    totalRevenue: [
      /^total\s*(rental\s*)?revenue$/i,
      /^total\s*income$/i,
      /^gross\s*(potential\s*)?rent$/i,
      /^effective\s*gross\s*income$/i,
      /^egi$/i
    ],
    totalExpenses: [
      /^total\s*(operating\s*)?expenses$/i,
      /^total\s*opex$/i,
      /^operating\s*expenses$/i
    ],
    noi: [
      /^net\s*operating\s*income$/i,
      /^noi$/i,
      /^income\s*from\s*operations$/i
    ]
  };

  const values = {
    totalRevenue: null,
    totalExpenses: null,
    noi: null
  };

  // Search through rows for matching patterns
  rows.forEach((row) => {
    const description = String(row[0] || '').trim();

    for (const [key, patternList] of Object.entries(patterns)) {
      if (values[key] !== null) continue; // Already found

      for (const pattern of patternList) {
        if (pattern.test(description)) {
          values[key] = parseNumber(row[columnIndex]);
          break;
        }
      }
    }
  });

  return values;
}

/**
 * Generate waterfall data for visualization
 */
export function generateWaterfallData(breakdown) {
  return [
    { label: 'Net Operating Income', value: breakdown.netOperatingIncome, type: 'positive', isTotal: false },
    { label: 'Beginning Cash', value: breakdown.beginningCash, type: breakdown.beginningCash >= 0 ? 'positive' : 'negative', isTotal: false },
    { label: 'AR Adjustment', value: breakdown.arAdjustment, type: breakdown.arAdjustment >= 0 ? 'positive' : 'negative', isTotal: false },
    { label: 'AP Adjustment', value: breakdown.apAdjustment, type: breakdown.apAdjustment >= 0 ? 'positive' : 'negative', isTotal: false },
    { label: 'RE Tax Reserve', value: -breakdown.realEstateTaxReserve, type: 'negative', isTotal: false },
    { label: 'Insurance Reserve', value: -breakdown.insuranceReserve, type: 'negative', isTotal: false },
    { label: 'CapEx Reserve', value: -breakdown.capexReserve, type: 'negative', isTotal: false },
    { label: 'Debt Service', value: -breakdown.totalDebtService, type: 'negative', isTotal: false },
    { label: 'Operating Reserve', value: -breakdown.operatingReserve, type: 'negative', isTotal: false },
    { label: 'Min Cash Hold', value: -breakdown.minimumCashBalance, type: 'negative', isTotal: false },
    { label: 'Distributable Cash', value: breakdown.distributableCash, type: 'total', isTotal: true }
  ].filter(item => !item.isTotal || item.value !== 0 || item.label === 'Distributable Cash');
}

/**
 * Distribution Calculator Utility
 * Converts accrual-based P&L to cash-based distributable amount
 */

import { formatCurrency, formatPercent } from './varianceCalculator';

/**
 * Parse a numeric value from various formats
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
 * Calculate the distribution waterfall from accrual P&L to cash distribution
 *
 * @param {Object} inputs - Distribution calculation inputs
 * @param {number} inputs.netOperatingIncome - NOI from P&L (accrual basis)
 * @param {number} inputs.beginningCashBalance - Cash balance at start of period
 * @param {number} inputs.accountsPayable - Outstanding AP that needs to be paid
 * @param {number} inputs.accountsReceivable - AR collected vs accrued (adjustment)
 * @param {number} inputs.debtService - Total debt service (P&I) for the period
 * @param {number} inputs.realEstateTaxHoldback - Reserve for property taxes
 * @param {number} inputs.insuranceHoldback - Reserve for insurance premiums
 * @param {number} inputs.capexHoldback - Reserve for capital expenditures
 * @param {number} inputs.operatingReserve - Additional operating reserve
 * @param {number} inputs.minimumCashBalance - Minimum cash to retain on property
 * @returns {Object} Distribution calculation results
 */
export function calculateDistribution(inputs) {
  const {
    netOperatingIncome = 0,
    beginningCashBalance = 0,
    accountsPayable = 0,
    accountsReceivable = 0,
    debtService = 0,
    realEstateTaxHoldback = 0,
    insuranceHoldback = 0,
    capexHoldback = 0,
    operatingReserve = 0,
    minimumCashBalance = 0
  } = inputs;

  // Step 1: Start with NOI (accrual basis)
  const noi = parseNumber(netOperatingIncome);

  // Step 2: Cash adjustments
  const apAdjustment = -parseNumber(accountsPayable); // Subtract AP (money we owe)
  const arAdjustment = parseNumber(accountsReceivable); // Add/subtract AR variance

  // Step 3: Cash from operations
  const cashFromOperations = noi + apAdjustment + arAdjustment;

  // Step 4: Debt service
  const debtServiceAmount = parseNumber(debtService);
  const cashAfterDebtService = cashFromOperations - debtServiceAmount;

  // Step 5: Calculate holdbacks
  const taxHoldback = parseNumber(realEstateTaxHoldback);
  const insHoldback = parseNumber(insuranceHoldback);
  const capexReserve = parseNumber(capexHoldback);
  const opReserve = parseNumber(operatingReserve);
  const totalHoldbacks = taxHoldback + insHoldback + capexReserve + opReserve;

  // Step 6: Cash available before minimum balance
  const cashBeforeMinimum = cashAfterDebtService - totalHoldbacks;

  // Step 7: Consider beginning balance and minimum required
  const beginningCash = parseNumber(beginningCashBalance);
  const minCash = parseNumber(minimumCashBalance);

  // Total cash available = beginning cash + net cash flow - minimum balance
  const totalCashAvailable = beginningCash + cashBeforeMinimum;
  const cashAboveMinimum = Math.max(0, totalCashAvailable - minCash);

  // Step 8: Distributable cash (cannot be negative)
  const distributableCash = Math.max(0, cashAboveMinimum);

  // Build the waterfall for display
  const waterfall = [
    {
      label: 'Net Operating Income (Accrual)',
      value: noi,
      isSubtotal: false,
      isNOI: true
    },
    {
      label: 'Less: Accounts Payable',
      value: apAdjustment,
      isSubtotal: false
    },
    {
      label: 'Plus/Less: A/R Adjustment',
      value: arAdjustment,
      isSubtotal: false
    },
    {
      label: 'Cash from Operations',
      value: cashFromOperations,
      isSubtotal: true
    },
    {
      label: 'Less: Debt Service (P&I)',
      value: -debtServiceAmount,
      isSubtotal: false
    },
    {
      label: 'Cash After Debt Service',
      value: cashAfterDebtService,
      isSubtotal: true
    },
    {
      label: 'Less: Real Estate Tax Holdback',
      value: -taxHoldback,
      isSubtotal: false,
      isHoldback: true
    },
    {
      label: 'Less: Insurance Holdback',
      value: -insHoldback,
      isSubtotal: false,
      isHoldback: true
    },
    {
      label: 'Less: CapEx Reserve',
      value: -capexReserve,
      isSubtotal: false,
      isHoldback: true
    },
    {
      label: 'Less: Operating Reserve',
      value: -opReserve,
      isSubtotal: false,
      isHoldback: true
    },
    {
      label: 'Net Cash Flow for Period',
      value: cashBeforeMinimum,
      isSubtotal: true
    },
    {
      label: 'Plus: Beginning Cash Balance',
      value: beginningCash,
      isSubtotal: false
    },
    {
      label: 'Total Cash Available',
      value: totalCashAvailable,
      isSubtotal: true
    },
    {
      label: 'Less: Minimum Cash Balance',
      value: -minCash,
      isSubtotal: false
    },
    {
      label: 'Distributable Cash',
      value: distributableCash,
      isSubtotal: true,
      isFinal: true
    }
  ];

  // Summary metrics
  const summary = {
    noi,
    cashFromOperations,
    cashAfterDebtService,
    totalHoldbacks,
    distributableCash,
    endingCashBalance: totalCashAvailable - distributableCash,
    debtServiceCoverageRatio: debtServiceAmount > 0 ? noi / debtServiceAmount : null,
    distributionYield: noi > 0 ? (distributableCash / noi) * 100 : 0
  };

  return {
    waterfall,
    summary,
    inputs: {
      netOperatingIncome: noi,
      beginningCashBalance: beginningCash,
      accountsPayable: parseNumber(accountsPayable),
      accountsReceivable: parseNumber(accountsReceivable),
      debtService: debtServiceAmount,
      realEstateTaxHoldback: taxHoldback,
      insuranceHoldback: insHoldback,
      capexHoldback: capexReserve,
      operatingReserve: opReserve,
      minimumCashBalance: minCash
    }
  };
}

/**
 * Extract NOI and other financial data from P&L Excel data
 * This attempts to find common P&L line items and extract their values
 *
 * @param {Object} excelData - Parsed Excel data with headers and rows
 * @param {Object} columnConfig - Column mapping configuration
 * @returns {Object} Extracted financial data
 */
export function extractFinancialsFromPL(excelData, columnConfig) {
  const { rows } = excelData;
  const { descriptionCol, actualCol } = columnConfig;

  const descIdx = parseInt(descriptionCol);
  const actualIdx = parseInt(actualCol);

  // Common P&L line item patterns
  const patterns = {
    noi: /net\s*operating\s*income|noi|operating\s*income/i,
    grossRevenue: /gross\s*(potential\s*)?rent|total\s*revenue|gross\s*income/i,
    totalExpenses: /total\s*(operating\s*)?expenses/i,
    realEstateTaxes: /real\s*estate\s*tax|property\s*tax/i,
    insurance: /insurance/i,
    debtService: /debt\s*service|mortgage|loan\s*payment/i
  };

  const extracted = {
    noi: null,
    grossRevenue: null,
    totalExpenses: null,
    realEstateTaxes: null,
    insurance: null,
    debtService: null
  };

  rows.forEach(row => {
    const description = String(row[descIdx] || '').trim();
    const value = parseNumber(row[actualIdx]);

    for (const [key, pattern] of Object.entries(patterns)) {
      if (pattern.test(description) && extracted[key] === null) {
        extracted[key] = value;
      }
    }
  });

  return extracted;
}

// Re-export formatting functions for convenience
export { formatCurrency, formatPercent };

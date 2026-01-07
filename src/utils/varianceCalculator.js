/**
 * Parse a numeric value from various formats (handles currency, commas, parentheses for negatives)
 */
function parseNumber(value) {
  if (typeof value === 'number') return value;
  if (value === null || value === undefined || value === '') return null;

  let str = String(value).trim();

  // Handle parentheses for negative numbers: (1,234) -> -1234
  const isNegative = str.startsWith('(') && str.endsWith(')');
  if (isNegative) {
    str = str.slice(1, -1);
  }

  // Remove currency symbols and commas
  str = str.replace(/[$,]/g, '');

  const num = parseFloat(str);
  if (isNaN(num)) return null;

  return isNegative ? -num : num;
}

/**
 * Calculate variance percentage
 */
function calculateVariancePercent(actual, budget) {
  if (budget === 0) {
    return actual === 0 ? 0 : Infinity;
  }
  return ((actual - budget) / Math.abs(budget)) * 100;
}

/**
 * Analyze P&L data and find variances meeting both thresholds
 */
export function analyzeVariances(data, config) {
  const { headers, rows } = data;
  const {
    descriptionCol,
    actualCol,
    budgetCol,
    percentThreshold,
    dollarThreshold
  } = config;

  const descIdx = parseInt(descriptionCol);
  const actualIdx = parseInt(actualCol);
  const budgetIdx = parseInt(budgetCol);

  const variances = [];

  rows.forEach((row, rowIndex) => {
    const description = row[descIdx] || '';
    const actualRaw = row[actualIdx];
    const budgetRaw = row[budgetIdx];

    const actual = parseNumber(actualRaw);
    const budget = parseNumber(budgetRaw);

    // Skip rows without valid numeric data
    if (actual === null || budget === null) return;

    // Skip rows that appear to be headers or totals (optional - can be removed)
    if (!description || description.trim() === '') return;

    const dollarVariance = actual - budget;
    const percentVariance = calculateVariancePercent(actual, budget);
    const absDollarVariance = Math.abs(dollarVariance);
    const absPercentVariance = Math.abs(percentVariance);

    // Check if variance meets BOTH thresholds
    const meetsDollarThreshold = absDollarVariance >= dollarThreshold;
    const meetsPercentThreshold = absPercentVariance >= percentThreshold;

    if (meetsDollarThreshold && meetsPercentThreshold) {
      variances.push({
        rowIndex: rowIndex + 2, // +2 for 1-based index and header row
        description: description,
        actual: actual,
        budget: budget,
        dollarVariance: dollarVariance,
        percentVariance: percentVariance,
        isFavorable: dollarVariance > 0 // Positive variance (for revenue) or could be customized
      });
    }
  });

  return {
    variances,
    summary: {
      totalRows: rows.length,
      varianceCount: variances.length,
      percentThreshold,
      dollarThreshold
    }
  };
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
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

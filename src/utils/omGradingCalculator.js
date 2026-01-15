/**
 * OM (Offering Memorandum) Grading Calculator
 * Analyzes real estate investment metrics and provides pass/fail grading
 */

// Default thresholds for investment metrics
export const DEFAULT_THRESHOLDS = {
  irr: { min: 15, target: 20, label: 'IRR', unit: '%' },
  cashOnCash: { min: 8, target: 12, label: 'Cash on Cash Return', unit: '%' },
  equityMultiple: { min: 1.8, target: 2.0, label: 'Equity Multiple', unit: 'x' },
  capRate: { min: 5, target: 7, label: 'Cap Rate', unit: '%' },
  dscr: { min: 1.2, target: 1.35, label: 'DSCR', unit: 'x' },
  occupancy: { min: 85, target: 93, label: 'Occupancy Rate', unit: '%' },
  rentGrowth: { min: 2, target: 3, label: 'Annual Rent Growth', unit: '%' },
  holdPeriod: { min: 3, max: 10, target: 5, label: 'Hold Period', unit: 'years' },
};

// Known column name mappings for OM files
const COLUMN_MAPPINGS = {
  irr: ['irr', 'internal rate of return', 'levered irr', 'project irr', 'unleveraged irr'],
  cashOnCash: ['cash on cash', 'coc', 'cash-on-cash', 'cash on cash return', 'coc return', 'avg cash on cash'],
  equityMultiple: ['equity multiple', 'em', 'multiple', 'equity mult', 'emx'],
  capRate: ['cap rate', 'cap', 'capitalization rate', 'going-in cap', 'exit cap', 'going in cap rate'],
  dscr: ['dscr', 'debt service coverage', 'debt service coverage ratio', 'debt coverage'],
  occupancy: ['occupancy', 'occupancy rate', 'occ', 'physical occupancy', 'economic occupancy'],
  rentGrowth: ['rent growth', 'annual rent growth', 'rental growth', 'rent increase'],
  holdPeriod: ['hold period', 'holding period', 'investment period', 'term'],
  purchasePrice: ['purchase price', 'acquisition price', 'price', 'total cost', 'acquisition cost'],
  noi: ['noi', 'net operating income', 'annual noi', 'year 1 noi', 'stabilized noi'],
  totalEquity: ['total equity', 'equity required', 'equity', 'equity investment', 'initial equity'],
  annualCashFlow: ['annual cash flow', 'cash flow', 'year 1 cash flow', 'avg annual cash flow', 'ncf'],
};

/**
 * Parse a numeric value from various formats
 */
export function parseNumber(value) {
  if (typeof value === 'number') return value;
  if (value === null || value === undefined || value === '') return null;

  let str = String(value).trim();

  // Handle percentage notation
  const isPercent = str.includes('%');
  str = str.replace(/%/g, '');

  // Handle currency and formatting
  str = str.replace(/[$,]/g, '');

  // Handle parentheses for negatives
  if (str.startsWith('(') && str.endsWith(')')) {
    str = '-' + str.slice(1, -1);
  }

  // Handle 'x' multiplier notation
  str = str.replace(/x$/i, '');

  const num = parseFloat(str);
  return isNaN(num) ? null : num;
}

/**
 * Auto-detect columns from headers
 */
export function detectColumns(headers) {
  const detected = {};

  headers.forEach((header, index) => {
    if (!header) return;
    const headerLower = String(header).toLowerCase().trim();

    for (const [metricKey, aliases] of Object.entries(COLUMN_MAPPINGS)) {
      if (aliases.some(alias => headerLower.includes(alias) || alias.includes(headerLower))) {
        if (!detected[metricKey]) {
          detected[metricKey] = index;
        }
      }
    }
  });

  return detected;
}

/**
 * Extract metrics from OM data
 */
export function extractMetrics(rows, headers, columnMapping) {
  const metrics = {};

  // Try to find metrics in the data
  // Strategy 1: Look for key-value pairs in rows
  for (const row of rows) {
    if (!row || row.length < 2) continue;

    const label = String(row[0] || '').toLowerCase().trim();

    for (const [metricKey, aliases] of Object.entries(COLUMN_MAPPINGS)) {
      if (aliases.some(alias => label.includes(alias) || alias.includes(label))) {
        // Find the first non-empty numeric value in the row
        for (let i = 1; i < row.length; i++) {
          const value = parseNumber(row[i]);
          if (value !== null) {
            metrics[metricKey] = value;
            break;
          }
        }
      }
    }
  }

  // Strategy 2: Use column mapping if provided
  if (columnMapping && Object.keys(columnMapping).length > 0) {
    for (const row of rows) {
      if (!row) continue;

      for (const [metricKey, colIndex] of Object.entries(columnMapping)) {
        if (colIndex !== undefined && colIndex !== null && row[colIndex] !== undefined) {
          const value = parseNumber(row[colIndex]);
          if (value !== null && !metrics[metricKey]) {
            metrics[metricKey] = value;
          }
        }
      }
    }
  }

  // Calculate derived metrics if we have the data
  if (!metrics.capRate && metrics.noi && metrics.purchasePrice) {
    metrics.capRate = (metrics.noi / metrics.purchasePrice) * 100;
  }

  if (!metrics.cashOnCash && metrics.annualCashFlow && metrics.totalEquity) {
    metrics.cashOnCash = (metrics.annualCashFlow / metrics.totalEquity) * 100;
  }

  return metrics;
}

/**
 * Grade a single metric
 */
export function gradeMetric(value, threshold) {
  if (value === null || value === undefined) {
    return { grade: 'N/A', status: 'missing', score: 0 };
  }

  const { min, target, max } = threshold;

  // Handle metrics with max thresholds (like hold period)
  if (max !== undefined) {
    if (value < min || value > max) {
      return { grade: 'F', status: 'fail', score: 0 };
    } else if (value >= min && value <= target) {
      return { grade: 'A', status: 'pass', score: 100 };
    } else {
      return { grade: 'B', status: 'pass', score: 80 };
    }
  }

  // Standard metrics (higher is better)
  if (value >= target) {
    return { grade: 'A', status: 'pass', score: 100 };
  } else if (value >= min) {
    const ratio = (value - min) / (target - min);
    const score = 70 + (ratio * 30);
    return { grade: 'B', status: 'pass', score: Math.round(score) };
  } else {
    const ratio = value / min;
    const score = Math.max(0, ratio * 70);
    return { grade: 'F', status: 'fail', score: Math.round(score) };
  }
}

/**
 * Calculate overall deal grade
 */
export function calculateOverallGrade(gradedMetrics) {
  const validGrades = Object.values(gradedMetrics).filter(g => g.status !== 'missing');

  if (validGrades.length === 0) {
    return { grade: 'N/A', status: 'incomplete', score: 0, passRate: 0 };
  }

  const totalScore = validGrades.reduce((sum, g) => sum + g.score, 0);
  const avgScore = totalScore / validGrades.length;
  const passCount = validGrades.filter(g => g.status === 'pass').length;
  const passRate = (passCount / validGrades.length) * 100;

  let grade, status;
  if (avgScore >= 90 && passRate === 100) {
    grade = 'A';
    status = 'strong-pass';
  } else if (avgScore >= 80 && passRate >= 80) {
    grade = 'B';
    status = 'pass';
  } else if (avgScore >= 70 && passRate >= 60) {
    grade = 'C';
    status = 'conditional';
  } else {
    grade = 'F';
    status = 'fail';
  }

  return { grade, status, score: Math.round(avgScore), passRate: Math.round(passRate) };
}

/**
 * Main grading function
 */
export function gradeOM(data, customThresholds = {}) {
  const { headers, rows } = data;
  const thresholds = { ...DEFAULT_THRESHOLDS, ...customThresholds };

  // Detect columns and extract metrics
  const detectedColumns = detectColumns(headers);
  const metrics = extractMetrics(rows, headers, detectedColumns);

  // Grade each metric
  const gradedMetrics = {};
  for (const [key, threshold] of Object.entries(thresholds)) {
    const value = metrics[key];
    gradedMetrics[key] = {
      ...gradeMetric(value, threshold),
      value,
      threshold,
      label: threshold.label,
      unit: threshold.unit,
    };
  }

  // Calculate overall grade
  const overall = calculateOverallGrade(gradedMetrics);

  return {
    metrics: gradedMetrics,
    overall,
    rawMetrics: metrics,
    detectedColumns,
  };
}

/**
 * Format a metric value for display
 */
export function formatMetricValue(value, unit) {
  if (value === null || value === undefined) return 'N/A';

  switch (unit) {
    case '%':
      return `${value.toFixed(2)}%`;
    case 'x':
      return `${value.toFixed(2)}x`;
    case 'years':
      return `${value.toFixed(1)} years`;
    default:
      return value.toLocaleString();
  }
}

/**
 * Get color for grade/status
 */
export function getGradeColor(status) {
  switch (status) {
    case 'strong-pass':
    case 'pass':
      return '#10b981'; // green
    case 'conditional':
      return '#f59e0b'; // amber
    case 'fail':
      return '#ef4444'; // red
    case 'missing':
    default:
      return '#6b7280'; // gray
  }
}

/**
 * Get grade display class
 */
export function getGradeClass(status) {
  switch (status) {
    case 'strong-pass':
    case 'pass':
      return 'grade-pass';
    case 'conditional':
      return 'grade-conditional';
    case 'fail':
      return 'grade-fail';
    case 'missing':
    default:
      return 'grade-missing';
  }
}

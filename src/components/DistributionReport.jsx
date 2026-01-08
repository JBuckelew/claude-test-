import { formatCurrency, formatPercent, generateWaterfallData } from '../utils/distributionCalculator';
import * as XLSX from 'xlsx';
import './DistributionReport.css';

function DistributionReport({ results, onBack, onReset }) {
  const { breakdown, metrics, confidence, propertyName, quarter, unitCount } = results;

  const waterfallData = generateWaterfallData(breakdown);

  // Find the max absolute value for scaling the waterfall bars
  const maxValue = Math.max(
    ...waterfallData.map(item => Math.abs(item.value)),
    breakdown.netOperatingIncome
  );

  const handleExportExcel = () => {
    // Create workbook with multiple sheets
    const wb = XLSX.utils.book_new();

    // Summary sheet
    const summaryData = [
      ['DISTRIBUTION CALCULATION SUMMARY'],
      [''],
      ['Property', propertyName || 'N/A'],
      ['Period', quarter || 'N/A'],
      ['Units', unitCount || 'N/A'],
      [''],
      ['DISTRIBUTABLE CASH', formatCurrency(breakdown.distributableCash)],
      [''],
      ['Key Metrics'],
      ['NOI Margin', formatPercent(metrics.noiMargin)],
      ['Distribution Yield', formatPercent(metrics.distributionYield)],
      ['Cash Retention Rate', formatPercent(metrics.cashRetentionRate)],
      ['Per Unit Distribution', metrics.perUnitDistribution ? formatCurrency(metrics.perUnitDistribution) : 'N/A'],
      ['Annualized Distribution', formatCurrency(metrics.annualizedDistribution)]
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

    // Detailed breakdown sheet
    const breakdownData = [
      ['ACCRUAL TO CASH BREAKDOWN'],
      [''],
      ['P&L (Accrual Basis)', ''],
      ['Total Revenue', formatCurrency(breakdown.totalRevenue)],
      ['Total Expenses', formatCurrency(breakdown.totalExpenses)],
      ['Net Operating Income', formatCurrency(breakdown.netOperatingIncome)],
      [''],
      ['Cash Adjustments', ''],
      ['Beginning Cash Balance', formatCurrency(breakdown.beginningCash)],
      ['AR Beginning', formatCurrency(breakdown.arBeginning)],
      ['AR Ending', formatCurrency(breakdown.arEnding)],
      ['AR Adjustment', formatCurrency(breakdown.arAdjustment)],
      ['AP Beginning', formatCurrency(breakdown.apBeginning)],
      ['AP Ending', formatCurrency(breakdown.apEnding)],
      ['AP Adjustment', formatCurrency(breakdown.apAdjustment)],
      [''],
      ['Reserve Holdbacks', ''],
      ['Real Estate Tax Reserve', formatCurrency(breakdown.realEstateTaxReserve)],
      ['Insurance Reserve', formatCurrency(breakdown.insuranceReserve)],
      ['CapEx Reserve', formatCurrency(breakdown.capexReserve)],
      ['Total Reserves', formatCurrency(breakdown.totalReserves)],
      [''],
      ['Debt Service', ''],
      ['Principal', formatCurrency(breakdown.debtServicePrincipal)],
      ['Interest', formatCurrency(breakdown.debtServiceInterest)],
      ['Total Debt Service', formatCurrency(breakdown.totalDebtService)],
      [''],
      ['Operating Buffer', ''],
      ['Operating Reserve %', `${breakdown.operatingReservePercent}%`],
      ['Operating Reserve $', formatCurrency(breakdown.operatingReserve)],
      ['Minimum Cash Balance', formatCurrency(breakdown.minimumCashBalance)],
      [''],
      ['Final Calculation', ''],
      ['Cash Flow Before Distribution', formatCurrency(breakdown.cashFlowBeforeDistribution)],
      ['Cash After Holdbacks', formatCurrency(breakdown.cashAfterHoldbacks)],
      ['DISTRIBUTABLE CASH', formatCurrency(breakdown.distributableCash)],
      ['Ending Cash Balance', formatCurrency(breakdown.endingCashBalance)]
    ];
    const wsBreakdown = XLSX.utils.aoa_to_sheet(breakdownData);
    XLSX.utils.book_append_sheet(wb, wsBreakdown, 'Breakdown');

    // Download
    const fileName = `Distribution_${propertyName || 'Property'}_${quarter || 'Report'}.xlsx`.replace(/\s+/g, '_');
    XLSX.writeFile(wb, fileName);
  };

  return (
    <div className="distribution-report">
      {/* Header */}
      <div className="report-header">
        <div className="header-info">
          <h2>Distribution Calculation</h2>
          {propertyName && <span className="property-name">{propertyName}</span>}
          {quarter && <span className="period">{quarter}</span>}
        </div>
        <div className="header-actions">
          <button className="export-btn" onClick={handleExportExcel}>
            Export to Excel
          </button>
        </div>
      </div>

      {/* Main Result Card */}
      <div className="result-hero">
        <div className="hero-content">
          <span className="hero-label">Recommended Distribution</span>
          <span className="hero-value">{formatCurrency(breakdown.distributableCash)}</span>
          {unitCount > 0 && (
            <span className="hero-subtext">
              {formatCurrency(metrics.perUnitDistribution)} per unit
            </span>
          )}
        </div>
        <div className="hero-metrics">
          <div className="hero-metric">
            <span className="metric-value">{formatPercent(metrics.distributionYield)}</span>
            <span className="metric-label">of NOI</span>
          </div>
          <div className="hero-metric">
            <span className="metric-value">{formatCurrency(metrics.annualizedDistribution)}</span>
            <span className="metric-label">Annualized</span>
          </div>
        </div>
      </div>

      {/* Confidence Indicators */}
      <div className="confidence-section">
        <h3>Calculation Confidence</h3>
        <div className="confidence-grid">
          <div className={`confidence-item ${confidence.isPositiveDistribution ? 'good' : 'warning'}`}>
            <span className="indicator">{confidence.isPositiveDistribution ? '✓' : '!'}</span>
            <span className="text">
              {confidence.isPositiveDistribution ? 'Positive distribution' : 'Zero or negative - review inputs'}
            </span>
          </div>
          <div className={`confidence-item ${confidence.reservesSet ? 'good' : 'info'}`}>
            <span className="indicator">{confidence.reservesSet ? '✓' : 'i'}</span>
            <span className="text">
              {confidence.reservesSet ? 'Reserves configured' : 'No reserves set'}
            </span>
          </div>
          <div className={`confidence-item ${confidence.debtServiceIncluded ? 'good' : 'info'}`}>
            <span className="indicator">{confidence.debtServiceIncluded ? '✓' : 'i'}</span>
            <span className="text">
              {confidence.debtServiceIncluded ? 'Debt service included' : 'No debt service entered'}
            </span>
          </div>
          <div className={`confidence-item ${confidence.minimumCashMaintained ? 'good' : 'warning'}`}>
            <span className="indicator">{confidence.minimumCashMaintained ? '✓' : '!'}</span>
            <span className="text">
              {confidence.minimumCashMaintained ? 'Min cash maintained' : 'Below minimum cash'}
            </span>
          </div>
        </div>
      </div>

      {/* Waterfall Chart */}
      <div className="waterfall-section">
        <h3>NOI to Distribution Bridge</h3>
        <div className="waterfall-chart">
          {waterfallData.map((item, index) => {
            const barWidth = maxValue > 0 ? Math.abs(item.value) / maxValue * 100 : 0;
            const isNegative = item.value < 0;
            const isTotal = item.isTotal;

            return (
              <div key={index} className={`waterfall-row ${isTotal ? 'total' : ''}`}>
                <div className="waterfall-label">{item.label}</div>
                <div className="waterfall-bar-container">
                  <div
                    className={`waterfall-bar ${isNegative ? 'negative' : 'positive'} ${isTotal ? 'total' : ''}`}
                    style={{ width: `${Math.min(barWidth, 100)}%` }}
                  />
                </div>
                <div className={`waterfall-value ${isNegative ? 'negative' : ''}`}>
                  {formatCurrency(item.value)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Breakdown */}
      <div className="breakdown-section">
        <h3>Detailed Breakdown</h3>

        <div className="breakdown-table">
          <div className="breakdown-category">
            <h4>P&L (Accrual Basis)</h4>
            <div className="breakdown-row">
              <span>Total Revenue</span>
              <span>{formatCurrency(breakdown.totalRevenue)}</span>
            </div>
            <div className="breakdown-row">
              <span>Total Operating Expenses</span>
              <span>{formatCurrency(breakdown.totalExpenses)}</span>
            </div>
            <div className="breakdown-row subtotal">
              <span>Net Operating Income</span>
              <span>{formatCurrency(breakdown.netOperatingIncome)}</span>
            </div>
          </div>

          <div className="breakdown-category">
            <h4>Cash Adjustments</h4>
            <div className="breakdown-row">
              <span>Beginning Cash Balance</span>
              <span>{formatCurrency(breakdown.beginningCash)}</span>
            </div>
            <div className="breakdown-row">
              <span>AR Adjustment (Change: {formatCurrency(breakdown.arChange)})</span>
              <span className={breakdown.arAdjustment >= 0 ? 'positive' : 'negative'}>
                {formatCurrency(breakdown.arAdjustment)}
              </span>
            </div>
            <div className="breakdown-row">
              <span>AP Adjustment (Change: {formatCurrency(breakdown.apChange)})</span>
              <span className={breakdown.apAdjustment >= 0 ? 'positive' : 'negative'}>
                {formatCurrency(breakdown.apAdjustment)}
              </span>
            </div>
            <div className="breakdown-row subtotal">
              <span>Cash from Operations</span>
              <span>{formatCurrency(breakdown.cashFromOperations)}</span>
            </div>
          </div>

          <div className="breakdown-category">
            <h4>Reserve Holdbacks</h4>
            <div className="breakdown-row">
              <span>Real Estate Tax Reserve</span>
              <span className="negative">({formatCurrency(breakdown.realEstateTaxReserve)})</span>
            </div>
            <div className="breakdown-row">
              <span>Insurance Reserve</span>
              <span className="negative">({formatCurrency(breakdown.insuranceReserve)})</span>
            </div>
            <div className="breakdown-row">
              <span>CapEx Reserve</span>
              <span className="negative">({formatCurrency(breakdown.capexReserve)})</span>
            </div>
            <div className="breakdown-row subtotal">
              <span>Total Reserves</span>
              <span className="negative">({formatCurrency(breakdown.totalReserves)})</span>
            </div>
          </div>

          <div className="breakdown-category">
            <h4>Debt Service</h4>
            <div className="breakdown-row">
              <span>Principal Payment</span>
              <span className="negative">({formatCurrency(breakdown.debtServicePrincipal)})</span>
            </div>
            <div className="breakdown-row">
              <span>Interest Payment</span>
              <span className="negative">({formatCurrency(breakdown.debtServiceInterest)})</span>
            </div>
            <div className="breakdown-row subtotal">
              <span>Total Debt Service</span>
              <span className="negative">({formatCurrency(breakdown.totalDebtService)})</span>
            </div>
          </div>

          <div className="breakdown-category">
            <h4>Operating Buffer</h4>
            <div className="breakdown-row">
              <span>Operating Reserve ({breakdown.operatingReservePercent}% of NOI)</span>
              <span className="negative">({formatCurrency(breakdown.operatingReserve)})</span>
            </div>
            <div className="breakdown-row">
              <span>Minimum Cash Balance Hold</span>
              <span className="negative">({formatCurrency(breakdown.minimumCashBalance)})</span>
            </div>
          </div>

          <div className="breakdown-category final">
            <div className="breakdown-row total">
              <span>Distributable Cash</span>
              <span className="highlight">{formatCurrency(breakdown.distributableCash)}</span>
            </div>
            <div className="breakdown-row">
              <span>Ending Cash Balance (after distribution)</span>
              <span>{formatCurrency(breakdown.endingCashBalance)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="metrics-section">
        <h3>Key Metrics</h3>
        <div className="metrics-grid">
          <div className="metric-card">
            <span className="metric-label">NOI Margin</span>
            <span className="metric-value">{formatPercent(metrics.noiMargin)}</span>
            <span className="metric-desc">Revenue efficiency</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Distribution Yield</span>
            <span className="metric-value">{formatPercent(metrics.distributionYield)}</span>
            <span className="metric-desc">% of NOI distributed</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Cash Retention</span>
            <span className="metric-value">{formatPercent(metrics.cashRetentionRate)}</span>
            <span className="metric-desc">% of NOI retained</span>
          </div>
          {unitCount > 0 && (
            <>
              <div className="metric-card">
                <span className="metric-label">NOI per Unit</span>
                <span className="metric-value">{formatCurrency(metrics.perUnitNOI)}</span>
                <span className="metric-desc">Quarterly</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Distribution per Unit</span>
                <span className="metric-value">{formatCurrency(metrics.perUnitDistribution)}</span>
                <span className="metric-desc">Quarterly</span>
              </div>
            </>
          )}
          <div className="metric-card">
            <span className="metric-label">Annualized Distribution</span>
            <span className="metric-value">{formatCurrency(metrics.annualizedDistribution)}</span>
            <span className="metric-desc">If maintained quarterly</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="report-actions">
        <button className="back-btn" onClick={onBack}>
          Adjust Inputs
        </button>
        <button className="reset-btn" onClick={onReset}>
          Start Over
        </button>
      </div>
    </div>
  );
}

export default DistributionReport;

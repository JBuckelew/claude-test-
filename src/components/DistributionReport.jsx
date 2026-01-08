import { formatCurrency } from '../utils/distributionCalculator';
import * as XLSX from 'xlsx';
import './DistributionReport.css';

function DistributionReport({ results, propertyInfo, onBack }) {
  const { waterfall, summary } = results;

  const handleExport = () => {
    // Prepare waterfall data for export
    const waterfallData = [
      ['Distribution Calculation Waterfall'],
      [],
      ['Property:', propertyInfo.propertyName || 'N/A'],
      ['Period:', propertyInfo.quarterPeriod || 'N/A'],
      [],
      ['Line Item', 'Amount'],
      ...waterfall.map(item => [
        item.label,
        item.value
      ]),
      [],
      ['Summary Metrics'],
      ['Debt Service Coverage Ratio', summary.debtServiceCoverageRatio ? summary.debtServiceCoverageRatio.toFixed(2) + 'x' : 'N/A'],
      ['Distribution Yield (% of NOI)', summary.distributionYield.toFixed(1) + '%'],
      ['Ending Cash Balance', summary.endingCashBalance]
    ];

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(waterfallData);

    // Set column widths
    ws['!cols'] = [{ wch: 35 }, { wch: 20 }];

    XLSX.utils.book_append_sheet(wb, ws, 'Distribution Calculation');
    XLSX.writeFile(wb, `distribution_${propertyInfo.quarterPeriod || 'report'}.xlsx`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="distribution-report">
      <div className="report-header">
        <div className="report-title">
          <h2>Distribution Calculation</h2>
          {propertyInfo.propertyName && (
            <p className="property-name">{propertyInfo.propertyName}</p>
          )}
          {propertyInfo.quarterPeriod && (
            <p className="report-period">{propertyInfo.quarterPeriod}</p>
          )}
        </div>
        <div className="report-actions">
          <button className="back-button" onClick={onBack}>
            ← Back
          </button>
          <button className="print-button" onClick={handlePrint}>
            Print
          </button>
          <button className="export-button" onClick={handleExport}>
            Export to Excel
          </button>
        </div>
      </div>

      <div className="report-content">
        <div className="waterfall-section">
          <h3>Cash Flow Waterfall</h3>
          <table className="waterfall-table">
            <tbody>
              {waterfall.map((item, index) => (
                <tr
                  key={index}
                  className={`
                    ${item.isSubtotal ? 'subtotal-row' : ''}
                    ${item.isFinal ? 'final-row' : ''}
                    ${item.isHoldback ? 'holdback-row' : ''}
                    ${item.isNOI ? 'noi-row' : ''}
                  `}
                >
                  <td className="waterfall-label">{item.label}</td>
                  <td className={`waterfall-value ${item.value < 0 ? 'negative' : ''}`}>
                    {formatCurrency(item.value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="summary-section">
          <h3>Key Metrics</h3>
          <div className="metrics-grid">
            <div className="metric-card final">
              <span className="metric-value">{formatCurrency(summary.distributableCash)}</span>
              <span className="metric-label">Distributable Cash</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">
                {summary.debtServiceCoverageRatio
                  ? summary.debtServiceCoverageRatio.toFixed(2) + 'x'
                  : 'N/A'}
              </span>
              <span className="metric-label">Debt Service Coverage</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">{summary.distributionYield.toFixed(1)}%</span>
              <span className="metric-label">Distribution Yield</span>
              <span className="metric-hint">(% of NOI distributed)</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">{formatCurrency(summary.endingCashBalance)}</span>
              <span className="metric-label">Ending Cash Balance</span>
            </div>
          </div>
        </div>

        <div className="breakdown-section">
          <h3>Quick Breakdown</h3>
          <div className="breakdown-chart">
            <div className="breakdown-bar">
              <div
                className="bar-segment noi"
                style={{ width: '100%' }}
                title={`NOI: ${formatCurrency(summary.noi)}`}
              >
                NOI
              </div>
            </div>
            <div className="breakdown-bar deductions">
              {summary.noi > 0 && (
                <>
                  <div
                    className="bar-segment debt"
                    style={{
                      width: `${Math.min(100, (results.inputs.debtService / summary.noi) * 100)}%`
                    }}
                    title={`Debt Service: ${formatCurrency(results.inputs.debtService)}`}
                  >
                    Debt
                  </div>
                  <div
                    className="bar-segment holdbacks"
                    style={{
                      width: `${Math.min(100, (summary.totalHoldbacks / summary.noi) * 100)}%`
                    }}
                    title={`Holdbacks: ${formatCurrency(summary.totalHoldbacks)}`}
                  >
                    Reserves
                  </div>
                  <div
                    className="bar-segment distribution"
                    style={{
                      width: `${Math.min(100, (summary.distributableCash / summary.noi) * 100)}%`
                    }}
                    title={`Distribution: ${formatCurrency(summary.distributableCash)}`}
                  >
                    Distribution
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="breakdown-legend">
            <span className="legend-item debt">Debt Service</span>
            <span className="legend-item holdbacks">Reserves/Holdbacks</span>
            <span className="legend-item distribution">Distribution</span>
          </div>
        </div>
      </div>

      <div className="report-footer">
        <p className="disclaimer">
          This calculation is for informational purposes only. Actual distributions
          should be verified against partnership agreements and reviewed by your
          accountant before disbursement.
        </p>
      </div>
    </div>
  );
}

export default DistributionReport;

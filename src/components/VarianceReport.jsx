import { formatCurrency, formatPercent } from '../utils/varianceCalculator';
import * as XLSX from 'xlsx';
import './VarianceReport.css';

function VarianceReport({ results, onBack }) {
  const { variances, summary } = results;

  const handleExport = () => {
    // Prepare data for export
    const exportData = [
      ['Line Item', 'Actual', 'Budget', 'Variance ($)', 'Variance (%)'],
      ...variances.map(v => [
        v.description,
        v.actual,
        v.budget,
        v.dollarVariance,
        v.percentVariance / 100 // Excel percentage format
      ])
    ];

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_array ?
      XLSX.utils.aoa_to_sheet(exportData) :
      XLSX.utils.aoa_to_sheet(exportData);

    // Format currency columns
    const currencyFormat = '$#,##0';
    const percentFormat = '0.0%';

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Variance Report');

    // Download file
    XLSX.writeFile(wb, 'variance_report.xlsx');
  };

  return (
    <div className="variance-report">
      <div className="report-header">
        <div className="report-title">
          <h2>Variance Analysis Report</h2>
          <p className="report-criteria">
            Showing items with variance ≥ {summary.percentThreshold}% AND ≥ {formatCurrency(summary.dollarThreshold)}
          </p>
        </div>
        <div className="report-actions">
          <button className="back-button" onClick={onBack}>
            ← Back
          </button>
          <button className="export-button" onClick={handleExport}>
            Export to Excel
          </button>
        </div>
      </div>

      <div className="report-summary">
        <div className="summary-card">
          <span className="summary-value">{summary.totalRows}</span>
          <span className="summary-label">Total Line Items</span>
        </div>
        <div className="summary-card highlight">
          <span className="summary-value">{summary.varianceCount}</span>
          <span className="summary-label">Variances Found</span>
        </div>
        <div className="summary-card">
          <span className="summary-value">
            {((summary.varianceCount / summary.totalRows) * 100).toFixed(1)}%
          </span>
          <span className="summary-label">Items Flagged</span>
        </div>
      </div>

      {variances.length === 0 ? (
        <div className="no-variances">
          <p>No variances found matching the specified criteria.</p>
          <p className="hint">Try adjusting your thresholds or check your column selections.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="variance-table">
            <thead>
              <tr>
                <th>Row</th>
                <th>Line Item</th>
                <th className="numeric">Actual</th>
                <th className="numeric">Budget</th>
                <th className="numeric">Variance ($)</th>
                <th className="numeric">Variance (%)</th>
              </tr>
            </thead>
            <tbody>
              {variances.map((item, index) => (
                <tr key={index} className={item.dollarVariance < 0 ? 'unfavorable' : 'favorable'}>
                  <td className="row-num">{item.rowIndex}</td>
                  <td className="description">{item.description}</td>
                  <td className="numeric">{formatCurrency(item.actual)}</td>
                  <td className="numeric">{formatCurrency(item.budget)}</td>
                  <td className={`numeric variance-dollar ${item.dollarVariance < 0 ? 'negative' : 'positive'}`}>
                    {formatCurrency(item.dollarVariance)}
                  </td>
                  <td className={`numeric variance-percent ${item.percentVariance < 0 ? 'negative' : 'positive'}`}>
                    {formatPercent(item.percentVariance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default VarianceReport;

import { formatMetricValue, getGradeClass, DEFAULT_THRESHOLDS } from '../utils/omGradingCalculator';
import * as XLSX from 'xlsx';
import './OMGradingReport.css';

function OMGradingReport({ results, fileName, onBack }) {
  const { metrics, overall, rawMetrics } = results;

  const handleExport = () => {
    // Prepare data for export
    const exportData = [
      ['OM Grading Report'],
      ['File:', fileName],
      ['Overall Grade:', overall.grade],
      ['Overall Score:', `${overall.score}/100`],
      ['Pass Rate:', `${overall.passRate}%`],
      [],
      ['Metric', 'Value', 'Grade', 'Status', 'Min Threshold', 'Target'],
      ...Object.entries(metrics).map(([key, data]) => [
        data.label,
        data.value !== null && data.value !== undefined ? data.value : 'N/A',
        data.grade,
        data.status,
        data.threshold.min,
        data.threshold.target,
      ])
    ];

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(exportData);

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'OM Grading Report');

    // Download file
    const exportFileName = fileName.replace(/\.[^/.]+$/, '') + '_grading_report.xlsx';
    XLSX.writeFile(wb, exportFileName);
  };

  const getOverallGradeClass = () => {
    switch (overall.status) {
      case 'strong-pass':
        return 'overall-grade-a';
      case 'pass':
        return 'overall-grade-b';
      case 'conditional':
        return 'overall-grade-c';
      case 'fail':
        return 'overall-grade-f';
      default:
        return 'overall-grade-na';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'strong-pass':
        return 'Strong Pass';
      case 'pass':
        return 'Pass';
      case 'conditional':
        return 'Conditional';
      case 'fail':
        return 'Fail';
      case 'missing':
        return 'Not Found';
      default:
        return status;
    }
  };

  const metricsArray = Object.entries(metrics);
  const passCount = metricsArray.filter(([, m]) => m.status === 'pass' || m.status === 'strong-pass').length;
  const failCount = metricsArray.filter(([, m]) => m.status === 'fail').length;
  const missingCount = metricsArray.filter(([, m]) => m.status === 'missing').length;

  return (
    <div className="om-grading-report">
      <div className="report-header">
        <div className="report-title">
          <h2>Deal Analysis Report</h2>
          <p className="report-file">
            File: {fileName}
          </p>
        </div>
        <div className="report-actions">
          <button className="back-button" onClick={onBack}>
            ← Back
          </button>
          <button className="export-button" onClick={handleExport}>
            Export Report
          </button>
        </div>
      </div>

      {/* Overall Grade Card */}
      <div className={`overall-grade-card ${getOverallGradeClass()}`}>
        <div className="grade-badge">
          <span className="grade-letter">{overall.grade}</span>
        </div>
        <div className="grade-details">
          <h3 className="grade-status">{getStatusLabel(overall.status)}</h3>
          <div className="grade-stats">
            <span>Score: {overall.score}/100</span>
            <span className="stat-divider">|</span>
            <span>Pass Rate: {overall.passRate}%</span>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="report-summary">
        <div className="summary-card pass">
          <span className="summary-value">{passCount}</span>
          <span className="summary-label">Metrics Passed</span>
        </div>
        <div className="summary-card fail">
          <span className="summary-value">{failCount}</span>
          <span className="summary-label">Metrics Failed</span>
        </div>
        <div className="summary-card missing">
          <span className="summary-value">{missingCount}</span>
          <span className="summary-label">Not Found</span>
        </div>
        <div className="summary-card total">
          <span className="summary-value">{metricsArray.length}</span>
          <span className="summary-label">Total Metrics</span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="metrics-section">
        <h3 className="section-title">Investment Metrics Analysis</h3>
        <div className="metrics-cards">
          {metricsArray.map(([key, data]) => (
            <div key={key} className={`metric-card ${getGradeClass(data.status)}`}>
              <div className="metric-header">
                <span className="metric-label">{data.label}</span>
                <span className={`metric-badge ${getGradeClass(data.status)}`}>
                  {data.grade}
                </span>
              </div>
              <div className="metric-value-row">
                <span className="metric-value">
                  {formatMetricValue(data.value, data.unit)}
                </span>
                <span className={`metric-status ${getGradeClass(data.status)}`}>
                  {getStatusLabel(data.status)}
                </span>
              </div>
              <div className="metric-thresholds">
                <div className="threshold">
                  <span className="threshold-label">Min:</span>
                  <span className="threshold-value">
                    {data.threshold.min}{data.unit}
                  </span>
                </div>
                <div className="threshold">
                  <span className="threshold-label">Target:</span>
                  <span className="threshold-value">
                    {data.threshold.target}{data.unit}
                  </span>
                </div>
              </div>
              {data.value !== null && data.value !== undefined && (
                <div className="metric-progress">
                  <div
                    className="progress-bar"
                    style={{
                      width: `${Math.min(100, (data.value / data.threshold.target) * 100)}%`
                    }}
                  />
                  <div
                    className="progress-min-marker"
                    style={{
                      left: `${(data.threshold.min / data.threshold.target) * 100}%`
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Table */}
      <div className="table-section">
        <h3 className="section-title">Detailed Results</h3>
        <div className="table-wrapper">
          <table className="grading-table">
            <thead>
              <tr>
                <th>Metric</th>
                <th className="numeric">Value</th>
                <th className="numeric">Min Threshold</th>
                <th className="numeric">Target</th>
                <th className="center">Grade</th>
                <th className="center">Status</th>
              </tr>
            </thead>
            <tbody>
              {metricsArray.map(([key, data]) => (
                <tr key={key} className={getGradeClass(data.status)}>
                  <td className="metric-name">{data.label}</td>
                  <td className="numeric">
                    {formatMetricValue(data.value, data.unit)}
                  </td>
                  <td className="numeric threshold-cell">
                    {data.threshold.min}{data.unit}
                  </td>
                  <td className="numeric threshold-cell">
                    {data.threshold.target}{data.unit}
                  </td>
                  <td className="center">
                    <span className={`grade-pill ${getGradeClass(data.status)}`}>
                      {data.grade}
                    </span>
                  </td>
                  <td className={`center status-cell ${getGradeClass(data.status)}`}>
                    {getStatusLabel(data.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Investment Summary */}
      {(rawMetrics.purchasePrice || rawMetrics.noi || rawMetrics.totalEquity) && (
        <div className="investment-summary">
          <h3 className="section-title">Investment Overview</h3>
          <div className="investment-grid">
            {rawMetrics.purchasePrice && (
              <div className="investment-item">
                <span className="investment-label">Purchase Price</span>
                <span className="investment-value">
                  ${rawMetrics.purchasePrice.toLocaleString()}
                </span>
              </div>
            )}
            {rawMetrics.noi && (
              <div className="investment-item">
                <span className="investment-label">NOI</span>
                <span className="investment-value">
                  ${rawMetrics.noi.toLocaleString()}
                </span>
              </div>
            )}
            {rawMetrics.totalEquity && (
              <div className="investment-item">
                <span className="investment-label">Total Equity</span>
                <span className="investment-value">
                  ${rawMetrics.totalEquity.toLocaleString()}
                </span>
              </div>
            )}
            {rawMetrics.annualCashFlow && (
              <div className="investment-item">
                <span className="investment-label">Annual Cash Flow</span>
                <span className="investment-value">
                  ${rawMetrics.annualCashFlow.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default OMGradingReport;

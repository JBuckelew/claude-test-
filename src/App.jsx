import { useState } from 'react';
import ExcelUpload from './components/ExcelUpload';
import ColumnSelector from './components/ColumnSelector';
import VarianceReport from './components/VarianceReport';
import DistributionConfigurator from './components/DistributionConfigurator';
import DistributionReport from './components/DistributionReport';
import { analyzeVariances } from './utils/varianceCalculator';
import { calculateDistribution } from './utils/distributionCalculator';
import './App.css';

function App() {
  // Feature selection: null, 'variance', or 'distribution'
  const [selectedFeature, setSelectedFeature] = useState(null);

  // Excel data (shared)
  const [excelData, setExcelData] = useState(null);

  // Variance analyzer state
  const [columnConfig, setColumnConfig] = useState({
    descriptionCol: '',
    actualCol: '',
    budgetCol: '',
    percentThreshold: 5,
    dollarThreshold: 5000
  });
  const [varianceResults, setVarianceResults] = useState(null);

  // Distribution calculator state
  const [distributionResults, setDistributionResults] = useState(null);

  const handleFeatureSelect = (feature) => {
    setSelectedFeature(feature);
    // Reset results when switching features
    setVarianceResults(null);
    setDistributionResults(null);
  };

  const handleDataParsed = (data) => {
    setExcelData(data);
    setVarianceResults(null);
    setDistributionResults(null);
  };

  const handleVarianceAnalyze = () => {
    const results = analyzeVariances(excelData, columnConfig);
    setVarianceResults(results);
  };

  const handleDistributionCalculate = (inputs) => {
    const results = calculateDistribution(inputs);
    setDistributionResults(results);
  };

  const handleBackToConfig = () => {
    setVarianceResults(null);
    setDistributionResults(null);
  };

  const handleBackToFeatureSelect = () => {
    setExcelData(null);
    setSelectedFeature(null);
    setVarianceResults(null);
    setDistributionResults(null);
  };

  const handleReset = () => {
    setExcelData(null);
    setSelectedFeature(null);
    setVarianceResults(null);
    setDistributionResults(null);
    setColumnConfig({
      descriptionCol: '',
      actualCol: '',
      budgetCol: '',
      percentThreshold: 5,
      dollarThreshold: 5000
    });
  };

  // Render feature selector
  const renderFeatureSelector = () => (
    <div className="feature-selector">
      <h2>Select a Tool</h2>
      <div className="feature-cards">
        <button
          className="feature-card"
          onClick={() => handleFeatureSelect('variance')}
        >
          <div className="feature-icon">📊</div>
          <h3>P&L Variance Analyzer</h3>
          <p>Compare Actual vs Budget to identify significant variances that meet both percentage and dollar thresholds</p>
        </button>
        <button
          className="feature-card"
          onClick={() => handleFeatureSelect('distribution')}
        >
          <div className="feature-icon">💰</div>
          <h3>Distribution Calculator</h3>
          <p>Convert accrual-based P&L to cash basis and calculate distributable cash after reserves and debt service</p>
        </button>
      </div>
    </div>
  );

  // Render variance analyzer flow
  const renderVarianceFlow = () => {
    if (!excelData) {
      return <ExcelUpload onDataParsed={handleDataParsed} />;
    }

    if (!varianceResults) {
      return (
        <div className="config-section">
          <div className="file-banner">
            <span className="file-name">{excelData.fileName}</span>
            <span className="file-info">{excelData.rows.length} rows • {excelData.headers.length} columns</span>
            <button className="change-file-btn" onClick={handleReset}>Change File</button>
          </div>
          <ColumnSelector
            headers={excelData.headers}
            config={columnConfig}
            onConfigChange={setColumnConfig}
            onAnalyze={handleVarianceAnalyze}
          />
          <div className="preview-section">
            <h3>Data Preview</h3>
            <div className="preview-table-wrapper">
              <table className="preview-table">
                <thead>
                  <tr>
                    {excelData.headers.map((header, index) => (
                      <th key={index}>{header || `Column ${index + 1}`}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {excelData.rows.slice(0, 5).map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {excelData.headers.map((_, colIndex) => (
                        <td key={colIndex}>{row[colIndex] ?? ''}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {excelData.rows.length > 5 && (
              <p className="preview-note">Showing first 5 of {excelData.rows.length} rows</p>
            )}
          </div>
        </div>
      );
    }

    return <VarianceReport results={varianceResults} onBack={handleBackToConfig} />;
  };

  // Render distribution calculator flow
  const renderDistributionFlow = () => {
    if (!distributionResults) {
      return (
        <div className="distribution-flow">
          <div className="optional-upload">
            {!excelData ? (
              <div className="upload-prompt">
                <p>Optionally upload a P&L to auto-extract values, or enter them manually below</p>
                <ExcelUpload onDataParsed={handleDataParsed} />
              </div>
            ) : (
              <div className="file-banner">
                <span className="file-name">{excelData.fileName}</span>
                <span className="file-info">{excelData.rows.length} rows • {excelData.headers.length} columns</span>
                <button className="change-file-btn" onClick={() => setExcelData(null)}>Remove File</button>
              </div>
            )}
          </div>
          <DistributionConfigurator
            excelData={excelData}
            onCalculate={handleDistributionCalculate}
            onBack={handleBackToFeatureSelect}
          />
        </div>
      );
    }

    return (
      <DistributionReport
        results={distributionResults}
        onBack={handleBackToConfig}
        onReset={handleReset}
      />
    );
  };

  // Determine header based on selected feature
  const getHeaderContent = () => {
    if (!selectedFeature) {
      return {
        title: 'Financial Analysis Tools',
        subtitle: 'P&L analysis and distribution calculations for asset managers'
      };
    }
    if (selectedFeature === 'variance') {
      return {
        title: 'P&L Variance Analyzer',
        subtitle: 'Upload your Actual vs Budget P&L to identify significant variances'
      };
    }
    return {
      title: 'Distribution Calculator',
      subtitle: 'Convert accrual P&L to cash basis and calculate investor distributions'
    };
  };

  const headerContent = getHeaderContent();

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>{headerContent.title}</h1>
          <p>{headerContent.subtitle}</p>
        </div>
        {selectedFeature && (
          <button className="nav-home-btn" onClick={handleBackToFeatureSelect}>
            ← Back to Tools
          </button>
        )}
      </header>

      <main className="dashboard-content">
        {!selectedFeature && renderFeatureSelector()}
        {selectedFeature === 'variance' && renderVarianceFlow()}
        {selectedFeature === 'distribution' && renderDistributionFlow()}
      </main>
    </div>
  );
}

export default App;

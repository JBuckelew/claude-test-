import { useState } from 'react';
import ExcelUpload from './components/ExcelUpload';
import ColumnSelector from './components/ColumnSelector';
import VarianceReport from './components/VarianceReport';
import DistributionCalculator from './components/DistributionCalculator';
import DistributionReport from './components/DistributionReport';
import { analyzeVariances } from './utils/varianceCalculator';
import { calculateDistribution } from './utils/distributionCalculator';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('distribution');

  // Variance Analysis State
  const [excelData, setExcelData] = useState(null);
  const [columnConfig, setColumnConfig] = useState({
    descriptionCol: '',
    actualCol: '',
    budgetCol: '',
    percentThreshold: 5,
    dollarThreshold: 5000
  });
  const [analysisResults, setAnalysisResults] = useState(null);

  // Distribution Calculator State
  const [distributionResults, setDistributionResults] = useState(null);
  const [propertyInfo, setPropertyInfo] = useState({ propertyName: '', quarterPeriod: '' });

  // Variance Analysis Handlers
  const handleDataParsed = (data) => {
    setExcelData(data);
    setAnalysisResults(null);
  };

  const handleAnalyze = () => {
    const results = analyzeVariances(excelData, columnConfig);
    setAnalysisResults(results);
  };

  const handleVarianceBack = () => {
    setAnalysisResults(null);
  };

  const handleVarianceReset = () => {
    setExcelData(null);
    setAnalysisResults(null);
    setColumnConfig({
      descriptionCol: '',
      actualCol: '',
      budgetCol: '',
      percentThreshold: 5,
      dollarThreshold: 5000
    });
  };

  // Distribution Calculator Handlers
  const handleCalculateDistribution = (inputs) => {
    setPropertyInfo({
      propertyName: inputs.propertyName,
      quarterPeriod: inputs.quarterPeriod
    });
    const results = calculateDistribution(inputs);
    setDistributionResults(results);
  };

  const handleDistributionBack = () => {
    setDistributionResults(null);
  };

  const renderVarianceTab = () => {
    if (!excelData) {
      return <ExcelUpload onDataParsed={handleDataParsed} />;
    }

    if (!analysisResults) {
      return (
        <div className="config-section">
          <div className="file-banner">
            <span className="file-name">{excelData.fileName}</span>
            <span className="file-info">{excelData.rows.length} rows • {excelData.headers.length} columns</span>
            <button className="change-file-btn" onClick={handleVarianceReset}>Change File</button>
          </div>
          <ColumnSelector
            headers={excelData.headers}
            config={columnConfig}
            onConfigChange={setColumnConfig}
            onAnalyze={handleAnalyze}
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

    return <VarianceReport results={analysisResults} onBack={handleVarianceBack} />;
  };

  const renderDistributionTab = () => {
    if (!distributionResults) {
      return <DistributionCalculator onCalculate={handleCalculateDistribution} />;
    }

    return (
      <DistributionReport
        results={distributionResults}
        propertyInfo={propertyInfo}
        onBack={handleDistributionBack}
      />
    );
  };

  const getHeaderContent = () => {
    if (activeTab === 'variance') {
      return {
        title: 'P&L Variance Analyzer',
        description: 'Upload your Actual vs Budget P&L to identify significant variances'
      };
    }
    return {
      title: 'Distribution Calculator',
      description: 'Convert accrual-based P&L to cash-based investor distributions'
    };
  };

  const header = getHeaderContent();

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <nav className="dashboard-nav">
          <button
            className={`nav-tab ${activeTab === 'distribution' ? 'active' : ''}`}
            onClick={() => setActiveTab('distribution')}
          >
            Distribution Calculator
          </button>
          <button
            className={`nav-tab ${activeTab === 'variance' ? 'active' : ''}`}
            onClick={() => setActiveTab('variance')}
          >
            Variance Analysis
          </button>
        </nav>
        <h1>{header.title}</h1>
        <p>{header.description}</p>
      </header>

      <main className="dashboard-content">
        {activeTab === 'variance' ? renderVarianceTab() : renderDistributionTab()}
      </main>
    </div>
  );
}

export default App;

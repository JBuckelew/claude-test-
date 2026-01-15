import { useState } from 'react';
import ExcelUpload from './components/ExcelUpload';
import ColumnSelector from './components/ColumnSelector';
import VarianceReport from './components/VarianceReport';
import OMUpload from './components/OMUpload';
import OMGradingReport from './components/OMGradingReport';
import { analyzeVariances } from './utils/varianceCalculator';
import { gradeOM } from './utils/omGradingCalculator';
import './App.css';

function App() {
  // Tab state
  const [activeTab, setActiveTab] = useState('om-grader');

  // P&L Variance Analyzer state
  const [excelData, setExcelData] = useState(null);
  const [columnConfig, setColumnConfig] = useState({
    descriptionCol: '',
    actualCol: '',
    budgetCol: '',
    percentThreshold: 5,
    dollarThreshold: 5000
  });
  const [analysisResults, setAnalysisResults] = useState(null);

  // OM Grader state
  const [omData, setOmData] = useState(null);
  const [omResults, setOmResults] = useState(null);

  // P&L Variance handlers
  const handleDataParsed = (data) => {
    setExcelData(data);
    setAnalysisResults(null);
  };

  const handleAnalyze = () => {
    const results = analyzeVariances(excelData, columnConfig);
    setAnalysisResults(results);
  };

  const handleBack = () => {
    setAnalysisResults(null);
  };

  const handleReset = () => {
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

  // OM Grader handlers
  const handleOmDataParsed = (data) => {
    setOmData(data);
    // Auto-analyze the OM data
    const results = gradeOM(data);
    setOmResults(results);
  };

  const handleOmBack = () => {
    setOmData(null);
    setOmResults(null);
  };

  // Tab switch handler
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const renderPLAnalyzer = () => (
    <>
      {!excelData ? (
        <ExcelUpload onDataParsed={handleDataParsed} />
      ) : !analysisResults ? (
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
      ) : (
        <VarianceReport results={analysisResults} onBack={handleBack} />
      )}
    </>
  );

  const renderOMGrader = () => (
    <>
      {!omResults ? (
        <OMUpload onDataParsed={handleOmDataParsed} />
      ) : (
        <OMGradingReport
          results={omResults}
          fileName={omData.fileName}
          onBack={handleOmBack}
        />
      )}
    </>
  );

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Deal Analyzer</h1>
        <p>Analyze deals and financial data with powerful tools</p>
      </header>

      {/* Tab Navigation */}
      <nav className="tab-navigation">
        <button
          className={`tab-button ${activeTab === 'om-grader' ? 'active' : ''}`}
          onClick={() => handleTabChange('om-grader')}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <path d="M9 15l2 2 4-4" />
          </svg>
          OM Grader
        </button>
        <button
          className={`tab-button ${activeTab === 'pl-analyzer' ? 'active' : ''}`}
          onClick={() => handleTabChange('pl-analyzer')}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="20" x2="12" y2="10" />
            <line x1="18" y1="20" x2="18" y2="4" />
            <line x1="6" y1="20" x2="6" y2="16" />
          </svg>
          P&L Variance
        </button>
      </nav>

      <main className="dashboard-content">
        {activeTab === 'om-grader' ? renderOMGrader() : renderPLAnalyzer()}
      </main>
    </div>
  );
}

export default App;

import { useState } from 'react';
import ExcelUpload from './components/ExcelUpload';
import ColumnSelector from './components/ColumnSelector';
import VarianceReport from './components/VarianceReport';
import { VideoCreator } from './components/VideoCreator';
import { analyzeVariances } from './utils/varianceCalculator';
import './App.css';

const TOOLS = [
  {
    id: 'video-creator',
    name: 'AI Video Creator',
    icon: '🎬',
    description: 'Create AI educational videos'
  },
  {
    id: 'pnl-analyzer',
    name: 'P&L Analyzer',
    icon: '📊',
    description: 'Analyze budget variances'
  }
];

function App() {
  const [activeTool, setActiveTool] = useState('video-creator');
  const [excelData, setExcelData] = useState(null);
  const [columnConfig, setColumnConfig] = useState({
    descriptionCol: '',
    actualCol: '',
    budgetCol: '',
    percentThreshold: 5,
    dollarThreshold: 5000
  });
  const [analysisResults, setAnalysisResults] = useState(null);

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

  return (
    <div className="app-container">
      <nav className="app-nav">
        <div className="nav-brand">
          <span className="brand-icon">🏢</span>
          <span className="brand-name">CRE AI Studio</span>
        </div>
        <div className="nav-tools">
          {TOOLS.map(tool => (
            <button
              key={tool.id}
              className={`nav-tool-btn ${activeTool === tool.id ? 'active' : ''}`}
              onClick={() => setActiveTool(tool.id)}
            >
              <span className="tool-icon">{tool.icon}</span>
              <span className="tool-name">{tool.name}</span>
            </button>
          ))}
        </div>
      </nav>

      <main className="app-main">
        {activeTool === 'video-creator' ? (
          <VideoCreator />
        ) : (
          <div className="dashboard">
            <header className="dashboard-header">
              <h1>P&L Variance Analyzer</h1>
              <p>Upload your Actual vs Budget P&L to identify significant variances</p>
            </header>

            <div className="dashboard-content">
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
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

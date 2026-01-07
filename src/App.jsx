import { useState } from 'react';
import ExcelUpload from './components/ExcelUpload';
import DataTable from './components/DataTable';
import './App.css';

function App() {
  const [excelData, setExcelData] = useState(null);

  const handleDataParsed = (data) => {
    setExcelData(data);
  };

  const handleClear = () => {
    setExcelData(null);
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Excel Dashboard</h1>
        <p>Upload and view your Excel spreadsheets</p>
      </header>

      <main className="dashboard-content">
        {!excelData ? (
          <ExcelUpload onDataParsed={handleDataParsed} />
        ) : (
          <DataTable data={excelData} onClear={handleClear} />
        )}
      </main>
    </div>
  );
}

export default App;

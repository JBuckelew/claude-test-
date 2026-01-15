import { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import './OMUpload.css';

function OMUpload({ onDataParsed }) {
  const fileInputRef = useRef(null);
  const [error, setError] = useState(null);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        // Get all sheets for OM analysis
        const sheets = workbook.SheetNames.map(sheetName => {
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

          return {
            name: sheetName,
            headers: jsonData[0] || [],
            rows: jsonData.slice(1).filter(row => row && row.length > 0),
          };
        });

        // Use first sheet by default, but pass all sheets for potential analysis
        const primarySheet = sheets[0];

        if (primarySheet && (primarySheet.headers.length > 0 || primarySheet.rows.length > 0)) {
          onDataParsed({
            headers: primarySheet.headers,
            rows: primarySheet.rows,
            fileName: file.name,
            sheetName: primarySheet.name,
            allSheets: sheets,
          });
        } else {
          setError('No data found in the uploaded file. Please check the file format.');
        }
      } catch (err) {
        setError('Error parsing file. Please ensure it is a valid Excel file.');
        console.error('File parsing error:', err);
      }
    };
    reader.onerror = () => {
      setError('Error reading file. Please try again.');
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.currentTarget.classList.add('drag-over');
  };

  const handleDragLeave = (event) => {
    event.currentTarget.classList.remove('drag-over');
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.currentTarget.classList.remove('drag-over');

    const file = event.dataTransfer.files[0];
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
      fileInputRef.current.files = event.dataTransfer.files;
      handleFileUpload({ target: { files: [file] } });
    } else {
      setError('Please upload an Excel file (.xlsx or .xls)');
    }
  };

  const handleClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="om-upload-container">
      <div
        className="om-upload"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept=".xlsx,.xls"
          hidden
        />
        <div className="upload-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="12" y1="18" x2="12" y2="12" />
            <polyline points="9 15 12 12 15 15" />
          </svg>
        </div>
        <h3 className="upload-title">Upload Offering Memorandum</h3>
        <p className="upload-text">Drag and drop your OM Excel file here</p>
        <p className="upload-hint">or click to browse</p>
        <p className="upload-formats">Supported formats: .xlsx, .xls</p>
      </div>

      {error && (
        <div className="upload-error">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      <div className="om-metrics-info">
        <h4>Metrics Analyzed</h4>
        <div className="metrics-grid">
          <div className="metric-item">
            <span className="metric-icon">%</span>
            <span>IRR</span>
          </div>
          <div className="metric-item">
            <span className="metric-icon">$</span>
            <span>Cash on Cash</span>
          </div>
          <div className="metric-item">
            <span className="metric-icon">x</span>
            <span>Equity Multiple</span>
          </div>
          <div className="metric-item">
            <span className="metric-icon">%</span>
            <span>Cap Rate</span>
          </div>
          <div className="metric-item">
            <span className="metric-icon">x</span>
            <span>DSCR</span>
          </div>
          <div className="metric-item">
            <span className="metric-icon">%</span>
            <span>Occupancy</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OMUpload;

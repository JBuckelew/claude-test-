import './DataTable.css';

function DataTable({ data, onClear }) {
  if (!data) return null;

  const { headers, rows, fileName, sheetName } = data;

  return (
    <div className="data-table-container">
      <div className="data-table-header">
        <div className="file-info">
          <span className="file-name">{fileName}</span>
          <span className="sheet-name">Sheet: {sheetName}</span>
          <span className="row-count">{rows.length} rows</span>
        </div>
        <button className="clear-button" onClick={onClear}>
          Clear Data
        </button>
      </div>
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              {headers.map((header, index) => (
                <th key={index}>{header || `Column ${index + 1}`}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {headers.map((_, colIndex) => (
                  <td key={colIndex}>{row[colIndex] ?? ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;

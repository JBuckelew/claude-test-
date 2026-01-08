import { useState } from 'react';
import * as XLSX from 'xlsx';
import { parseNumber, extractPLValues, extractBalanceSheetValues } from '../utils/distributionCalculator';
import './DistributionConfigurator.css';

function DistributionConfigurator({ excelData, onCalculate, onBack }) {
  const [inputs, setInputs] = useState({
    // Property Info
    propertyName: '',
    quarter: 'Q1 2024',
    unitCount: '',

    // P&L Values (can be mapped from Excel or manually entered)
    totalRevenue: '',
    totalExpenses: '',
    noi: '',
    useManualNOI: false, // If true, use NOI directly; if false, calculate from revenue - expenses

    // Balance Sheet Adjustments
    beginningCash: '',
    arBeginning: '',
    arEnding: '',
    apBeginning: '',
    apEnding: '',

    // Reserve Holdbacks
    realEstateTaxReserve: '',
    insuranceReserve: '',
    capexReserve: '',

    // Debt Service
    debtServicePrincipal: '',
    debtServiceInterest: '',

    // Operating Reserve
    operatingReservePercent: '5',
    minimumCashBalance: ''
  });

  // T3/P&L file state
  const [t3Data, setT3Data] = useState(excelData);
  const [t3Column, setT3Column] = useState('');

  // Balance Sheet file state (beginning period)
  const [bsBeginningData, setBsBeginningData] = useState(null);
  const [bsBeginningColumn, setBsBeginningColumn] = useState('');

  // Balance Sheet file state (ending period)
  const [bsEndingData, setBsEndingData] = useState(null);
  const [bsEndingColumn, setBsEndingColumn] = useState('');

  // Parse Excel file
  const parseExcelFile = (file, callback) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      const headers = jsonData[0] || [];
      const rows = jsonData.slice(1).filter(row => row.some(cell => cell !== null && cell !== undefined && cell !== ''));

      callback({
        headers,
        rows,
        fileName: file.name,
        sheetName
      });
    };
    reader.readAsArrayBuffer(file);
  };

  // Handle T3/P&L file upload
  const handleT3Upload = (e) => {
    const file = e.target.files[0];
    if (file) {
      parseExcelFile(file, (data) => {
        setT3Data(data);
        setT3Column('');
      });
    }
  };

  // Handle Balance Sheet Beginning upload
  const handleBSBeginningUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      parseExcelFile(file, (data) => {
        setBsBeginningData(data);
        setBsBeginningColumn('');
      });
    }
  };

  // Handle Balance Sheet Ending upload
  const handleBSEndingUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      parseExcelFile(file, (data) => {
        setBsEndingData(data);
        setBsEndingColumn('');
      });
    }
  };

  // Auto-extract T3/P&L values when column is selected
  const handleT3ColumnSelect = (columnIndex) => {
    setT3Column(columnIndex);
    if (columnIndex && t3Data) {
      const extracted = extractPLValues(t3Data, parseInt(columnIndex));
      setInputs(prev => ({
        ...prev,
        totalRevenue: extracted.totalRevenue || prev.totalRevenue,
        totalExpenses: extracted.totalExpenses || prev.totalExpenses,
        noi: extracted.noi || prev.noi
      }));
    }
  };

  // Auto-extract Balance Sheet Beginning values
  const handleBSBeginningColumnSelect = (columnIndex) => {
    setBsBeginningColumn(columnIndex);
    if (columnIndex && bsBeginningData) {
      const extracted = extractBalanceSheetValues(bsBeginningData, parseInt(columnIndex));
      setInputs(prev => ({
        ...prev,
        beginningCash: extracted.cash || prev.beginningCash,
        arBeginning: extracted.accountsReceivable || prev.arBeginning,
        apBeginning: extracted.accountsPayable || prev.apBeginning
      }));
    }
  };

  // Auto-extract Balance Sheet Ending values
  const handleBSEndingColumnSelect = (columnIndex) => {
    setBsEndingColumn(columnIndex);
    if (columnIndex && bsEndingData) {
      const extracted = extractBalanceSheetValues(bsEndingData, parseInt(columnIndex));
      setInputs(prev => ({
        ...prev,
        arEnding: extracted.accountsReceivable || prev.arEnding,
        apEnding: extracted.accountsPayable || prev.apEnding
      }));
    }
  };

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onCalculate(inputs);
  };

  // Calculate derived values for preview
  const previewNOI = inputs.useManualNOI
    ? parseNumber(inputs.noi)
    : parseNumber(inputs.totalRevenue) - parseNumber(inputs.totalExpenses);

  const arChange = parseNumber(inputs.arEnding) - parseNumber(inputs.arBeginning);
  const apChange = parseNumber(inputs.apEnding) - parseNumber(inputs.apBeginning);

  return (
    <div className="distribution-configurator">
      <form onSubmit={handleSubmit}>
        {/* Property Information */}
        <section className="config-section">
          <h3>Property Information</h3>
          <div className="input-grid three-col">
            <div className="input-group">
              <label>Property Name</label>
              <input
                type="text"
                value={inputs.propertyName}
                onChange={(e) => handleInputChange('propertyName', e.target.value)}
                placeholder="e.g., Sunset Apartments"
              />
            </div>
            <div className="input-group">
              <label>Period / Quarter</label>
              <input
                type="text"
                value={inputs.quarter}
                onChange={(e) => handleInputChange('quarter', e.target.value)}
                placeholder="e.g., Q4 2024"
              />
            </div>
            <div className="input-group">
              <label>Unit Count</label>
              <input
                type="number"
                value={inputs.unitCount}
                onChange={(e) => handleInputChange('unitCount', e.target.value)}
                placeholder="e.g., 150"
              />
            </div>
          </div>
        </section>

        {/* T3 / Operating Statement Upload Section */}
        <section className="config-section">
          <div className="section-tag">T3</div>
          <h3>Operating Statement</h3>
          <p className="section-description">
            Upload your T3 or Operating Statement to extract NOI, Revenue, and Expenses
          </p>

          <div className="upload-single">
            <div className="upload-block">
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleT3Upload}
                id="t3-upload"
                className="file-input"
              />
              <label htmlFor="t3-upload" className="file-label">
                {t3Data ? t3Data.fileName : 'Choose T3 / Operating Statement'}
              </label>
              {t3Data && (
                <div className="column-select">
                  <select value={t3Column} onChange={(e) => handleT3ColumnSelect(e.target.value)}>
                    <option value="">Select value column...</option>
                    {t3Data.headers.map((header, index) => (
                      <option key={index} value={index}>
                        {header || `Column ${index + 1}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Balance Sheets Upload Section */}
        <section className="config-section">
          <div className="section-tag">Balance Sheets</div>
          <h3>AR/AP Balances</h3>
          <p className="section-description">
            Upload beginning and ending balance sheets to calculate AR/AP changes
          </p>

          <div className="upload-grid-two">
            {/* Balance Sheet Beginning Upload */}
            <div className="upload-block">
              <h4>Beginning Period</h4>
              <p className="block-description">Prior quarter balance sheet</p>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleBSBeginningUpload}
                id="bs-beginning-upload"
                className="file-input"
              />
              <label htmlFor="bs-beginning-upload" className="file-label">
                {bsBeginningData ? bsBeginningData.fileName : 'Choose Balance Sheet'}
              </label>
              {bsBeginningData && (
                <div className="column-select">
                  <select value={bsBeginningColumn} onChange={(e) => handleBSBeginningColumnSelect(e.target.value)}>
                    <option value="">Select value column...</option>
                    {bsBeginningData.headers.map((header, index) => (
                      <option key={index} value={index}>
                        {header || `Column ${index + 1}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Balance Sheet Ending Upload */}
            <div className="upload-block">
              <h4>Ending Period</h4>
              <p className="block-description">Current quarter balance sheet</p>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleBSEndingUpload}
                id="bs-ending-upload"
                className="file-input"
              />
              <label htmlFor="bs-ending-upload" className="file-label">
                {bsEndingData ? bsEndingData.fileName : 'Choose Balance Sheet'}
              </label>
              {bsEndingData && (
                <div className="column-select">
                  <select value={bsEndingColumn} onChange={(e) => handleBSEndingColumnSelect(e.target.value)}>
                    <option value="">Select value column...</option>
                    {bsEndingData.headers.map((header, index) => (
                      <option key={index} value={index}>
                        {header || `Column ${index + 1}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* P&L Values Section */}
        <section className="config-section">
          <h3>P&L Values (Accrual Basis)</h3>

          <div className="input-toggle">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={inputs.useManualNOI}
                onChange={(e) => handleInputChange('useManualNOI', e.target.checked)}
              />
              <span>Enter NOI directly (skip revenue/expense breakdown)</span>
            </label>
          </div>

          {!inputs.useManualNOI ? (
            <div className="input-grid two-col">
              <div className="input-group">
                <label>Total Revenue</label>
                <input
                  type="text"
                  value={inputs.totalRevenue}
                  onChange={(e) => handleInputChange('totalRevenue', e.target.value)}
                  placeholder="$0"
                  className="currency-input"
                />
                <span className="helper-text">Effective Gross Income (after vacancy)</span>
              </div>
              <div className="input-group">
                <label>Total Operating Expenses</label>
                <input
                  type="text"
                  value={inputs.totalExpenses}
                  onChange={(e) => handleInputChange('totalExpenses', e.target.value)}
                  placeholder="$0"
                  className="currency-input"
                />
                <span className="helper-text">All operating expenses (excl. debt service)</span>
              </div>
            </div>
          ) : (
            <div className="input-grid single-col">
              <div className="input-group">
                <label>Net Operating Income (NOI)</label>
                <input
                  type="text"
                  value={inputs.noi}
                  onChange={(e) => handleInputChange('noi', e.target.value)}
                  placeholder="$0"
                  className="currency-input large-input"
                />
              </div>
            </div>
          )}

          <div className="calculated-value">
            <span className="label">Calculated NOI:</span>
            <span className="value">${previewNOI.toLocaleString()}</span>
          </div>
        </section>

        {/* Cash Adjustments Section */}
        <section className="config-section">
          <h3>Cash Adjustments</h3>
          <p className="section-description">
            Adjust for timing differences between accrual and cash basis
          </p>

          <div className="input-group standalone">
            <label>Beginning Cash Balance</label>
            <input
              type="text"
              value={inputs.beginningCash}
              onChange={(e) => handleInputChange('beginningCash', e.target.value)}
              placeholder="$0"
              className="currency-input"
            />
            <span className="helper-text">Cash on hand at start of period (from Balance Sheet)</span>
          </div>

          <div className="adjustment-grid">
            <div className="adjustment-block">
              <h4>Accounts Receivable</h4>
              <p className="block-description">
                AR increase = income recognized but not collected
              </p>
              <div className="input-grid two-col">
                <div className="input-group">
                  <label>AR Beginning</label>
                  <input
                    type="text"
                    value={inputs.arBeginning}
                    onChange={(e) => handleInputChange('arBeginning', e.target.value)}
                    placeholder="$0"
                    className="currency-input"
                  />
                </div>
                <div className="input-group">
                  <label>AR Ending</label>
                  <input
                    type="text"
                    value={inputs.arEnding}
                    onChange={(e) => handleInputChange('arEnding', e.target.value)}
                    placeholder="$0"
                    className="currency-input"
                  />
                </div>
              </div>
              <div className={`change-indicator ${arChange > 0 ? 'negative' : arChange < 0 ? 'positive' : ''}`}>
                Change: ${arChange.toLocaleString()}
                {arChange > 0 && <span className="impact"> (reduces cash)</span>}
                {arChange < 0 && <span className="impact"> (adds to cash)</span>}
              </div>
            </div>

            <div className="adjustment-block">
              <h4>Accounts Payable</h4>
              <p className="block-description">
                AP increase = expenses recognized but not paid
              </p>
              <div className="input-grid two-col">
                <div className="input-group">
                  <label>AP Beginning</label>
                  <input
                    type="text"
                    value={inputs.apBeginning}
                    onChange={(e) => handleInputChange('apBeginning', e.target.value)}
                    placeholder="$0"
                    className="currency-input"
                  />
                </div>
                <div className="input-group">
                  <label>AP Ending</label>
                  <input
                    type="text"
                    value={inputs.apEnding}
                    onChange={(e) => handleInputChange('apEnding', e.target.value)}
                    placeholder="$0"
                    className="currency-input"
                  />
                </div>
              </div>
              <div className={`change-indicator ${apChange > 0 ? 'positive' : apChange < 0 ? 'negative' : ''}`}>
                Change: ${apChange.toLocaleString()}
                {apChange > 0 && <span className="impact"> (conserves cash)</span>}
                {apChange < 0 && <span className="impact"> (uses cash)</span>}
              </div>
            </div>
          </div>
        </section>

        {/* Reserve Holdbacks Section */}
        <section className="config-section">
          <h3>Reserve Holdbacks</h3>
          <p className="section-description">
            Set aside cash for upcoming obligations and capital needs
          </p>

          <div className="input-grid three-col">
            <div className="input-group">
              <label>Real Estate Tax Reserve</label>
              <input
                type="text"
                value={inputs.realEstateTaxReserve}
                onChange={(e) => handleInputChange('realEstateTaxReserve', e.target.value)}
                placeholder="$0"
                className="currency-input"
              />
              <span className="helper-text">Quarterly escrow for property taxes</span>
            </div>
            <div className="input-group">
              <label>Insurance Reserve</label>
              <input
                type="text"
                value={inputs.insuranceReserve}
                onChange={(e) => handleInputChange('insuranceReserve', e.target.value)}
                placeholder="$0"
                className="currency-input"
              />
              <span className="helper-text">Reserve for insurance premiums</span>
            </div>
            <div className="input-group">
              <label>CapEx / Replacement Reserve</label>
              <input
                type="text"
                value={inputs.capexReserve}
                onChange={(e) => handleInputChange('capexReserve', e.target.value)}
                placeholder="$0"
                className="currency-input"
              />
              <span className="helper-text">Capital expenditure reserve</span>
            </div>
          </div>
        </section>

        {/* Debt Service Section */}
        <section className="config-section">
          <h3>Debt Service</h3>
          <p className="section-description">
            Quarterly principal and interest payments
          </p>

          <div className="input-grid two-col">
            <div className="input-group">
              <label>Principal Payment</label>
              <input
                type="text"
                value={inputs.debtServicePrincipal}
                onChange={(e) => handleInputChange('debtServicePrincipal', e.target.value)}
                placeholder="$0"
                className="currency-input"
              />
              <span className="helper-text">Quarterly principal amortization</span>
            </div>
            <div className="input-group">
              <label>Interest Payment</label>
              <input
                type="text"
                value={inputs.debtServiceInterest}
                onChange={(e) => handleInputChange('debtServiceInterest', e.target.value)}
                placeholder="$0"
                className="currency-input"
              />
              <span className="helper-text">Quarterly interest expense</span>
            </div>
          </div>
        </section>

        {/* Operating Reserve Section */}
        <section className="config-section">
          <h3>Operating Buffer</h3>
          <p className="section-description">
            Additional safety margin for unexpected expenses
          </p>

          <div className="input-grid two-col">
            <div className="input-group">
              <label>Operating Reserve (%)</label>
              <input
                type="number"
                value={inputs.operatingReservePercent}
                onChange={(e) => handleInputChange('operatingReservePercent', e.target.value)}
                placeholder="5"
                min="0"
                max="100"
                step="0.5"
              />
              <span className="helper-text">% of NOI to retain as buffer</span>
            </div>
            <div className="input-group">
              <label>Minimum Cash Balance</label>
              <input
                type="text"
                value={inputs.minimumCashBalance}
                onChange={(e) => handleInputChange('minimumCashBalance', e.target.value)}
                placeholder="$0"
                className="currency-input"
              />
              <span className="helper-text">Floor cash balance to maintain</span>
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="form-actions">
          <button type="button" className="back-btn" onClick={onBack}>
            Back
          </button>
          <button type="submit" className="calculate-btn">
            Calculate Distribution
          </button>
        </div>
      </form>
    </div>
  );
}

export default DistributionConfigurator;

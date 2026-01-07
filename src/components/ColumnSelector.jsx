import './ColumnSelector.css';

function ColumnSelector({ headers, config, onConfigChange, onAnalyze }) {
  const handleChange = (field, value) => {
    onConfigChange({ ...config, [field]: value });
  };

  const isValid = config.descriptionCol !== '' &&
                  config.actualCol !== '' &&
                  config.budgetCol !== '' &&
                  config.actualCol !== config.budgetCol;

  return (
    <div className="column-selector">
      <h3>Configure Columns</h3>
      <p className="selector-hint">Select which columns contain your P&L data</p>

      <div className="selector-grid">
        <div className="selector-field">
          <label>Description / Line Item Column</label>
          <select
            value={config.descriptionCol}
            onChange={(e) => handleChange('descriptionCol', e.target.value)}
          >
            <option value="">-- Select Column --</option>
            {headers.map((header, index) => (
              <option key={index} value={index}>{header || `Column ${index + 1}`}</option>
            ))}
          </select>
        </div>

        <div className="selector-field">
          <label>Actual Column</label>
          <select
            value={config.actualCol}
            onChange={(e) => handleChange('actualCol', e.target.value)}
          >
            <option value="">-- Select Column --</option>
            {headers.map((header, index) => (
              <option key={index} value={index}>{header || `Column ${index + 1}`}</option>
            ))}
          </select>
        </div>

        <div className="selector-field">
          <label>Budget Column</label>
          <select
            value={config.budgetCol}
            onChange={(e) => handleChange('budgetCol', e.target.value)}
          >
            <option value="">-- Select Column --</option>
            {headers.map((header, index) => (
              <option key={index} value={index}>{header || `Column ${index + 1}`}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="threshold-grid">
        <div className="selector-field">
          <label>Percentage Threshold (%)</label>
          <input
            type="number"
            value={config.percentThreshold}
            onChange={(e) => handleChange('percentThreshold', parseFloat(e.target.value) || 0)}
            min="0"
            step="0.5"
          />
        </div>

        <div className="selector-field">
          <label>Dollar Threshold ($)</label>
          <input
            type="number"
            value={config.dollarThreshold}
            onChange={(e) => handleChange('dollarThreshold', parseFloat(e.target.value) || 0)}
            min="0"
            step="100"
          />
        </div>
      </div>

      <button
        className="analyze-button"
        onClick={onAnalyze}
        disabled={!isValid}
      >
        Analyze Variances
      </button>
    </div>
  );
}

export default ColumnSelector;

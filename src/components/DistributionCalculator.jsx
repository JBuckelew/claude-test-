import { useState } from 'react';
import './DistributionCalculator.css';

const defaultInputs = {
  propertyName: '',
  quarterPeriod: '',
  netOperatingIncome: '',
  beginningCashBalance: '',
  accountsPayable: '',
  accountsReceivable: '',
  debtService: '',
  realEstateTaxHoldback: '',
  insuranceHoldback: '',
  capexHoldback: '',
  operatingReserve: '',
  minimumCashBalance: ''
};

function DistributionCalculator({ onCalculate, extractedData }) {
  const [inputs, setInputs] = useState(() => {
    if (extractedData) {
      return {
        ...defaultInputs,
        netOperatingIncome: extractedData.noi || '',
        realEstateTaxHoldback: extractedData.realEstateTaxes || '',
        insuranceHoldback: extractedData.insurance || '',
        debtService: extractedData.debtService || ''
      };
    }
    return defaultInputs;
  });

  const handleChange = (field, value) => {
    setInputs(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onCalculate(inputs);
  };

  const handleClear = () => {
    setInputs(defaultInputs);
  };

  const formatInputValue = (value) => {
    if (value === '' || value === null || value === undefined) return '';
    return value;
  };

  return (
    <form className="distribution-calculator" onSubmit={handleSubmit}>
      <div className="calc-section property-info">
        <h3>Property Information</h3>
        <div className="input-row">
          <div className="input-group wide">
            <label htmlFor="propertyName">Property Name</label>
            <input
              type="text"
              id="propertyName"
              value={inputs.propertyName}
              onChange={(e) => handleChange('propertyName', e.target.value)}
              placeholder="e.g., Oakwood Apartments"
            />
          </div>
          <div className="input-group">
            <label htmlFor="quarterPeriod">Period</label>
            <input
              type="text"
              id="quarterPeriod"
              value={inputs.quarterPeriod}
              onChange={(e) => handleChange('quarterPeriod', e.target.value)}
              placeholder="e.g., Q4 2024"
            />
          </div>
        </div>
      </div>

      <div className="calc-section operating-income">
        <h3>Operating Income (from P&L)</h3>
        <div className="input-row">
          <div className="input-group">
            <label htmlFor="netOperatingIncome">
              Net Operating Income (NOI)
              <span className="required">*</span>
            </label>
            <div className="currency-input">
              <span className="currency-symbol">$</span>
              <input
                type="text"
                id="netOperatingIncome"
                value={formatInputValue(inputs.netOperatingIncome)}
                onChange={(e) => handleChange('netOperatingIncome', e.target.value)}
                placeholder="0"
                required
              />
            </div>
            <span className="input-hint">Accrual-based NOI from your P&L statement</span>
          </div>
        </div>
      </div>

      <div className="calc-section cash-adjustments">
        <h3>Cash Adjustments</h3>
        <p className="section-description">
          Adjust for items that affect cash but aren't in accrual NOI
        </p>
        <div className="input-row">
          <div className="input-group">
            <label htmlFor="beginningCashBalance">Beginning Cash Balance</label>
            <div className="currency-input">
              <span className="currency-symbol">$</span>
              <input
                type="text"
                id="beginningCashBalance"
                value={formatInputValue(inputs.beginningCashBalance)}
                onChange={(e) => handleChange('beginningCashBalance', e.target.value)}
                placeholder="0"
              />
            </div>
            <span className="input-hint">Operating account balance at period start</span>
          </div>
          <div className="input-group">
            <label htmlFor="accountsPayable">Accounts Payable</label>
            <div className="currency-input">
              <span className="currency-symbol">$</span>
              <input
                type="text"
                id="accountsPayable"
                value={formatInputValue(inputs.accountsPayable)}
                onChange={(e) => handleChange('accountsPayable', e.target.value)}
                placeholder="0"
              />
            </div>
            <span className="input-hint">Outstanding bills that need to be paid</span>
          </div>
          <div className="input-group">
            <label htmlFor="accountsReceivable">A/R Adjustment (+/-)</label>
            <div className="currency-input">
              <span className="currency-symbol">$</span>
              <input
                type="text"
                id="accountsReceivable"
                value={formatInputValue(inputs.accountsReceivable)}
                onChange={(e) => handleChange('accountsReceivable', e.target.value)}
                placeholder="0"
              />
            </div>
            <span className="input-hint">Cash collected vs. accrued revenue</span>
          </div>
        </div>
      </div>

      <div className="calc-section debt-service">
        <h3>Debt Service</h3>
        <div className="input-row">
          <div className="input-group">
            <label htmlFor="debtService">
              Total Debt Service (P&I)
              <span className="required">*</span>
            </label>
            <div className="currency-input">
              <span className="currency-symbol">$</span>
              <input
                type="text"
                id="debtService"
                value={formatInputValue(inputs.debtService)}
                onChange={(e) => handleChange('debtService', e.target.value)}
                placeholder="0"
                required
              />
            </div>
            <span className="input-hint">Monthly P&I × 3 for quarterly</span>
          </div>
        </div>
      </div>

      <div className="calc-section holdbacks">
        <h3>Reserve Holdbacks</h3>
        <p className="section-description">
          Reserves for upcoming large expenses not yet in AP
        </p>
        <div className="input-row">
          <div className="input-group">
            <label htmlFor="realEstateTaxHoldback">Real Estate Tax Reserve</label>
            <div className="currency-input">
              <span className="currency-symbol">$</span>
              <input
                type="text"
                id="realEstateTaxHoldback"
                value={formatInputValue(inputs.realEstateTaxHoldback)}
                onChange={(e) => handleChange('realEstateTaxHoldback', e.target.value)}
                placeholder="0"
              />
            </div>
            <span className="input-hint">Annual taxes ÷ 4 for quarterly reserve</span>
          </div>
          <div className="input-group">
            <label htmlFor="insuranceHoldback">Insurance Reserve</label>
            <div className="currency-input">
              <span className="currency-symbol">$</span>
              <input
                type="text"
                id="insuranceHoldback"
                value={formatInputValue(inputs.insuranceHoldback)}
                onChange={(e) => handleChange('insuranceHoldback', e.target.value)}
                placeholder="0"
              />
            </div>
            <span className="input-hint">Annual premium ÷ 4 for quarterly</span>
          </div>
        </div>
        <div className="input-row">
          <div className="input-group">
            <label htmlFor="capexHoldback">CapEx Reserve</label>
            <div className="currency-input">
              <span className="currency-symbol">$</span>
              <input
                type="text"
                id="capexHoldback"
                value={formatInputValue(inputs.capexHoldback)}
                onChange={(e) => handleChange('capexHoldback', e.target.value)}
                placeholder="0"
              />
            </div>
            <span className="input-hint">Quarterly capital expenditure reserve</span>
          </div>
          <div className="input-group">
            <label htmlFor="operatingReserve">Operating Reserve</label>
            <div className="currency-input">
              <span className="currency-symbol">$</span>
              <input
                type="text"
                id="operatingReserve"
                value={formatInputValue(inputs.operatingReserve)}
                onChange={(e) => handleChange('operatingReserve', e.target.value)}
                placeholder="0"
              />
            </div>
            <span className="input-hint">Additional contingency reserve</span>
          </div>
        </div>
      </div>

      <div className="calc-section minimum-balance">
        <h3>Minimum Balance Requirement</h3>
        <div className="input-row">
          <div className="input-group">
            <label htmlFor="minimumCashBalance">Minimum Cash Balance</label>
            <div className="currency-input">
              <span className="currency-symbol">$</span>
              <input
                type="text"
                id="minimumCashBalance"
                value={formatInputValue(inputs.minimumCashBalance)}
                onChange={(e) => handleChange('minimumCashBalance', e.target.value)}
                placeholder="0"
              />
            </div>
            <span className="input-hint">Cash to keep in operating account</span>
          </div>
        </div>
      </div>

      <div className="calc-actions">
        <button type="button" className="clear-btn" onClick={handleClear}>
          Clear All
        </button>
        <button type="submit" className="calculate-btn">
          Calculate Distribution
        </button>
      </div>
    </form>
  );
}

export default DistributionCalculator;

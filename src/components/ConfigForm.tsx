import React from 'react';

interface ConfigFormProps {
  formId: string;
  setFormId: (val: string) => void;
  formFilterMode: 'blacklist' | 'whitelist';
  setFormFilterMode: (val: 'blacklist' | 'whitelist') => void;
  formBlacklist: string[];
  formWhitelist: string[];
  filterInput: string;
  setFilterInput: (val: string) => void;
  formBgOpacity: number;
  setFormBgOpacity: (val: number) => void;
  formUseShadow: boolean;
  setFormUseShadow: (val: boolean) => void;
  formUseBorder: boolean;
  setFormUseBorder: (val: boolean) => void;
  connectionError: string | null;
  copied: boolean;
  generatedUrl: string;
  handleAddFilter: () => void;
  handleRemoveFilter: (item: string) => void;
  handleCopyUrl: () => void;
}

export const ConfigForm: React.FC<ConfigFormProps> = ({
  formId,
  setFormId,
  formFilterMode,
  setFormFilterMode,
  formBlacklist,
  formWhitelist,
  filterInput,
  setFilterInput,
  formBgOpacity,
  setFormBgOpacity,
  formUseShadow,
  setFormUseShadow,
  formUseBorder,
  setFormUseBorder,
  connectionError,
  copied,
  generatedUrl,
  handleAddFilter,
  handleRemoveFilter,
  handleCopyUrl
}) => {
  return (
    <div className="dashboard-panel">
      <h2 className="dashboard-title">Configuration</h2>
      <p className="dashboard-desc">
        Make sure you have joined the <a href="https://discord.gg/lanyard" target="_blank" rel="noreferrer" style={{ color: 'var(--accent-color)', textDecoration: 'underline', fontWeight: 500 }}>Lanyard Discord Server</a> to detect your activity.
      </p>
      
      <div className="dashboard-form">
        {/* Discord ID Input */}
        <div className="dashboard-group">
          <label className="dashboard-label">Discord User ID</label>
          <input
            type="text"
            className="dashboard-input"
            style={{ width: '100%' }}
            placeholder="e.g. 786163564205047839"
            value={formId}
            onChange={(e) => {
              const numericValue = e.target.value.replace(/\D/g, '');
              setFormId(numericValue);
            }}
            maxLength={25}
          />
          {connectionError && (
            <p style={{ color: '#ef4444', fontSize: '12.5px', margin: '6px 0 0 0', fontWeight: '500', textAlign: 'left', lineHeight: '1.4' }}>
              {connectionError}
            </p>
          )}
        </div>

        {/* Opacity slider */}
        <div className="dashboard-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="dashboard-label">Background Opacity</label>
            <span style={{ fontSize: '12px', color: 'var(--accent-color)', fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>{formBgOpacity}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={formBgOpacity}
            onChange={(e) => setFormBgOpacity(parseInt(e.target.value, 10))}
            className="dashboard-range-slider"
            style={{
              background: `linear-gradient(to right, var(--accent-color) ${formBgOpacity}%, #1e1c24 ${formBgOpacity}%)`
            }}
          />
        </div>

        {/* Options */}
        <div className="dashboard-group">
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {/* Shadow toggle */}
            <div 
              onClick={() => setFormUseShadow(!formUseShadow)}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '16px', 
                padding: '10px 14px', 
                backgroundColor: 'var(--bg-input)', 
                border: '1px solid var(--border-color)', 
                borderRadius: '8px',
                width: 'fit-content',
                boxSizing: 'border-box',
                cursor: 'pointer',
                userSelect: 'none'
              }}
            >
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>Shadow</span>
              <label className="toggle-switch" onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={formUseShadow}
                  onChange={(e) => setFormUseShadow(e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            {/* Border toggle */}
            <div 
              onClick={() => setFormUseBorder(!formUseBorder)}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '16px', 
                padding: '10px 14px', 
                backgroundColor: 'var(--bg-input)', 
                border: '1px solid var(--border-color)', 
                borderRadius: '8px',
                width: 'fit-content',
                boxSizing: 'border-box',
                cursor: 'pointer',
                userSelect: 'none'
              }}
            >
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>Border</span>
              <label className="toggle-switch" onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={formUseBorder}
                  onChange={(e) => setFormUseBorder(e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="dashboard-group">
          <label className="dashboard-label">Activity Filters</label>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
            <button
              type="button"
              onClick={() => setFormFilterMode('blacklist')}
              className={`dashboard-preview-tab ${formFilterMode === 'blacklist' ? 'active' : ''}`}
              style={{ padding: '8px 16px', minWidth: '100px' }}
            >
              Blacklist
            </button>
            <button
              type="button"
              onClick={() => setFormFilterMode('whitelist')}
              className={`dashboard-preview-tab ${formFilterMode === 'whitelist' ? 'active' : ''}`}
              style={{ padding: '8px 16px', minWidth: '100px' }}
            >
              Whitelist
            </button>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              className="dashboard-input"
              style={{ flex: 1 }}
              placeholder={formFilterMode === 'blacklist' ? "Add activity to blacklist (e.g. Spotify)" : "Add activity to whitelist (e.g. Visual Studio Code)"}
              value={filterInput}
              onChange={(e) => setFilterInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddFilter();
                }
              }}
            />
            <button
              type="button"
              className="dashboard-btn-copy"
              style={{ padding: '0 16px' }}
              onClick={handleAddFilter}
            >
              Add
            </button>
          </div>
          
          {((formFilterMode === 'blacklist' ? formBlacklist : formWhitelist).length > 0) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
              {(formFilterMode === 'blacklist' ? formBlacklist : formWhitelist).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleRemoveFilter(item)}
                  className="blacklist-tag"
                >
                  <span className="text">{item}</span>
                  <span className="icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                      <path d="M24 20.188l-8.315-8.209 8.2-8.282-3.697-3.697-8.212 8.318-8.31-8.203-3.666 3.666 8.321 8.24-8.206 8.313 3.666 3.666 8.237-8.318 8.285 8.203z" />
                    </svg>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* OBS Link copy section */}
      <div className="dashboard-copy-section">
        <label className="dashboard-label">OBS Link</label>
        <div className="dashboard-copy-wrapper">
          <input
            type="text"
            className="dashboard-copy-input"
            readOnly
            placeholder={connectionError ? "Invalid Discord ID. Fix the errors above." : "Enter Discord ID to generate URL..."}
            value={formId.trim() && !connectionError ? generatedUrl : ''}
          />
          <button 
            className="dashboard-btn-copy" 
            disabled={!formId.trim() || !!connectionError}
            onClick={handleCopyUrl}
          >
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
        <p style={{ fontSize: '11px', color: '#71717a', margin: '4px 0 0 0' }}>
          Copy the URL above and paste it as a <strong>Browser Source</strong> in OBS Studio.
        </p>
      </div>
    </div>
  );
};

import React, { useState } from 'react';

const FilterPanel = ({ onFilterChange = () => {} }) => {
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    types: [],
    severity: '',
    keyword: ''
  });

  const incidentTypes = [
    { value: 'hacking', label: '해킹' },
    { value: 'malware', label: '악성코드' },
    { value: 'breach', label: '개인정보유출' },
    { value: 'ddos', label: 'DDoS' },
    { value: 'other', label: '기타' }
  ];

  const severities = [
    { value: 'high', label: '높음' },
    { value: 'medium', label: '중간' },
    { value: 'low', label: '낮음' }
  ];

  const handleDateChange = (field, value) => {
    const updatedFilters = { ...filters, [field]: value };
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  };

  const handleTypeChange = (type) => {
    let updatedTypes = [...filters.types];
    if (updatedTypes.includes(type)) {
      updatedTypes = updatedTypes.filter(t => t !== type);
    } else {
      updatedTypes.push(type);
    }
    const updatedFilters = { ...filters, types: updatedTypes };
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  };

  const handleSeverityChange = (value) => {
    const updatedFilters = { ...filters, severity: value };
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  };

  const handleKeywordChange = (value) => {
    const updatedFilters = { ...filters, keyword: value };
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  };

  const handleReset = () => {
    const emptyFilters = {
      startDate: '',
      endDate: '',
      types: [],
      severity: '',
      keyword: ''
    };
    setFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  return (
    <div style={{
      backgroundColor: '#fff',
      borderRadius: '8px',
      padding: '20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      marginBottom: '20px'
    }}>
      <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: 'bold' }}>
        🔍 필터 및 검색
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '20px' }}>
        {/* 기간 필터 */}
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '14px' }}>
            시작 날짜
          </label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleDateChange('startDate', e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '14px' }}>
            종료 날짜
          </label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => handleDateChange('endDate', e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {/* 심각도 필터 */}
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '14px' }}>
            심각도
          </label>
          <select
            value={filters.severity}
            onChange={(e) => handleSeverityChange(e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          >
            <option value="">전체</option>
            {severities.map(sev => (
              <option key={sev.value} value={sev.value}>{sev.label}</option>
            ))}
          </select>
        </div>

        {/* 키워드 검색 */}
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '14px' }}>
            키워드 검색
          </label>
          <input
            type="text"
            placeholder="제목 또는 요약 검색..."
            value={filters.keyword}
            onChange={(e) => handleKeywordChange(e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
        </div>
      </div>

      {/* 사고 유형 필터 */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '12px', fontWeight: 'bold', fontSize: '14px' }}>
          사고 유형 (다중 선택 가능)
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '12px' }}>
          {incidentTypes.map(type => (
            <label key={type.value} style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 12px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              backgroundColor: filters.types.includes(type.value) ? '#e3f2fd' : '#fff',
              borderColor: filters.types.includes(type.value) ? '#2196F3' : '#ddd'
            }}>
              <input
                type="checkbox"
                checked={filters.types.includes(type.value)}
                onChange={() => handleTypeChange(type.value)}
                style={{ marginRight: '8px', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '14px', fontWeight: '500' }}>{type.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 리셋 버튼 */}
      <button
        onClick={handleReset}
        style={{
          padding: '10px 20px',
          backgroundColor: '#f5f5f5',
          border: '1px solid #ddd',
          borderRadius: '4px',
          cursor: 'pointer',
          fontWeight: 'bold',
          fontSize: '14px',
          color: '#333'
        }}
      >
        필터 초기화
      </button>
    </div>
  );
};

export default FilterPanel;

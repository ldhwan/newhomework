import React from 'react';

const NewsList = ({ articles = [], onPrevPage, onNextPage, currentPage = 1, totalPages = 1 }) => {
  const typeLabels = {
    hacking: '해킹',
    malware: '악성코드',
    breach: '개인정보유출',
    ddos: 'DDoS',
    other: '기타'
  };

  const typeColors = {
    hacking: '#ff6b6b',
    malware: '#ee5a6f',
    breach: '#ff922b',
    ddos: '#4c6ef5',
    other: '#748093'
  };

  const severityColors = {
    high: '#ff6b6b',
    medium: '#ffa94d',
    low: '#51cf66'
  };

  const severityLabels = {
    high: '높음',
    medium: '중간',
    low: '낮음'
  };

  if (!articles || articles.length === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#999' }}>
        표시할 기사가 없습니다.
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
      <div style={{ padding: '20px', borderBottom: '1px solid #eee' }}>
        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>
          📰 보안뉴스 목록
        </h3>
      </div>

      <div>
        {articles.map((article) => (
          <div
            key={article.id}
            style={{
              padding: '16px 20px',
              borderBottom: '1px solid #eee',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f5f5f5')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <div style={{ marginBottom: '8px', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  color: 'white',
                  backgroundColor: typeColors[article.incident_type] || '#999'
                }}
              >
                {typeLabels[article.incident_type] || article.incident_type}
              </span>
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  color: 'white',
                  backgroundColor: severityColors[article.severity] || '#999'
                }}
              >
                심각도: {severityLabels[article.severity] || article.severity}
              </span>
            </div>

            <h4 style={{ margin: '8px 0', fontSize: '16px', fontWeight: 'bold', color: '#333' }}>
              {article.title}
            </h4>

            {article.summary && (
              <p style={{ margin: '8px 0', fontSize: '14px', color: '#666', lineHeight: '1.5' }}>
                {article.summary}
              </p>
            )}

            <div style={{ marginTop: '12px', fontSize: '12px', color: '#999' }}>
              📅 {new Date(article.published_date).toLocaleDateString('ko-KR')}
              {article.affected_entities > 0 && ` | 영향 업체: ${article.affected_entities}곳`}
            </div>
          </div>
        ))}
      </div>

      {/* 페이지네이션 */}
      <div style={{ padding: '16px 20px', borderTop: '1px solid #eee', textAlign: 'center' }}>
        <button
          onClick={onPrevPage}
          disabled={currentPage === 1}
          style={{
            padding: '8px 16px',
            marginRight: '8px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            backgroundColor: currentPage === 1 ? '#f5f5f5' : '#fff',
            color: currentPage === 1 ? '#999' : '#333',
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
            fontWeight: 'bold'
          }}
        >
          ← 이전
        </button>

        <span style={{ margin: '0 16px', fontWeight: 'bold', color: '#333' }}>
          {currentPage} / {totalPages}
        </span>

        <button
          onClick={onNextPage}
          disabled={currentPage === totalPages}
          style={{
            padding: '8px 16px',
            marginLeft: '8px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            backgroundColor: currentPage === totalPages ? '#f5f5f5' : '#fff',
            color: currentPage === totalPages ? '#999' : '#333',
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
            fontWeight: 'bold'
          }}
        >
          다음 →
        </button>
      </div>
    </div>
  );
};

export default NewsList;

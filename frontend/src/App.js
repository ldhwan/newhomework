import React, { useState, useEffect } from 'react';
import { articlesAPI, statisticsAPI } from './services/api';
import StatCard from './components/StatCard';
import IncidentChart from './components/IncidentChart';
import NewsList from './components/NewsList';
import FilterPanel from './components/FilterPanel';
import './App.css';

function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    types: [],
    severity: '',
    keyword: ''
  });
  const [currentPage, setCurrentPage] = useState(1);

  // 통계 데이터
  const [stats, setStats] = useState(null);
  const [typeDistribution, setTypeDistribution] = useState([]);

  // 기사 데이터
  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState(null);

  // 초기 로드
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // 필터 변경 시 데이터 다시 로드
  useEffect(() => {
    setCurrentPage(1);
    fetchDashboardData();
  }, [filters]);

  // 페이지 변경 시 기사 로드
  useEffect(() => {
    fetchArticles();
  }, [currentPage]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // 통계 조회
      const statsResponse = await statisticsAPI.getStats(filters);
      setStats(statsResponse.data.data);

      // 유형별 분포 조회
      const typeResponse = await statisticsAPI.getTypeDistribution(filters);
      setTypeDistribution(typeResponse.data.data);

      // 첫 페이지 기사 조회
      setCurrentPage(1);
      await fetchArticles(1);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError('데이터를 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const fetchArticles = async (page = 1) => {
    try {
      const articlesResponse = await articlesAPI.getArticles(filters, page, 10);
      setArticles(articlesResponse.data.data);
      setPagination(articlesResponse.data.pagination);
    } catch (err) {
      console.error('Articles fetch error:', err);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handlePrevPage = () => {
    if (pagination && pagination.hasPrevPage) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination && pagination.hasNextPage) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1>🔒 보안뉴스 동향 분석 대시보드</h1>
          <p className="subtitle">보안 사고 통계 및 최신 뉴스</p>
        </div>
      </header>

      <main className="app-main">
        {/* 필터 패널 */}
        <FilterPanel onFilterChange={handleFilterChange} />

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        {loading ? (
          <div className="loading">
            로딩 중...
          </div>
        ) : (
          <>
            {/* 통계 카드 */}
            {stats && (
              <div className="stats-grid">
                <StatCard
                  title="총 사건 건수"
                  value={stats.summary.totalCount}
                  icon="📊"
                  color="blue"
                />
                <StatCard
                  title="최다 사고 유형"
                  value={`${stats.summary.topType} (${stats.summary.topTypeCount}건)`}
                  icon="🔴"
                  color="red"
                />
                <StatCard
                  title="심각도 분포"
                  value={`높음 ${stats.severityDistribution.high || 0}건`}
                  icon="⚠️"
                  color="yellow"
                />
              </div>
            )}

            {/* 차트 */}
            {typeDistribution.length > 0 && (
              <IncidentChart data={typeDistribution} />
            )}

            {/* 기사 목록 */}
            <NewsList
              articles={articles}
              onPrevPage={handlePrevPage}
              onNextPage={handleNextPage}
              currentPage={pagination?.currentPage || 1}
              totalPages={pagination?.totalPages || 1}
            />
          </>
        )}
      </main>

      <footer className="app-footer">
        <p>© 2026 보안뉴스 동향 분석 대시보드 | 마지막 업데이트: {new Date().toLocaleString('ko-KR')}</p>
      </footer>
    </div>
  );
}

export default App;

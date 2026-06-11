import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Articles API
export const articlesAPI = {
  // 기사 목록 조회
  getArticles: (filters = {}, page = 1, limit = 20) => {
    const params = new URLSearchParams();

    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.types && filters.types.length > 0) {
      filters.types.forEach(type => params.append('type', type));
    }
    if (filters.severity) params.append('severity', filters.severity);
    if (filters.keyword) params.append('keyword', filters.keyword);

    params.append('page', page);
    params.append('limit', limit);

    return api.get(`/articles?${params.toString()}`);
  },

  // 특정 기사 조회
  getArticleById: (id) => api.get(`/articles/${id}`),

  // 기사 수정
  updateArticle: (id, data) => api.put(`/articles/${id}`, data),

  // 유형별 기사 조회
  getArticlesByType: (type, page = 1, limit = 20) =>
    api.get(`/articles/type/${type}?page=${page}&limit=${limit}`),

  // 심각도별 기사 조회
  getArticlesBySeverity: (severity, page = 1, limit = 20) =>
    api.get(`/articles/severity/${severity}?page=${page}&limit=${limit}`)
};

// Statistics API
export const statisticsAPI = {
  // 전체 통계 조회
  getStats: (filters = {}) => {
    const params = new URLSearchParams();

    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.types && filters.types.length > 0) {
      filters.types.forEach(type => params.append('type', type));
    }
    if (filters.severity) params.append('severity', filters.severity);

    return api.get(`/stats?${params.toString()}`);
  },

  // 유형별 분포
  getTypeDistribution: (filters = {}) => {
    const params = new URLSearchParams();

    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);

    return api.get(`/stats/type-distribution?${params.toString()}`);
  },

  // 심각도별 분포
  getSeverityDistribution: (filters = {}) => {
    const params = new URLSearchParams();

    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);

    return api.get(`/stats/severity-distribution?${params.toString()}`);
  },

  // 요약 통계
  getSummary: () => api.get('/stats/summary')
};

export default api;

require('dotenv').config();
const express = require('express');
const path = require('path');

// 서버 설정
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS 설정
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Routes
const articlesRouter = require('./routes/articles');
const statisticsRouter = require('./routes/statistics');
const reportsRouter = require('./routes/reports');
const selectedRouter = require('./routes/selected');

app.use('/api/articles', articlesRouter);
app.use('/api/stats', statisticsRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/selected', selectedRouter);

// 헬스체크 엔드포인트
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 기본 라우트
app.get('/', (req, res) => {
  res.json({
    message: '🔒 보안뉴스 동향 분석 대시보드 API',
    version: '1.0.0',
    endpoints: {
      articles: '/api/articles',
      statistics: '/api/stats',
      health: '/health'
    }
  });
});

// 404 핸들러
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.path
  });
});

// 에러 핸들러
app.use((err, req, res, next) => {
  console.error('🔴 Error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    timestamp: new Date().toISOString()
  });
});

// 서버 시작
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(50));
  console.log('🚀 보안뉴스 API 서버 시작');
  console.log('='.repeat(50));
  console.log(`📍 Server running at http://localhost:${PORT}`);
  console.log(`📊 API docs: http://localhost:${PORT}/`);
  console.log(`💾 Database: data.sqlite`);
  console.log('='.repeat(50) + '\n');
});

module.exports = app;

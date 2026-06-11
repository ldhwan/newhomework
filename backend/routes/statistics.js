const express = require('express');
const router = express.Router();
const Article = require('../models/Article');

// GET /api/stats - 통계 데이터 조회
router.get('/', (req, res) => {
  try {
    const { startDate, endDate, type, severity } = req.query;

    // 필터 객체 구성
    const filters = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    if (type) {
      filters.types = Array.isArray(type) ? type : [type];
    }
    if (severity) filters.severity = severity;

    // 1. 총 사건 수
    const totalCount = Article.getCount(filters);

    // 2. 유형별 분포
    const typeDistribution = Article.getTypeDistribution(filters);

    // 3. 심각도별 분포
    const severityDistribution = Article.getSeverityDistribution(filters);

    // 4. 최다 사고 유형 찾기
    let topType = null;
    let topTypeCount = 0;
    for (const item of typeDistribution) {
      if (item.count > topTypeCount) {
        topType = item.incident_type;
        topTypeCount = item.count;
      }
    }

    // 5. 심각도별 건수
    const severityStats = {};
    for (const item of severityDistribution) {
      severityStats[item.severity] = item.count;
    }

    res.json({
      success: true,
      data: {
        summary: {
          totalCount: totalCount,
          topType: topType,
          topTypeCount: topTypeCount
        },
        typeDistribution: typeDistribution.map(item => ({
          type: item.incident_type,
          count: item.count,
          percentage: totalCount > 0 ? ((item.count / totalCount) * 100).toFixed(1) : 0
        })),
        severityDistribution: severityStats,
        severityList: severityDistribution
      },
      filters: filters,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/stats/type-distribution - 유형별 분포만 조회
router.get('/type-distribution', (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filters = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;

    const distribution = Article.getTypeDistribution(filters);
    const totalCount = Article.getCount(filters);

    res.json({
      success: true,
      data: distribution.map(item => ({
        type: item.incident_type,
        count: item.count,
        percentage: totalCount > 0 ? ((item.count / totalCount) * 100).toFixed(1) : 0
      })),
      total: totalCount
    });
  } catch (error) {
    console.error('Error fetching type distribution:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/stats/severity-distribution - 심각도별 분포만 조회
router.get('/severity-distribution', (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filters = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;

    const distribution = Article.getSeverityDistribution(filters);

    res.json({
      success: true,
      data: distribution
    });
  } catch (error) {
    console.error('Error fetching severity distribution:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/stats/summary - 간단한 요약 통계
router.get('/summary', (req, res) => {
  try {
    const totalCount = Article.getCount();
    const typeDistribution = Article.getTypeDistribution();
    const severityDistribution = Article.getSeverityDistribution();

    // 최다 유형
    let topType = null;
    let maxCount = 0;
    for (const item of typeDistribution) {
      if (item.count > maxCount) {
        topType = item.incident_type;
        maxCount = item.count;
      }
    }

    res.json({
      success: true,
      data: {
        totalArticles: totalCount,
        topIncidentType: topType,
        topIncidentCount: maxCount,
        incidentTypes: typeDistribution.length,
        severityBreakdown: Object.fromEntries(
          severityDistribution.map(s => [s.severity, s.count])
        )
      }
    });
  } catch (error) {
    console.error('Error fetching summary:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;

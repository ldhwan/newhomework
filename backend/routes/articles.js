const express = require('express');
const router = express.Router();
const Article = require('../models/Article');

// GET /api/articles - 기사 목록 조회 (필터링 지원)
router.get('/', (req, res) => {
  try {
    const {
      startDate,
      endDate,
      type,
      severity,
      keyword,
      page = 1,
      limit = 20
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    // 필터 객체 구성
    const filters = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    if (type) {
      // type이 배열이 될 수 있음 (query string에서 여러 개 선택)
      filters.types = Array.isArray(type) ? type : [type];
    }
    if (severity) filters.severity = severity;
    if (keyword) filters.keyword = keyword;

    // 필터링된 기사 조회
    const articles = Article.getFiltered({
      ...filters,
      limit: parseInt(limit),
      offset: offset
    });

    // 전체 개수 조회 (페이지네이션용)
    const totalCount = Article.getCount(filters);
    const totalPages = Math.ceil(totalCount / parseInt(limit));

    res.json({
      success: true,
      data: articles,
      pagination: {
        currentPage: parseInt(page),
        pageSize: parseInt(limit),
        totalCount: totalCount,
        totalPages: totalPages,
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1
      },
      filters: filters
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/articles/:id - 특정 기사 조회
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const article = Article.getById(id);

    if (!article) {
      return res.status(404).json({
        success: false,
        error: 'Article not found'
      });
    }

    res.json({
      success: true,
      data: article
    });
  } catch (error) {
    console.error('Error fetching article:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/articles/:id - 기사 분류 수정 (관리자용)
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { incident_type, severity } = req.body;

    if (!incident_type && !severity) {
      return res.status(400).json({
        success: false,
        error: 'At least one field (incident_type or severity) is required'
      });
    }

    const updatedArticle = Article.update(id, {
      ...(incident_type && { incident_type }),
      ...(severity && { severity })
    });

    res.json({
      success: true,
      message: 'Article updated successfully',
      data: updatedArticle
    });
  } catch (error) {
    console.error('Error updating article:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/articles/type/:type - 특정 유형의 기사만 조회
router.get('/type/:type', (req, res) => {
  try {
    const { type } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const articles = Article.getByType([type], parseInt(limit), offset);
    const totalCount = Article.getCount({ types: [type] });
    const totalPages = Math.ceil(totalCount / parseInt(limit));

    res.json({
      success: true,
      data: articles,
      pagination: {
        currentPage: parseInt(page),
        pageSize: parseInt(limit),
        totalCount: totalCount,
        totalPages: totalPages
      }
    });
  } catch (error) {
    console.error('Error fetching articles by type:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/articles/severity/:severity - 특정 심각도의 기사만 조회
router.get('/severity/:severity', (req, res) => {
  try {
    const { severity } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const articles = Article.getBySeverity(severity, parseInt(limit), offset);
    const totalCount = Article.getCount({ severity });
    const totalPages = Math.ceil(totalCount / parseInt(limit));

    res.json({
      success: true,
      data: articles,
      pagination: {
        currentPage: parseInt(page),
        pageSize: parseInt(limit),
        totalCount: totalCount,
        totalPages: totalPages
      }
    });
  } catch (error) {
    console.error('Error fetching articles by severity:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;

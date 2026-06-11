const express = require('express');
const router = express.Router();
const SelectedArticle = require('../models/SelectedArticle');
const Article = require('../models/Article');
const { generateSummary } = require('../services/summaryService');

// 기사 선정하기
router.post('/select', async (req, res) => {
  try {
    const { articleId } = req.body;

    if (!articleId) {
      return res.status(400).json({ error: '기사 ID가 필요합니다' });
    }

    const article = Article.getById(articleId);
    if (!article) {
      return res.status(404).json({ error: '기사를 찾을 수 없습니다' });
    }

    if (SelectedArticle.isSelected(articleId)) {
      return res.status(400).json({ error: '이미 선정된 기사입니다' });
    }

    const selected = SelectedArticle.select(articleId);
    res.json({
      success: true,
      data: selected
    });
  } catch (error) {
    console.error('선정 오류:', error);
    res.status(500).json({ error: error.message });
  }
});

// 선정된 기사 목록 조회
router.get('/list', (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const articles = SelectedArticle.getSelected(limit, offset);
    const totalCount = SelectedArticle.getCount();

    res.json({
      success: true,
      data: articles,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalCount / limit),
        totalCount,
        limit
      }
    });
  } catch (error) {
    console.error('목록 조회 오류:', error);
    res.status(500).json({ error: error.message });
  }
});

// 기사 요약 생성 (Claude API)
router.post('/summarize', async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({ error: '선정 ID가 필요합니다' });
    }

    const selected = SelectedArticle.getById(id);
    if (!selected) {
      return res.status(404).json({ error: '선정된 기사를 찾을 수 없습니다' });
    }

    // 요약 생성
    const summaryContent = await generateSummary(selected.title, selected.summary);

    // 요약 저장
    const updated = SelectedArticle.updateSummary(id, summaryContent);

    res.json({
      success: true,
      data: updated
    });
  } catch (error) {
    console.error('요약 생성 오류:', error);
    res.status(500).json({ error: error.message });
  }
});

// 선정 해제
router.delete('/deselect/:id', (req, res) => {
  try {
    const { id } = req.params;

    const selected = SelectedArticle.getById(id);
    if (!selected) {
      return res.status(404).json({ error: '선정된 기사를 찾을 수 없습니다' });
    }

    SelectedArticle.deselect(id);
    res.json({ success: true, message: '선정이 해제되었습니다' });
  } catch (error) {
    console.error('선정 해제 오류:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

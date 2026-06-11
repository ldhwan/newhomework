const { v4: uuidv4 } = require('uuid');
const db = require('../database/db');

class SelectedArticle {
  static select(articleId) {
    try {
      const id = uuidv4();
      const now = new Date().toISOString();

      const stmt = db.prepare(`
        INSERT INTO selected_articles (id, article_id, created_at, updated_at)
        VALUES (?, ?, ?, ?)
      `);

      stmt.run(id, articleId, now, now);
      return { id, article_id: articleId, summary_status: 'pending' };
    } catch (error) {
      throw new Error(`선정 실패: ${error.message}`);
    }
  }

  static getSelected(limit = 50, offset = 0) {
    try {
      const stmt = db.prepare(`
        SELECT
          sa.id,
          sa.article_id,
          sa.summary_content,
          sa.summary_status,
          sa.created_at,
          a.title,
          a.summary,
          a.incident_type,
          a.severity,
          a.published_date
        FROM selected_articles sa
        JOIN articles a ON sa.article_id = a.id
        ORDER BY sa.created_at DESC
        LIMIT ? OFFSET ?
      `);

      return stmt.all(limit, offset);
    } catch (error) {
      throw new Error(`조회 실패: ${error.message}`);
    }
  }

  static getCount() {
    try {
      const stmt = db.prepare('SELECT COUNT(*) as count FROM selected_articles');
      const result = stmt.get();
      return result.count;
    } catch (error) {
      throw new Error(`카운트 실패: ${error.message}`);
    }
  }

  static getById(id) {
    try {
      const stmt = db.prepare(`
        SELECT
          sa.id,
          sa.article_id,
          sa.summary_content,
          sa.summary_status,
          sa.created_at,
          a.title,
          a.summary,
          a.incident_type,
          a.severity,
          a.published_date
        FROM selected_articles sa
        JOIN articles a ON sa.article_id = a.id
        WHERE sa.id = ?
      `);

      return stmt.get(id);
    } catch (error) {
      throw new Error(`조회 실패: ${error.message}`);
    }
  }

  static updateSummary(id, summaryContent) {
    try {
      const now = new Date().toISOString();

      const stmt = db.prepare(`
        UPDATE selected_articles
        SET summary_content = ?, summary_status = 'completed', updated_at = ?
        WHERE id = ?
      `);

      stmt.run(summaryContent, now, id);
      return this.getById(id);
    } catch (error) {
      throw new Error(`요약 저장 실패: ${error.message}`);
    }
  }

  static isSelected(articleId) {
    try {
      const stmt = db.prepare('SELECT id FROM selected_articles WHERE article_id = ?');
      const result = stmt.get(articleId);
      return !!result;
    } catch (error) {
      return false;
    }
  }

  static deselect(id) {
    try {
      const stmt = db.prepare('DELETE FROM selected_articles WHERE id = ?');
      stmt.run(id);
      return true;
    } catch (error) {
      throw new Error(`선정 해제 실패: ${error.message}`);
    }
  }
}

module.exports = SelectedArticle;

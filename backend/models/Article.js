const { v4: uuidv4 } = require('uuid');
const db = require('../database/db');

class Article {
  constructor({
    title,
    summary,
    source_url,
    published_date,
    incident_type = 'other',
    severity = 'medium',
    affected_entities = 0
  }) {
    this.id = uuidv4();
    this.title = title;
    this.summary = summary;
    this.source_url = source_url;
    this.published_date = published_date;
    this.incident_type = incident_type;
    this.severity = severity;
    this.affected_entities = affected_entities;
    this.scraped_at = new Date().toISOString();
    this.created_at = new Date().toISOString();
    this.updated_at = new Date().toISOString();
  }

  // 데이터베이스에 저장
  save() {
    const stmt = db.prepare(`
      INSERT INTO articles (
        id, title, summary, source_url, published_date,
        incident_type, severity, affected_entities,
        scraped_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      this.id,
      this.title,
      this.summary,
      this.source_url,
      this.published_date,
      this.incident_type,
      this.severity,
      this.affected_entities,
      this.scraped_at,
      this.created_at,
      this.updated_at
    );

    return this.id;
  }

  // 모든 기사 조회
  static getAll(limit = 50, offset = 0) {
    const stmt = db.prepare(`
      SELECT * FROM articles
      ORDER BY published_date DESC
      LIMIT ? OFFSET ?
    `);
    return stmt.all(limit, offset);
  }

  // ID로 기사 조회
  static getById(id) {
    const stmt = db.prepare(`SELECT * FROM articles WHERE id = ?`);
    return stmt.get(id);
  }

  // URL로 기사 존재 여부 확인 (중복 제거용)
  static existsByUrl(url) {
    const stmt = db.prepare(`SELECT id FROM articles WHERE source_url = ?`);
    return stmt.get(url) !== undefined;
  }

  // 기간별 조회
  static getByDateRange(startDate, endDate, limit = 50, offset = 0) {
    const stmt = db.prepare(`
      SELECT * FROM articles
      WHERE published_date >= ? AND published_date <= ?
      ORDER BY published_date DESC
      LIMIT ? OFFSET ?
    `);
    return stmt.all(startDate, endDate, limit, offset);
  }

  // 유형별 조회
  static getByType(types, limit = 50, offset = 0) {
    const placeholders = types.map(() => '?').join(',');
    const stmt = db.prepare(`
      SELECT * FROM articles
      WHERE incident_type IN (${placeholders})
      ORDER BY published_date DESC
      LIMIT ? OFFSET ?
    `);
    return stmt.all(...types, limit, offset);
  }

  // 심각도별 조회
  static getBySeverity(severity, limit = 50, offset = 0) {
    const stmt = db.prepare(`
      SELECT * FROM articles
      WHERE severity = ?
      ORDER BY published_date DESC
      LIMIT ? OFFSET ?
    `);
    return stmt.all(severity, limit, offset);
  }

  // 키워드 검색
  static search(keyword, limit = 50, offset = 0) {
    const searchTerm = `%${keyword}%`;
    const stmt = db.prepare(`
      SELECT * FROM articles
      WHERE title LIKE ? OR summary LIKE ?
      ORDER BY published_date DESC
      LIMIT ? OFFSET ?
    `);
    return stmt.all(searchTerm, searchTerm, limit, offset);
  }

  // 필터링된 조회 (모든 필터 적용)
  static getFiltered({
    startDate,
    endDate,
    types = [],
    severity,
    keyword,
    limit = 50,
    offset = 0
  }) {
    let query = 'SELECT * FROM articles WHERE 1=1';
    const params = [];

    if (startDate) {
      query += ' AND published_date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      query += ' AND published_date <= ?';
      params.push(endDate);
    }
    if (types.length > 0) {
      const placeholders = types.map(() => '?').join(',');
      query += ` AND incident_type IN (${placeholders})`;
      params.push(...types);
    }
    if (severity) {
      query += ' AND severity = ?';
      params.push(severity);
    }
    if (keyword) {
      const searchTerm = `%${keyword}%`;
      query += ' AND (title LIKE ? OR summary LIKE ?)';
      params.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY published_date DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const stmt = db.prepare(query);
    return stmt.all(...params);
  }

  // 총 개수 조회
  static getCount(filters = {}) {
    let query = 'SELECT COUNT(*) as count FROM articles WHERE 1=1';
    const params = [];

    if (filters.startDate) {
      query += ' AND published_date >= ?';
      params.push(filters.startDate);
    }
    if (filters.endDate) {
      query += ' AND published_date <= ?';
      params.push(filters.endDate);
    }
    if (filters.types && filters.types.length > 0) {
      const placeholders = filters.types.map(() => '?').join(',');
      query += ` AND incident_type IN (${placeholders})`;
      params.push(...filters.types);
    }
    if (filters.severity) {
      query += ' AND severity = ?';
      params.push(filters.severity);
    }
    if (filters.keyword) {
      const searchTerm = `%${filters.keyword}%`;
      query += ' AND (title LIKE ? OR summary LIKE ?)';
      params.push(searchTerm, searchTerm);
    }

    const stmt = db.prepare(query);
    const result = stmt.get(...params);
    return result.count;
  }

  // 유형별 통계
  static getTypeDistribution(filters = {}) {
    let query = 'SELECT incident_type, COUNT(*) as count FROM articles WHERE 1=1';
    const params = [];

    if (filters.startDate) {
      query += ' AND published_date >= ?';
      params.push(filters.startDate);
    }
    if (filters.endDate) {
      query += ' AND published_date <= ?';
      params.push(filters.endDate);
    }

    query += ' GROUP BY incident_type ORDER BY count DESC';
    const stmt = db.prepare(query);
    return stmt.all(...params);
  }

  // 심각도별 통계
  static getSeverityDistribution(filters = {}) {
    let query = 'SELECT severity, COUNT(*) as count FROM articles WHERE 1=1';
    const params = [];

    if (filters.startDate) {
      query += ' AND published_date >= ?';
      params.push(filters.startDate);
    }
    if (filters.endDate) {
      query += ' AND published_date <= ?';
      params.push(filters.endDate);
    }

    query += ' GROUP BY severity ORDER BY severity';
    const stmt = db.prepare(query);
    return stmt.all(...params);
  }

  // 기사 수정
  static update(id, updates) {
    const allowedFields = ['title', 'summary', 'incident_type', 'severity', 'affected_entities'];
    const updateFields = Object.keys(updates).filter(key => allowedFields.includes(key));

    if (updateFields.length === 0) {
      throw new Error('No valid fields to update');
    }

    const setClause = updateFields.map(field => `${field} = ?`).join(', ');
    const values = updateFields.map(field => updates[field]);
    values.push(new Date().toISOString(), id);

    const stmt = db.prepare(`
      UPDATE articles
      SET ${setClause}, updated_at = ?
      WHERE id = ?
    `);

    stmt.run(...values);
    return Article.getById(id);
  }

  // 기사 삭제
  static delete(id) {
    const stmt = db.prepare('DELETE FROM articles WHERE id = ?');
    stmt.run(id);
  }
}

module.exports = Article;

const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../../data.sqlite');
const db = new Database(dbPath);

// WAL 모드 활성화 (동시성 향상)
db.pragma('journal_mode = WAL');

// 데이터베이스 초기화 함수
function initializeDatabase() {
  // articles 테이블 생성
  db.exec(`
    CREATE TABLE IF NOT EXISTS articles (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      summary TEXT,
      source_url TEXT NOT NULL UNIQUE,
      published_date TEXT NOT NULL,
      incident_type TEXT NOT NULL DEFAULT 'other',
      severity TEXT DEFAULT 'medium',
      affected_entities INTEGER DEFAULT 0,
      scraped_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  // selected_articles 테이블 생성 (망고보드용 선정 기사)
  db.exec(`
    CREATE TABLE IF NOT EXISTS selected_articles (
      id TEXT PRIMARY KEY,
      article_id TEXT NOT NULL UNIQUE,
      summary_content TEXT,
      summary_status TEXT DEFAULT 'pending',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
    )
  `);

  console.log('✓ Database initialized successfully');
}

// 테이블 초기화
initializeDatabase();

module.exports = db;

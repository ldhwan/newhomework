const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'data.sqlite');
const db = new Database(dbPath);

console.log('\n📊 ===== DATABASE CHECK =====\n');

// 1. 테이블 목록 확인
console.log('1️⃣ 테이블 목록:');
const tables = db.prepare(`
  SELECT name FROM sqlite_master
  WHERE type='table' AND name NOT LIKE 'sqlite_%'
`).all();
console.log(tables);

// 2. articles 테이블 구조
console.log('\n2️⃣ articles 테이블 구조:');
const schema = db.prepare(`PRAGMA table_info(articles)`).all();
console.table(schema);

// 3. 전체 데이터 조회
console.log('\n3️⃣ 저장된 기사 데이터:');
const articles = db.prepare(`SELECT id, title, incident_type, severity FROM articles`).all();
if (articles.length > 0) {
  console.table(articles);
} else {
  console.log('(아직 데이터가 없습니다)');
}

// 4. 총 기사 수
console.log('\n4️⃣ 통계:');
const count = db.prepare(`SELECT COUNT(*) as total FROM articles`).get();
const typeStats = db.prepare(`
  SELECT incident_type, COUNT(*) as count
  FROM articles
  GROUP BY incident_type
`).all();
console.log(`총 기사 수: ${count.total}`);
if (typeStats.length > 0) {
  console.log('유형별 통계:');
  console.table(typeStats);
}

console.log('\n✅ Database check complete!\n');

db.close();

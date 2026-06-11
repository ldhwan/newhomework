const db = require('./db');
const Article = require('../models/Article');

console.log('🚀 Database initialization test...\n');

try {
  // 테스트 데이터 생성
  const testArticle = new Article({
    title: '국내 쇼핑몰 고객 100만명 개인정보 유출',
    summary: 'OO쇼핑몰 해킹으로 인한 고객 개인정보 대량 유출. 고객 신용카드 정보 포함.',
    source_url: 'https://example.com/news/12345',
    published_date: new Date().toISOString(),
    incident_type: 'breach',
    severity: 'high',
    affected_entities: 1
  });

  const id = testArticle.save();
  console.log('✓ Test article saved with ID:', id);

  // 저장된 데이터 조회
  const saved = Article.getById(id);
  console.log('✓ Retrieved article:', {
    title: saved.title,
    type: saved.incident_type,
    severity: saved.severity
  });

  // 전체 기사 수
  const count = Article.getCount();
  console.log(`✓ Total articles in DB: ${count}`);

  // 통계 조회
  const typeStats = Article.getTypeDistribution();
  console.log('✓ Type distribution:', typeStats);

  console.log('\n✅ Database initialization successful!\n');
  process.exit(0);
} catch (error) {
  console.error('❌ Error during initialization:', error.message);
  process.exit(1);
}

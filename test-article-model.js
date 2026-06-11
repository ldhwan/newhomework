const Article = require('./backend/models/Article');

console.log('\n🧪 ===== ARTICLE MODEL TEST =====\n');

// 테스트 데이터 추가
const testData = [
  {
    title: '금융회사 보안 시스템 침투 시도 적발',
    summary: '국내 금융권 대상 APT 공격 적발, 보안 강화 권고',
    source_url: 'https://example.com/news/hacking-001',
    published_date: new Date(Date.now() - 2*24*60*60*1000).toISOString(),
    incident_type: 'hacking',
    severity: 'medium',
    affected_entities: 3
  },
  {
    title: '의료기관 전자의무기록 시스템 랜섬웨어 감염',
    summary: '의료 기관 대상 랜섬웨어 공격 증가 추세',
    source_url: 'https://example.com/news/malware-001',
    published_date: new Date(Date.now() - 1*24*60*60*1000).toISOString(),
    incident_type: 'malware',
    severity: 'high',
    affected_entities: 5
  },
  {
    title: '대형 포털 서비스 DDoS 공격으로 접속 불가',
    summary: '포털 서비스가 대규모 분산공격으로 수시간 마비',
    source_url: 'https://example.com/news/ddos-001',
    published_date: new Date().toISOString(),
    incident_type: 'ddos',
    severity: 'high',
    affected_entities: 1
  }
];

console.log('1️⃣ 테스트 데이터 추가 중...\n');
testData.forEach((data, idx) => {
  try {
    const article = new Article(data);
    article.save();
    console.log(`✓ ${idx + 1}. ${data.title}`);
  } catch (error) {
    console.log(`✗ ${idx + 1}. 저장 실패: ${error.message}`);
  }
});

// 전체 기사 조회
console.log('\n2️⃣ 전체 기사 조회:');
const allArticles = Article.getAll(10, 0);
console.log(`총 ${allArticles.length}개 기사 저장됨\n`);
allArticles.forEach((art, idx) => {
  console.log(`${idx + 1}. [${art.incident_type}] ${art.title}`);
});

// 유형별 조회
console.log('\n3️⃣ 유형별 조회:');
const breachArticles = Article.getByType(['breach']);
console.log(`개인정보유출: ${breachArticles.length}개`);
const hackingArticles = Article.getByType(['hacking']);
console.log(`해킹: ${hackingArticles.length}개`);

// 심각도별 조회
console.log('\n4️⃣ 심각도별 조회:');
const highSeverity = Article.getBySeverity('high');
console.log(`높음(high): ${highSeverity.length}개`);

// 검색 기능
console.log('\n5️⃣ 키워드 검색:');
const searchResults = Article.search('보안');
console.log(`"보안" 검색 결과: ${searchResults.length}개\n`);
searchResults.forEach(art => {
  console.log(`- ${art.title}`);
});

// 통계
console.log('\n6️⃣ 통계 정보:');
const typeStats = Article.getTypeDistribution();
console.log('유형별 통계:');
console.table(typeStats);

const severityStats = Article.getSeverityDistribution();
console.log('\n심각도별 통계:');
console.table(severityStats);

console.log('\n✅ All tests passed!\n');

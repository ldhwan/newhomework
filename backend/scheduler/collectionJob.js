const NewsScraper = require('../services/newsScraper');

async function runCollectionJob() {
  console.log('='.repeat(50));
  console.log('🚀 뉴스 수집 작업 시작');
  console.log('='.repeat(50));
  console.log(`⏰ 시작 시간: ${new Date().toLocaleString('ko-KR')}\n`);

  try {
    const scraper = new NewsScraper();

    // 실제 웹 수집 시도 (실패 시 샘플 데이터 사용)
    const articles = await scraper.scrapeAll(false);

    // DB에 저장
    const result = await scraper.saveArticles(articles);

    console.log('='.repeat(50));
    console.log('✅ 뉴스 수집 작업 완료');
    console.log('='.repeat(50));
    console.log(`⏰ 종료 시간: ${new Date().toLocaleString('ko-KR')}`);
    console.log(`📊 결과: ${result.savedCount}개 저장, ${result.duplicateCount}개 중복\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ 작업 중 오류 발생:', error);
    process.exit(1);
  }
}

// 직접 실행 시
if (require.main === module) {
  runCollectionJob();
}

module.exports = { runCollectionJob };

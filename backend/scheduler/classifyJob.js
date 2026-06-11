const Classifier = require('../services/classifier');

async function runClassifyJob() {
  console.log('='.repeat(50));
  console.log('🚀 기사 자동 분류 작업 시작');
  console.log('='.repeat(50));
  console.log(`⏰ 시작 시간: ${new Date().toLocaleString('ko-KR')}\n`);

  try {
    // 1. 분류 정확도 테스트
    Classifier.testClassification();

    // 2. 모든 기사 분류
    const results = await Classifier.classifyAll();

    console.log('='.repeat(50));
    console.log('✅ 기사 분류 작업 완료');
    console.log('='.repeat(50));
    console.log(`⏰ 종료 시간: ${new Date().toLocaleString('ko-KR')}\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ 작업 중 오류 발생:', error);
    process.exit(1);
  }
}

// 직접 실행 시
if (require.main === module) {
  runClassifyJob();
}

module.exports = { runClassifyJob };

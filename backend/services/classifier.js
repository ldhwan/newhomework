const { classifyArticle } = require('../config/keywords');
const Article = require('../models/Article');

class Classifier {
  // 단일 기사 분류
  static classify(title, summary = '') {
    return classifyArticle(title, summary);
  }

  // 여러 기사 일괄 분류 및 업데이트
  static async classifyAndUpdate(articles) {
    console.log(`\n📊 ${articles.length}개 기사 분류 중...\n`);

    let results = {
      total: articles.length,
      classified: 0,
      hacking: 0,
      malware: 0,
      breach: 0,
      ddos: 0,
      other: 0
    };

    for (const article of articles) {
      try {
        const classification = this.classify(article.title, article.summary);

        // DB 업데이트
        Article.update(article.id, {
          incident_type: classification.incident_type,
          severity: classification.severity
        });

        results.classified++;
        results[classification.incident_type]++;

        console.log(
          `✓ [${classification.incident_type.toUpperCase()}] ${article.title.substring(0, 50)}...`
        );
      } catch (error) {
        console.error(
          `✗ 분류 실패 - ${article.title.substring(0, 30)}: ${error.message}`
        );
      }
    }

    return results;
  }

  // 모든 미분류 기사 분류
  static async classifyAll() {
    console.log('\n🔍 전체 기사 분류 시작\n');

    // 모든 기사 조회
    const allArticles = Article.getAll(1000, 0); // 최대 1000개

    const results = await this.classifyAndUpdate(allArticles);

    console.log('\n' + '='.repeat(50));
    console.log('📈 분류 결과 요약');
    console.log('='.repeat(50));
    console.log(`총 기사 수: ${results.total}`);
    console.log(`분류된 기사: ${results.classified}`);
    console.log(`  ├─ 해킹(hacking): ${results.hacking}개`);
    console.log(`  ├─ 악성코드(malware): ${results.malware}개`);
    console.log(`  ├─ 개인정보유출(breach): ${results.breach}개`);
    console.log(`  ├─ DDoS: ${results.ddos}개`);
    console.log(`  └─ 기타(other): ${results.other}개`);
    console.log('='.repeat(50) + '\n');

    return results;
  }

  // 특정 유형으로 분류된 기사 조회
  static getArticlesByType(type) {
    return Article.getByType([type]);
  }

  // 분류 정확도 테스트 (샘플)
  static testClassification() {
    console.log('\n🧪 분류 정확도 테스트\n');

    const testCases = [
      {
        title: '국내 쇼핑몰 고객 100만명 개인정보 유출',
        summary: '신용카드 정보 포함',
        expected: 'breach'
      },
      {
        title: '금융회사 보안 시스템 침투 시도 적발',
        summary: 'APT 공격 탐지',
        expected: 'hacking'
      },
      {
        title: '의료기관 전자의무기록 시스템 감염',
        summary: '랜섬웨어 공격',
        expected: 'malware'
      },
      {
        title: '대형 포털 서비스 DDoS 공격으로 접속 불가',
        summary: '분산공격 마비',
        expected: 'ddos'
      },
      {
        title: '악성코드 감염 확산 중',
        summary: '즉시 업데이트 권고',
        expected: 'malware'
      }
    ];

    let correctCount = 0;
    testCases.forEach((test, idx) => {
      const result = this.classify(test.title, test.summary);
      const isCorrect = result.incident_type === test.expected;
      correctCount += isCorrect ? 1 : 0;

      const icon = isCorrect ? '✓' : '✗';
      console.log(
        `${icon} Test ${idx + 1}: ${test.title}`
      );
      console.log(
        `   기대: [${test.expected}], 결과: [${result.incident_type}], 심각도: [${result.severity}]`
      );
    });

    const accuracy = ((correctCount / testCases.length) * 100).toFixed(1);
    console.log(`\n📊 정확도: ${accuracy}% (${correctCount}/${testCases.length})\n`);

    return accuracy;
  }
}

module.exports = Classifier;

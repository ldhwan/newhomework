const axios = require('axios');
const cheerio = require('cheerio');
const Article = require('../models/Article');

class NewsScraper {
  constructor() {
    this.headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    };
  }

  // 보안뉴스에서 기사 수집
  async scrapeBoannews() {
    console.log('📰 보안뉴스 수집 중...');
    const articles = [];

    try {
      const response = await axios.get('https://www.boannews.com/news/list.asp?search=', {
        headers: this.headers,
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      const items = $('div.list_body li');

      items.each((idx, el) => {
        try {
          const titleEl = $(el).find('a.title_link');
          const title = titleEl.text().trim();
          const url = titleEl.attr('href');
          const dateEl = $(el).find('span.date');
          const date = dateEl.text().trim();

          if (title && url) {
            articles.push({
              title,
              url: `https://www.boannews.com${url}`,
              date,
              source: 'boannews',
              summary: ''
            });
          }
        } catch (e) {
          // 개별 기사 파싱 오류 무시
        }
      });

      console.log(`✓ 보안뉴스에서 ${articles.length}개 기사 수집`);
      return articles;
    } catch (error) {
      console.error(`✗ 보안뉴스 수집 실패: ${error.message}`);
      return [];
    }
  }

  // ZDNet 보안 뉴스 수집
  async scrapeZdnet() {
    console.log('📰 ZDNet Korea 보안 수집 중...');
    const articles = [];

    try {
      const response = await axios.get('https://zdnet.co.kr/security/', {
        headers: this.headers,
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      const items = $('div.news_item, article.news_item');

      items.each((idx, el) => {
        try {
          const titleEl = $(el).find('h3 a, h2 a, .headline a');
          const title = titleEl.text().trim();
          const url = titleEl.attr('href');
          const summaryEl = $(el).find('p.summary, .summary, .text');
          const summary = summaryEl.text().trim().substring(0, 200);

          if (title && url) {
            articles.push({
              title,
              url: url.startsWith('http') ? url : `https://zdnet.co.kr${url}`,
              date: new Date().toISOString(),
              source: 'zdnet',
              summary
            });
          }
        } catch (e) {
          // 개별 기사 파싱 오류 무시
        }
      });

      console.log(`✓ ZDNet에서 ${articles.length}개 기사 수집`);
      return articles;
    } catch (error) {
      console.error(`✗ ZDNet 수집 실패: ${error.message}`);
      return [];
    }
  }

  // 더미 데이터로 테스트 (실제 웹 수집 실패 시)
  async getSampleData() {
    console.log('📝 샘플 데이터 생성 (테스트용)...');
    return [
      {
        title: '국내 쇼핑몰 고객 100만명 개인정보 유출',
        summary: 'OO쇼핑몰 해킹으로 인한 고객 개인정보 대량 유출. 고객 신용카드 정보 포함.',
        url: 'https://example.com/news/1',
        date: new Date().toISOString(),
        source: 'sample'
      },
      {
        title: '금융회사 보안 시스템 침투 시도 적발',
        summary: '국내 금융권 대상 APT 공격 적발, 보안 강화 권고',
        url: 'https://example.com/news/2',
        date: new Date(Date.now() - 1*24*60*60*1000).toISOString(),
        source: 'sample'
      },
      {
        title: '의료기관 전자의무기록 시스템 감염',
        summary: '의료 기관 대상 랜섬웨어 공격 증가 추세',
        url: 'https://example.com/news/3',
        date: new Date(Date.now() - 2*24*60*60*1000).toISOString(),
        source: 'sample'
      },
      {
        title: '대형 포털 서비스 DDoS 공격으로 접속 불가',
        summary: '포털 서비스가 대규모 분산공격으로 수시간 마비',
        url: 'https://example.com/news/4',
        date: new Date(Date.now() - 3*24*60*60*1000).toISOString(),
        source: 'sample'
      },
      {
        title: '악성코드 감염 확산 중 - 즉시 업데이트 권고',
        summary: '최신 악성코드 strain이 국내 기업 대상으로 확산 중',
        url: 'https://example.com/news/5',
        date: new Date(Date.now() - 4*24*60*60*1000).toISOString(),
        source: 'sample'
      },
      {
        title: '클라우드 서비스 보안 취약점 발견',
        summary: '주요 클라우드 서비스에서 authentication bypass 취약점 발견',
        url: 'https://example.com/news/6',
        date: new Date(Date.now() - 5*24*60*60*1000).toISOString(),
        source: 'sample'
      },
      {
        title: '해킹 공격으로 고객 데이터 도용',
        summary: '국내 대형 기업이 사이버 공격으로 직원 정보 유출',
        url: 'https://example.com/news/7',
        date: new Date(Date.now() - 6*24*60*60*1000).toISOString(),
        source: 'sample'
      },
      {
        title: '보안 패치 미적용으로 피해 확산',
        summary: '보안 패치를 미적용한 시스템들이 악성코드 공격 대상',
        url: 'https://example.com/news/8',
        date: new Date(Date.now() - 7*24*60*60*1000).toISOString(),
        source: 'sample'
      }
    ];
  }

  // 모든 소스에서 수집
  async scrapeAll(useSampleData = false) {
    console.log('\n🔍 뉴스 수집 시작...\n');

    let allArticles = [];

    if (useSampleData) {
      allArticles = await this.getSampleData();
    } else {
      // 실제 웹에서 수집
      const boannewsArticles = await this.scrapeBoannews();
      const zdnetArticles = await this.scrapeZdnet();
      allArticles = [...boannewsArticles, ...zdnetArticles];

      // 수집 실패 시 샘플 데이터 사용
      if (allArticles.length === 0) {
        console.log('⚠️ 실제 웹 수집 실패. 샘플 데이터로 진행합니다.\n');
        allArticles = await this.getSampleData();
      }
    }

    console.log(`\n📊 총 ${allArticles.length}개 기사 수집됨\n`);
    return allArticles;
  }

  // DB에 저장 (중복 제거)
  async saveArticles(articles) {
    console.log('💾 데이터베이스에 저장 중...\n');

    let savedCount = 0;
    let duplicateCount = 0;

    for (const article of articles) {
      try {
        // URL로 중복 확인
        if (Article.existsByUrl(article.url)) {
          duplicateCount++;
          continue;
        }

        // 발행일 변환 (문자열인 경우)
        let publishedDate = article.date;
        if (typeof publishedDate === 'string' && !publishedDate.includes('T')) {
          publishedDate = new Date(publishedDate).toISOString();
        }

        const newArticle = new Article({
          title: article.title,
          summary: article.summary || '',
          source_url: article.url,
          published_date: publishedDate,
          incident_type: 'other', // 분류기에서 나중에 업데이트
          severity: 'medium',
          affected_entities: 0
        });

        newArticle.save();
        savedCount++;
      } catch (error) {
        console.error(`저장 실패 - ${article.title}: ${error.message}`);
      }
    }

    console.log(`✓ ${savedCount}개 저장됨`);
    if (duplicateCount > 0) {
      console.log(`⚠️ ${duplicateCount}개 중복 (스킵됨)`);
    }
    console.log();

    return { savedCount, duplicateCount };
  }
}

module.exports = NewsScraper;

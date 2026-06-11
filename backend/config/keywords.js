// 사고 유형별 키워드 매핑
const INCIDENT_KEYWORDS = {
  hacking: {
    keywords: [
      '해킹', '침투', 'hack', 'apt', '공격', '사이버공격',
      '침입', '탈취', '도용', '계정탈취', 'breach',
      'intrusion', 'attack', 'compromise', '정보유출',
      '피싱', 'phishing', '사회공학', 'social engineering',
      '계정', '암호', 'credential', '권한상승', 'privilege escalation',
      '네트워크 침해', '시스템 침해', '보안 침해'
    ],
    priority: 2 // 우선순위 (낮을수록 높음)
  },

  malware: {
    keywords: [
      '악성코드', '바이러스', 'malware', 'virus', 'worm',
      '랜섬웨어', 'ransomware', '트로이목마', 'trojan',
      '스파이웨어', 'spyware', '애드웨어', 'adware',
      '백도어', 'backdoor', '로더', 'loader',
      '감염', 'infected', '감염된', 'botnet',
      '지워줄부', '봇', '웜', '루트킷', 'rootkit',
      '스크린샷', '키로깅', 'keylogging', '모니터링'
    ],
    priority: 3
  },

  breach: {
    keywords: [
      '개인정보', '유출', 'breach', 'leak', 'leaked',
      '데이터유출', '정보유출', '고객정보', 'personal data',
      '신용카드', '주민번호', '사회보장번호', 'ssn',
      '민감정보', 'sensitive data', '이메일', 'email',
      '휴대폰', '전화번호', 'phone number', '주소',
      '기록', 'records', '문서', 'documents', '그룹', '단체',
      '암호화되지', 'unencrypted', '노출', 'exposed',
      '기가바이트', 'gb', '메가바이트', 'mb'
    ],
    priority: 1 // 가장 높은 우선순위
  },

  ddos: {
    keywords: [
      'ddos', '분산공격', 'distributed denial', 'dos',
      '서비스거부', 'denial of service', '접속불가',
      '다운', 'down', '마비', 'outage', '트래픽 폭주',
      '봇넷', 'botnet', '플러드', 'flood', 'syn flood',
      '서비스 중단', 'service unavailable', 'timeout',
      '과부하', 'overload', '마비됨', '마비되었'
    ],
    priority: 4
  }
};

// 심각도 판별 키워드
const SEVERITY_KEYWORDS = {
  high: {
    keywords: [
      '고위험', '위험', '위기', '중대', '심각',
      '수백만', '백만명', '수십만', '대량',
      '금융', '의료', '병원', '암호화폐',
      '정부', '공공기관', '인프라', '핵심',
      '운영중단', '전면', '전체'
    ]
  },
  medium: {
    keywords: [
      '위험', '주의', '제한적', '부분',
      '수천', '수백', '소수', '영향'
    ]
  }
};

// 기사 분류 함수
function classifyArticle(title = '', summary = '') {
  const text = `${title} ${summary}`.toLowerCase();

  let foundType = 'other';
  let lowestPriority = Infinity;

  // 각 카테고리별로 키워드 매칭
  for (const [type, config] of Object.entries(INCIDENT_KEYWORDS)) {
    for (const keyword of config.keywords) {
      if (text.includes(keyword.toLowerCase())) {
        // 우선순위가 낮을수록 높음 (breach=1이 가장 높음)
        if (config.priority < lowestPriority) {
          foundType = type;
          lowestPriority = config.priority;
        }
      }
    }
  }

  // 심각도 판별
  let severity = 'medium';
  const textLower = text.toLowerCase();

  // 높음 판별
  let highCount = 0;
  for (const keyword of SEVERITY_KEYWORDS.high.keywords) {
    if (textLower.includes(keyword.toLowerCase())) {
      highCount++;
    }
  }
  if (highCount >= 2 || foundType === 'breach' || foundType === 'ddos') {
    severity = 'high';
  }

  // 낮음 판별
  const lowKeywords = ['시도', '적발', '발견', '예정', '계획'];
  let lowCount = 0;
  for (const keyword of lowKeywords) {
    if (textLower.includes(keyword.toLowerCase())) {
      lowCount++;
    }
  }
  if (lowCount >= 2 && foundType !== 'breach') {
    severity = 'low';
  }

  return {
    incident_type: foundType,
    severity: severity
  };
}

module.exports = {
  INCIDENT_KEYWORDS,
  SEVERITY_KEYWORDS,
  classifyArticle
};

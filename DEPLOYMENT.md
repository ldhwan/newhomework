# 🚀 배포 가이드

## 보안뉴스 동향 분석 대시보드 - 배포 및 운영 가이드

### 1. 시스템 요구사항

- **Node.js**: v14.0.0 이상
- **npm**: v6.0.0 이상
- **Python**: 3.6+ (HTTP 서버용, 선택사항)
- **디스크 공간**: 최소 100MB
- **메모리**: 최소 512MB

### 2. 설치 및 실행

#### 2.1 백엔드 설정

```bash
# 1. 프로젝트 폴더 진입
cd c:\SecurityNews\TODOAPP

# 2. 필수 패키지 설치
npm install

# 3. 데이터베이스 초기화 (기존 DB 있으면 건너뛰어도 됨)
npm run init-db

# 4. 서버 시작
npm run dev
```

**출력 예시:**
```
🚀 보안뉴스 API 서버 시작
📍 Server running at http://localhost:3000
💾 Database: data.sqlite
```

#### 2.2 프론트엔드 서버 시작

```bash
# Python HTTP 서버
cd frontend/public
python -m http.server 8000

# 또는 Node.js를 사용하는 경우
cd frontend
npm install -g http-server
http-server public -p 8000
```

**접속 주소**: http://localhost:8000/dashboard.html

### 3. 주요 API 엔드포인트

| 메서드 | 엔드포인트 | 설명 |
|--------|-----------|------|
| GET | `/health` | 서버 상태 확인 |
| GET | `/api/articles` | 기사 목록 조회 |
| GET | `/api/stats` | 통계 데이터 조회 |
| POST | `/api/reports/generate` | 보고서 생성 |

### 4. 자동 뉴스 수집 설정 (선택)

#### 4.1 Windows 작업 스케줄러

```powershell
# PowerShell 관리자 권한으로 실행

$action = New-ScheduledTaskAction -Execute "node" -Argument "c:\SecurityNews\TODOAPP\backend\scheduler\collectionJob.js"
$trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At 9am
$principal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -RunLevel Highest

Register-ScheduledTask -Action $action -Trigger $trigger -Principal $principal -TaskName "SecurityNews-Collection" -Description "보안뉴스 자동 수집"
```

#### 4.2 Linux/Mac (Cron)

```bash
# crontab -e 실행

# 매주 월요일 09:00에 뉴스 수집 실행
0 9 * * 1 cd /path/to/SecurityNews && npm run scrape
```

### 5. 데이터베이스 백업

```bash
# 정기적으로 data.sqlite 파일을 백업하세요
cp c:\SecurityNews\TODOAPP\data.sqlite c:\SecurityNews\TODOAPP\data.sqlite.backup

# 또는 외부 드라이브로 백업
xcopy c:\SecurityNews\TODOAPP\data.sqlite D:\Backup\
```

### 6. 보안 설정

#### 6.1 API 인증 추가 (고급)

현재는 인증 없음. 프로덕션 환경에서는 다음 추가 권장:

- JWT 토큰 인증
- API 키 검증
- Rate Limiting
- HTTPS 적용

#### 6.2 데이터베이스 암호화

SQLite는 기본적으로 암호화되지 않음. 중요한 데이터인 경우:

```bash
npm install sqlcipher
# 암호화된 데이터베이스 사용
```

### 7. 성능 최적화

```javascript
// backend/server.js에 캐싱 추가 (권장)
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 300 }); // 5분 캐시

// 통계 데이터 캐싱
app.get('/api/stats', (req, res) => {
  const cacheKey = JSON.stringify(req.query);
  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);
  // ... 통계 조회
  cache.set(cacheKey, stats);
});
```

### 8. 로깅 설정

```bash
npm install winston
```

### 9. 문제 해결

| 문제 | 해결책 |
|------|--------|
| "포트 3000이 이미 사용 중" | `lsof -i :3000` 또는 `netstat -ano \| findstr :3000` |
| 데이터베이스 잠금 오류 | 서버를 완전히 종료 후 재시작 |
| 기사가 중복 수집됨 | `Article.existsByUrl()` 확인 |
| 필터가 작동하지 않음 | 브라우저 콘솔 확인 (`F12` → Console) |

### 10. 업그레이드 & 유지보수

#### 10.1 패키지 업데이트

```bash
npm outdated           # 업데이트 가능 패키지 확인
npm update             # 모든 패키지 업데이트
npm audit fix          # 보안 취약점 수정
```

#### 10.2 데이터베이스 마이그레이션

새 버전에서 스키마가 변경되면:

```javascript
// backend/database/db.js에 마이그레이션 추가
function migrate() {
  // ALTER TABLE 등의 작업
}
```

### 11. 모니터링

```bash
# PM2를 사용한 프로세스 관리 (권장)
npm install -g pm2

# 시작
pm2 start backend/server.js --name "SecurityNews-API"

# 모니터링
pm2 monit

# 자동 재시작
pm2 startup
pm2 save
```

### 12. 연락처 & 지원

- 버그 리포트: GitHub Issues
- 문의사항: support@example.com

---

**Last Updated**: 2026-06-11  
**Version**: 1.0.0

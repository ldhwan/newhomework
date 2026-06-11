const express = require('express');
const router = express.Router();
const Article = require('../models/Article');
const ExcelJS = require('exceljs');
const {
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  AlignmentType,
  BorderStyle,
  UnderlineType,
  convertInchesToTwip
} = require('docx');

// POST /api/reports/generate - 보고서 생성 및 다운로드
router.post('/generate', async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      types = [],
      severity,
      keyword,
      format = 'html' // html 또는 docx
    } = req.body;

    // 필터 객체 구성
    const filters = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    if (types.length > 0) filters.types = types;
    if (severity) filters.severity = severity;
    if (keyword) filters.keyword = keyword;

    // 1. 통계 데이터 조회
    const totalCount = Article.getCount(filters);
    const typeDistribution = Article.getTypeDistribution(filters);
    const severityDistribution = Article.getSeverityDistribution(filters);

    // 2. 상위 10개 기사 조회
    const articles = Article.getFiltered({
      ...filters,
      limit: 10,
      offset: 0
    });

    const reportData = {
      generatedAt: new Date(),
      filters,
      totalCount,
      typeDistribution,
      severityDistribution,
      articles
    };

    // 3. 포맷에 따라 생성
    if (format === 'docx') {
      // Word 포맷 (현재 HTML로 제공)
      const reportHTML = generateReportHTML(reportData);
      const filename = `security-report-${new Date().toISOString().split('T')[0]}.docx`;

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}".html"`);
      res.send(reportHTML);
    } else if (format === 'xlsx') {
      // Excel 포맷
      const excelBuffer = await generateReportExcel(reportData);
      const filename = `security-report-${new Date().toISOString().split('T')[0]}.xlsx`;

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(excelBuffer);
    } else {
      // HTML 포맷 (기본값)
      const reportHTML = generateReportHTML(reportData);
      const filename = `security-report-${new Date().toISOString().split('T')[0]}.html`;

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(reportHTML);
    }

  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Excel 보고서 생성
async function generateReportExcel(data) {
  const {
    generatedAt,
    filters,
    totalCount,
    typeDistribution,
    severityDistribution,
    articles
  } = data;

  const typeLabels = {
    hacking: '해킹',
    malware: '악성코드',
    breach: '개인정보유출',
    ddos: 'DDoS',
    other: '기타'
  };

  const severityLabels = {
    high: '높음',
    medium: '중간',
    low: '낮음'
  };

  const workbook = new ExcelJS.Workbook();

  // 1. 요약 시트
  const summarySheet = workbook.addWorksheet('요약');

  // 제목
  summarySheet.mergeCells('A1:D1');
  const titleCell = summarySheet.getCell('A1');
  titleCell.value = '🔒 보안뉴스 동향 분석 보고서';
  titleCell.font = { bold: true, size: 16 };
  titleCell.alignment = { horizontal: 'center', vertical: 'center' };
  summarySheet.getRow(1).height = 25;

  // 메타 정보
  summarySheet.getCell('A3').value = '생성 일시:';
  summarySheet.getCell('B3').value = generatedAt.toLocaleString('ko-KR');
  summarySheet.getCell('A3').font = { bold: true };

  // 통계 정보
  let row = 5;
  summarySheet.getCell(`A${row}`).value = '통계 요약';
  summarySheet.getCell(`A${row}`).font = { bold: true, size: 12 };

  row++;
  summarySheet.getCell(`A${row}`).value = '총 사건 건수';
  summarySheet.getCell(`B${row}`).value = totalCount;
  summarySheet.getCell(`A${row}`).font = { bold: true };

  row++;
  const topType = typeDistribution.reduce((max, item) =>
    item.count > max.count ? item : max, typeDistribution[0] || { incident_type: 'N/A', count: 0 }
  );
  summarySheet.getCell(`A${row}`).value = '최다 사고 유형';
  summarySheet.getCell(`B${row}`).value = `${typeLabels[topType.incident_type]} (${topType.count}건)`;
  summarySheet.getCell(`A${row}`).font = { bold: true };

  row++;
  summarySheet.getCell(`A${row}`).value = '심각도 높음';
  summarySheet.getCell(`B${row}`).value = severityDistribution.find(s => s.severity === 'high')?.count || 0;
  summarySheet.getCell(`A${row}`).font = { bold: true };

  summarySheet.columns = [
    { width: 20 },
    { width: 30 },
    { width: 20 },
    { width: 20 }
  ];

  // 2. 유형별 분포 시트
  const typeSheet = workbook.addWorksheet('유형별 분포');

  // 헤더
  const typeHeader = typeSheet.addRow(['사고 유형', '건수', '비율(%)']);
  typeHeader.font = { bold: true };
  typeHeader.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFB4C7E7' }
  };

  // 데이터
  for (const item of typeDistribution) {
    const percentage = totalCount > 0 ? ((item.count / totalCount) * 100).toFixed(1) : 0;
    typeSheet.addRow([
      typeLabels[item.incident_type],
      item.count,
      percentage
    ]);
  }

  typeSheet.columns = [
    { width: 20 },
    { width: 15 },
    { width: 15 }
  ];

  // 3. 심각도별 분포 시트
  const severitySheet = workbook.addWorksheet('심각도별 분포');

  // 헤더
  const severityHeader = severitySheet.addRow(['심각도', '건수']);
  severityHeader.font = { bold: true };
  severityHeader.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFFFEB9C' }
  };

  // 데이터
  for (const item of severityDistribution) {
    severitySheet.addRow([
      severityLabels[item.severity],
      item.count
    ]);
  }

  severitySheet.columns = [
    { width: 20 },
    { width: 15 }
  ];

  // 4. 주요 기사 시트
  const articlesSheet = workbook.addWorksheet('주요 기사');

  // 헤더
  const articlesHeader = articlesSheet.addRow(['번호', '제목', '유형', '심각도', '날짜', '영향 업체']);
  articlesHeader.font = { bold: true };
  articlesHeader.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFC6E0B4' }
  };

  // 데이터
  articles.forEach((article, index) => {
    articlesSheet.addRow([
      index + 1,
      article.title,
      typeLabels[article.incident_type],
      severityLabels[article.severity],
      new Date(article.published_date).toLocaleDateString('ko-KR'),
      article.affected_entities || 0
    ]);
  });

  articlesSheet.columns = [
    { width: 8 },
    { width: 40 },
    { width: 15 },
    { width: 12 },
    { width: 15 },
    { width: 12 }
  ];

  // 워크시트 줄 바꿈 활성화
  Object.values(workbook._worksheets).forEach(sheet => {
    sheet.eachRow(row => {
      row.alignment = { wrapText: true, vertical: 'center' };
    });
  });

  // 버퍼로 변환
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
}

// Word 보고서 생성
async function generateReportDocx(data) {
  const {
    generatedAt,
    filters,
    totalCount,
    typeDistribution,
    severityDistribution,
    articles
  } = data;

  const typeLabels = {
    hacking: '해킹',
    malware: '악성코드',
    breach: '개인정보유출',
    ddos: 'DDoS',
    other: '기타'
  };

  const severityLabels = {
    high: '높음',
    medium: '중간',
    low: '낮음'
  };

  // 최다 유형 찾기
  let topType = null;
  let topTypeCount = 0;
  for (const item of typeDistribution) {
    if (item.count > topTypeCount) {
      topType = item.incident_type;
      topTypeCount = item.count;
    }
  }

  // 심각도 분포
  const severityStats = {};
  for (const item of severityDistribution) {
    severityStats[item.severity] = item.count;
  }

  const filterDescription = [];
  if (filters.startDate) filterDescription.push(`시작일: ${filters.startDate}`);
  if (filters.endDate) filterDescription.push(`종료일: ${filters.endDate}`);
  if (filters.types && filters.types.length > 0) {
    filterDescription.push(`사고유형: ${filters.types.map(t => typeLabels[t]).join(', ')}`);
  }
  if (filters.severity) filterDescription.push(`심각도: ${severityLabels[filters.severity]}`);
  if (filters.keyword) filterDescription.push(`키워드: ${filters.keyword}`);

  // 문서 구성 요소 생성
  const sections = [];

  // 제목
  sections.push(
    new Paragraph({
      text: '🔒 보안뉴스 동향 분석 보고서',
      heading: 'Heading1',
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 }
    })
  );

  // 메타 정보
  sections.push(
    new Paragraph({
      text: `생성 일시: ${generatedAt.toLocaleString('ko-KR')}`,
      spacing: { after: 100 }
    })
  );

  if (filterDescription.length > 0) {
    sections.push(
      new Paragraph({
        text: `보고 기간/필터: ${filterDescription.join(' | ')}`,
        spacing: { after: 200 }
      })
    );
  }

  // 통계 요약 섹션
  sections.push(
    new Paragraph({
      text: '📊 통계 요약',
      heading: 'Heading2',
      spacing: { before: 200, after: 100 }
    })
  );

  sections.push(
    new Paragraph({
      text: `총 사건 건수: ${totalCount}건`,
      spacing: { after: 100 }
    })
  );

  sections.push(
    new Paragraph({
      text: `최다 사고 유형: ${topType ? typeLabels[topType] : 'N/A'} (${topTypeCount}건)`,
      spacing: { after: 100 }
    })
  );

  sections.push(
    new Paragraph({
      text: `심각도 높음: ${severityStats.high || 0}건`,
      spacing: { after: 200 }
    })
  );

  // 유형별 분포 섹션
  sections.push(
    new Paragraph({
      text: '📈 사고 유형별 분포',
      heading: 'Heading2',
      spacing: { before: 200, after: 100 }
    })
  );

  const typeTableRows = [
    new TableRow({
      cells: [
        new TableCell({ children: [new Paragraph({ text: '사고 유형', bold: true })] }),
        new TableCell({ children: [new Paragraph({ text: '건수', bold: true })] }),
        new TableCell({ children: [new Paragraph({ text: '비율', bold: true })] })
      ]
    })
  ];

  for (const item of typeDistribution) {
    const percentage = totalCount > 0 ? ((item.count / totalCount) * 100).toFixed(1) : 0;
    typeTableRows.push(
      new TableRow({
        cells: [
          new TableCell({ children: [new Paragraph(typeLabels[item.incident_type])] }),
          new TableCell({ children: [new Paragraph(item.count.toString())] }),
          new TableCell({ children: [new Paragraph(`${percentage}%`)] })
        ]
      })
    );
  }

  sections.push(
    new Table({
      rows: typeTableRows,
      width: { size: 100, type: 'percentage' }
    })
  );

  sections.push(new Paragraph({ spacing: { after: 200 } }));

  // 심각도별 분포 섹션
  sections.push(
    new Paragraph({
      text: '⚠️ 심각도별 분포',
      heading: 'Heading2',
      spacing: { before: 200, after: 100 }
    })
  );

  const severityTableRows = [
    new TableRow({
      cells: [
        new TableCell({ children: [new Paragraph({ text: '심각도', bold: true })] }),
        new TableCell({ children: [new Paragraph({ text: '건수', bold: true })] })
      ]
    })
  ];

  for (const item of severityDistribution) {
    severityTableRows.push(
      new TableRow({
        cells: [
          new TableCell({ children: [new Paragraph(severityLabels[item.severity])] }),
          new TableCell({ children: [new Paragraph(item.count.toString())] })
        ]
      })
    );
  }

  sections.push(
    new Table({
      rows: severityTableRows,
      width: { size: 100, type: 'percentage' }
    })
  );

  sections.push(new Paragraph({ spacing: { after: 200 } }));

  // 주요 기사 섹션
  sections.push(
    new Paragraph({
      text: '📰 주요 보안뉴스 (상위 10건)',
      heading: 'Heading2',
      spacing: { before: 200, after: 100 }
    })
  );

  for (let i = 0; i < articles.length; i++) {
    const article = articles[i];
    sections.push(
      new Paragraph({
        text: `${i + 1}. ${article.title}`,
        bold: true,
        spacing: { before: 100, after: 50 }
      })
    );

    sections.push(
      new Paragraph({
        text: `유형: ${typeLabels[article.incident_type]} | 심각도: ${severityLabels[article.severity]}`,
        spacing: { after: 50 }
      })
    );

    sections.push(
      new Paragraph({
        text: article.summary,
        spacing: { after: 50 }
      })
    );

    sections.push(
      new Paragraph({
        text: `📅 ${new Date(article.published_date).toLocaleDateString('ko-KR')}${
          article.affected_entities > 0 ? ` | 영향 업체: ${article.affected_entities}곳` : ''
        }`,
        spacing: { after: 100 }
      })
    );
  }

  // 푸터
  sections.push(new Paragraph({ spacing: { before: 200 } }));
  sections.push(
    new Paragraph({
      text: '본 보고서는 자동 생성되었습니다.',
      alignment: AlignmentType.CENTER,
      spacing: { after: 50 }
    })
  );
  sections.push(
    new Paragraph({
      text: '© 2026 보안뉴스 동향 분석 대시보드',
      alignment: AlignmentType.CENTER
    })
  );

  // 문서 생성
  const doc = new Document({
    sections: [
      {
        children: sections
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  return buffer;
}

// HTML 보고서 템플릿 생성
function generateReportHTML(data) {
  const {
    generatedAt,
    filters,
    totalCount,
    typeDistribution,
    severityDistribution,
    articles
  } = data;

  const typeLabels = {
    hacking: '해킹',
    malware: '악성코드',
    breach: '개인정보유출',
    ddos: 'DDoS',
    other: '기타'
  };

  const severityLabels = {
    high: '높음',
    medium: '중간',
    low: '낮음'
  };

  const typeColors = {
    hacking: '#ff6b6b',
    malware: '#ee5a6f',
    breach: '#ff922b',
    ddos: '#4c6ef5',
    other: '#748093'
  };

  // 최다 유형 찾기
  let topType = null;
  let topTypeCount = 0;
  for (const item of typeDistribution) {
    if (item.count > topTypeCount) {
      topType = item.incident_type;
      topTypeCount = item.count;
    }
  }

  // 심각도 분포
  const severityStats = {};
  for (const item of severityDistribution) {
    severityStats[item.severity] = item.count;
  }

  const filterDescription = [];
  if (filters.startDate) filterDescription.push(`시작일: ${filters.startDate}`);
  if (filters.endDate) filterDescription.push(`종료일: ${filters.endDate}`);
  if (filters.types && filters.types.length > 0) {
    filterDescription.push(`사고유형: ${filters.types.map(t => typeLabels[t]).join(', ')}`);
  }
  if (filters.severity) filterDescription.push(`심각도: ${severityLabels[filters.severity]}`);
  if (filters.keyword) filterDescription.push(`키워드: ${filters.keyword}`);

  const html = `
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>보안뉴스 동향 분석 보고서</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f5f5f5;
        }

        .report-container {
            max-width: 900px;
            margin: 0 auto;
            background: white;
            padding: 40px;
        }

        .report-header {
            border-bottom: 3px solid #667eea;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }

        .report-header h1 {
            font-size: 28px;
            color: #667eea;
            margin-bottom: 10px;
        }

        .report-meta {
            font-size: 12px;
            color: #666;
        }

        .section {
            margin-bottom: 30px;
        }

        .section-title {
            font-size: 20px;
            font-weight: bold;
            color: #333;
            border-bottom: 2px solid #667eea;
            padding-bottom: 10px;
            margin-bottom: 20px;
        }

        .filter-info {
            background-color: #f9f9f9;
            padding: 15px;
            border-left: 4px solid #667eea;
            margin-bottom: 20px;
            font-size: 14px;
        }

        .stats-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 20px;
            margin-bottom: 20px;
        }

        .stat-box {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
        }

        .stat-box.red {
            background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);
        }

        .stat-box.yellow {
            background: linear-gradient(135deg, #ffa94d 0%, #ff922b 100%);
        }

        .stat-value {
            font-size: 32px;
            font-weight: bold;
            margin-bottom: 5px;
        }

        .stat-label {
            font-size: 12px;
            opacity: 0.9;
        }

        .distribution-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }

        .distribution-table th,
        .distribution-table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }

        .distribution-table th {
            background-color: #f5f5f5;
            font-weight: bold;
        }

        .bar {
            display: inline-block;
            background-color: #667eea;
            height: 20px;
            margin-right: 10px;
        }

        .articles-list {
            margin-top: 20px;
        }

        .article-item {
            padding: 15px;
            border: 1px solid #ddd;
            border-radius: 4px;
            margin-bottom: 15px;
            background-color: #fafafa;
        }

        .article-type {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 4px;
            background-color: #667eea;
            color: white;
            font-size: 12px;
            font-weight: bold;
            margin-bottom: 8px;
            margin-right: 8px;
        }

        .article-title {
            font-size: 16px;
            font-weight: bold;
            color: #333;
            margin-bottom: 8px;
        }

        .article-summary {
            font-size: 14px;
            color: #666;
            margin-bottom: 8px;
            line-height: 1.5;
        }

        .article-meta {
            font-size: 12px;
            color: #999;
        }

        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            text-align: center;
            font-size: 12px;
            color: #999;
        }

        .page-break {
            page-break-after: always;
            margin-bottom: 20px;
        }

        @media print {
            body {
                background-color: white;
            }
            .report-container {
                max-width: 100%;
                margin: 0;
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="report-container">
        <!-- 헤더 -->
        <div class="report-header">
            <h1>🔒 보안뉴스 동향 분석 보고서</h1>
            <div class="report-meta">
                <p>생성 일시: ${generatedAt.toLocaleString('ko-KR')}</p>
                <p>보고 기간: ${filterDescription.length > 0 ? filterDescription.join(' | ') : '전체 기간'}</p>
            </div>
        </div>

        <!-- 필터 정보 -->
        ${filterDescription.length > 0 ? `
        <div class="filter-info">
            <strong>적용된 필터:</strong><br>
            ${filterDescription.join('<br>')}
        </div>
        ` : ''}

        <!-- 통계 요약 -->
        <div class="section">
            <div class="section-title">📊 통계 요약</div>
            <div class="stats-grid">
                <div class="stat-box">
                    <div class="stat-value">${totalCount}</div>
                    <div class="stat-label">총 사건 건수</div>
                </div>
                <div class="stat-box red">
                    <div class="stat-value">${topType ? typeLabels[topType] : 'N/A'}</div>
                    <div class="stat-label">최다 사고 유형 (${topTypeCount}건)</div>
                </div>
                <div class="stat-box yellow">
                    <div class="stat-value">${severityStats.high || 0}</div>
                    <div class="stat-label">심각도 높음</div>
                </div>
            </div>
        </div>

        <!-- 유형별 분포 -->
        <div class="section">
            <div class="section-title">📈 사고 유형별 분포</div>
            <table class="distribution-table">
                <thead>
                    <tr>
                        <th>사고 유형</th>
                        <th style="width: 60%;">분포</th>
                        <th>건수</th>
                        <th>비율</th>
                    </tr>
                </thead>
                <tbody>
                    ${typeDistribution.map(item => {
                        const percentage = totalCount > 0 ? ((item.count / totalCount) * 100).toFixed(1) : 0;
                        const barWidth = percentage * 2;
                        return `
                    <tr>
                        <td><strong>${typeLabels[item.incident_type]}</strong></td>
                        <td><div class="bar" style="width: ${barWidth}px;"></div></td>
                        <td>${item.count}</td>
                        <td>${percentage}%</td>
                    </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>

        <!-- 심각도별 분포 -->
        <div class="section">
            <div class="section-title">⚠️ 심각도별 분포</div>
            <table class="distribution-table">
                <thead>
                    <tr>
                        <th>심각도</th>
                        <th>건수</th>
                    </tr>
                </thead>
                <tbody>
                    ${severityDistribution.map(item => `
                    <tr>
                        <td><strong>${severityLabels[item.severity]}</strong></td>
                        <td>${item.count}</td>
                    </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>

        <!-- 주요 기사 -->
        <div class="section page-break">
            <div class="section-title">📰 주요 보안뉴스 (상위 10건)</div>
            <div class="articles-list">
                ${articles.map(article => `
                <div class="article-item">
                    <div>
                        <span class="article-type" style="background-color: ${typeColors[article.incident_type]}">${typeLabels[article.incident_type]}</span>
                        <span class="article-type" style="background-color: ${article.severity === 'high' ? '#ff6b6b' : article.severity === 'medium' ? '#ffa94d' : '#51cf66'}">심각도: ${severityLabels[article.severity]}</span>
                    </div>
                    <div class="article-title">${article.title}</div>
                    <div class="article-summary">${article.summary}</div>
                    <div class="article-meta">
                        📅 ${new Date(article.published_date).toLocaleDateString('ko-KR')}
                        ${article.affected_entities > 0 ? ` | 영향 업체: ${article.affected_entities}곳` : ''}
                    </div>
                </div>
                `).join('')}
            </div>
        </div>

        <!-- 푸터 -->
        <div class="footer">
            <p>본 보고서는 자동 생성되었습니다.</p>
            <p>© 2026 보안뉴스 동향 분석 대시보드</p>
        </div>
    </div>
</body>
</html>
  `;

  return html;
}

module.exports = router;

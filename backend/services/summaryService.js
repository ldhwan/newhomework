async function generateSummary(title, summary) {
  try {
    // Claude API 사용 시도
    if (process.env.ANTHROPIC_API_KEY) {
      const Anthropic = require('@anthropic-ai/sdk').default;
      const client = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY
      });

      const prompt = `다음 보안 뉴스 기사를 임직원들이 이해하기 쉽게 3-4문장으로 요약해주세요.

제목: ${title}

내용: ${summary}

요약 (임직원용):`;

      const message = await client.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 300,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      });

      const summaryContent = message.content[0].type === 'text' ? message.content[0].text : '';
      return summaryContent.trim();
    } else {
      // API 키 없으면 더미 요약 반환
      return generateDummySummary(title, summary);
    }
  } catch (error) {
    console.error('요약 생성 실패:', error.message);
    // API 오류 시에도 더미 요약 반환
    return generateDummySummary(title, summary);
  }
}

function generateDummySummary(title, summary) {
  const sentences = summary.split('.');
  const mainPoint = sentences[0] || summary.substring(0, 100);

  return `【요약】 본 기사는 "${title}"에 관련된 보안 사건을 다루고 있습니다.\n\n${mainPoint}.\n\n임직원 여러분께서는 이와 같은 보안 위협에 주의 깊게 살펴보시고, 필요시 관련 부서에 보고해주시기 바랍니다.`;
}

module.exports = {
  generateSummary
};

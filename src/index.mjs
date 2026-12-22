import { randomInt } from 'node:crypto';

const { GEMINI_API_KEY, GEMINI_MODEL, GEMINI_PROMPT, GITHUB_TOKEN, GITHUB_REPOSITORY } = process.env;

for (const [name, value] of Object.entries({
  GEMINI_API_KEY,
  GEMINI_MODEL,
  GEMINI_PROMPT,
  GITHUB_TOKEN,
  GITHUB_REPOSITORY,
})) {
  if (!value?.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

const date = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date());

function drawLottoNumbers() {
  const numbers = Array.from({ length: 45 }, (_, i) => i + 1);
  for (let i = 0; i < 6; i++) {
    const j = randomInt(i, numbers.length);
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }
  return numbers.slice(0, 6).sort((a, b) => a - b);
}

async function generateFortune() {
  const model = GEMINI_MODEL.trim().replace(/^models\//, '');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': GEMINI_API_KEY,
    },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [{ text: `${GEMINI_PROMPT}\n\n기준 날짜: ${date} (한국 시간). 오늘의 운세를 한국어로 작성해 주세요. 운세 내용만 작성해 주세요.` }],
      }],
    }),
    signal: AbortSignal.timeout(60000),
  });

  if (!response.ok) {
    throw new Error(`Gemini API failed (${response.status}): ${(await response.text()).slice(0, 1000)}`);
  }

  const result = await response.json();
  const fortune = result.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? '')
    .join('\n')
    .trim();

  if (!fortune) {
    throw new Error('Gemini returned an empty fortune.');
  }

  return fortune;
}

async function createIssue(title, body) {
  const [owner, repo] = GITHUB_REPOSITORY.split('/');
  if (!owner || !repo) {
    throw new Error('Invalid GITHUB_REPOSITORY.');
  }

  const response = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues`,
    {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, body }),
      signal: AbortSignal.timeout(30000),
    },
  );

  if (!response.ok) {
    throw new Error(`GitHub issue creation failed (${response.status}): ${(await response.text()).slice(0, 1000)}`);
  }

  const issue = await response.json();
  console.log(`Issue created: ${issue.html_url}`);
}

const fortune = await generateFortune();
const numbers = drawLottoNumbers();
const title = `🍀 ${date} 오늘의 운세와 로또 번호`;
const body = [
  `# 🍀 ${date} 오늘의 운세`,
  '',
  fortune,
  '',
  '## 🎱 오늘의 로또 추천 번호',
  '',
  `**${numbers.join(' · ')}**`,
  '',
  '> 로또 번호는 Node.js에서 무작위로 추첨했으며, 당첨을 보장하지 않습니다.',
].join('\n');

await createIssue(title, body);

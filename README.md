# Today Lucky 🍀

GitHub Actions를 수동 실행해 Gemini가 작성한 오늘의 운세와 Node.js가 추첨한 로또 번호 6개를 GitHub Issue로 발행합니다.

## 설정

저장소의 **Settings → Secrets and variables → Actions**에서 다음 항목을 직접 등록하세요.

| 구분 | 이름 | 내용 |
| --- | --- | --- |
| Repository secret | `GEMINI_API_KEY` | Google Gemini API 키 |
| Repository variable | `GEMINI_MODEL` | 사용할 Gemini 모델 ID (예: `gemini-2.5-flash`) |
| Repository variable | `GEMINI_PROMPT` | 오늘의 운세를 작성하도록 지시하는 프롬프트 |

`GITHUB_TOKEN`은 GitHub Actions가 자동으로 제공하므로 별도로 설정하지 않습니다.

## 실행

1. **Actions → Today's Luck**으로 이동합니다.
2. **Run workflow → Run workflow**를 클릭합니다.
3. 실행 성공 후 **Issues** 탭에서 생성된 결과를 확인합니다.

## 동작

- 실행 날짜는 **Asia/Seoul**을 기준으로 정합니다.
- Gemini API가 한국어로 오늘의 운세를 작성합니다.
- Node.js `crypto.randomInt`를 이용해 **1~45 중 중복 없는 6개 번호**를 추첨하고 오름차순으로 출력합니다.
- 날짜, 운세, 추천 번호를 하나의 GitHub Issue에 게시합니다.
- 워크플로는 `workflow_dispatch`로만 실행되며 예약 실행은 하지 않습니다.
- 매번 실행 시 새 Issue를 생성합니다. Gemini API 호출 또는 Issue 작성에 실패하면 워크플로도 실패합니다.

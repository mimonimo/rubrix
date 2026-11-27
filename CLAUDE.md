# Rubrix: 과제 출제부터 평가까지 AI가 돕는 과제 플랫폼

## 핵심 흐름
- 교수: 참고 자료를 올리고 몇 줄 요청 → AI가 과제 유형 자동 분류, 제출 항목, 항목별 작성 가이드라인, 항목별 AI 사용 규정(허용/조건부 허용/금지), 루브릭(배점 합 100), 안내문 생성 → 교수가 검토·수정 후 출제
- 학생: 보고서 파일(DOCX·PDF·PPTX) 하나를 올림 → 플랫폼이 목차(제출 항목)별로 나눔, 장별 AI 사용 여부와 대화 기록 신고 → 제출 전 검수(필수 항목, 유사도, AI 규정 준수, 항목 충족, 루브릭 자가 점검, AI 활용률 추정) → 제출
- 교수: 제출물별 AI 채점 초안(항목 점수, 근거 문장 인용, 이해 확인 질문 3개, AI 활용률 추정) → 점수 수정·코멘트 → 확정하면 학생에게 공개

## 화면
- 상단 교수/학생 전환 토글(시연용)
- 교수: 과제 관리(과목별 과제 목록, 상태, 마감, 평가 진행률) / 과제 생성 / 평가
- 학생: 내 과제 / 제출 / 검수 / 결과

## 원칙
- AI는 판정이 아니라 초안. 최종 점수는 교수가 결정
- 학생에게는 대신 써 주지 않고 보완 방향만 제시
- AI 활용률은 "추정"으로 표시
- 디자인: 차분한 업무 도구, 작은 버튼, 팝업으로 생성·삭제·제출 확인

## 기술
- claude.ai artifact로 배포하는 정적 웹 페이지. 빌드 도구 없음, 바닐라 JS + CSS
- 배포 대상: artifact slug `52bd2c08-8aa9-4799-a449-54507a61d838` (https://claude.ai/artifact/BDarEv8UFpk9kWh84E7o75)
  - `publish_files`로 `index.html`, `css/`, `js/`를 게시. 게시 전 `list_files`로 현재 파일 목록 확인, base_version은 직전 게시 결과의 version
- AI 호출: `await window.claude.use('sample')`로 받은 `sample.json(prompt, opts)` 사용 (API 키 불필요, artifact 안에서만 동작). 선언된 capability: `sample: {images: true}`, `assets` (시연 보고서 원본, `js/assets.js`), `downloads` (상세 보고서·점수표 내려받기, `js/export.js`)
  - `sample`이 없거나(로컬 실행, 권한 거부) 실패하면 `js/ai.js`의 시연 데이터(`DEMO`)나 규칙 기반 기본 처리(`offline*`)로 대신함. 이 경우 화면에 "예시 모드 추정"으로 표시
- 저장: localStorage(`KEY` in `js/data.js`). 상태 구조를 바꾸면 KEY 버전을 올릴 것
- artifact 제약: 외부 fetch 차단, alert/confirm/prompt·다운로드 불가(팝업은 자체 모달로), 스크립트는 cdnjs 등 허용 CDN만, 해시는 `#prof`/`#student` 같은 단순 이름만

## 파일 구조
- `index.html`: 뼈대와 스크립트 로드 순서 (data → policy → core → ui → ai → prof → student → app)
- `css/app.css`: 전체 스타일. 밝은 화면만 씀(다크 모드 없음, 파일 끝에서 색 변수를 고정). 디자인은 흰 바탕·가는 선·버튼은 역할별 연한 색 면(테두리 없음): 연두=주 동작, 노랑=다시 하기, 하늘=보기·내려받기, 회색=보조·취소. 검정·진한 채움 버튼은 쓰지 않음, 카드 그림자·옆 색 띠·이름 동그라미는 쓰지 않음(사용자 요청)
- `js/data.js`: 과제 유형(`TYPES`), 시연 결과(`DEMO`), 예시 루브릭(`PRESET`), 예시 자료
- `js/policy.js`: AI 사용 규정. 활동 목록(`ACTS`), 과제 정책, 항목별 허용 활동, AI 검토(`review`/`reviewAll`: 대화 기록에서 활동을 분류해 허용 활동과 대조). 최상위에서 다른 파일을 쓰지 않음 (core의 시드가 로드 시점에 호출)
  - 학생 입력은 단순하게: 사용 여부, 한 줄 설명, 대화 기록(붙여넣기·공유 링크·캡처). 활동 분류 같은 세부 판단은 AI 검토가 맡음
- `js/core.js`: 상태(`S`, 현재 과제 `A`), 저장, 유사도 검사, 공통 도우미, 모달·토스트
- `js/ai.js`: 프롬프트(`P`), `ask`/`askOr`, Claude 없이 쓰는 기본 처리
- `js/ui.js`: 칩, 루브릭 표 등 공통 화면 조각
- `js/prof.js`, `js/student.js`: 역할별 화면 렌더 함수 (HTML 문자열 반환)
- `js/app.js`: `render()`, 이벤트 위임, 액션 테이블 `ACT`
- 파일들은 일반 `<script>`라 최상위 `const`/`function`을 서로 공유함. `top`, `self`, `name` 같은 window 예약 이름은 최상위 이름으로 쓰지 말 것

## 작업 규칙
- 사용자·AI가 만든 값은 HTML에 넣기 전에 반드시 `esc()`로 이스케이프
- 버튼은 `data-act="액션명"`으로 만들고 `ACT`에 핸들러 추가. 핸들러가 `false`를 반환하지 않으면 자동으로 `render()`
- 수정 후 `node --check js/*.js`로 문법 확인, 로컬에서 `python3 -m http.server`로 열어 콘솔 오류 확인 후 게시
- 계획과 진행 상황: `docs/PLAN.md`
- 화면 구조: 사이드바는 대시보드(와 교수의 연동·확장)만. 과제 안에서는 위쪽 탭(교수: 과제 설계/평가/결과지, 학생: 제출/검수/결과)으로 이동
- 과년도 기준은 `js/history.js`의 시연용 가상 데이터
- `js/course.js`: 과목 페이지(과제 / 강의 설계 탭)와 내 과목 목록. 강의 설계는 학습 성과(과목 공통 채점 기준)·15주 커리큘럼·주차별 강의 자료(DOCX)를 만들고, 주차에서 과제를 만들면 루브릭 요소가 학습 성과(`clo`)에 연결됨. 시연용 계획은 `CPLAN_SEED.netterm`
- `js/deck.js`: 주차별 강의 슬라이드(3시간 분량 40~50장) 구성과 PPTX 파일 생성(JSZip으로 직접 작성, pptxgenjs는 cdnjs에 없음). 덱은 공유 저장 용량 때문에 브라우저 localStorage(`rubrix-decks-v1`)에만 보관
- `js/courseseed.js`: 시연 과목(네트워크보안 및 응용) 강의 설계 보강 데이터(근거 자료·동향·제언·강의 자료, `seedv`로 한 번만 적용)
- 기준 버전: 학습 성과·강의 핵심 요소가 바뀌면 `stdVer`가 올라 과제 평가 기준이 '기준 변경'이 됨. 동향 반영·주제 수정은 해당 주차 강의 자료만 `matStale`
- `js/demofiles.js`: 시연 녹화용 숨은 단축키(Ctrl+Shift+1·2·3 파일 올리기, 9 부드러운 스크롤, 0 맨 위로, 8 다음 영역, 7 지금 연 과제의 현재 학생 제출·채점 초기화)
- `js/deckseed.js`: 시연 과목 13주차 강의 슬라이드(직접 쓴 44장). 슬라이드 유형은 bullets·compare·steps·key·table·case·quiz, 배치는 `deck.js`의 `layout()` 하나를 미리보기와 PPTX가 함께 씀
- DOCX는 `docxText()`로 읽어 표를 행마다 한 줄(칸은 탭)으로 보관. 결과 화면은 탭이나 ' | '가 든 줄을 표로 그림
- `js/realset.js`: 실제 제출물 20편(네트워크보안 및 응용, 1반 15·2반 5)을 가명 처리한 시연 데이터와 채점 초안. 실명·학번·교수명은 가명으로 바꿈. 원본 PDF는 넣지 않음(실명 포함). 저장 상태에 이 과목이 없으면 로드 때 추가됨

## 시연 데이터
- 시연 인물(모두 가상): 교수 A 박지훈(IT·보안), 교수 B 윤서영(글쓰기), 학생 1 이하늘, 학생 2 정다온 (`PROFS`, `STUDENTS` in `js/data.js`). 사이드바에서 전환
- 예시 과제는 `DEMO[id]`: lab·report(`data.js`), code·mkt·nurse·kids(`examples.js`), 구체 제출물(`cases.js`), 대표 과제 netlog·vuln·essay와 상세 안내문(`flagship.js`)
- 시작 과목은 `js/core.js`의 `COURSE_SEED` (교수 A: 네트워크 보안, 웹 보안 / 교수 B: 대학 글쓰기, 창의적 문제해결)
- 학생 1·2의 제출 보고서는 실제 파일: `samples/src/*.md`를 고친 뒤 `tools/build_samples.py`로 다시 만듦 (python-docx, python-pptx, reportlab 필요. 한글 PDF는 AppleGothic.ttf). 결과물은 `samples/`와 `js/reports.js`
  - `samples/대학글쓰기_논증에세이_20261288_정다온.docx`는 시드에 없음: 시연 중 학생 2로 직접 올리는 파일
- 로컬 확인은 캐시 없는 서버로 (브라우저가 js를 캐시해 예전 코드가 도는 일이 있음)

# Rubrix

커리큘럼부터 과제, 채점까지 하나의 기준으로 잇는 AI 학습관리 플랫폼 프로토타입 (냉동카르마팀).

![Rubrix](demo/rubrix_핵심.png)

## 시연 영상

[![시연 영상 미리보기 (8배속)](docs/readme/preview.gif)](demo/video/냉동카르마_rubrix_시연영상.mp4)

위 미리보기는 8배속입니다. 전체 영상(2분 38초)은 [demo/video/냉동카르마_rubrix_시연영상.mp4](demo/video/냉동카르마_rubrix_시연영상.mp4)에서 볼 수 있고, 발표 스크립트는 [demo/발표스크립트.pdf](demo/발표스크립트.pdf)에 있습니다.

![핵심 흐름](demo/rubrix_흐름도.png)

## 화면

<table>
<tr><td width="50%"><img src="docs/readme/1_trend.jpg" alt="최근 동향 분석과 반영 제안"><br><sub>최근 동향 분석과 반영 제안</sub></td><td width="50%"><img src="docs/readme/2_curriculum.jpg" alt="15주 커리큘럼과 주차별 강의 슬라이드"><br><sub>15주 커리큘럼과 주차별 강의 슬라이드</sub></td></tr>
<tr><td width="50%"><img src="docs/readme/3_rubric.jpg" alt="학습 성과에 연결된 과제·평가 기준"><br><sub>학습 성과에 연결된 과제·평가 기준</sub></td><td width="50%"><img src="docs/readme/4_submit.jpg" alt="학생 제출: 보고서를 목차별로 자동 분리"><br><sub>학생 제출: 보고서를 목차별로 자동 분리</sub></td></tr>
<tr><td width="50%"><img src="docs/readme/5_precheck.jpg" alt="제출 전 점검 결과"><br><sub>제출 전 점검 결과</sub></td><td width="50%"><img src="docs/readme/6_grading.jpg" alt="근거가 붙은 채점 초안"><br><sub>근거가 붙은 채점 초안</sub></td></tr>
<tr><td width="50%"><img src="docs/readme/7_summary.jpg" alt="실제 제출물 20편의 종합 결과지"><br><sub>실제 제출물 20편의 종합 결과지</sub></td><td width="50%"><img src="docs/readme/8_result.jpg" alt="학생 결과: 점수와 근거"><br><sub>학생 결과: 점수와 근거</sub></td></tr>
</table>

- 교수자: 학습 성과와 강의 핵심 요소를 정하면, 최근 동향을 반영한 15주 커리큘럼과 주차별 강의 슬라이드, 학습 성과에 연결된 과제·평가 기준이 만들어집니다. 채점 버튼 하나로 근거 문장이 붙은 채점 초안을 받습니다.
- 학생: 보고서 파일과 AI 대화 기록을 올리면 목차별로 나뉘고, 제출 전에 교수자와 같은 기준으로 미리 점검합니다. 결과에서는 항목별 점수 근거를 보고 자기 보고서의 해당 문장으로 이동합니다.

## 실행

빌드 도구 없는 정적 페이지(바닐라 JS + CSS)입니다.

```
python3 -m http.server 8000
```

브라우저에서 http://localhost:8000 을 엽니다. claude.ai artifact 밖에서는 AI 호출 대신 시연 데이터와 규칙 기반 처리로 동작합니다.

## 폴더

- `index.html`, `css/`, `js/`: 앱
- `samples/`: 시연용 가상 학생 보고서 (`tools/build_samples.py`로 생성)
- `demo/`: 시연 영상(`demo/video/냉동카르마_rubrix_시연영상.mp4`), 발표 스크립트, 표지·흐름도
- `docs/`: 계획과 연동 메모

시연 인물은 모두 가상입니다. 실제 제출물 기반 데이터(`js/realset.js`)는 이름·학번·교수명을 가명으로 바꿨습니다.

# Rubrix 확장 콘셉트: LMS 연동, API, MCP

> 콘셉트 문서입니다. 프로토타입은 claude.ai artifact 안에서만 동작하며, 아래 연결은 구현하지 않았습니다. 화면은 교수 모드의 "연동·확장" 메뉴에 있습니다.

## 구조

```
학교 LMS ──(LTI 1.3 · REST)──┐
                             ├──▶ Rubrix ──▶ 검사 엔진 (유사도 · 문체 · 규정 대조)
AI 도구 ──(MCP)──────────────┘          ├──▶ AI 모델 (MCP로 교체: Claude, 다른 상용 AI, 교내 모델)
                                        └──▶ 문서 읽기 (DOCX · PDF · PPTX)
```

## 1. 학교 LMS에 붙여 쓰기

1. LTI 1.3으로 LMS 과목에 Rubrix를 도구로 추가합니다. 교수와 학생은 LMS 계정을 그대로 씁니다.
2. 과목, 수강생 명단, 과제 마감을 LMS에서 가져옵니다.
3. Rubrix에서 만든 과제와 보고서 양식을 LMS 과제란에 게시합니다.
4. 학생이 LMS에 올린 보고서 파일을 Rubrix가 받아 검사합니다.
5. 교수가 확정한 점수와 코멘트만 LMS 성적부로 보냅니다. AI 초안과 추정치는 보내지 않습니다.

연동 전 단계에서는 CSV 내보내기로 결과를 옮깁니다. 이 기능은 지금 프로토타입에 있습니다.

## 2. Rubrix API (설계)

| 메서드 | 경로 | 하는 일 |
|---|---|---|
| POST | `/v1/assignments/draft` | 강의 자료와 콘셉트로 과제 초안 생성 (양식, 루브릭, 장별 AI 규정) |
| POST | `/v1/assignments/{id}/refine` | 다듬을 부분을 말로 요청해 초안 수정 |
| POST | `/v1/assignments/{id}/submissions` | 학생 보고서 파일 제출과 AI 사용 신고 |
| GET | `/v1/submissions/{id}/check` | 출처별 유사도, AI 활용률 추정, 장별 AI 규정 판정 |
| POST | `/v1/submissions/{id}/grade-draft` | 루브릭 채점 초안 (점수, 근거 문장, 이해 확인 질문) |
| POST | `/v1/grades/{id}/confirm` | 교수 확정 점수를 LMS 성적부로 전송 |

웹훅 이벤트: `submission.created`, `submission.checked`, `grade.confirmed`, `ai_policy.violation`

## 3. MCP

**Rubrix를 AI 도구에서 쓰기.** Rubrix 기능을 MCP 서버로 공개합니다. 교수는 Claude 같은 AI 도구에서 말로 업무를 처리합니다. 인증은 LMS 계정 로그인(OAuth)으로 합니다.

| 도구 | 하는 일 | 말로 하는 예 |
|---|---|---|
| `list_pending_reviews` | 평가 대기·확인 필요 제출물 목록 | "네트워크 보안에서 확인할 제출물 알려 줘" |
| `draft_assignment` | 강의 자료와 콘셉트로 과제 초안 | "이번 주 강의 자료로 로그 분석 과제 만들어 줘" |
| `check_submission` | 보고서 유사도·AI 활용률·규정 검사 | "정다온 보고서 검사 결과 요약해 줘" |
| `get_report` | 과제 결과지 요약 | "웹 보안 과제 결과지 보여 줘" |
| `suggest_feedback` | 학생별 코멘트 초안 (교수 확인 후 공개) | "AI 규정 위반 학생에게 보낼 코멘트 초안 써 줘" |

**검사·채점 모델 바꿔 끼우기.** 지금은 artifact 안에서 Claude를 씁니다. 기관이 계약한 다른 AI나 개인정보를 밖으로 보내지 않는 교내 모델도 MCP로 연결할 수 있게 설계합니다. 어떤 모델을 쓰든 같은 루브릭과 규칙으로 판단하고, 최종 점수는 교수가 정합니다. 유사도·문체·규정 대조는 규칙 기반 엔진이라 AI가 없어도 동작합니다.

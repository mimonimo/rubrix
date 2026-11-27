"""시연용 파일 만들기: 강의 자료(PPTX), 학생 보고서(DOCX), 학생 AI 대화 기록(TXT)
실행: <docenv python> tools/build_demo.py  ->  demo/ 폴더에 생성"""
import os
from pptx import Presentation
from pptx.util import Pt, Inches
from pptx.dml.color import RGBColor
from docx import Document
from docx.shared import Pt as DPt, RGBColor as DRGB
from docx.oxml.ns import qn

OUT = os.path.join(os.path.dirname(__file__), '..', 'demo')
os.makedirs(OUT, exist_ok=True)

# 1) 강의 자료 (PPTX)
SLIDES = [
    ("13주차: VPN과 원격 접속 보안", ["네트워크보안 및 응용 · 사이버보안과 2학년", "박지훈 교수"]),
    ("오늘의 목표", ["원격 접속이 왜 공격 경로가 되는지 이해한다", "IPsec VPN과 SSL VPN의 차이를 설명한다", "기관의 원격 접속 정책을 설계하고 검증한다"]),
    ("원격 접속이 위험한 이유", ["외부에서 내부망으로 들어오는 정상 통로라서 공격자도 같은 길을 쓴다", "도난 계정 + 비밀번호만 쓰는 VPN = 내부망 전체 노출", "2025년 국내 사고에서도 VPN 계정 탈취가 첫 침투 경로로 지목됨"]),
    ("IPsec VPN", ["네트워크 계층(L3)에서 IP 패킷 전체를 암호화", "IKE로 키 교환, ESP로 암호화·무결성", "전용 클라이언트 필요, 사이트 간(Site-to-Site) 연결에 많이 씀", "NAT 환경에서 NAT-T(UDP 4500) 필요"]),
    ("SSL VPN", ["TLS 위에서 동작, 브라우저나 경량 에이전트로 접속", "애플리케이션 단위로 접근을 줄 수 있음(포털형·터널형)", "443 포트를 쓰므로 방화벽 통과가 쉬움 → 노출도 쉬움", "최근 SSL VPN 장비 취약점(CVE) 악용 사례가 많음 → 패치 관리가 핵심"]),
    ("원격 접속 정책 설계 원칙", ["최소 권한: 사용자 그룹별로 접근 가능한 서버·포트를 나눈다", "다중 인증(MFA): 비밀번호만으로 접속하지 않는다", "단말 점검: 백신·패치 상태를 확인한 단말만 접속(NAC 연계)", "세션 정책: 유휴 시간 종료, 동시 접속 제한", "로그: 접속 기록을 SIEM으로 보내 이상 접속(해외 IP, 새벽 접속)을 탐지"]),
    ("검증 방법", ["허용해야 할 접속이 되는지(업무 시나리오별 테스트)", "막아야 할 접속이 막히는지(다른 그룹 서버 접근 시도)", "MFA 우회가 불가능한지, 세션 종료가 동작하는지", "로그가 SIEM에 들어오는지, 경보 규칙이 울리는지"]),
    ("과제 안내 예고", ["우리 학과 실습실(서버 3대, 관리자 PC, 학생 40명)을 가정", "원격 접속 방식을 고르고 정책을 설계해 보고서로 제출", "AI는 개념 질문까지만, 정책 설계는 직접"]),
]
prs = Presentation(); prs.slide_width = Inches(13.333); prs.slide_height = Inches(7.5)
for i, (title, bullets) in enumerate(SLIDES):
    s = prs.slides.add_slide(prs.slide_layouts[1 if i else 0])
    s.shapes.title.text = title
    s.shapes.title.text_frame.paragraphs[0].runs[0].font.size = Pt(40 if i == 0 else 34)
    body = s.placeholders[1].text_frame
    body.clear()
    for j, b in enumerate(bullets):
        p = body.paragraphs[0] if j == 0 else body.add_paragraph()
        p.text = b
        for r in p.runs:
            r.font.size = Pt(24 if i else 22)
prs.save(os.path.join(OUT, '13주차_VPN과 원격 접속 보안.pptx'))

# 2) 학생 보고서 (DOCX): 과제 양식 목차에 맞춤
d = Document()
st = d.styles['Normal']; st.font.name = 'Malgun Gothic'; st.element.rPr.rFonts.set(qn('w:eastAsia'), 'Malgun Gothic'); st.font.size = DPt(10.5)
def H(t): d.add_heading(t, level=1)
def P(t): d.add_paragraph(t)
d.add_heading('실습실 원격 접속 VPN 정책 설계 보고서', 0)
P('과목: 네트워크보안 및 응용 (박지훈 교수님)')
P('학번/이름: 20261234 이하늘')
P('제출일: 2026. 12. 10.')

H('1. VPN 방식 비교')
P('수업 13주차에서 배운 두 가지 방식을 우리 실습실 상황에 맞춰 비교했다. 처음에는 SSL VPN이 브라우저로 바로 접속되니까 무조건 편하다고 생각했는데, 슬라이드에 나온 것처럼 443 포트를 쓰기 때문에 외부에 쉽게 노출되고, 최근 SSL VPN 장비 취약점 사고가 많다는 점이 마음에 걸렸다.')
t = d.add_table(rows=1, cols=3); t.style = 'Table Grid'
for c, v in zip(t.rows[0].cells, ['구분', 'IPsec VPN', 'SSL VPN']): c.text = v
for row in [('동작 계층', 'L3, IP 패킷 전체 암호화', 'TLS 위(L4~L7), 앱 단위 접근 가능'),
            ('접속 방법', '전용 클라이언트 설치', '브라우저 또는 경량 에이전트'),
            ('포트', 'UDP 500, 4500(NAT-T), ESP', 'TCP 443'),
            ('우리 실습실에서 장점', '서버 3대를 통째로 연결하기 쉬움', '학생 40명이 설치 없이 접속'),
            ('우리 실습실에서 걱정', '학생 PC마다 클라이언트 설치·지원 부담', '장비 패치를 놓치면 바로 위험')]:
    cs = t.add_row().cells
    for c, v in zip(cs, row): c.text = v
P('비교해 보니 둘 중 하나만 고르기보다, 학생은 SSL VPN 포털형으로 실습 서버 웹 콘솔만 열어 주고, 관리자는 IPsec으로 관리망 전체에 들어오게 나누는 것이 맞다고 판단했다. IKE와 ESP의 역할이 헷갈려서 이 부분은 AI에게 개념만 물어봤다(대화 기록 첨부).')

H('2. 실습실 원격 접속 현황 분석')
P('과제에서 가정한 실습실은 실습 서버 3대(웹 실습 서버, DB 실습 서버, 로그 수집 서버), 관리자 PC 1대, 학생 40명이다. 지금은 방학 중 원격 실습을 위해 실습 서버 SSH(22)를 외부에 그대로 열어 두었다고 가정했다.')
P('이 상태의 문제는 세 가지다. 첫째, 비밀번호만으로 SSH 접속이 되기 때문에 학생 계정 하나만 털려도 서버에 바로 들어온다. 지난 로그 분석 과제에서 root 비밀번호 대입이 214회나 있었던 것을 떠올리면 실제로 충분히 일어날 수 있다. 둘째, 학생 계정과 관리자 계정이 같은 경로로 들어와서 누가 무엇을 할 수 있는지 구분이 안 된다. 셋째, 접속 기록이 서버마다 흩어져 있어서 이상 접속을 알아채기 어렵다.')

H('3. 원격 접속 정책 설계')
P('슬라이드의 설계 원칙 다섯 가지(최소 권한, MFA, 단말 점검, 세션 정책, 로그)를 그대로 기준으로 삼아 정책을 짰다.')
t2 = d.add_table(rows=1, cols=4); t2.style = 'Table Grid'
for c, v in zip(t2.rows[0].cells, ['사용자 그룹', '접속 방식', '허용 대상', '추가 조건']): c.text = v
for row in [('학생(40명)', 'SSL VPN 포털형', '웹 실습 서버 콘솔(443)만', 'MFA(학교 앱 OTP), 유휴 30분 종료, 동시 접속 1'),
            ('조교(2명)', 'SSL VPN 터널형', '웹·DB 실습 서버 SSH(22)', 'MFA, 백신·패치 확인된 단말만'),
            ('관리자(1명)', 'IPsec VPN', '관리망 전체', 'MFA, 지정 PC에서만, 접속 시 SIEM 알림')]:
    cs = t2.add_row().cells
    for c, v in zip(cs, row): c.text = v
P('외부에 열려 있던 SSH(22)는 닫고, 방화벽에서는 VPN 장비 포트(443, UDP 500/4500)만 연다. 학생 그룹이 DB 서버에 직접 붙지 못하게 VPN 정책과 내부 방화벽 두 곳에서 모두 막았다. 한 곳만 막으면 설정 실수 하나로 뚫릴 수 있어서 두 겹으로 했다.')
P('접속 로그는 로그 수집 서버를 거쳐 SIEM으로 보내고, 해외 IP 접속, 새벽 2시~6시 접속, 같은 계정 동시 접속 세 가지를 경보 규칙으로 걸었다. 새벽 접속은 실습 마감 전날 학생들이 실제로 많이 하기 때문에 경보만 띄우고 차단은 하지 않기로 했다.')

H('4. 검증 계획과 한계')
P('검증은 슬라이드의 네 가지 방법을 시나리오로 바꿨다.')
for x in ['학생 계정으로 웹 실습 콘솔 접속 → 성공해야 함',
          '학생 계정으로 DB 서버 22번 접속 시도 → VPN과 내부 방화벽에서 모두 차단, 로그 남아야 함',
          'OTP 없이 비밀번호만 입력 → 접속 거부',
          '30분 동안 아무것도 안 함 → 세션 종료',
          '해외 VPN 서비스로 접속 시도 → SIEM 경보 발생']:
    d.add_paragraph(x, style='List Bullet')
P('한계도 있다. SSL VPN 장비 자체에 취약점이 생기면 위의 정책이 모두 무력해질 수 있다. 그래서 장비 펌웨어 패치를 월 1회 점검하는 것을 운영 규칙에 넣었지만, 실습실에 전담 관리자가 없다는 점은 여전히 걱정이다. 또 학생 40명 모두 OTP 앱을 설치해야 해서 첫 주에는 문의가 많을 것 같다.')

H('참고 문헌')
P('박지훈(2026). 13주차 VPN과 원격 접속 보안. 네트워크보안 및 응용 강의 자료.')
P('한국인터넷진흥원(2024). 원격근무 보안 가이드.')
d.save(os.path.join(OUT, '네트워크보안_VPN정책설계보고서_20261234_이하늘.docx'))

# 3) 학생 AI 대화 기록 (TXT)
open(os.path.join(OUT, 'AI대화기록_VPN_이하늘.txt'), 'w', encoding='utf-8').write(
'''나: IPsec에서 IKE랑 ESP가 각각 뭐 하는 거야? 헷갈려
AI: IKE(Internet Key Exchange)는 두 장비가 서로를 인증하고 암호화에 쓸 키를 안전하게 정하는 절차입니다. ESP(Encapsulating Security Payload)는 그렇게 정한 키로 실제 데이터 패킷을 암호화하고 무결성을 확인하는 부분입니다. 즉 IKE가 먼저 약속을 정하고, ESP가 그 약속대로 데이터를 보호합니다.
나: 그럼 NAT-T는 왜 필요해?
AI: ESP 패킷에는 포트 번호가 없어서 NAT 장비를 지날 때 문제가 생길 수 있습니다. NAT-T는 ESP를 UDP 4500에 감싸서 NAT를 통과하게 해 줍니다.
나: 고마워. 정책은 내가 짤게
''')
print('demo 폴더에 3개 파일을 만들었습니다:', sorted(os.listdir(OUT)))

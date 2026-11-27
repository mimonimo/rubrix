"""시연용 보고서 파일 만들기
samples/src/*.md (원고) -> samples/*.docx|pdf|pptx (학생이 올리는 실제 파일), samples/양식_*.docx, js/reports.js (이미 제출된 보고서의 본문)
실행: <python-docx, python-pptx, reportlab이 있는 파이썬> tools/build_samples.py
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'samples', 'src')
OUT = os.path.join(ROOT, 'samples')

# 원고 -> (파일 형식, 내보낼 파일 이름, 시드에 넣을지)
JOBS = {
    'netlog_이하늘': ('docx', '네트워크보안_로그분석보고서_20261234_이하늘', True),
    'netlog_정다온': ('pdf', '네트워크보안_로그분석보고서_20261288_정다온', True),
    'vuln_이하늘': ('docx', '웹보안_취약코드분석_20261234_이하늘', True),
    'vuln_정다온': ('pptx', '웹보안_취약코드분석_발표_20261288_정다온', True),
    'essay_이하늘': ('docx', '대학글쓰기_논증에세이_20261234_이하늘', True),
    'essay_정다온': ('docx', '대학글쓰기_논증에세이_20261288_정다온', False),  # 시연 중에 학생 2가 직접 올림
}
# 학생마다 다른 양식: 장 제목 표기(num, roman, chapter, bracket, plain), 글꼴, 머리말, 목차
STYLE = {
    'netlog_이하늘': {'head': 'num', 'font': ('Malgun Gothic', '맑은 고딕'), 'meta': ['과목: 네트워크 보안 (박지훈 교수님)', '학번/이름: 20261234 이하늘', '제출일: 2026. 12. 3.']},
    'netlog_정다온': {'head': 'roman', 'pdf_font': 'myungjo', 'meta': ['네트워크보안 과제 보고서', '컴퓨터정보과 1학년 정다온(20261288)', '2026.12.04']},
    'vuln_이하늘': {'head': 'chapter', 'font': ('Batang', '바탕'), 'toc': True, 'meta': ['웹 보안 과제 2', '20261234 이하늘', '11월 20일 제출']},
    'vuln_정다온': {'head': 'bracket', 'meta': ['웹보안 발표 자료', '정다온 20261288']},
    'essay_이하늘': {'head': 'plain', 'font': ('Batang', '바탕'), 'meta': ['대학 글쓰기 · 논증 에세이', '이하늘 (컴퓨터정보과)']},
    'essay_정다온': {'head': 'bracket', 'font': ('Gulim', '굴림'), 'meta': ['2026-2 대학글쓰기 과제', '경영학과 정다온 / 20261288', '제출: 12/3']},
}
ROMAN = 'ⅠⅡⅢⅣⅤⅥⅦⅧⅨ'


def restyle(blocks, st):
    """장 제목 표기와 머리말을 학생 양식대로 바꿈 (내용은 그대로)"""
    out, i = [], 0
    if blocks and blocks[0][0] == 'title':
        out.append(blocks[0])
        i = 1
        while i < len(blocks) and blocks[i][0] == 'p' and i <= 2:
            i += 1
        out += [('p', m) for m in st.get('meta', [])]
    heads = []
    for k, d in blocks[i:]:
        if k == 'h1':
            m = re.match(r'^(\d+)\.\s*(.*)$', d)
            if m:
                n, x = int(m.group(1)), m.group(2)
                d = {'num': f'{n}. {x}', 'roman': f'{ROMAN[n-1]}. {x}', 'chapter': f'제{n}장 {x}', 'bracket': f'[{n}] {x}', 'plain': x}[st.get('head', 'num')]
                heads.append(d)
        out.append((k, d))
    if st.get('toc') and heads:
        at = 1 + len(st.get('meta', []))
        out[at:at] = [('p', '목차'), ('list', heads)]
    return out


COURSE = {'netlog': '네트워크보안_로그분석', 'vuln': '웹보안_취약코드분석', 'essay': '대학글쓰기_논증에세이'}


def parse(md):
    """마크다운을 블록 목록으로: (kind, data)"""
    blocks, lines, i = [], md.split('\n'), 0
    while i < len(lines):
        L = lines[i]
        if L.startswith('```'):
            j = i + 1
            while j < len(lines) and not lines[j].startswith('```'):
                j += 1
            blocks.append(('code', '\n'.join(lines[i + 1:j])))
            i = j + 1
            continue
        if L.startswith('# '):
            blocks.append(('title', L[2:].strip()))
        elif L.startswith('## '):
            blocks.append(('h1', L[3:].strip()))
        elif L.startswith('### '):
            blocks.append(('h2', L[4:].strip()))
        elif L.strip().startswith('|'):
            rows = []
            while i < len(lines) and lines[i].strip().startswith('|'):
                cells = [c.strip() for c in lines[i].strip().strip('|').split('|')]
                if not all(re.fullmatch(r':?-{2,}:?', c) for c in cells if c):
                    rows.append(cells)
                i += 1
            blocks.append(('table', rows))
            continue
        elif re.match(r'^\s*([-*]|\d+\.)\s+', L):
            items = []
            while i < len(lines) and re.match(r'^\s*([-*]|\d+\.)\s+', lines[i]):
                items.append(re.sub(r'^\s*([-*]|\d+\.)\s+', '', lines[i]).strip())
                i += 1
            blocks.append(('list', items))
            continue
        elif L.strip():
            para = [L.strip()]
            while i + 1 < len(lines) and lines[i + 1].strip() and not re.match(r'^(#|```|\||\s*([-*]|\d+\.)\s)', lines[i + 1]):
                i += 1
                para.append(lines[i].strip())
            blocks.append(('p', ' '.join(para)))
        i += 1
    return blocks


strip_md = lambda s: re.sub(r'\*\*(.+?)\*\*|`([^`]+)`', lambda m: m.group(1) or m.group(2), s)


def plain(blocks):
    """파서가 읽어 낼 본문과 같은 모양의 텍스트"""
    out = []
    for k, d in blocks:
        if k in ('title', 'h1', 'h2', 'p'):
            out.append(strip_md(d))
        elif k == 'list':
            out.extend(strip_md(x) for x in d)
        elif k == 'table':
            out.extend(' | '.join(strip_md(c) for c in r) for r in d)
        elif k == 'code':
            out.append(d)
    return '\n'.join(out)


def to_docx(blocks, path, font=('Malgun Gothic', '맑은 고딕')):
    from docx import Document
    from docx.shared import Pt, RGBColor
    from docx.oxml.ns import qn
    doc = Document()
    st = doc.styles['Normal']
    st.font.name = font[0]
    st.font.size = Pt(10.5)
    st.element.rPr.rFonts.set(qn('w:eastAsia'), font[1])
    for name in ('Title', 'Heading 1', 'Heading 2'):
        s = doc.styles[name]
        s.font.name = font[0]
        s.element.rPr.rFonts.set(qn('w:eastAsia'), font[1])
        s.font.color.rgb = RGBColor(0x14, 0x16, 0x1a)
    for k, d in blocks:
        if k == 'title':
            doc.add_heading(d, 0)
        elif k == 'h1':
            doc.add_heading(d, 1)
        elif k == 'h2':
            doc.add_heading(d, 2)
        elif k == 'p':
            doc.add_paragraph(strip_md(d))
        elif k == 'list':
            for x in d:
                doc.add_paragraph(strip_md(x), style='List Bullet')
        elif k == 'table' and d:
            n = max(len(r) for r in d)
            t = doc.add_table(rows=len(d), cols=n)
            t.style = 'Table Grid'
            for ri, r in enumerate(d):
                for ci in range(n):
                    t.cell(ri, ci).text = strip_md(r[ci]) if ci < len(r) else ''
        elif k == 'code':
            for line in d.split('\n'):
                p = doc.add_paragraph()
                p.paragraph_format.space_after = Pt(0)
                run = p.add_run(line or ' ')
                run.font.name = 'Consolas'
                run.font.size = Pt(9)
    doc.save(path)


def to_pdf(blocks, path, serif=False):
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.units import mm
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Preformatted
    from reportlab.lib import colors
    from xml.sax.saxutils import escape
    pdfmetrics.registerFont(TTFont('KR', '/System/Library/Fonts/Supplemental/' + ('AppleMyungjo.ttf' if serif else 'AppleGothic.ttf')))
    base = ParagraphStyle('b', fontName='KR', fontSize=10.5, leading=17, wordWrap='CJK', spaceAfter=6)
    S = {'title': ParagraphStyle('t', parent=base, fontSize=18, leading=24, spaceAfter=10),
         'h1': ParagraphStyle('h1', parent=base, fontSize=14, leading=20, spaceBefore=12),
         'h2': ParagraphStyle('h2', parent=base, fontSize=12, leading=18, spaceBefore=6)}
    code = ParagraphStyle('c', parent=base, fontSize=8.5, leading=12, backColor=colors.HexColor('#f3f5f6'))
    flow = []
    for k, d in blocks:
        if k in S:
            flow.append(Paragraph(escape(d), S[k]))
        elif k == 'p':
            flow.append(Paragraph(escape(strip_md(d)), base))
        elif k == 'list':
            for x in d:
                flow.append(Paragraph('· ' + escape(strip_md(x)), base))
        elif k == 'table' and d:
            n = max(len(r) for r in d)
            data = [[Paragraph(escape(strip_md(r[c])) if c < len(r) else '', ParagraphStyle('tc', parent=base, fontSize=9, leading=13)) for c in range(n)] for r in d]
            t = Table(data, repeatRows=1)
            t.setStyle(TableStyle([('GRID', (0, 0), (-1, -1), .4, colors.grey), ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#eef0f1')), ('VALIGN', (0, 0), (-1, -1), 'TOP')]))
            flow += [t, Spacer(1, 6)]
        elif k == 'code':
            flow.append(Preformatted(d, code))
    SimpleDocTemplate(path, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=18 * mm).build(flow)


def to_pptx(blocks, path):
    from pptx import Presentation
    from pptx.util import Pt, Inches
    prs = Presentation()
    prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
    title = next((d for k, d in blocks if k == 'title'), '')
    s = prs.slides.add_slide(prs.slide_layouts[0])
    s.shapes.title.text = title
    s.placeholders[1].text = '\n'.join(d for k, d in blocks[:4] if k == 'p')
    cur = None

    def new_slide(head):
        sl = prs.slides.add_slide(prs.slide_layouts[1])
        sl.shapes.title.text = head
        tf = sl.placeholders[1].text_frame
        tf.clear()
        return tf

    for k, d in blocks:
        if k == 'h1':
            cur = new_slide(d)  # 장 제목 슬라이드 (목차 인식용)
        elif k == 'h2':
            cur = new_slide(d)
        elif cur is None:
            continue
        elif k in ('p', 'list', 'table', 'code'):
            lines = [d] if k == 'p' else d if k == 'list' else [' | '.join(r) for r in d] if k == 'table' else d.split('\n')
            for x in lines:
                para = cur.paragraphs[0] if not cur.paragraphs[0].text else cur.add_paragraph()
                para.text = strip_md(x)
                para.font.size = Pt(12 if k == 'code' else 18)
    prs.save(path)


def template(blocks, path, course):
    """보고서 양식: 원고의 장 제목만 남기고 쓸 자리를 비움"""
    heads = [(k, d) for k, d in blocks if k in ('title', 'h1')]
    form = [('title', heads[0][1] if heads else course), ('p', '과목 · 학기 · 담당 교수'), ('p', '학과 학번 이름 · 제출일')]
    for k, d in heads[1:]:
        form += [('h1', d), ('p', '(이 장의 내용을 작성하세요. 과제 안내의 분량과 작성 가이드를 따르세요.)')]
    to_docx(form, path)


def main():
    reports, made = {}, []
    for key, (fmt, name, seed) in JOBS.items():
        src = os.path.join(SRC, key + '.md')
        if not os.path.exists(src):
            print('원고 없음:', src)
            continue
        st = STYLE.get(key, {})
        blocks = restyle(parse(open(src, encoding='utf-8').read()), st)
        out = os.path.join(OUT, f'{name}.{fmt}')
        if fmt == 'docx':
            to_docx(blocks, out, st.get('font', ('Malgun Gothic', '맑은 고딕')))
        elif fmt == 'pdf':
            to_pdf(blocks, out, st.get('pdf_font') == 'myungjo')
        else:
            to_pptx(blocks, out)
        made.append(out)
        aid, who = key.split('_')
        text = plain(blocks)
        if seed:
            pages = sum(1 for k, _ in blocks if k in ('h1', 'h2')) + 1 if fmt == 'pptx' else max(1, round(len(text) / 1500))
            reports.setdefault(aid, {})[who] = {'name': os.path.basename(out), 'kind': fmt, 'size': os.path.getsize(out), 'pages': pages, 'text': text, 'at': '제출 완료'}
        if who == '이하늘':
            tp = os.path.join(OUT, f'양식_{COURSE[aid]}.docx')
            template(blocks, tp, COURSE[aid])
            made.append(tp)
    js = '/* tools/build_samples.py가 만든 파일. 직접 고치지 말 것. 시연 학생이 이미 제출한 보고서 파일의 정보와 본문 */\nconst REPORTS=' + json.dumps(reports, ensure_ascii=False) + ';\n'
    open(os.path.join(ROOT, 'js', 'reports.js'), 'w', encoding='utf-8').write(js.replace('</', '<\\/'))
    for m in made:
        print(os.path.relpath(m, ROOT), os.path.getsize(m))


if __name__ == '__main__':
    main()

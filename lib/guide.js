// 발췌기 · "Claude로 테마 만들기" 안내 파일 (사용자가 받아서 Claude에게 첨부)

export function themeGuide({ LAYOUTS, FONTS, RATIOS, SIZES, current }) {
  const fontRows = Object.entries(FONTS).map(([k, f]) => `| \`${k}\` | ${f.label} | \`'${f.family}'\` |`).join('\n');
  const layoutRows = Object.entries(LAYOUTS).map(([k, l]) => `| \`${k}\` | ${l.name} | ${l.desc} |`).join('\n');
  const ratios = Object.keys(RATIOS).map((k) => `\`${k}\``).join(', ');

  return `# 발췌기 테마 만들기

이 파일을 Claude에게 첨부하고, 아래 **1. 원하는 테마** 칸을 채워서 보내면 된다.
Claude가 \`발췌기테마{...}\` 코드를 만들어 주면, 발췌기 팝업 → 내 테마 → **코드로 가져오기**에 붙여넣기.
마음에 안 들면 "더 어둡게", "제목을 크게"처럼 고쳐 달라고 하면 된다.

---

## 1. 원하는 테마 (직접 채우기, 모르는 칸은 비워 두기)

- 테마 이름:
- 분위기·느낌: (예: 근미래 SF 인터페이스, 낡은 타자기 원고, 고급 잡지, 비 오는 밤)
- 색 느낌: (예: 회색 금속 + 파란 형광, 크림색 종이 + 갈색 잉크)
- 장식: (예: 각진 패널, 격자 무늬, 바코드, 작은 영문 라벨, 테두리 없음)
- 지문 글꼴 느낌: (예: 고딕, 명조, 손글씨)
- 대사 글꼴 느낌:
- 이미지 비율: (맞춤 / 1:1 / 4:5 / 3:4 / 2:3 / 9:16 / 4:3 / 16:9)
- 바꿔 쓸 문구 칸: (예: 제목, 회차, 날짜 자리에 넣을 글)
- 참고: (좋아하는 디자인 설명, 첨부한 이미지 등)
- 그 밖에:

---

## 2. Claude에게: 만드는 규칙

너는 크롬 확장 프로그램 "발췌기"의 테마를 만든다. 발췌기는 AI 채팅의 지문·대사를 골라 이미지/HTML로 만드는 도구다.
위 1번 요청을 읽고 **디자인 테마**를 만들어라. 요청이 "색과 글꼴만 바꾸기" 정도로 단순하면 3번의 간단 테마로 만들어도 된다.

### 출력 형식 (꼭 지킬 것)

- 코드 블록 하나에 \`발췌기테마\` + JSON 객체 하나. 예: \`발췌기테마{"name":"...","design":{...}}\`
- 올바른 JSON이어야 한다. 문자열 안의 큰따옴표는 \`\\"\`로 쓰거나, HTML 속성과 CSS 안에서는 작은따옴표를 쓴다. 줄바꿈은 \`\\n\`.
- 코드 블록 뒤에 어떤 디자인인지 2~3줄로 설명하고, 바꿔 쓸 수 있는 문구 칸(fields)이 있으면 알려 준다.

### 디자인 테마 JSON

\`\`\`
{
  "name": "테마 이름 (20자 이내)",
  "ratio": "auto",            // 선택. ${ratios}
  "translation": "below",     // 선택. below(번역 아래에) | hide(숨김) | only(번역만)
  "sepText": "|",             // 선택. 이름과 대사 사이 기호 (3자 이내, ""면 기호 없음)
  "nameBold": true,           // 선택. 이름 굵게
  "dialQuote": "none",        // 선택. 대사 따옴표 none | curly(“ ”) | corner(「 」)
  "transParen": true,         // 선택. 번역에 괄호 남기기
  "transStyle": "dial",       // 선택. 번역 모양 dial(대사처럼 작게) | narr(지문처럼, .pe-trans-narr 클래스가 붙음)
  "design": {
    "width": 640,             // 페이지 가로 px (320~1600). 세로형 640 전후, 가로형 디자인은 960~1200
    "fonts": ["pretendard", "Orbitron"],   // 쓸 글꼴 (아래 표의 키, 또는 Google Fonts 이름). 최대 6개
    "fields": { "title": "INTERCEPTION", "code": "EP.06" },   // 바꿔 쓸 문구 칸과 기본값
    "html": "...틀 HTML... {{content}} ...",
    "css": "...CSS..."
  }
}
\`\`\`

### 그려지는 구조

\`\`\`
div.pe-root                      ← 페이지 전체. width 고정. 비율을 정하면 height도 고정 + overflow:hidden
  (네가 쓴 html 틀)
    {{content}} 자리에 →
    div.pe-content
      div.pe-turn                ← 메시지 하나 (내 메시지면 .pe-user 추가)
        p.pe-narr                ← 지문 문단
        div.pe-dial[data-name="이름"]   ← 대사 한 덩어리 (이름 없는 대사면 .pe-noname이 붙고 이름·기호 요소가 없음)
          span.pe-name           ← 이름
          span.pe-sep            ← 구분 기호 (기본 "|", 사용자가 '없음'으로 하면 이 요소가 없음)
          span.pe-line           ← 대사
          span.pe-trans          ← 번역 (없을 수 있음. 지문처럼 설정이면 .pe-trans-narr도 붙음)
        div.pe-break             ← 장면 전환 (* * *)
        div.pe-img / div.pe-code ← 이미지 / 코드 블록 (드묾)
\`\`\`

기본 CSS (네 CSS가 이것을 덮어쓴다):

\`\`\`css
.pe-root { font-family: 'Pretendard Variable', sans-serif; font-size: 15px; line-height: 1.9; color: #1b1b1d; background: #fff; word-break: keep-all; }
.pe-turn + .pe-turn { margin-top: 1.7em; }
.pe-narr { margin: 0 0 1em; font-size: .9em; color: #8a8a8f; }
.pe-dial { margin: 0 0 1em; }
.pe-name { font-weight: 700; }
.pe-sep { opacity: .4; margin: 0 .45em; }
.pe-trans { display: block; margin-top: .2em; font-size: .9em; opacity: .6; }
\`\`\`

### 틀에 쓸 수 있는 자리 표시

- \`{{content}}\`: 본문 (꼭 하나 넣기)
- \`{{page}}\`, \`{{pages}}\`: 몇 번째 장 / 전체 장 수 (긴 발췌는 여러 장으로 나뉨)
- \`{{date}}\`: 오늘 날짜 (2026.11.28 형식)
- \`{{names}}\`: 이번 발췌에 나온 대사 인물 이름들 ("엘리고스 · 제파르")
- \`{{count}}\`: 메시지 수
- \`{{키}}\`: fields에 정한 문구 칸. 사용자가 팝업에서 바꿔 쓸 수 있다

### 지켜야 할 것 (안 지키면 그 부분이 지워짐)

- **스크립트 금지.** 쓸 수 있는 태그: div, span, p, b, strong, i, em, u, s, small, br, hr, h1~h6, ul, ol, li, header, footer, main, section, article, aside, nav, figure, figcaption, blockquote, img, 그리고 인라인 svg(g, path, rect, circle, ellipse, line, polyline, polygon, text, tspan, defs, linearGradient, radialGradient, stop, pattern, clipPath, mask).
- 속성: class, id, style, data-*, svg 그리기 속성. 이벤트 속성(onclick 등)과 링크는 지워진다.
- **외부 주소 금지.** 이미지·배경은 CSS 그라데이션, 인라인 svg, 또는 \`url("data:image/svg+xml,...")\`만. data URI 안의 \`<\` \`>\` \`#\` \`"\`는 각각 \`%3C\` \`%3E\` \`%23\` \`'\`로 바꿔 쓴다. img의 src도 data:image만.
- CSS의 \`@import\` \`@font-face\` \`@media\` \`@keyframes\`는 지워진다. 글꼴은 fonts 칸으로만 부른다.
- \`position: fixed\`는 absolute로 바뀐다. 선택자는 자동으로 \`.pe-root\` 안쪽으로 묶인다. 페이지 자체를 꾸미려면 \`.pe-root\` 선택자를 쓴다.
- 결과는 **정지 이미지**로 저장된다. 애니메이션·hover는 의미 없다.
- 쓸 수 있는 것: flex, grid, clip-path(각진 패널), 그라데이션, box-shadow, text-shadow, ::before/::after, 테두리, 반투명, mix-blend-mode, filter.

### 디자인 요령

- **지문(.pe-narr) 글자 크기는 번역(.pe-trans)과 같게.** 지문이 대사보다 커 보이면 안 된다. (사용자 취향)
- 기본은 대사 = 진한 색, 지문 = 회색 계열. 배경과 글자 대비를 충분히.
- 비율을 정하면 \`.pe-root\`의 높이가 고정된다. 틀을 \`height:100%; display:flex; flex-direction:column\`으로 만들고 본문 칸에 \`flex:1; overflow:hidden\`을 주면 장식이 위아래에 붙고 본문이 가운데를 채운다. 글이 길면 문단 단위로 다음 장으로 넘어간다.
- 글이 아주 짧을 때와 길 때 모두 어색하지 않게.
- 한글이 나오므로 한글 글꼴을 꼭 포함하고, 장식용 영문 글꼴(예: Orbitron, Space Mono, Silkscreen, Bebas Neue, Cormorant Garamond)은 라벨·제목에만 쓴다. font-family에는 항상 한글 글꼴을 뒤에 이어 쓴다.
- 이름표, 대사, 번역의 위계를 장식으로 표현해도 좋다 (예: .pe-name을 작은 라벨 상자로, .pe-sep을 숨기기).

### 글꼴 키 (fonts 칸과 CSS font-family 이름)

| 키 | 이름 | CSS font-family |
| --- | --- | --- |
${fontRows}

이 밖에 Google Fonts에 있는 글꼴은 이름을 그대로 적으면 된다 (예: \`"Orbitron"\`, CSS에서는 \`'Orbitron'\`). 이름만 적으면 보통 굵기만 불러오므로, 굵은 제목이 필요하면 \`"Inter Tight:wght@400;800"\`처럼 굵기를 붙인다.

---

## 3. 간단 테마 (색·글꼴·구성만)

디자인 틀 없이 기본 꾸미기 옵션만 정하는 코드. design 없이 아래 칸만 쓴다.

\`\`\`
{ "name": "...", "layout": "basic", "narrFont": "pretendard", "dialFont": "pretendard", "size": "m",
  "bg": "#ffffff", "narr": "#8a8a8f", "dial": "#1b1b1d", "italic": false, "translation": "below", "ratio": "auto",
  "nameBold": true, "sepText": "|", "dialQuote": "none", "transParen": true, "transStyle": "dial",
  "fontPx": 15, "lineHeight": 1.9, "letterSpacing": 0, "scaleX": 100, "paraGap": 15, "padding": 44,
  "style": { "box": "border:1px solid #ddd;border-radius:12px", "name": "letter-spacing:.06em" } }
\`\`\`

- 텍스트 수치 (선택): fontPx 글씨 크기 11~24, lineHeight 줄 간격 1.2~2.6, letterSpacing 자간 -1.5~4(px), scaleX 장평 80~120(%), paraGap 문단 간격 0~40(px), padding 여백 12~90(px)
- 사용자는 팝업에서 이름 굵게, 기호, 따옴표, 번역 괄호·모양, 글씨 크기·줄 간격·자간·장평·문단 간격을 따로 바꿀 수 있다 (디자인 테마에서는 .pe-content에 덮어씀). 디자인 테마는 이 선택과 어울리게 만든다.
- size: ${Object.keys(SIZES).map((k) => `\`${k}\``).join(' / ')} (작게 / 보통 / 크게)
- layout:

| 키 | 이름 | 모양 |
| --- | --- | --- |
${layoutRows}

- style 칸 (선택): box, turn, narr, dial, name, sep, trans에 CSS 선언을 덧붙임. 색·테두리·여백·그림자·자간 정도만 허용.

---

## 4. 짧은 예시 (형식 참고용)

\`\`\`
발췌기테마{"name":"원고지","ratio":"4:5","design":{"width":640,"fonts":["gowunbatang","Cormorant Garamond"],"fields":{"title":"第三章"},"html":"<div class='page'><header><span class='t'>{{title}}</span><span class='p'>{{page}} / {{pages}}</span></header><main>{{content}}</main><footer>{{date}}</footer></div>","css":".pe-root{background:#f6f1e7;color:#2b2620;font-family:'Gowun Batang',serif}.page{height:100%;display:flex;flex-direction:column;padding:48px 52px;border:1px solid #d9cfbd;outline:6px solid #f6f1e7;outline-offset:-14px}header{display:flex;justify-content:space-between;font-family:'Cormorant Garamond','Gowun Batang',serif;letter-spacing:.2em;color:#9c8f7a;font-size:13px;margin-bottom:28px}main{flex:1;overflow:hidden}footer{text-align:center;font-size:11px;color:#b3a790;letter-spacing:.3em}.pe-narr{color:#7d7366}.pe-name{color:#7a3b2a}.pe-sep{display:none}.pe-name::after{content:'  '}"}}
\`\`\`

${current ? `## 5. 지금 쓰고 있는 설정 (참고)\n\n\`\`\`\n${current}\n\`\`\`\n` : ''}`;
}

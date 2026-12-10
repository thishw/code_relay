// Muse Code Relay — client. All pool state lives on the server (/api/*);
// only the language choice and the pagination seed live in the browser.
const I18N = {
  ko: { tagline: '커뮤니티 풀 · 공식 Muse 제품이 아닙니다', heroTitle: 'Muse 초대 코드를 랜덤으로 받으세요', heroSub: '가입 후 48시간 안에 설정 → 초대 코드 사용에서 코드를 입력하면, 당신과 코드 주인 모두 10억 Muse 토큰을 받습니다.', statOpen: '열린 코드', statUses: '남은 사용', statShared: '공유된 코드', statJoins: '가입 확인', drawBtn: '랜덤 코드 받기', copyBtn: '코드 복사', joinBtn: 'muse.ai/join 열기', confirmBtn: '이 코드 사용 완료', newCodeBtn: '새 코드 받기', reportBtn: '이 코드 소진됐어요', drawNote: '코드를 받은 뒤 실제로 사용했는지는 이 풀에서 알 수 없습니다. 코드가 안 되면 다른 코드를 받으세요.', addTitle: '내 코드 남기기', addSub: '새 코드는 30회 남았습니다. 이미 일부 사용했다면 Muse에 표시되는 남은 횟수를 입력하세요.', codeLabel: '초대 코드 (6자)', usesLabel: '남은 횟수', addBtn: '내 코드를 풀에 추가', checkLabel: '내 코드 상태 확인', checkBtn: '확인', poolTitle: '풀에 있는 코드', searchPh: '코드 검색…', sortRandom: '랜덤', sortUses: '남은 횟수 많은 순', sortNewest: '최신순', loadMore: '더보기 +10', poolEnd: '풀이 여기까지입니다.', faqTitle: '자주 묻는 질문', footer: '커뮤니티 풀입니다. 공식 Muse 제품이 아닙니다. 추가한 코드는 공개됩니다. 보상과 기한은 Muse 정책을 따릅니다.',
    usesLeft: (n) => `남은 사용 ${n}회`, reported: '신고됨', emptyPool: '풀이 비어 있습니다. 첫 코드를 남겨 릴레이를 시작하세요.', copied: '코드를 복사했습니다.', added: '코드를 풀에 추가했습니다.', confirmed: '사용을 확인했습니다. 남은 횟수가 1 줄었습니다.', exhaustedNow: '이 코드가 소진되어 풀에서 제외됐습니다. 새 코드를 받아보세요.', reported1: '소진 신고를 접수했습니다. 이 코드는 이제 뽑기 후순위가 됩니다.', reported2: '신고가 2회 누적되어 풀에서 제외됐습니다.', confirmReport: '이 코드를 소진 처리할까요?', confirmUse: '정말 이 코드를 사용했나요? 남은 횟수가 1 줄어듭니다.', invalidCode: '코드는 영문·숫자 6자여야 합니다.', codeOpen: (n) => `이 코드는 열려 있습니다. 남은 사용 ${n}회.`, codeExhausted: '이 코드는 소진됐습니다.', codeNotFound: '풀에 없는 코드입니다.', serverError: '서버 오류가 발생했습니다. 다시 시도해 주세요.', noCode: '받을 수 있는 코드가 없습니다.',
    slides: [
      { title: '랜덤 코드 받기', body: '풀에서 코드 하나를 무작위로 받으세요. 복사 한 번이면 됩니다.', cta: '랜덤 코드 받기' },
      { title: '48시간 안에 등록', body: 'muse.ai/join에서 가입한 뒤 설정 → 초대 코드 사용에서 코드를 입력하세요.', cta: 'muse.ai/join 열기' },
      { title: '내 코드 남기기', body: '가입이 끝나면 내 초대 코드도 풀에 남겨 다음 사람을 이어 주세요.', cta: '내 코드 남기기' },
    ],
    faq: [
      ['보상은 무엇인가요?', '가입 후 48시간 안에 코드를 사용하면 당신과 코드 주인 모두 10억 Muse 토큰을 받습니다.'],
      ['코드는 어디에 입력하나요?', 'muse.ai/join에서 가입한 뒤 Muse 설정 → 초대 코드 사용에서 입력합니다.'],
      ['코드는 몇 자리인가요?', '6자 영문·숫자 코드입니다. 대소문자를 구분하지 않습니다.'],
      ['코드가 안 되면 어떻게 하나요?', '소진 신고를 눌러 알려 주고 새 코드를 받으세요. 신고 1회는 후순위, 2회는 풀에서 제외됩니다.'],
      ['내 코드를 남기면 어떻게 되나요?', '풀에 공개되며, 누군가 사용을 확인하면 남은 횟수가 1씩 줄어듭니다. 0이 되면 풀에서 빠집니다.'],
    ] },
  en: { tagline: 'Community pool · not an official Muse product', heroTitle: 'Get a Muse invite code, at random', heroSub: 'Redeem a code in Settings → Redeem invite code within 48 hours of joining and both you and the code owner get 1 billion Muse tokens.', statOpen: 'Open codes', statUses: 'Uses left', statShared: 'Codes shared', statJoins: 'Confirmed joins', drawBtn: 'Draw a random code', copyBtn: 'Copy code', joinBtn: 'Open muse.ai/join', confirmBtn: 'I redeemed this code', newCodeBtn: 'Get a new code', reportBtn: 'This code is exhausted', drawNote: 'After a code is taken, this pool cannot tell whether it was actually used. If a code does not work, take another.', addTitle: 'Leave your code', addSub: 'A new code has 30 uses left. If some are already used, enter what Muse still shows.', codeLabel: 'Invite code (6 characters)', usesLabel: 'Uses left', addBtn: 'Add my code to the pool', checkLabel: "Check my code's status", checkBtn: 'Check', poolTitle: 'In the pool', searchPh: 'Search codes…', sortRandom: 'Random', sortUses: 'Most uses left', sortNewest: 'Newest', loadMore: 'Load more +10', poolEnd: "That's the whole pool.", faqTitle: 'Frequently asked questions', footer: 'A community pool, not an official Muse product. Codes you add are public. Rewards and the deadline follow Muse.',
    usesLeft: (n) => `${n} uses left`, reported: 'Reported', emptyPool: 'The pool is empty. Leave the first code to start the relay.', copied: 'Code copied.', added: 'Code added to the pool.', confirmed: 'Confirmed. Remaining uses decreased by 1.', exhaustedNow: 'This code is exhausted and left the pool. Get a new code.', reported1: 'Report received. This code is now deprioritised in draws.', reported2: 'Two reports: this code was removed from the pool.', confirmReport: 'Mark this code as exhausted?', confirmUse: 'Did you really redeem this code? Remaining uses will decrease by 1.', invalidCode: 'Code must be 6 alphanumeric characters.', codeOpen: (n) => `This code is open. ${n} uses left.`, codeExhausted: 'This code is exhausted.', codeNotFound: 'This code is not in the pool.', serverError: 'Server error. Please try again.', noCode: 'No code is available to draw.',
    slides: [
      { title: 'Draw a random code', body: 'Get one random code from the pool. One copy is all it takes.', cta: 'Draw a random code' },
      { title: 'Redeem within 48 hours', body: 'Join at muse.ai/join, then enter the code in Settings → Redeem invite code.', cta: 'Open muse.ai/join' },
      { title: 'Leave your code', body: 'Once you are in, leave your own invite code so the next person can join.', cta: 'Leave your code' },
    ],
    faq: [
      ['What is the reward?', 'If you redeem a code within 48 hours of joining, you and the code owner both get 1 billion Muse tokens.'],
      ['Where do I enter the code?', 'Join at muse.ai/join, then enter it in Muse Settings → Redeem invite code.'],
      ['How long is a code?', 'A 6-character alphanumeric code. It is not case-sensitive.'],
      ['What if a code does not work?', 'Report it as exhausted and draw a new one. One report deprioritises it; two remove it from the pool.'],
      ['What happens when I leave my code?', 'It becomes public in the pool. Each confirmed redemption decreases its remaining uses by 1. At 0 it leaves the pool.'],
    ] },
  es: { tagline: 'Fondo comunitario · no es un producto oficial de Muse', heroTitle: 'Obtén un código de invitación de Muse, al azar', heroSub: 'Canjea un código en Ajustes → Canjear código de invitación dentro de las 48 horas posteriores a unirte y tanto tú como el dueño del código recibiréis mil millones de tokens de Muse.', statOpen: 'Códigos abiertos', statUses: 'Usos restantes', statShared: 'Códigos compartidos', statJoins: 'Uniones confirmadas', drawBtn: 'Obtener un código al azar', copyBtn: 'Copiar código', joinBtn: 'Abrir muse.ai/join', confirmBtn: 'Canjeé este código', newCodeBtn: 'Obtener un código nuevo', reportBtn: 'Este código está agotado', drawNote: 'Después de tomar un código, este fondo no puede saber si realmente se usó. Si un código no funciona, toma otro.', addTitle: 'Deja tu código', addSub: 'Un código nuevo tiene 30 usos restantes. Si ya se usaron algunos, introduce los que Muse aún muestra.', codeLabel: 'Código de invitación (6 caracteres)', usesLabel: 'Usos restantes', addBtn: 'Añadir mi código al fondo', checkLabel: 'Comprobar el estado de mi código', checkBtn: 'Comprobar', poolTitle: 'En el fondo', searchPh: 'Buscar códigos…', sortRandom: 'Aleatorio', sortUses: 'Más usos restantes', sortNewest: 'Más recientes', loadMore: 'Ver más +10', poolEnd: 'Eso es todo el fondo.', faqTitle: 'Preguntas frecuentes', footer: 'Un fondo comunitario, no un producto oficial de Muse. Los códigos que añades son públicos. Las recompensas y el plazo siguen las normas de Muse.',
    usesLeft: (n) => `${n} usos restantes`, reported: 'Reportado', emptyPool: 'El fondo está vacío. Deja el primer código para iniciar el relevo.', copied: 'Código copiado.', added: 'Código añadido al fondo.', confirmed: 'Confirmado. Los usos restantes disminuyeron en 1.', exhaustedNow: 'Este código está agotado y salió del fondo. Obtén un código nuevo.', reported1: 'Reporte recibido. Este código ahora tiene menor prioridad en los sorteos.', reported2: 'Dos reportes: este código fue eliminado del fondo.', confirmReport: '¿Marcar este código como agotado?', confirmUse: '¿Realmente canjeaste este código? Los usos restantes disminuirán en 1.', invalidCode: 'El código debe tener 6 caracteres alfanuméricos.', codeOpen: (n) => `Este código está abierto. ${n} usos restantes.`, codeExhausted: 'Este código está agotado.', codeNotFound: 'Este código no está en el fondo.', serverError: 'Error del servidor. Inténtalo de nuevo.', noCode: 'No hay ningún código disponible.',
    slides: [
      { title: 'Obtén un código al azar', body: 'Recibe un código aleatorio del fondo. Basta con copiarlo.', cta: 'Obtener un código al azar' },
      { title: 'Canjéalo en 48 horas', body: 'Únete en muse.ai/join y luego introduce el código en Ajustes → Canjear código de invitación.', cta: 'Abrir muse.ai/join' },
      { title: 'Deja tu código', body: 'Una vez dentro, deja tu propio código de invitación para que la siguiente persona pueda unirse.', cta: 'Deja tu código' },
    ],
    faq: [
      ['¿Cuál es la recompensa?', 'Si canjeas un código dentro de las 48 horas posteriores a unirte, tú y el dueño del código recibiréis mil millones de tokens de Muse.'],
      ['¿Dónde introduzco el código?', 'Únete en muse.ai/join y luego introdúcelo en Ajustes de Muse → Canjear código de invitación.'],
      ['¿Cuántos caracteres tiene un código?', 'Un código alfanumérico de 6 caracteres. No distingue entre mayúsculas y minúsculas.'],
      ['¿Qué hago si un código no funciona?', 'Repórtalo como agotado y obtén uno nuevo. Un reporte le baja la prioridad; dos lo eliminan del fondo.'],
      ['¿Qué pasa cuando dejo mi código?', 'Se vuelve público en el fondo. Cada canje confirmado reduce sus usos restantes en 1. Al llegar a 0, sale del fondo.'],
    ] },
  zh: { tagline: '社区代码池 · 非 Muse 官方产品', heroTitle: '随机领取一个 Muse 邀请码', heroSub: '在加入后 48 小时内，于“设置 → 兑换邀请码”输入邀请码，你和码主都可获得 10 亿 Muse 代币。', statOpen: '可用代码', statUses: '剩余次数', statShared: '已分享代码', statJoins: '已确认加入', drawBtn: '随机领取代码', copyBtn: '复制代码', joinBtn: '打开 muse.ai/join', confirmBtn: '我已使用此代码', newCodeBtn: '领取新代码', reportBtn: '此代码已用完', drawNote: '领取代码后，本代码池无法确认它是否真的被使用。如代码无效，请再领一个。', addTitle: '留下你的代码', addSub: '新代码剩余 30 次。如已用掉部分次数，请输入 Muse 显示的剩余次数。', codeLabel: '邀请码（6 个字符）', usesLabel: '剩余次数', addBtn: '把我的代码加入代码池', checkLabel: '查询我的代码状态', checkBtn: '查询', poolTitle: '代码池', searchPh: '搜索代码…', sortRandom: '随机', sortUses: '剩余次数最多', sortNewest: '最新', loadMore: '加载更多 +10', poolEnd: '代码池就这么多了。', faqTitle: '常见问题', footer: '社区代码池，非 Muse 官方产品。你添加的代码是公开的。奖励与期限以 Muse 规定为准。',
    usesLeft: (n) => `剩余 ${n} 次`, reported: '已被举报', emptyPool: '代码池是空的。留下第一个代码，开始接力吧。', copied: '已复制代码。', added: '已把代码加入代码池。', confirmed: '已确认，使用次数减 1。', exhaustedNow: '此代码已用完并退出代码池，请领取新代码。', reported1: '已收到举报，此代码在抽取中降级。', reported2: '累计举报 2 次，此代码已移出代码池。', confirmReport: '要把此代码标记为已用完吗？', confirmUse: '你真的已使用此代码吗？剩余次数将减 1。', invalidCode: '代码须为 6 位字母或数字。', codeOpen: (n) => `此代码可用，剩余 ${n} 次。`, codeExhausted: '此代码已用完。', codeNotFound: '代码池中没有这个代码。', serverError: '服务器出错，请重试。', noCode: '暂无可领取的代码。',
    slides: [
      { title: '随机领取代码', body: '从代码池随机领取一个代码，复制即可。', cta: '随机领取代码' },
      { title: '48 小时内兑换', body: '在 muse.ai/join 注册后，于“设置 → 兑换邀请码”输入代码。', cta: '打开 muse.ai/join' },
      { title: '留下你的代码', body: '加入后，把自己的邀请码也留下，让下一个人继续接力。', cta: '留下你的代码' },
    ],
    faq: [
      ['奖励是什么？', '加入后 48 小时内兑换代码，你和码主都可获得 10 亿 Muse 代币。'],
      ['在哪里输入代码？', '在 muse.ai/join 注册后，于 Muse“设置 → 兑换邀请码”输入。'],
      ['代码有几位？', '6 位字母数字代码，不区分大小写。'],
      ['代码无效怎么办？', '点击举报为已用完，再领一个。举报 1 次降级，2 次移出代码池。'],
      ['留下我的代码会怎样？', '它会公开在代码池中，每次确认使用后剩余次数减 1，到 0 时退出代码池。'],
    ] },
  ja: { tagline: 'コミュニティプール · Muse公式製品ではありません', heroTitle: 'Muse招待コードをランダムで受け取る', heroSub: '参加から48時間以内に「設定 → 招待コードを使う」でコードを入力すると、あなたとコードの持ち主の両方が10億Museトークンを受け取れます。', statOpen: '有効なコード', statUses: '残り回数', statShared: '共有されたコード', statJoins: '参加の確認', drawBtn: 'ランダムでコードを受け取る', copyBtn: 'コードをコピー', joinBtn: 'muse.ai/joinを開く', confirmBtn: 'このコードを使いました', newCodeBtn: '新しいコードを受け取る', reportBtn: 'このコードは使い切れています', drawNote: 'コードを受け取った後、実際に使われたかどうかはこのプールでは分かりません。使えない場合は別のコードを受け取ってください。', addTitle: '自分のコードを残す', addSub: '新しいコードは残り30回です。すでに一部使っている場合は、Museに表示される残り回数を入力してください。', codeLabel: '招待コード（6文字）', usesLabel: '残り回数', addBtn: '自分のコードをプールに追加', checkLabel: '自分のコードの状態を確認', checkBtn: '確認', poolTitle: 'プール内のコード', searchPh: 'コードを検索…', sortRandom: 'ランダム', sortUses: '残り回数が多い順', sortNewest: '新しい順', loadMore: 'もっと見る +10', poolEnd: 'プールは以上です。', faqTitle: 'よくある質問', footer: 'コミュニティプールであり、Muse公式製品ではありません。追加したコードは公開されます。報酬と期限はMuseの規定に従います。',
    usesLeft: (n) => `残り${n}回`, reported: '報告済み', emptyPool: 'プールは空です。最初のコードを残してリレーを始めましょう。', copied: 'コードをコピーしました。', added: 'コードをプールに追加しました。', confirmed: '確認しました。残り回数が1減りました。', exhaustedNow: 'このコードは使い切れてプールから外れました。新しいコードを受け取ってください。', reported1: '報告を受け付けました。このコードは抽選で後回しになります。', reported2: '報告が2回たまったため、プールから外れました。', confirmReport: 'このコードを使い切れたものとして報告しますか？', confirmUse: '本当にこのコードを使いましたか？残り回数が1減ります。', invalidCode: 'コードは英数字6文字である必要があります。', codeOpen: (n) => `このコードは有効です。残り${n}回。`, codeExhausted: 'このコードは使い切れています。', codeNotFound: 'このコードはプールにありません。', serverError: 'サーバーエラーが発生しました。もう一度お試しください。', noCode: '受け取れるコードがありません。',
    slides: [
      { title: 'ランダムでコードを受け取る', body: 'プールからコードを1つランダムで受け取ります。コピーするだけです。', cta: 'ランダムでコードを受け取る' },
      { title: '48時間以内に登録', body: 'muse.ai/joinで参加し、「設定 → 招待コードを使う」でコードを入力します。', cta: 'muse.ai/joinを開く' },
      { title: '自分のコードを残す', body: '参加できたら、自分の招待コードもプールに残して次の人へつなげましょう。', cta: '自分のコードを残す' },
    ],
    faq: [
      ['報酬は何ですか？', '参加から48時間以内にコードを使うと、あなたとコードの持ち主の両方が10億Museトークンを受け取れます。'],
      ['コードはどこに入力しますか？', 'muse.ai/joinで参加した後、Museの「設定 → 招待コードを使う」で入力します。'],
      ['コードは何文字ですか？', '英数字6文字のコードです。大文字・小文字は区別されません。'],
      ['コードが使えない場合は？', '使い切れたと報告して新しいコードを受け取ってください。報告1回で後回し、2回でプールから外れます。'],
      ['自分のコードを残すとどうなりますか？', 'プールで公開されます。使われたことが確認されるたびに残り回数が1減り、0になるとプールから外れます。'],
    ] },
};
const LANGS = [['ko', '한국어'], ['en', 'EN'], ['zh', '中文'], ['ja', '日本語'], ['es', 'ES']];
let lang = 'ko';
let t = I18N.ko;
let current = null; // drawn code object
let poolOffset = 0;
let poolTotal = 0;
let poolSeed = sessionStorage.getItem('relay-seed') || (Math.random().toString(36).slice(2) + Date.now().toString(36));
sessionStorage.setItem('relay-seed', poolSeed);
let searchTimer = null;
let slideIdx = 0;
let slideTimer = null;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function detectLang() {
  const url = new URLSearchParams(location.search).get('lang');
  if (url && I18N[url]) return url;
  const stored = localStorage.getItem('relay-lang');
  if (stored && I18N[stored]) return stored;
  const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return I18N[nav] ? nav : 'en';
}
// Analytics: push a UI event to the GTM dataLayer. Harmless without GTM.
// Never put invite codes or other user input in the params.
function track(event, params) {
  (window.dataLayer = window.dataLayer || []).push(Object.assign({ event }, params || {}));
}
function setLang(l) {
  lang = l; t = I18N[l];
  localStorage.setItem('relay-lang', l);
  document.documentElement.lang = l;
  document.querySelectorAll('[data-i18n]').forEach((el) => { const k = el.dataset.i18n; if (t[k]) el.textContent = t[k]; });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { const k = el.dataset.i18nPh; if (t[k]) el.placeholder = t[k]; });
  document.querySelectorAll('#langs button').forEach((b) => b.classList.toggle('active', b.dataset.lang === l));
  renderCarousel(); renderFaq(); updateDrawnBox();
  loadPool(true);
}
function toast(msg) {
  const el = $('toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; }, 3200);
}
async function api(path, opts) {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...(opts || {}) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || t.serverError);
  return data;
}

// ---- carousel (inline SVG character, no image files) ----
// Jolly-inspired character: cream furry blob, rosy cheeks, blue 'M' on chest.
// Original SVG drawn for this page — inspired by, not a copy of, official artwork.
function characterSVG(pose) {
  const prop = pose === 0
    ? '<g><rect x="118" y="118" width="52" height="34" rx="8" fill="#fff" stroke="#3182f6" stroke-width="3"/><text x="144" y="141" text-anchor="middle" font-size="14" font-weight="800" fill="#3182f6" font-family="sans-serif">CODE</text></g>'
    : pose === 1
    ? '<g><rect x="122" y="104" width="40" height="62" rx="8" fill="#191f28"/><rect x="127" y="110" width="30" height="44" rx="4" fill="#e8f3ff"/><text x="142" y="134" text-anchor="middle" font-size="16" font-weight="800" fill="#3182f6" font-family="sans-serif">M</text></g>'
    : '<g><circle cx="152" cy="118" r="16" fill="#ffd666" stroke="#f0a500" stroke-width="2"/><text x="152" y="123" text-anchor="middle" font-size="13" font-weight="800" fill="#7a5200" font-family="sans-serif">1B</text></g>';
  const arm = pose === 2 ? '<path d="M138 118 Q158 108 162 92" stroke="#f3e3c2" stroke-width="12" fill="none" stroke-linecap="round"/>' : '<path d="M138 118 Q152 132 148 148" stroke="#f3e3c2" stroke-width="12" fill="none" stroke-linecap="round"/>';
  return `<svg viewBox="0 0 200 200" role="img" aria-label="Jolly-inspired Muse character"><circle cx="100" cy="100" r="88" fill="#e8f3ff"/><path d="M62 118 Q48 96 62 74" stroke="#f3e3c2" stroke-width="12" fill="none" stroke-linecap="round"/>${arm}<ellipse cx="100" cy="104" rx="52" ry="56" fill="#f7ead0"/><ellipse cx="100" cy="104" rx="52" ry="56" fill="none" stroke="#ecd9ae" stroke-width="2" stroke-dasharray="3 5"/><circle cx="82" cy="92" r="7" fill="#191f28"/><circle cx="118" cy="92" r="7" fill="#191f28"/><circle cx="84" cy="90" r="2.5" fill="#fff"/><circle cx="120" cy="90" r="2.5" fill="#fff"/><circle cx="70" cy="106" r="7" fill="#ffb3b3" opacity="0.8"/><circle cx="130" cy="106" r="7" fill="#ffb3b3" opacity="0.8"/><path d="M88 108 Q100 120 112 108" stroke="#191f28" stroke-width="4" fill="none" stroke-linecap="round"/><text x="100" y="152" text-anchor="middle" font-size="34" font-weight="800" fill="#3182f6" font-family="sans-serif">M</text>${prop}<circle cx="150" cy="52" r="10" fill="#ffd666"/><circle cx="52" cy="52" r="6" fill="#7ee2a8"/></svg>`;
}
const CHARACTER_SVG = characterSVG(0);
function renderCarousel() {
  const slides = $('slides');
  slides.innerHTML = t.slides.map((s, i) => `<div class="slide" role="group" aria-roledescription="slide" aria-label="${i + 1} / 3">${characterSVG(i)}<p class="slide-title">${esc(s.title)}</p><p>${esc(s.body)}</p><button class="btn car-cta" data-cta="${i}">${esc(s.cta)}</button></div>`).join('');
  $('dots').innerHTML = t.slides.map((_, i) => `<button data-dot="${i}" aria-label="Slide ${i + 1}"></button>`).join('');
  slides.querySelectorAll('[data-cta]').forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.cta;
    if (i === 0) { $('drawCard').scrollIntoView({ behavior: 'smooth' }); drawCode(); }
    if (i === 1) { track('join_click', { location: 'carousel' }); window.open('https://muse.ai/join', '_blank', 'noopener'); }
    if (i === 2) $('addCard').scrollIntoView({ behavior: 'smooth' });
  }));
  slides.querySelectorAll('[data-dot]').forEach((b) => b.addEventListener('click', () => goSlide(+b.dataset.dot)));
  goSlide(slideIdx);
}
function goSlide(i) {
  slideIdx = (i + t.slides.length) % t.slides.length;
  $('slides').style.transform = `translateX(-${slideIdx * 100}%)`;
  document.querySelectorAll('#dots button').forEach((b, j) => b.classList.toggle('active', j === slideIdx));
  clearInterval(slideTimer);
  slideTimer = setInterval(() => goSlide(slideIdx + 1), 5000);
}
function renderFaq() {
  $('faqList').innerHTML = t.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
}

// ---- stats / pool ----
async function loadStats() {
  try {
    const s = await api('/api/stats');
    $('stOpen').textContent = s.openCodes; $('stUses').textContent = s.remainingUses;
    $('stShared').textContent = s.sharedCodes; $('stJoins').textContent = s.confirmedJoins;
  } catch (e) { /* stats are best-effort */ }
}
function poolRow(c) {
  return `<div class="pool-item"><div><code>${esc(c.code)}</code>${c.deprioritised ? ` <span class="badge">${esc(t.reported)}</span>` : ''}<div class="meta">${esc(t.usesLeft(c.usesLeft))} · ${new Date(c.createdAt).toLocaleDateString(lang)}</div></div><button class="report-btn" data-report="${c.id}">${esc(t.reportBtn)}</button></div>`;
}
async function loadPool(reset) {
  if (reset) { poolOffset = 0; $('poolList').innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>'; }
  const q = $('poolSearch').value.trim();
  const sort = $('poolSort').value;
  try {
    const d = await api(`/api/pool?offset=${poolOffset}&limit=10&q=${encodeURIComponent(q)}&sort=${sort}&seed=${poolSeed}`);
    poolTotal = d.total;
    $('poolTotal').textContent = `${d.total} · ${t.statUses}`;
    if (reset) $('poolList').innerHTML = '';
    if (!d.codes.length && reset) $('poolList').innerHTML = `<p class="muted">${esc(t.emptyPool)}</p>`;
    d.codes.forEach((c) => $('poolList').insertAdjacentHTML('beforeend', poolRow(c)));
    poolOffset += d.codes.length;
    $('loadMoreBtn').style.display = d.hasMore ? '' : 'none';
    $('poolEnd').hidden = d.hasMore;
    bindReportButtons();
  } catch (e) { $('poolList').innerHTML = `<p class="muted">${esc(t.serverError)}</p>`; }
}
function bindReportButtons() {
  document.querySelectorAll('[data-report]').forEach((b) => b.addEventListener('click', async () => {
    if (!confirm(t.confirmReport)) return;
    try {
      const d = await api('/api/report-exhausted', { method: 'POST', body: JSON.stringify({ id: b.dataset.report }) });
      track('code_report', { location: 'pool', exhausted: !!d.exhausted });
      toast(d.exhausted ? t.reported2 : t.reported1);
      loadStats(); loadPool(true);
    } catch (e) { toast(e.message); }
  }));
}

// ---- draw flow ----
function updateDrawnBox() {
  $('drawnBox').hidden = !current;
  if (!current) return;
  $('drawnCode').textContent = current.code;
  $('drawnUses').textContent = t.usesLeft(current.usesLeft);
  $('drawnWarn').innerHTML = current.deprioritised ? `<span class="warn-badge">${esc(t.reported)}</span>` : '';
}
async function drawCode(excludeId) {
  try {
    const d = await api('/api/draw', { method: 'POST', body: JSON.stringify({ excludeId: excludeId || (current && current.id) || null }) });
    if (!d.code) { track('code_draw', { result: 'empty' }); toast(t.noCode); return; }
    track('code_draw', { result: 'ok' });
    current = d.code; updateDrawnBox();
    $('drawnBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (e) { toast(e.message); }
}
async function refreshStatsAndPool() { await loadStats(); await loadPool(true); }

// ---- events ----
$('drawBtn').addEventListener('click', () => drawCode());
$('newCodeBtn').addEventListener('click', () => drawCode(current && current.id));
$('copyBtn').addEventListener('click', async () => {
  if (!current) return;
  track('code_copy');
  try { await navigator.clipboard.writeText(current.code); toast(t.copied); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = current.code; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast(t.copied); }
});
$('joinBtn').addEventListener('click', () => { track('join_click', { location: 'drawn_box' }); window.open('https://muse.ai/join', '_blank', 'noopener'); });
$('confirmBtn').addEventListener('click', async () => {
  if (!current || !confirm(t.confirmUse)) return;
  try {
    const d = await api('/api/confirm-used', { method: 'POST', body: JSON.stringify({ id: current.id }) });
    track('code_confirm', { exhausted: !!d.exhausted });
    toast(d.exhausted ? t.exhaustedNow : t.confirmed);
    if (d.exhausted) { current = null; updateDrawnBox(); } else { current = d.code; updateDrawnBox(); }
    refreshStatsAndPool();
  } catch (e) { toast(e.message); }
});
$('reportBtn').addEventListener('click', async () => {
  if (!current || !confirm(t.confirmReport)) return;
  try {
    const d = await api('/api/report-exhausted', { method: 'POST', body: JSON.stringify({ id: current.id }) });
    track('code_report', { location: 'drawn_box', exhausted: !!d.exhausted });
    toast(d.exhausted ? t.reported2 : t.reported1);
    if (d.exhausted) { current = null; updateDrawnBox(); } else { current = d.code; updateDrawnBox(); }
    refreshStatsAndPool();
  } catch (e) { toast(e.message); }
});
$('addForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = $('newCode').value.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) { toast(t.invalidCode); return; }
  try {
    const d = await api('/api/codes', { method: 'POST', body: JSON.stringify({ code, usesLeft: +$('newUses').value || 30 }) });
    track('code_add', { restored: !!d.restored });
    toast(t.added); $('newCode').value = '';
    refreshStatsAndPool();
  } catch (err) { toast(err.message); }
});
$('checkBtn').addEventListener('click', async () => {
  const code = $('checkCode').value.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) { $('checkResult').textContent = t.invalidCode; return; }
  try {
    const d = await api('/api/codes/' + code);
    $('checkResult').textContent = !d.found ? t.codeNotFound : (d.exhausted ? t.codeExhausted : t.codeOpen(d.code.usesLeft));
  } catch (e) { $('checkResult').textContent = t.serverError; }
});
$('loadMoreBtn').addEventListener('click', () => loadPool(false));
$('poolSearch').addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => loadPool(true), 300); });
$('poolSort').addEventListener('change', () => loadPool(true));
$('carPrev').addEventListener('click', () => goSlide(slideIdx - 1));
$('carNext').addEventListener('click', () => goSlide(slideIdx + 1));
// swipe
let touchX = null;
$('carousel').addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
$('carousel').addEventListener('touchend', (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) goSlide(slideIdx + (dx < 0 ? 1 : -1));
  touchX = null;
}, { passive: true });

// ---- init ----
$('langs').innerHTML = LANGS.map(([l, label]) => `<button data-lang="${l}">${label}</button>`).join('');
document.querySelectorAll('#langs button').forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang); track('language_change', { language: b.dataset.lang }); }));
setLang(detectLang());
loadStats();

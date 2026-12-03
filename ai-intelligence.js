/* REVOCO AI 業務戰情中心 — 第一階段原型（示範資料）
   所有資料都經過 DATA 這一層取得；第二階段只要把 DemoSource 換成 SupabaseSource（唯讀），畫面不用改。 */
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const monday = s => { const d = parse(s); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return ymd(d); };
const TODAY = ymd(new Date());
const THIS_WEEK = monday(TODAY);
const md = s => s ? `${Number(s.slice(5, 7))}/${Number(s.slice(8, 10))}` : '';
const weekText = ws => `${md(ws)}–${md(addDays(ws, 6))}`;
const isoWeekNo = ws => { const d = parse(addDays(ws, 3)); const y = new Date(d.getFullYear(), 0, 4); return 1 + Math.round(((d - y) / 864e5 - 3 + ((y.getDay() + 6) % 7)) / 7); };
const dt = s => { if (!s) return '—'; const d = new Date(String(s).length <= 10 ? s + 'T00:00' : s); return isNaN(d) ? String(s).replace('T', ' ').slice(0, 16) : `${ymd(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };

/* ---------- 十一大模組 ---------- */
const I = {
  decision:'<path d="M4 19V9l8-5 8 5v10"/><path d="M9 19v-5h6v5"/>',
  leads:'<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4M9 11h4M11 9v4"/>',
  sandbox:'<path d="M4 18l5-6 4 3 7-9"/><circle cx="20" cy="6" r="1.5"/>',
  actions:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 12l3 3 5-5M8 3v4M16 3v4"/>',
  training:'<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/>',
  marketing:'<path d="M4 10v4l11 4V6z"/><path d="M15 9a3 3 0 0 1 0 6M7 14l1 5"/>',
  fb:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M14 8h-1.5A1.5 1.5 0 0 0 11 9.5V20M9 12h5"/>',
  seo:'<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L20 20M7.5 10.5l2 2 3.5-4"/>',
  knowledge:'<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',
  esg:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>',
  rival:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>'
};
const MODULES = [
  { id:'01', key:'decision',  name:'每週營運決策', desc:'本週策略、三大優先、營運分析與成果檢討', group:'決策' },
  { id:'03', key:'sandbox',   name:'商機沙盤推演', desc:'客戶決策分析、提案策略、舊客戶挖掘與轉介紹', group:'決策' },
  { id:'02', key:'leads',     name:'業務開發需求', desc:'潛在企業名單、採購需求、聯絡窗口與切入點', group:'開發與行動' },
  { id:'04', key:'actions',   name:'業務行動排程', desc:'每日／每週待辦、聯繫對象、話術與結果', group:'開發與行動' },
  { id:'06', key:'marketing', name:'每週行銷策略', desc:'品牌定位、目標客群、內容策略與成效', group:'行銷' },
  { id:'07', key:'fb',        name:'FB 內容管理', desc:'文章主題、草稿、素材需求與發布排程', group:'行銷' },
  { id:'08', key:'seo',       name:'SEO／GEO 分析', desc:'官網搜尋能見度、AI 推薦曝光、關鍵字與競品', group:'行銷' },
  { id:'05', key:'training',  name:'每日銷售訓練', desc:'顧問式銷售、SPIN、MEDDIC、談判與實戰案例', group:'知識與訓練' },
  { id:'09', key:'knowledge', name:'銷售知識研究', desc:'採購決策、關係銷售、行銷心理學與研究報告', group:'知識與訓練' },
  { id:'10', key:'esg',       name:'ESG 產業情報', desc:'GRS、TC、FSC、OBP 認證與企業採購趨勢', group:'市場情報' },
  { id:'11', key:'rival',     name:'競爭對手監測', desc:'同業服務、價格模式、交付條件與市場變化', group:'市場情報' }
];
const MOD = Object.fromEntries(MODULES.map(m => [m.id, m]));
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

/* ---------- 示範資料（虛構，對應 intel_* 資料表的用途；正式欄位待唯讀檢查後再對應） ---------- */
function DemoSource(){
  const W0 = THIS_WEEK, W = [W0, addDays(W0, -7), addDays(W0, -14), addDays(W0, -21)];
  const sync = {
    [W[0]]: { status:'part', at:`${addDays(W0, 0)}T07:12`, note:'11 個模組中有 8 個已寫入；FB 內容、SEO／GEO、競爭對手監測尚未寫入' },
    [W[1]]: { status:'ok',   at:`${W[1]}T07:05`, note:'11 個模組全部寫入' },
    [W[2]]: { status:'ok',   at:`${W[2]}T07:09`, note:'11 個模組全部寫入' },
    [W[3]]: { status:'fail', at:`${W[3]}T07:00`, note:'排程寫入失敗，只有對話中手動補寫的 3 份報告' },
    [addDays(W0, -28)]: { status:'none', at:null, note:'這週沒有任何資料寫入' }
  };
  const co = ['綠野食品（示範）','曜川科技（示範）','晨光生技（示範）','禾豐建設（示範）','藍潮行銷公關（示範）','青嶼金控（示範）'];
  const R = []; let id = 1;
  const rep = (w, m, title, summary, body, extra = {}) => R.push({ id:'r' + (id++), week:w, module:m, title, summary, body,
    company: extra.company || null, category: extra.category || MOD[m].name, created_at:`${addDays(w, extra.day || 0)}T07:${pad(10 + id % 40)}`,
    updated_at:`${addDays(w, (extra.day || 0) + (extra.upd || 0))}T${pad(8 + id % 10)}:${pad(id % 60)}`, completeness: extra.comp ?? 90, priorities: extra.priorities || null });
  const full = w => w !== W[3];
  W.forEach((w, wi) => {
    const tag = `（第 ${isoWeekNo(w)} 週）`;
    if (full(w)) {
      rep(w, '01', `本週營運決策${tag}`, '把時間集中在 B 類報價追蹤與兩家年節禮盒客戶；行銷維持 2 篇 FB。',
        `一、本週策略\n集中追蹤已報價未回覆的客戶，並推進兩家年節禮盒提案。\n\n二、三大優先事項\n1. 追完 3 張已送出報價，問出決策時程。\n2. 完成${co[0]}年節禮盒第二版提案。\n3. 約${co[1]}採購窗口見面。\n\n三、營運分析\n上週聯絡 12 家、回覆 4 家（33%）。報價轉換卡在「預算未確認」。\n\n四、成果檢討\n上週三大優先完成 2 項；${co[2]}提案延後一週。`,
        { comp: wi === 0 ? 95 : 100, priorities:[['追完 3 張已送出報價','問出決策時程與預算'],[`完成${co[0]}年節禮盒第二版`,'週四前寄出'],[`約${co[1]}採購窗口見面`,'先用 LINE 約時間']] });
      rep(w, '02', `${co[wi % 6]}：股東會紀念品需求`, '去年股東會使用環保袋，今年預算可能提高；建議從 GRS 認證材料切入。',
        `企業：${co[wi % 6]}\n採購需求：股東會紀念品約 3,000 份\n聯絡窗口：行政部採購專員（示範）\n電話：02-0000-0000（示範）\nEmail：purchase@example.com（示範）\n商機切入點：今年 ESG 報告強調減塑\n開發建議：先寄 GRS 環保袋案例 2 則，再約 15 分鐘電話`,
        { company: co[wi % 6], category:'潛在企業名單', comp: 80 });
      rep(w, '02', `${co[(wi + 3) % 6]}：年終員工禮`, '人資部每年 12 月採購，預算約每份 600 元。', `企業：${co[(wi + 3) % 6]}\n採購需求：年終員工禮 250 份\n聯絡窗口：人資部（示範）\n電話：尚無資料\nEmail：尚無資料\n商機切入點：員工福利重視實用性\n開發建議：提供 3 個價位方案`,
        { company: co[(wi + 3) % 6], category:'採購需求', comp: 60 });
      rep(w, '03', `${co[0]}：年節禮盒提案沙盤`, '決策者是行銷經理，採購只比價；提案要先讓行銷經理看見品牌加分。',
        `決策分析：行銷經理決定方向、採購比價、總經理最後簽核。\n提案策略：先給設計方向，再給 2 個價位。\n舊客戶挖掘：去年合作的中秋禮盒滿意度高，可請對方轉介紹子公司。\n優先順序：高`, { company: co[0], category:'提案策略' });
      rep(w, '05', '每日訓練：SPIN 的「暗示性問題」', '用一題問出不處理的代價，比直接推銷更有效。',
        `今天練習：\n情境問題（S）：你們去年股東會紀念品怎麼決定的？\n問題問題（P）：交期上有遇過什麼困擾嗎？\n暗示問題（I）：如果今年又延遲，會影響到什麼？\n需求回報（N）：如果能提前 4 週確認樣品，會不會比較放心？\n\n實戰作業：今天找 1 位客戶問一個暗示性問題，記下對方反應。`, { category:'SPIN' });
      rep(w, '06', '行銷策略：以「減塑紀念品」為本週主題', '目標客群鎖定上市櫃公司 ESG 與行政窗口。', `品牌定位：永續禮贈品顧問\n目標客群：上市櫃 ESG、行政、人資窗口\n內容策略：1 篇案例、1 篇材料知識\n行銷行動：LinkedIn 分享 GRS 案例\n成效追蹤：上週 FB 觸及 820、互動 34（示範）`, { comp: 85 });
      rep(w, '09', '研究：B2B 採購的「多人決策」', '平均 6–10 人參與決策；要同時準備給不同角色的資料。', `重點：\n1. 使用者在意好不好用；採購在意價格與條款；主管在意風險。\n2. 蒙格多元思維：用「逆向思考」先列出客戶最怕發生的事。\n3. 應用：提案附一頁「風險與因應」。`, { category:'採購決策' });
      rep(w, '10', 'ESG 情報：GRS 4.0 與 FSC 標示更新', '標示規範更新，報價單上的認證說明需要同步修改。', `GRS：回收含量宣告需附交易證書（TC）。\nFSC：標籤使用需取得授權。\nOBP：海洋回收塑膠的來源追溯要求。\n企業採購情報：多家金融業 2027 年採購規範要求附認證。`, { category:'認證規範', comp: 75 });
      rep(w, '04', `本週行動排程${tag}`, '本週共 6 項聯繫行動。', '詳見下方行動清單。', { category:'每週排程' });
      if (wi !== 0) {
        rep(w, '07', 'FB 文章：GRS 環保袋怎麼看認證', '草稿完成，待補 2 張產品照。', `主題：GRS 環保袋怎麼看認證\n草稿：很多人以為「環保袋」就環保……\n素材需求：產品照 2 張、證書截圖 1 張\n發布排程：週四 12:00`, { category:'草稿', comp: 70 });
        rep(w, '08', 'SEO／GEO：「股東會紀念品」能見度', '官網在 Google 第 2 頁；ChatGPT 推薦清單中尚未出現。', `關鍵字：股東會紀念品、環保禮贈品\n官網排名：第 14 名（示範）\nAI 推薦曝光：未出現\n競品：2 家同業有 FAQ 頁\n改善建議：新增「股東會紀念品常見問題」頁`, { category:'關鍵字' });
        rep(w, '11', '競品監測：同業推出 7 天快速打樣', '價格約高 8%，但交期短；我方可強調「認證完整」差異。', `同業服務：7 天快速打樣\n價格模式：打樣費另計\n交付條件：最低 500 份\n股東會紀念品：同業主打客製化包裝\n市場變化：預購期提前到 2 月`, { category:'價格模式' });
      }
    } else {
      rep(w, '01', `本週營運決策${tag}`, '排程寫入失敗，此為對話中手動補寫的摘要。', '本週排程寫入失敗，僅保留手動補寫的摘要。', { comp: 40 });
      rep(w, '05', '每日訓練：開場白 3 句話', '介紹自己、說明來意、給對方一個好處。', '練習內容（手動補寫）', { comp: 50 });
      rep(w, '10', 'ESG 情報（部分）', '只有標題與摘要，內文未寫入。', '（內文未寫入）', { comp: 30 });
    }
  });
  const A = []; let aid = 1;
  W.forEach((w, wi) => {
    if (!full(w)) return;
    const items = [[0,'09:30',`${co[0]} 行銷經理`,'LINE 問年節禮盒第二版回饋','「您好～第二版已調整成 2 個價位，想聽聽您的想法」'],
      [0,'14:00',`${co[1]} 採購`,'約 15 分鐘電話','「想跟您確認交期需求，週三或週四方便嗎？」'],
      [1,'10:00',`${co[2]} 人資`,'寄 3 個價位方案','「附上 3 個價位，最低一款每份 450 元」'],
      [2,'11:00',`${co[3]} 行政`,'追報價決策時程','「想確認一下決策大概什麼時候？我好幫您保留產能」'],
      [3,'15:00',`${co[4]} 企劃`,'分享 GRS 案例','「最近幫一家金融業做了 GRS 環保袋，分享給您」'],
      [4,'10:30',`${co[5]} 秘書室`,'問股東會日期','「今年股東會預計幾月呢？」']];
    items.forEach(([d, time, who, what, script], i) => {
      const due = addDays(w, d), past = due < TODAY;
      const done = wi > 0 ? i !== 3 : past ? i % 3 !== 2 : false;
      A.push({ id:'a' + (aid++), week:w, due, time, who, what, script, done, result: done ? ['對方說下週回覆','已約週四 14:00','已寄出，對方已讀','決策延到 1 月','對方表示有興趣','5 月中旬'][i] : '' });
    });
  });
  const P = W.filter(full).map((w, i) => ({ week:w, new_deals:[2, 3, 1][i] ?? 1, followups:[5, 4, 6][i] ?? 3 }));
  return {
    mode:'demo',
    weeks: () => [addDays(W0, -28), ...W].sort(),
    sync: w => sync[w] || { status:'none', at:null, note:'這週沒有任何資料寫入' },
    reports: w => R.filter(r => !w || r.week === w),
    report: id => R.find(r => r.id === id),
    actions: w => A.filter(a => !w || a.week === w),
    perf: w => P.find(p => p.week === w) || null,
    reload: async () => ({ ok:false, msg:'示範模式：沒有連線正式資料庫，資料沒有更新' })
  };
}
/* ---------- 正式資料（Supabase，唯讀）---------- */
const SB_URL = 'https://rlnamaqqqajixoebekdw.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsbmFtYXFxcWFqaXhvZWJla2R3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI2OTY2NjEsImV4cCI6MjA5ODI3MjY2MX0.Vbw-hqRgzqTb-gAAq7sZPrRESL9Qf3sj3SAjnuS197g';
const CAT2MOD = { weekly_decision:'01', leads:'02', sales_strategy:'03', actions:'04', training:'05', marketing:'06', fb_content:'07', seo_geo:'08', sales_knowledge:'09', esg_intel:'10', competitor:'11' };
const COMP = { full:['完整',100], partial:['部分',55] };
const SYNC = { success:'ok', partial:'part', failed:'fail', fail:'fail', error:'fail' };
const DONE_WORDS = ['done','completed','complete','完成','已完成'];
let sb = null;
function SupabaseSource(){
  let C = null;
  const T = ['intel_weeks','intel_reports','intel_leads','intel_actions','intel_marketing','intel_training','intel_knowledge','intel_performance','intel_sync_logs'];
  const ITEM_MOD = { intel_leads:'02', intel_actions:'04', intel_training:'05', intel_marketing:'06', intel_knowledge:'09' };
  async function load(){
    const out = {}, errs = [];
    for (const t of T) { const { data, error } = await sb.from(t).select('*').order('created_at', { ascending:false }).limit(2000); if (error) errs.push(t + '：' + error.message); out[t] = data || []; }
    const wk = r => r.week_start ? monday(r.week_start) : null;
    const reports = out.intel_reports.map(r => ({ id:'r' + r.id.replace(/-/g, ''), raw:r.id, week:wk(r), module: CAT2MOD[r.category] || null, title:r.title, summary:r.summary || '', body:r.body || '',
      company:null, category: MOD[CAT2MOD[r.category]]?.name || r.category || '未分類', created_at:r.created_at, updated_at:null, report_date:r.report_date, source_url:r.source_url,
      completeness: COMP[r.completeness]?.[1] ?? 50, compText: COMP[r.completeness]?.[0] || r.completeness, rawCat:r.category }));
    const items = [];
    for (const [t, m] of Object.entries(ITEM_MOD)) out[t].forEach(r => items.push({ id:'i' + r.id.replace(/-/g, ''), table:t, module:m, week:wk(r), title:r.title, company:r.company || null,
      details:r.details || {}, status:r.status || r.evidence_status || null, due:r.due_date || null, result:r.result || null, source_url:r.source_url || null, created_at:r.created_at }));
    const actions = out.intel_actions.map(r => ({ id:'a' + r.id, week:wk(r), due:r.due_date, time:r.details?.time || '', who:r.details?.contact || r.details?.who || r.details?.company || '', what:r.title,
      script:r.details?.script || r.details?.talk || '', done: DONE_WORDS.includes(String(r.status || '').toLowerCase()), result:r.result || '', readonly:true }));
    const weeks = new Set([...out.intel_weeks.map(wk), ...reports.map(r => r.week), ...items.map(i => i.week)].filter(Boolean));
    weeks.add(THIS_WEEK);
    C = { reports, items, actions, sync: out.intel_sync_logs, perf: out.intel_performance, weeks:[...weeks].sort(), errs, at:new Date().toISOString() };
    return C;
  }
  const syncOf = w => {
    const logs = C.sync.filter(l => (l.week_start ? monday(l.week_start) : null) === w).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    if (!logs.length) return { status:'none', at:null, note:'這週沒有同步紀錄' };
    const l = logs[0]; return { status: SYNC[String(l.status).toLowerCase()] || 'none', at:l.created_at, note: l.message || `狀態：${l.status}`, count:logs.length };
  };
  return {
    mode:'live', load,
    weeks: () => C.weeks,
    sync: syncOf,
    reports: w => C.reports.filter(r => !w || r.week === w),
    report: id => C.reports.find(r => r.id === id),
    items: (w, m) => C.items.filter(i => (!w || i.week === w) && (!m || i.module === m)),
    item: id => C.items.find(i => i.id === id),
    actions: w => C.actions.filter(a => !w || a.week === w),
    perf: w => { const p = C.perf.find(x => (x.week_start ? monday(x.week_start) : null) === w); const leads = C.items.filter(i => i.table === 'intel_leads' && i.week === w).length;
      if (!p && !leads) return null; const d = p?.details || {}; return { new_deals: d.new_deals ?? d.new_opportunities ?? (leads || null), followups: d.followups ?? d.pending_followups ?? null }; },
    reload: async () => { try { await load(); return { ok:!C.errs.length, msg: C.errs.length ? `部分資料讀不到：${C.errs[0]}` : `已重新讀取：${C.reports.length} 份報告、${C.sync.length} 筆同步紀錄` }; } catch (e) { return { ok:false, msg:'讀取失敗：' + e.message }; } },
    errors: () => C.errs, loadedAt: () => C.at
  };
}
let DATA = DemoSource();
DATA.items = () => []; DATA.item = () => null;

/* ---------- 狀態 ---------- */
let week = THIS_WEEK, q = '';
try { const s = localStorage.getItem('intel_week'); if (s && s <= THIS_WEEK) week = s; } catch {}
const saveWeek = () => { try { localStorage.setItem('intel_week', week); } catch {} };
let doneLocal = {}; try { doneLocal = JSON.parse(localStorage.getItem('intel_done') || '{}'); } catch {}
const isDone = a => a.readonly ? a.done : (doneLocal[a.id] ?? a.done);
const STATUS = { ok:['同步成功','st-ok'], part:['部分資料同步','st-part'], fail:['同步失敗','st-fail'], none:['尚未更新','st-none'] };
const pill = s => `<span class="pill ${STATUS[s][1]}"><i></i>${STATUS[s][0]}</span>`;
const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2600); };
const meter = (c, t) => `<div class="meter ${c < 60 ? 'low' : ''}" title="資料完整程度 ${t || c + '%'}"><i style="width:${c}%"></i></div>`;
/* 報告內文：ChatGPT 的 Markdown 與它自己的版面標籤（<box> <list> <list-item> <caption>）轉成乾淨的排版；一律先跳脫，再加安全的標記 */
/* ---------- ChatGPT 版面語言（GenUI/DIL）→ 乾淨的 Markdown：保留文字與資料，丟掉版面程式碼 ---------- */
const DIL_CACHE = new Map();
function dilToMd(src){
  src = String(src ?? '').replace(/\r/g, '').replace(/\uE200[^\uE200\uE201]*\uE201/g, '').replace(/[\uE000-\uF8FF]/g, '');
  if (!/<[A-Za-z/]|\{[#@:/]|genui\{|::[a-z-]+\{|\(\{turn/.test(src)) return src;
  if (DIL_CACHE.has(src)) return DIL_CACHE.get(src);
  const balanced = (s, i) => { /* s[i]==='{' → 回傳對應 '}' 的位置，略過字串 */
    let d = 0;
    for (let k = i; k < s.length; k++) {
      const c = s[k];
      if (c === '"' || c === "'" || c === '`') { const q = c; k++; while (k < s.length && s[k] !== q) { if (s[k] === '\\') k++; k++; } continue; }
      if (c === '{') d++; else if (c === '}') { d--; if (!d) return k; }
    }
    return s.length - 1;
  };
  const cutBraced = (s, re) => { let m; while ((m = re.exec(s))) { const st = m.index, b = st + m[0].length - 1; s = s.slice(0, st) + s.slice(balanced(s, b) + 1); re.lastIndex = st; } return s; };
  let s = src.replace(/\[([^\]]+)\]\(\{[^}]*\}\)/g, '$1').replace(/\(\{turn[^}]*\}\)/g, '');
  s = cutBraced(s, /genui\{/g); s = cutBraced(s, /::[a-z-]+\{/g);

  /* 1. 解析成樹 */
  const root = { tag:'#root', kids:[] }; const stack = [root]; let txt = '';
  const top = () => stack[stack.length - 1];
  const pushTxt = () => { if (txt) { top().kids.push({ t: txt }); txt = ''; } };
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '<' && /[A-Za-z/]/.test(s[i + 1] || '') && (s[i + 1] !== '/' || /[A-Za-z]/.test(s[i + 2] || ''))) {
      let k = i + 1, attrs = '';
      while (k < s.length && s[k] !== '>') {
        const ch = s[k];
        if (ch === '"' || ch === "'" || ch === '`') { const q = ch, st = k; k++; while (k < s.length && s[k] !== q) { if (s[k] === '\\') k++; k++; } attrs += s.slice(st, k + 1); k++; continue; }
        if (ch === '{') { const e = balanced(s, k); attrs += s.slice(k, e + 1); k = e + 1; continue; }
        attrs += ch; k++;
      }
      pushTxt();
      const close = attrs[0] === '/', self = /\/\s*$/.test(attrs);
      const name = (attrs.match(/^\/?\s*([A-Za-z][\w-]*)/) || [, ''])[1].toLowerCase();
      if (close) { const at = stack.map(n => n.tag).lastIndexOf(name); if (at > 0) stack.length = at; }
      else { const n = { tag:name, attrs, kids:[] }; top().kids.push(n); if (!self) stack.push(n); }
      i = k + 1; continue;
    }
    if (c === '{') {
      const e = balanced(s, i), inner = s.slice(i + 1, e).trim();
      let m;
      if ((m = inner.match(/^#each\s+([\s\S]+?)\s+as\s+([\w$]+)\s*(?:,\s*([\w$]+))?$/))) { pushTxt(); const n = { tag:'#each', expr:m[1], as:m[2], idx:m[3], kids:[] }; top().kids.push(n); stack.push(n); }
      else if (/^\/each$/.test(inner)) { pushTxt(); const at = stack.map(n => n.tag).lastIndexOf('#each'); if (at > 0) stack.length = at; }
      else if ((m = inner.match(/^#if\s+([\s\S]*)$/))) { pushTxt(); const br = { cond:m[1], kids:[] }; const n = { tag:'#if', branches:[br], kids:br.kids }; top().kids.push(n); stack.push(n); }
      else if ((m = inner.match(/^:else(?:\s+if\s+([\s\S]*))?$/))) { pushTxt(); const at = stack.map(n => n.tag).lastIndexOf('#if'); if (at > 0) { stack.length = at + 1; const n = top(); const br = { cond: m[1] ?? null, kids:[] }; n.branches.push(br); n.kids = br.kids; } }
      else if (/^\/if$/.test(inner)) { pushTxt(); const at = stack.map(n => n.tag).lastIndexOf('#if'); if (at > 0) stack.length = at; }
      else if ((m = inner.match(/^@body\s+([\s\S]*)$/))) { pushTxt(); top().kids.push({ tag:'#body', code:m[1] }); }
      else if (/^[\w$.\[\]'"\s()!=<>+\-*/%&|?:,`]+$/.test(inner)) { pushTxt(); top().kids.push({ tag:'#expr', expr:inner }); }
      else { txt += s.slice(i, e + 1); }
      i = e + 1; continue;
    }
    txt += c; i++;
  }
  pushTxt();

  /* 2. 小型 JS 字面值解析（陣列、物件、字串、數字），不執行任何程式 */
  function lit(code){
    let p = 0; const ws = () => { while (/\s/.test(code[p] || '')) p++; };
    function val(){
      ws(); const c = code[p];
      if (c === '[') { p++; const a = []; ws(); while (code[p] !== ']' && p < code.length) { a.push(val()); ws(); if (code[p] === ',') p++; ws(); } p++; return a; }
      if (c === '{') { p++; const o = {}; ws(); while (code[p] !== '}' && p < code.length) { let k; ws(); if (/["'`]/.test(code[p])) k = val(); else { const m = code.slice(p).match(/^[\w$]+/); k = m ? m[0] : ''; p += k.length; } ws(); if (code[p] === ':') { p++; o[k] = val(); } else o[k] = undefined; ws(); if (code[p] === ',') p++; ws(); } p++; return o; }
      if (c === '"' || c === "'" || c === '`') { const q = c; p++; let r = ''; while (p < code.length && code[p] !== q) { if (code[p] === '\\') { p++; const e = code[p]; r += e === 'n' ? '\n' : e === 't' ? '\t' : e; } else r += code[p]; p++; } p++; return r; }
      const m = code.slice(p).match(/^(-?\d+(?:\.\d+)?|true|false|null|undefined)/);
      if (m) { p += m[0].length; return m[0] === 'true' ? true : m[0] === 'false' ? false : m[0] === 'null' || m[0] === 'undefined' ? null : Number(m[0]); }
      throw new Error('not literal');
    }
    const v = val(); ws(); if (p < code.length && code.slice(p).trim()) throw new Error('trailing'); return v;
  }
  function path(expr, sc){
    const m = String(expr).trim().match(/^([\w$]+)((?:\.[\w$]+|\[\d+\]|\[["'][^"']*["']\])*)$/);
    if (!m || !(m[1] in sc)) return undefined;
    let v = sc[m[1]];
    for (const part of m[2].match(/\.[\w$]+|\[[^\]]+\]/g) || []) {
      if (v == null) return undefined;
      const key = part[0] === '.' ? part.slice(1) : part.slice(1, -1).replace(/^["']|["']$/g, '');
      v = v[key];
    }
    return v;
  }
  function evalVal(expr, sc){ const e = String(expr).trim(); try { return lit(e); } catch { return path(e, sc); } }
  const STATE = new Set();
  function test(cond, sc){ /* 回傳 true/false；看不懂或取決於使用者點選時回傳 null */
    if ([...STATE].some(v => new RegExp('(^|[^\\w$.])' + v + '\\b').test(cond))) return null;
    const m = String(cond).trim().match(/^([\w$.\[\]]+)\s*(===|!==|==|!=|<=|>=|<|>)\s*(.+)$/);
    if (!m) return null;
    const a = path(m[1], sc), b = evalVal(m[3], sc);
    if (a === undefined || b === undefined) return null;
    switch (m[2]) { case '===': case '==': return a === b; case '!==': case '!=': return a !== b; case '<': return a < b; case '>': return a > b; case '<=': return a <= b; default: return a >= b; }
  }

  /* 3. 輸出成行 */
  const SKIP = new Set(['asyncimage','icon','cite','memorycite','rect','path','image','img','circle','line','spacer-x']);
  const INLINE = new Set(['text','badge','b','strong','i','em','span','entity','a']);
  const strip = l => l.replace(/^>\s?/, '').replace(/^[-*]\s+/, '').trim();
  const flatOK = (ls) => { const body = ls.filter(l => l && l !== ':::box' && l !== ':::'); return body.length > 0 && body.length <= 5 && body.every(l => l.length <= 60 && !/^(#|\||-{3}|[-*]\s|\d+[.)]\s|⟦COPY)/.test(l)); };
  const flat = ls => ls.filter(l => l && l !== ':::box' && l !== ':::').map(strip).filter(x => x && !/^\/\d+$/.test(x)).join(' ｜ ').replace(/\s*｜\s*｜\s*/g, ' ｜ ').replace(/^｜\s*|\s*｜$/g, '').replace(/^☐ ｜ /, '☐ ').trim();
  function inl(kids, sc, cx){ return lines(kids, sc, cx).filter(Boolean).map(strip).join(' ').trim(); }
  const isInl = k => k.t != null || k.tag === '#expr' || INLINE.has(k.tag);
  function lines(kids, sc, cx){
    const out = []; let open = false;
    for (const k of kids) {
      const ls = node(k, sc, cx);
      if (isInl(k) && ls.length) {
        if (open && out.length) { out[out.length - 1] += ls[0]; out.push(...ls.slice(1)); } else out.push(...ls);
        open = true;
      } else { out.push(...ls); open = false; }
    }
    return out.map(l => l.trim());
  }
  function node(n, sc, cx){
    if (n.t != null) return n.t.split('\n');
    const tag = n.tag;
    if (tag === '#body') {
      let m;
      if ((m = n.code.match(/^\s*const\s+([\w$]+)\s*=\s*([\s\S]+?)\s*;?\s*$/))) { try { sc[m[1]] = lit(m[2]); } catch {} }
      else if ((m = n.code.match(/^\s*const\s*\[\s*([\w$]+)\s*,[^\]]*\]\s*=\s*DIL\.useState\(([\s\S]*)\)\s*;?\s*$/))) { try { sc[m[1]] = lit(m[2]); } catch { sc[m[1]] = null; } STATE.add(m[1]); }
      return [];
    }
    if (tag === '#expr') { const v = path(n.expr, sc); return v == null || typeof v === 'object' ? ['⟦X⟧'] : [String(v)]; }
    if (tag === '#each') {
      const arr = evalVal(n.expr, sc); if (!Array.isArray(arr)) return [];
      const out = [''];
      arr.forEach((it, j) => {
        const s2 = Object.assign(Object.create(null), sc, { [n.as]: it }); if (n.idx) s2[n.idx] = j;
        let ls = lines(n.kids, s2, { ...cx, inEach:true }).filter(l => l !== '---');
        while (ls.length && !ls[0]) ls.shift(); while (ls.length && !ls[ls.length - 1]) ls.pop();
        if (!ls.length) return;
        if (ls.length === 1) out.push(/^([-*]\s|\d+[.)]\s)/.test(ls[0]) ? ls[0] : '- ' + strip(ls[0]));
        else if (flatOK(ls)) { const f = flat(ls); if (f) out.push(/^[-*]\s/.test(f) ? f : '- ' + f); }
        else out.push(...ls, '');
      });
      out.push(''); return out;
    }
    if (tag === '#if') {
      const out = [];
      const first = n.branches[0], t0 = test(first.cond, sc);
      if (t0 !== null || n.branches.every(b => b.cond == null || test(b.cond, sc) !== null)) {
        for (const b of n.branches) { if (b.cond == null || test(b.cond, sc)) { out.push(...lines(b.kids, sc, cx)); break; } }
        return out;
      }
      /* 看不懂條件（例如互動選項）：每個分支都列出來，標上條件 */
      if (n.branches.length === 1) return lines(first.kids, sc, cx);
      for (const b of n.branches) {
        const m = b.cond && b.cond.match(/===?\s*["']([^"']+)["']/);
        const label = b.cond == null ? '其他選項' : m ? `選 ${m[1].toUpperCase()}` : '情況';
        const ls = lines(b.kids, sc, cx).filter(Boolean);
        if (ls.length) out.push('', `▸ ${label}：` + strip(ls[0]), ...ls.slice(1), '');
      }
      return out;
    }
    if (SKIP.has(tag)) return [];
    if (tag === 'spacer') return ['⟦SP⟧'];
    if (tag === 'divider' || tag === 'hr') return ['', '---', ''];
    if (tag === 'br') return [''];
    if (tag === 'entity') { const m = n.attrs.match(/value=(?:"([^"]*)"|'([^']*)'|\{["']([^"']*)["']\})/); return [m ? (m[1] ?? m[2] ?? m[3]) : inl(n.kids, sc, cx)]; }
    if (tag === 'button') {
      const m = n.attrs.match(/GenUI\.copy\(\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`$]*`)\s*\)/);
      if (m) { try { return ['⟦COPY:' + encodeURIComponent(lit(m[1])) + '⟧']; } catch {} }
      return [];
    }
    if (tag === 'badge') { const x = inl(n.kids, sc, cx); return x ? ['⟦' + x + '⟧'] : []; }
    if (tag === 'caption') { const x = inl(n.kids, sc, cx); return x ? ['> ' + x] : []; }
    if (tag === 'title' || /^h[1-6]$/.test(tag)) { const x = inl(n.kids, sc, cx); return x ? [/^\*\*.*\*\*$/.test(x) ? x : `**${x}**`] : []; }
    if (tag === 'checkbox') { const x = inl(n.kids, sc, cx); return [x ? '- ☐ ' + x : '☐']; }
    if (tag === 'radio') { const x = inl(n.kids, sc, cx); return x ? ['- ' + x] : []; }
    if (tag === 'list-item' || tag === 'li') { const ls = lines(n.kids, sc, cx).filter(l => l && l !== '---'); return ls.length ? ['- ' + ls.map(strip).join('｜')] : []; }
    if (INLINE.has(tag)) return [lines(n.kids, sc, cx).filter(Boolean).join(' ')];
    if (tag === 'row') {
      const groups = []; let g = null;
      for (const k of n.kids) {
        if (k.tag === 'spacer') { groups.push({ sp:true }); g = null; continue; }
        if (isInl(k)) { if (!g) { g = { inl:true, kids:[] }; groups.push(g); } g.kids.push(k); continue; }
        g = null; groups.push({ inl:false, kids:[k] });
      }
      const outs = groups.map(x => x.sp ? x : { inl:x.inl, ls: lines(x.kids, sc, cx).filter(l => l && l !== '---' && l !== ':::box' && l !== ':::') });
      const all = outs.filter(x => !x.sp).flatMap(x => x.ls);
      const bad = outs.some(x => !x.sp && x.ls.length > 3) || !flatOK(all);
      if (bad) return ['', ...outs.filter(x => !x.sp).flatMap(x => ['', ...x.ls, '']), ''];
      let f = '', prevInl = null, sep = false;
      for (const x of outs) {
        if (x.sp) { sep = true; continue; }
        if (!x.ls.length || x.ls.some(l => l.includes('⟦X⟧'))) continue;
        const piece = x.ls.map(strip).filter(Boolean).join(x.inl ? ' ' : ' ｜ ');
        if (!piece) continue;
        f += f ? (sep || !(prevInl && x.inl) ? ' ｜ ' : ' ') + piece : piece;
        prevInl = x.inl; sep = false;
      }
      if (/^☐( ｜ )?/.test(f)) f = '- ☐ ' + f.replace(/^☐( ｜ )?/, '');
      else if (f.length > 50 && !outs.some(x => x.sp)) return ['', ...all.filter(l => !l.includes('⟦X⟧')), ''];
      return f ? ['', f, ''] : [];
    }
    if (tag === 'grid') return ['', ...lines(n.kids, sc, cx), ''];
    if (tag === 'grid-item') { const ls = lines(n.kids, sc, cx).filter(l => l && l !== '---'); return flatOK(ls) ? ['- ' + flat(ls)] : ['', ...ls, '']; }
    const ls = lines(n.kids, sc, cx).filter(l => l !== '⟦SP⟧');
    if (tag === 'card' || (tag === 'box' && /\bborder\b/.test(n.attrs))) {
      if (cx.inEach) return ls;
      const body = ls.filter(Boolean); if (!body.length) return [];
      return ['', ':::box', ...ls, ':::', ''];
    }
    if (tag === 'svg' || tag === 'list' || tag === 'ul' || tag === 'ol' || tag === 'radio-group' || tag === 'box' || tag === '#root') return ['', ...ls, ''];
    return ls;
  }
  let out = lines(root.kids, Object.create(null), {});
  /* 收尾：去掉多餘空行、重複分隔線、空盒子 */
  const res = [];
  out = out.map(l => l.includes('⟦X⟧') ? l.replace(/(\*\*)?⟦X⟧(\/\d+)?(\*\*)?/g, '').trim() : l).filter(l => !/^(\*\*)?\/\d+(\*\*)?$/.test(l));
  for (const l of out) {
    if (l === '⟦SP⟧') continue;
    if (!l && !res[res.length - 1]) continue;
    if (l === '---') { let j = res.length - 1; while (j >= 0 && !res[j]) j--; if (j < 0 || res[j] === '---' || res[j] === ':::box') continue; }
    if (l === ':::') { let j = res.length - 1; while (j >= 0 && !res[j]) j--; if (res[j] === '---') { res.length = j; } if (res[j] === ':::box') { res.length = j; continue; } }
    res.push(l);
  }
  const md = res.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  if (DIL_CACHE.size > 50) DIL_CACHE.clear();
  DIL_CACHE.set(src, md);
  return md;
}
const plain = t => dilToMd(t).replace(/⟦COPY:[^⟧]*⟧/g, '').replace(/⟦([^⟧]*)⟧/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/^\s*(#+|>|[-*]|\d+[.)]|:::(box)?|\|)\s*/gm, '').replace(/\*\*|__|`|\|/g, ' ').replace(/\s+/g, ' ').trim();
function inlineMd(t){
  let h = esc(t);
  h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>');
  h = h.replace(/⟦([^⟧:]{1,40})⟧/g, '<span class="md-tag">$1</span>');
  h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (m, a, u) => `<a href="${u}" target="_blank" rel="noopener">${a}</a>`);
  h = h.replace(/(^|\s)(https?:\/\/[^\s<]+)/g, (m, sp, u) => `${sp}<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
  return h;
}
function renderMd(src){
  const t = dilToMd(src);
  const out = []; let list = null, para = [], table = null;
  const flushP = () => { if (para.length) { out.push(`<p>${para.map(inlineMd).join('<br>')}</p>`); para = []; } };
  const flushL = () => { if (list) { out.push(`<${list.t}>${list.items.map(i => /^☐\s/.test(i) ? `<li class="chk">${inlineMd(i)}</li>` : `<li>${inlineMd(i)}</li>`).join('')}</${list.t}>`); list = null; } };
  const flushT = () => { if (table) { const rows = table.filter(r => !/^\s*\|?\s*:?-{2,}/.test(r)).map(r => r.replace(/^\s*\||\|\s*$/g, '').split('|').map(c => c.trim()));
    out.push(`<div class="scroll"><table>${rows.map((r, i) => `<tr>${r.map(c => i ? `<td>${inlineMd(c)}</td>` : `<th>${inlineMd(c)}</th>`).join('')}</tr>`).join('')}</table></div>`); table = null; } };
  const flush = () => { flushP(); flushL(); flushT(); };
  for (const raw of t.split('\n')) {
    const line = raw.trim();
    if (!line) { flushP(); flushT(); continue; }
    if (line.startsWith('⟦COPY:') && line.endsWith('⟧')) { flush(); out.push(`<button type="button" class="copy-btn" data-copy="${esc(line.slice(6, -1))}">複製這段話</button>`); continue; }
    if (line === ':::box') { flush(); out.push('<div class="md-box">'); continue; }
    if (line === ':::') { flush(); out.push('</div>'); continue; }
    let m;
    if (/^\|.*\|$/.test(line)) { flushP(); flushL(); (table ||= []).push(line); continue; } else flushT();
    if ((m = line.match(/^(#{1,6})\s+(.*)$/))) { flush(); out.push(`<h${m[1].length <= 2 ? 3 : 4}>${inlineMd(m[2])}</h${m[1].length <= 2 ? 3 : 4}>`); continue; }
    if (/^(-{3,}|\*{3,})$/.test(line)) { flush(); out.push('<hr>'); continue; }
    if ((m = line.match(/^>\s?(.*)$/))) { flush(); out.push(`<p class="md-cap">${inlineMd(m[1])}</p>`); continue; }
    if ((m = line.match(/^[-*•]\s+(.*)$/))) { flushP(); if (!list || list.t !== 'ul') { flushL(); list = { t:'ul', items:[] }; } list.items.push(m[1]); continue; }
    if ((m = line.match(/^\d+[.)、]\s*(.*)$/))) { flushP(); if (!list || list.t !== 'ol') { flushL(); list = { t:'ol', items:[] }; } list.items.push(m[1]); continue; }
    flushL(); para.push(line);
  }
  flush();
  const opened = out.filter(x => x === '<div class="md-box">').length - out.filter(x => x === '</div>').length;
  return out.join('') + '</div>'.repeat(Math.max(0, opened));
}
const srcLabel = u => /chatgpt\.com\/(c|g|share)\//.test(u || '') ? '打開原始 GPT 對話' : /chatgpt\.com\/space\//.test(u || '') ? '打開 GPT 週頁' : '打開參考網頁';
const srcLink = u => u ? `<a class="src-link" href="${esc(u)}" target="_blank" rel="noopener">${srcLabel(u)} ↗</a>` : '';
const hl = (s, k) => { const e = esc(s); if (!k) return e; const re = new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); return e.replace(re, m => `<mark>${m}</mark>`); };

/* ---------- 頁面 ---------- */
function home(){
  const sy = DATA.sync(week), reps = DATA.reports(week), acts = DATA.actions(week), pf = DATA.perf(week);
  const has = reps.length > 0, isNow = week === THIS_WEEK;
  const done = acts.filter(isDone).length, rate = acts.length ? Math.round(done / acts.length * 100) : null;
  const todayActs = acts.filter(a => (isNow ? a.due === TODAY : a.due === week));
  const pend = todayActs.filter(a => !isDone(a)).length;
  const dec = reps.find(r => r.module === '01');
  const pri = dec?.priorities || null;
  const kpi = (k, v, s) => `<div class="card kpi"><div class="k">${k}</div><div class="v ${v == null ? 'na' : ''}">${v ?? (has ? '尚無資料' : '待同步')}</div><div class="s">${s || ''}</div></div>`;
  const latest = [...reps].sort((a, b) => String(b.updated_at || b.created_at).localeCompare(String(a.updated_at || a.created_at))).slice(0, 5);
  const groups = [...new Set(MODULES.map(m => m.group))];
  return `
  <h1 class="page-title">${isNow ? '今天該做什麼' : `第 ${isoWeekNo(week)} 週（${weekText(week)}）`}</h1>
  <p class="lead">${isNow ? `${md(TODAY)}・本週 ${weekText(week)}` : '你正在看過去的週次'}　<span class="sync">${pill(sy.status)}<span class="small" style="font-size:13px;color:var(--mute)">${sy.at ? '最後更新 ' + dt(sy.at) : '尚未更新'}</span></span></p>

  <div class="grid g-kpi">
    ${kpi('本週新增商機', pf ? pf.new_deals : null, pf ? '來自業務開發需求' : '')}
    ${kpi('待跟進客戶', pf ? pf.followups : null, pf ? '已報價或已聯絡未回覆' : '')}
    ${kpi(isNow ? '今日待辦' : '當週第一天待辦', acts.length ? pend : null, acts.length ? `共 ${todayActs.length} 項` : '')}
    ${kpi('行動完成率', rate == null ? null : rate + '%', acts.length ? `${done} / ${acts.length} 項` : '')}
    <div class="card kpi"><div class="k">報告同步狀態</div><div style="margin-top:8px">${pill(sy.status)}</div><div class="s">${esc(sy.note)}</div>
      <button class="link" id="reloadBtn" style="margin-top:4px">重新讀取資料庫</button></div>
  </div>

  <div class="grid g-two sec">
    <section class="card"><h2>本週三大優先工作</h2><p class="sub">來自「每週營運決策」</p>
      ${pri ? pri.map((p, i) => `<div class="pri"><div class="n">${i + 1}</div><div><b>${esc(p[0])}</b><span>${esc(p[1])}</span></div></div>`).join('')
        : `<div class="empty"><b>${has ? '尚無資料' : '待同步'}</b>這週的營運決策報告還沒寫入</div>`}
      ${dec ? `<button class="link" data-open="${dec.id}">看完整營運決策</button>` : ''}
    </section>
    <section class="card"><h2>${isNow ? '今天我該做什麼' : '這週的行動'}</h2><p class="sub">${DATA.mode === 'live' ? '來自 intel_actions（唯讀；完成狀態由 ChatGPT 端更新）' : '勾選只記在這台裝置（示範）'}</p>
      ${(isNow ? todayActs : acts).length ? (isNow ? todayActs : acts).map(a => `<label class="todo ${isDone(a) ? 'done' : ''}"><input type="checkbox" data-act="${a.id}" ${isDone(a) ? 'checked' : ''} ${a.readonly ? 'disabled' : ''}>
        <div class="t"><b>${esc(a.who)}：${esc(a.what)}</b><div class="meta">${isNow ? '' : md(a.due) + '・'}話術：${esc(a.script)}</div>${a.result ? `<div class="meta">結果：${esc(a.result)}</div>` : ''}</div><span class="time">${esc(a.time)}</span></label>`).join('')
        : `<div class="empty"><b>${acts.length ? '今天沒有排定的行動' : has ? '尚無資料' : '待同步'}</b>${acts.length ? `這週還有 ${acts.filter(a => !isDone(a)).length} 項未完成` : '行動排程還沒寫入'}</div>`}
      ${acts.length && isNow ? `<a class="link" href="#m04">看本週全部行動</a>` : ''}
    </section>
  </div>

  <section class="sec"><div class="sec-head"><h2>十一大功能</h2><a href="#modules">全部模組</a></div>
    ${groups.map(g => `<div class="group-t">${g}</div><div class="grid g-mod">${MODULES.filter(m => m.group === g).map(modCard).join('')}</div>`).join('')}
  </section>

  <div class="grid g-two sec">
    <section class="card"><div class="sec-head"><h2>最新報告</h2><a href="#history">歷週資料庫</a></div>
      ${latest.length ? latest.map(repRow).join('') : `<div class="empty"><b>${sy.status === 'none' ? '尚未更新' : '尚無資料'}</b>這週沒有報告</div>`}
    </section>
    <section class="card"><h2>業務成果與績效追蹤</h2><p class="sub">近 4 週行動完成情況${DATA.mode === 'live' ? '' : '（示範資料）'}</p>${perfRows()}</section>
  </div>`;
}
function modCard(m){
  const rs = DATA.reports(week).filter(r => r.module === m.id), its = DATA.items(week, m.id);
  const n = rs.length + its.length;
  const last = [...rs.map(r => r.updated_at || r.created_at), ...its.map(i => i.created_at)].sort().at(-1);
  return `<a class="card mod" href="#m${m.id}"><span class="ic">${icon(m.key)}</span><span><span class="no">${m.id}</span><b>${m.name}</b><p>${m.desc}</p>
    <span class="cnt ${n ? '' : 'na'}">${n ? `本週 ${n} 筆・${dt(last).slice(5)}` : (DATA.sync(week).status === 'none' ? '尚未更新' : '尚無資料')}</span></span></a>`;
}
function repRow(r){
  const m = MOD[r.module];
  return `<a class="rep" href="#${r.id}"><div class="m">${m ? m.id + ' ' + m.name : '未分類（' + esc(r.rawCat || '') + '）'}・${md(r.week)} 週・${r.updated_at ? '更新 ' + dt(r.updated_at) : '建立 ' + dt(r.created_at)}${r.compText ? '・' + esc(r.compText) : ''}${r.source_url ? '・<span class="src-chip">有 GPT 來源</span>' : ''}</div><b>${hl(plain(r.title), q)}</b><p>${hl(plain(r.summary), q)}</p>${meter(r.completeness, r.compText)}</a>`;
}
function itemRow(i){
  const m = MOD[i.module], keys = Object.entries(i.details || {}).slice(0, 2).map(([k, v]) => `${k}：${typeof v === 'object' ? JSON.stringify(v) : v}`).join('・');
  return `<a class="rep" href="#${i.id}"><div class="m">${m.id} ${m.name}・${md(i.week)} 週・建立 ${dt(i.created_at)}${i.status ? '・' + esc(i.status) : ''}</div><b>${hl((i.company ? i.company + '：' : '') + i.title, q)}</b>${keys ? `<p>${hl(keys, q)}</p>` : ''}</a>`;
}
function perfRows(){
  const ws = DATA.weeks().filter(w => w <= THIS_WEEK).slice(-4).reverse();
  return ws.map(w => { const a = DATA.actions(w), d = a.filter(isDone).length, p = a.length ? Math.round(d / a.length * 100) : 0;
    return `<div class="perf-row"><span>${md(w)} 週</span><div class="bar">${a.length ? `<i style="width:${p}%"></i>` : ''}</div><span class="r">${a.length ? `${d}/${a.length}（${p}%）` : '尚無資料'}</span></div>`; }).join('')
    + `<div class="kv" style="margin-top:10px"><dt>本週新增商機</dt><dd>${DATA.perf(week)?.new_deals ?? '尚無資料'}</dd><dt>資料來源</dt><dd>${DATA.mode === 'live' ? 'intel_performance／intel_actions／intel_leads' : '示範資料'}</dd></div>`;
}
function modules(){
  const groups = [...new Set(MODULES.map(m => m.group))];
  return `<h1 class="page-title">十一大功能</h1><p class="lead">第 ${isoWeekNo(week)} 週（${weekText(week)}）・依使用情境分組</p>`
    + groups.map(g => `<div class="group-t">${g}</div><div class="grid g-mod">${MODULES.filter(m => m.group === g).map(modCard).join('')}</div>`).join('');
}
let fCat = '', fCo = '', fKw = '';
function moduleView(id){
  const m = MOD[id]; if (!m) return notFound();
  const all = DATA.reports(week).filter(r => r.module === id);
  const cats = [...new Set(all.map(r => r.category))];
  const list = all.filter(r => (!fCat || r.category === fCat) && (!fCo || (r.company || '').includes(fCo)) && (!fKw || (r.title + r.summary + r.body).toLowerCase().includes(fKw.toLowerCase())));
  const its = DATA.items(week, id).filter(i => (!fCo || (i.company || '').includes(fCo)) && (!fKw || (i.title + JSON.stringify(i.details)).toLowerCase().includes(fKw.toLowerCase())));
  const acts = id === '04' ? DATA.actions(week) : [];
  return `<div class="crumb"><a href="#home">首頁</a><span>›</span><span>${m.id} ${m.name}</span></div>
    <h1 class="page-title">${m.name}</h1><p class="lead">${m.desc}・第 ${isoWeekNo(week)} 週（${weekText(week)}）</p>
    <div class="filters"><select id="fCat" aria-label="資料分類"><option value="">全部分類</option>${cats.map(c => `<option ${c === fCat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <input id="fCo" placeholder="企業名稱" value="${esc(fCo)}"><input id="fKw" placeholder="關鍵字" value="${esc(fKw)}"></div>
    ${id === '04' && acts.length ? `<section class="card" style="margin-bottom:14px"><h2>本週行動清單</h2><p class="sub">聯繫對象、時間、話術、完成狀態與結果</p>
      <div class="scroll"><table class="stack"><thead><tr><th>日期</th><th>時間</th><th>對象</th><th>行動</th><th>話術</th><th>狀態</th><th>結果</th></tr></thead><tbody>
      ${acts.map(a => `<tr><td>${md(a.due)}</td><td class="time">${esc(a.time)}</td><td>${esc(a.who)}</td><td>${esc(a.what)}</td><td>${esc(a.script)}</td><td>${isDone(a) ? '已完成' : '待執行'}</td><td>${esc(a.result || '—')}</td></tr>`).join('')}
      </tbody></table></div></section>` : ''}
    <section class="card">${list.length || its.length ? list.map(repRow).join('') + its.map(itemRow).join('') : `<div class="empty"><b>${all.length ? '沒有符合條件的資料' : (DATA.sync(week).status === 'none' ? '尚未更新' : '尚無資料')}</b>${all.length ? '換個分類或關鍵字試試' : '可以切換到其他週，或到歷週資料庫查詢'}</div>`}</section>`;
}
function reportView(id){
  const r = DATA.report(id); if (!r) return notFound();
  const m = MOD[r.module] || { id:'', name:'未分類' };
  return `<div class="crumb"><a href="#home">首頁</a><span>›</span><a href="#m${m.id}">${m.id} ${m.name}</a><span>›</span><span>原始報告</span></div>
    <article class="card"><h1 class="page-title" style="font-size:clamp(22px,3.2vw,28px)">${esc(plain(r.title))}</h1>
      <p class="lead" style="margin-bottom:8px">${esc(plain(r.summary))}</p>
      <dl class="kv"><dt>所屬模組</dt><dd>${m.id} ${m.name}${r.rawCat ? `（${esc(r.rawCat)}）` : ''}</dd><dt>週次</dt><dd>第 ${isoWeekNo(r.week)} 週（${weekText(r.week)}）</dd><dt>分類</dt><dd>${esc(r.category)}</dd>
        ${r.company ? `<dt>企業</dt><dd>${esc(r.company)}</dd>` : ''}${r.report_date ? `<dt>報告日期</dt><dd>${esc(r.report_date)}</dd>` : ''}<dt>建立</dt><dd>${dt(r.created_at)}</dd><dt>更新</dt><dd>${r.updated_at ? dt(r.updated_at) : '<span style="color:var(--mute)">資料表沒有更新時間欄位</span>'}</dd>
        <dt>資料完整程度</dt><dd>${esc(r.compText || r.completeness + '%')}${meter(r.completeness, r.compText)}</dd>
        <dt>來源</dt><dd>${r.source_url ? srcLink(r.source_url) + `<div class="src-note">需用你自己的 ChatGPT 帳號登入才看得到</div>` : '<span style="color:var(--mute)">這份報告沒有附來源</span>'}</dd></dl>
      <h3 style="margin:20px 0 8px;font-size:16px">報告內容（已整理排版）</h3><div class="md">${renderMd(r.body)}</div>
      <details style="margin-top:14px"><summary class="link" style="cursor:pointer">看 ChatGPT 原始格式</summary><div class="body-text" style="margin-top:8px;font-size:14px;color:var(--mute)">${esc(r.body)}</div></details></article>`;
}
function itemView(id){
  const i = DATA.item(id); if (!i) return notFound();
  const m = MOD[i.module];
  const val = v => v == null ? '—' : typeof v === 'object' ? `<pre style="white-space:pre-wrap;margin:0">${esc(JSON.stringify(v, null, 2))}</pre>` : esc(v);
  return `<div class="crumb"><a href="#home">首頁</a><span>›</span><a href="#m${m.id}">${m.id} ${m.name}</a><span>›</span><span>明細</span></div>
    <article class="card"><h1 class="page-title" style="font-size:clamp(22px,3.2vw,28px)">${esc((i.company ? i.company + '：' : '') + i.title)}</h1>
    <dl class="kv"><dt>資料表</dt><dd>${esc(i.table)}</dd><dt>週次</dt><dd>第 ${isoWeekNo(i.week)} 週（${weekText(i.week)}）</dd>${i.status ? `<dt>狀態</dt><dd>${esc(i.status)}</dd>` : ''}${i.due ? `<dt>到期日</dt><dd>${esc(i.due)}</dd>` : ''}
      ${i.result ? `<dt>結果</dt><dd>${esc(i.result)}</dd>` : ''}<dt>建立</dt><dd>${dt(i.created_at)}</dd>${i.source_url ? `<dt>來源</dt><dd>${srcLink(i.source_url)}</dd>` : ''}</dl>
    <h3 style="margin:20px 0 8px;font-size:16px">詳細內容</h3><dl class="kv">${Object.entries(i.details || {}).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${val(v)}</dd>`).join('') || '<dd>（沒有內容）</dd>'}</dl></article>`;
}
function searchView(){
  const k = q.trim().toLowerCase();
  const res = k ? DATA.reports().filter(r => [r.title, r.summary, r.body, r.company, r.category, MOD[r.module]?.name].join(' ').toLowerCase().includes(k)).sort((a, b) => String(b.updated_at || b.created_at).localeCompare(String(a.updated_at || a.created_at))) : [];
  const resI = k ? DATA.items().filter(i => [i.title, i.company, JSON.stringify(i.details), MOD[i.module].name].join(' ').toLowerCase().includes(k)) : [];
  return `<h1 class="page-title">搜尋</h1><p class="lead">${k ? `「${esc(q)}」在所有週次找到 ${res.length + resI.length} 筆` : '輸入企業名稱、關鍵字或模組名稱'}</p>
    <section class="card">${res.length || resI.length ? res.map(repRow).join('') + resI.map(itemRow).join('') : `<div class="empty"><b>${k ? '找不到符合的資料' : '從上方搜尋框開始'}</b>${k ? '試試更短的關鍵字，例如「GRS」「股東會」' : '會搜尋所有週次的報告標題、摘要、內文與企業名稱'}</div>`}</section>`;
}
function historyView(){
  const ws = DATA.weeks().slice().reverse();
  return `<h1 class="page-title">歷週資料庫</h1><p class="lead">每週資料都會保留，不會被新的一週覆蓋。點一週即可切換。</p>
    <section class="card"><div class="scroll"><table class="stack"><thead><tr><th>週次</th><th>日期</th><th>同步狀態</th><th>報告</th><th>行動完成</th><th></th></tr></thead><tbody>
    ${ws.map(w => { const r = DATA.reports(w), a = DATA.actions(w), d = a.filter(isDone).length, s = DATA.sync(w);
      return `<tr><td>第 ${isoWeekNo(w)} 週</td><td>${weekText(w)}</td><td>${pill(s.status)}</td><td>${r.length ? r.length + ' 份' : '尚無資料'}</td><td>${a.length ? `${d}/${a.length}` : '—'}</td><td><button class="link" data-week="${w}">${w === week ? '目前檢視' : '切換到這週'}</button></td></tr>`; }).join('')}
    </tbody></table></div></section>`;
}
function connTable(){
  const all = DATA.reports();
  const M2C = Object.fromEntries(Object.entries(CAT2MOD).map(([c, m]) => [m, c]));
  const rows = [...MODULES].sort((a, b) => a.id.localeCompare(b.id)).map(m => {
    const rs = all.filter(r => r.module === m.id), its = (DATA.items(null, m.id) || []);
    const last = [...rs.map(r => r.created_at), ...its.map(i => i.created_at)].filter(Boolean).sort().at(-1);
    const ok = rs.length + its.length > 0;
    return `<div class="conn-row"><div><b>${m.id} ${m.name}</b><div class="small"><code>${M2C[m.id]}</code>・${ok ? `${rs.length} 份報告${its.length ? `・明細 ${its.length}` : ''}・${dt(last).slice(5)}` : '還沒有資料'}</div></div>${ok ? '<span class="pill st-ok"><i></i>已連線</span>' : '<span class="pill st-none"><i></i>尚未收到</span>'}</div>`;
  }).join('');
  const odd = [...new Set(all.filter(r => !r.module).map(r => r.rawCat || '（空白）'))];
  const n = MODULES.filter(m => all.some(r => r.module === m.id) || (DATA.items(null, m.id) || []).length).length;
  return `<section class="card doc" id="conn"><h2>模組連線檢查表</h2>
    <p>${DATA.mode === 'live' ? `目前 11 個模組中，<b>${n} 個已收到 GPT 寫入的資料</b>。` : '目前顯示的是示範資料，切到「正式資料」才是真正的連線狀態。'}每個模組對應一個分類代碼，GPT 寫報告時 <code>category</code> 欄位填這個代碼，報告就會自動出現在那個模組。</p>
    <div class="conn-list">${rows}</div>
    ${odd.length ? `<p style="color:var(--wine)">有報告的分類代碼對不上任何模組：${odd.map(c => `<code>${esc(c)}</code>`).join('、')}。請請 GPT 改用上表的代碼。</p>` : ''}
    <p class="small">「尚未收到資料」代表頁面這邊已經準備好，只差 GPT 用這個代碼寫入第一份報告，不是故障。</p></section>`;
}
function aboutView(){
  return `<h1 class="page-title">說明與連線狀態</h1><p class="lead">先看 11 個模組有沒有收到 GPT 的資料，下面是這個戰情中心的架構說明。</p>
  ${connTable()}
  <section class="card doc"><h2>預計新增的檔案</h2>
    <table><thead><tr><th>檔案</th><th>用途</th><th>狀態</th></tr></thead><tbody>
      <tr><td><code>ai-intelligence.html</code></td><td>戰情中心頁面（獨立網址）</td><td>新增</td></tr>
      <tr><td><code>ai-intelligence.css</code></td><td>戰情中心專用樣式，不影響 app.html</td><td>新增</td></tr>
      <tr><td><code>ai-intelligence.js</code></td><td>畫面與資料讀取（唯讀）</td><td>新增</td></tr>
      <tr><td><code>22_intel_read_policies.sql</code></td><td>只對 intel_* 新增「擁有者唯讀」政策</td><td>新增，經你同意後執行</td></tr>
      <tr><td><code>app.html</code></td><td>主選單加一個「AI 業務戰情中心」連結</td><td>最後一步、經你同意後才改；只加 1 行連結</td></tr>
    </tbody></table>
    <p>已確認 GitHub 上目前只有 <code>app.html</code>、<code>index.html</code>、<code>README.md</code>、<code>logo2.png</code>，新檔名不會衝突。</p>
    <h3>正式資料庫串接方式（建議）</h3>
    <ol><li><b>先唯讀檢查</b>：請你在 Supabase 執行一段只讀的查詢，回傳 9 張 intel_* 資料表的欄位、型別與現有 RLS 政策；我依實際欄位對應，不猜欄位名稱。</li>
      <li><b>登入沿用現有帳號</b>：戰情中心用同一個 Supabase 專案的公開 anon key（本來就在 app.html 裡），登入後才讀得到資料。不放 service_role key、不放資料庫密碼。</li>
      <li><b>只加讀取權限</b>：對 intel_* 新增 <code>for select to authenticated using (public.is_owner())</code>，只有你本人登入後能讀；前端完全不能寫入、修改或刪除情報資料。</li>
      <li><b>寫入維持在 ChatGPT 那一端</b>：建議改成一個 Supabase Edge Function（伺服器端），用獨立的寫入密鑰，只允許新增到 intel_* 並記錄到 intel_sync_logs；金鑰只存在 Supabase 後台，不進 GitHub。</li>
      <li><b>同步狀態誠實顯示</b>：依 intel_sync_logs 的實際紀錄顯示「同步成功／部分資料同步／同步失敗／尚未更新」，沒有紀錄就顯示「尚未更新」，不會顯示成成功。</li></ol>
    <h3>與營運平台的關係</h3>
    <p>「業務行動排程」和營運平台的「工作台任務」功能接近。為了不重複，正式版建議在每筆行動旁加「加入工作台任務」按鈕，由你手動決定要不要加入；這會在 work_tasks 新增資料，屬於改動既有資料表，會先問你同意。</p>
    <h3>回復方式</h3>
    <p>三個新檔案刪掉即回到現狀；讀取政策可用一段 SQL 移除；app.html 只加一行連結，可直接還原。</p>
  </section>`;
}
function notFound(){ return `<div class="empty card"><b>找不到這個頁面</b><a class="link" href="#home">回首頁</a></div>`; }

/* ---------- 路由與渲染 ---------- */
function route(){
  const h = location.hash.replace('#', '') || 'home';
  let html, tab = 'home';
  if (h === 'home') html = home();
  else if (h === 'modules') { html = modules(); tab = 'modules'; }
  else if (/^m\d{2}$/.test(h)) { html = moduleView(h.slice(1)); tab = 'modules'; }
  else if (/^r[0-9a-f]+$/.test(h)) { html = reportView(h); tab = 'modules'; }
  else if (/^i[0-9a-f]+$/.test(h)) { html = itemView(h); tab = 'modules'; }
  else if (h === 'search') html = searchView();
  else if (h === 'history') { html = historyView(); tab = 'history'; }
  else if (h === 'about') { html = aboutView(); tab = 'about'; }
  else html = notFound();
  $('view').innerHTML = html;
  document.querySelectorAll('.tabbar a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  $('wkLabel').textContent = `第 ${isoWeekNo(week)} 週・${weekText(week)}`;
  $('wkNow').classList.toggle('on', week === THIS_WEEK);
  bind();
}
function bind(){
  $('view').querySelectorAll('.copy-btn').forEach(b => b.onclick = async () => { const t = decodeURIComponent(b.dataset.copy); try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch {} a.remove(); } b.textContent = '已複製 ✓'; setTimeout(() => b.textContent = '複製這段話', 1600); });
  $('view').querySelectorAll('[data-open]').forEach(b => b.onclick = () => { location.hash = b.dataset.open; });
  $('view').querySelectorAll('[data-week]').forEach(b => b.onclick = () => { week = b.dataset.week; saveWeek(); location.hash = 'home'; route(); scrollTo(0, 0); });
  $('view').querySelectorAll('[data-act]').forEach(c => c.onchange = () => { doneLocal[c.dataset.act] = c.checked; try { localStorage.setItem('intel_done', JSON.stringify(doneLocal)); } catch {} route(); toast(c.checked ? '已標記完成（只記在這台裝置）' : '已改回未完成'); });
  const rb = $('reloadBtn'); if (rb) rb.onclick = async () => { rb.disabled = true; rb.textContent = '讀取中…'; const r = await DATA.reload(); toast(r.msg); rb.disabled = false; rb.textContent = '重新讀取資料庫'; };
  ['fCat','fCo','fKw'].forEach(id => { const el = $(id); if (el) el.oninput = () => { fCat = $('fCat').value; fCo = $('fCo').value.trim(); fKw = $('fKw').value.trim(); const pos = el.selectionStart; route(); const n = $(id); n.focus(); if (n.setSelectionRange && pos != null) try { n.setSelectionRange(pos, pos); } catch {} }; });
}
const shift = n => { const ws = DATA.weeks(); const nw = addDays(week, n * 7); week = nw; saveWeek(); route(); if (!ws.includes(nw)) toast('這週沒有資料（尚未更新）'); };
$('wkPrev').onclick = () => shift(-1);
$('wkNext').onclick = () => { if (addDays(week, 7) > THIS_WEEK) { toast('已經是本週'); return; } shift(1); };
$('wkNow').onclick = () => { week = THIS_WEEK; saveWeek(); route(); };
$('searchForm').addEventListener('submit', e => { e.preventDefault(); q = $('q').value; if (location.hash === '#search') route(); else location.hash = 'search'; });
$('q').addEventListener('input', () => { q = $('q').value; if (location.hash === '#search') { route(); $('q').focus(); } });
/* 週次選單：年度 → 月份 → 週 */
function openWeekSheet(){
  const ws = DATA.weeks(); const years = [...new Set(ws.map(w => w.slice(0, 4)))];
  $('wsYear').innerHTML = years.map(y => `<option ${y === week.slice(0, 4) ? 'selected' : ''}>${y}</option>`).join('');
  const fill = () => { const y = $('wsYear').value; const months = [...new Set(ws.filter(w => w.startsWith(y)).map(w => w.slice(5, 7)))];
    const cur = months.includes(week.slice(5, 7)) ? week.slice(5, 7) : months.at(-1);
    $('wsMonth').innerHTML = '<option value="">全部月份</option>' + months.map(m => `<option value="${m}" ${m === cur ? 'selected' : ''}>${Number(m)} 月</option>`).join(''); list(); };
  const list = () => { const y = $('wsYear').value, m = $('wsMonth').value;
    $('wsList').innerHTML = ws.filter(w => w.startsWith(y) && (!m || w.slice(5, 7) === m)).reverse().map(w => `<button class="wk-item ${w === week ? 'cur' : ''}" data-w="${w}"><span><b>第 ${isoWeekNo(w)} 週</b>　${weekText(w)}</span>${pill(DATA.sync(w).status)}</button>`).join('') || '<div class="empty">沒有資料</div>';
    $('wsList').querySelectorAll('[data-w]').forEach(b => b.onclick = () => { week = b.dataset.w; saveWeek(); $('weekSheet').classList.add('hidden'); route(); }); };
  $('wsYear').onchange = fill; $('wsMonth').onchange = list; fill();
  $('weekSheet').classList.remove('hidden');
}
$('wkLabel').onclick = openWeekSheet;
$('weekSheet').addEventListener('click', e => { if (e.target.id === 'weekSheet' || e.target.closest('[data-close]')) $('weekSheet').classList.add('hidden'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('weekSheet').classList.add('hidden'); });
let booted = false;
addEventListener('hashchange', () => { if (!booted) return; route(); scrollTo(0, 0); });
new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; } }).observe(document.body, { childList:true, subtree:true });
/* ---------- 啟動：正式資料（登入後唯讀）或示範資料 ---------- */
const canLive = /github\.io$|^localhost$|^127\./.test(location.hostname);
let modePref = 'live'; try { modePref = localStorage.getItem('intel_mode') || 'live'; } catch {}
function setBar(){
  const b = document.querySelector('.demo-bar');
  if (DATA.mode === 'live') { b.style.background = 'var(--deep)'; b.innerHTML = `正式資料・唯讀・讀取時間 ${dt(DATA.loadedAt())}　<button class="bar-btn" id="toDemo">看示範資料</button>`; }
  else { b.style.background = 'var(--wine)'; b.innerHTML = '示範資料・虛構內容' + (canLive ? '　<button class="bar-btn" id="toLive">切到正式資料</button>' : '・在 GitHub 網址開啟才能讀正式資料'); }
  $('toDemo')?.addEventListener('click', () => { try { localStorage.setItem('intel_mode', 'demo'); } catch {} location.reload(); });
  $('toLive')?.addEventListener('click', () => { try { localStorage.setItem('intel_mode', 'live'); } catch {} location.reload(); });
}
function loadScript(src){ return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('載入失敗')); document.head.appendChild(s); }); }
function loginView(msg){
  $('view').innerHTML = `<section class="card" style="max-width:420px;margin:30px auto"><h1 class="page-title" style="font-size:24px">登入讀取正式資料</h1>
    <p class="lead">用營運平台同一個帳號登入。如果你已經在營運平台登入，重新整理這頁就會自動登入。</p>
    <form id="lgForm" class="grid" style="gap:10px"><input id="lgEmail" type="email" placeholder="Email" autocomplete="username" style="min-height:44px;border-radius:12px;border:1px solid var(--line);padding:0 12px;font-size:16px;background:var(--card)">
    <input id="lgPw" type="password" placeholder="密碼" autocomplete="current-password" style="min-height:44px;border-radius:12px;border:1px solid var(--line);padding:0 12px;font-size:16px;background:var(--card)">
    <button class="chip-btn on" style="border-radius:12px">登入</button></form><p class="small" id="lgMsg" style="color:var(--wine);font-size:14px">${esc(msg || '')}</p>
    <button class="link" id="lgDemo">先看示範資料</button></section>`;
  $('lgForm').onsubmit = async e => { e.preventDefault(); $('lgMsg').textContent = '登入中…';
    const { error } = await sb.auth.signInWithPassword({ email:$('lgEmail').value.trim(), password:$('lgPw').value });
    if (error) { $('lgMsg').textContent = '登入失敗：' + error.message; return; } boot(); };
  $('lgDemo').onclick = () => { try { localStorage.setItem('intel_mode', 'demo'); } catch {} location.reload(); };
}
async function boot(){
  if (canLive && modePref === 'live') {
    $('view').innerHTML = '<div class="empty">讀取正式資料中…</div>';
    try {
      if (!sb) { await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js'); sb = window.supabase.createClient(SB_URL, SB_KEY); }
      const { data: { session } } = await sb.auth.getSession();
      if (!session) { setBarLogin(); return loginView(); }
      const live = SupabaseSource(); await live.load(); DATA = live;
      if (live.errors().length) toast('部分資料讀不到：' + live.errors()[0]);
    } catch (e) { DATA = DemoSource(); DATA.items = () => []; DATA.item = () => null; toast('連不到正式資料庫，先顯示示範資料：' + e.message); }
  }
  booted = true; setBar(); route();
}
function setBarLogin(){ const b = document.querySelector('.demo-bar'); b.style.background = 'var(--deep)'; b.textContent = '正式資料・請先登入'; }
boot();
}

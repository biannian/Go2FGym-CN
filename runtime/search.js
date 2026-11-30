// Serialized into the upstream WebView's webApp function at build time.
const exerciseSearchCache = new WeakMap();
function exerciseMatches(e, query, locale) {
  const norm = value => String(value || "").normalize("NFKC").toLowerCase().trim();
  const compact = value => norm(value).replace(/[\s_\-–—/（）(),，、]+/g, "");
  const q = norm(query);
  if (!q) return true;
  locale = locale || {};
  const entry = (locale.exercises || {})[e.id] || {};
  const terms = locale.terms || {};
  const aliases = [
    ["卧推", "bench press", "胸推", "chest press"],
    ["高位下拉", "高位拉背", "lat pulldown", "lat pull down"],
    ["引体向上", "引体", "pullup", "pull-up", "chin-up"],
    ["侧平举", "lateral raise", "侧举"],
    ["反向飞鸟", "rear delt fly", "reverse fly", "后束飞鸟"],
    ["面拉", "face pull"],
    ["划船", "row"],
    ["腿举", "蹬腿", "leg press", "倒蹬"],
    ["腿屈伸", "腿伸展", "leg extension"],
    ["腿弯举", "leg curl", "腿弯曲"],
    ["肩推", "肩上推举", "shoulder press", "overhead press"],
    ["臀推", "hip thrust"],
    ["臀桥", "glute bridge"],
    ["俯卧撑", "pushup", "push-up"],
    ["深蹲", "squat"],
    ["硬拉", "deadlift"],
    ["弓步蹲", "箭步蹲", "lunge"],
    ["绳索", "滑轮", "cable"],
    ["自重", "徒手", "bodyweight", "body only"],
    ["肱二头肌", "二头肌", "二头", "biceps"],
    ["肱三头肌", "三头肌", "三头", "triceps"],
    ["三角肌后束", "后三角肌", "肩后束", "rear delt"],
    ["背阔肌", "背阔", "lats"],
    ["胸肌", "胸部", "chest"],
    ["腹肌", "腹部", "abdominals"],
    ["史密斯机", "史密斯", "smith"],
    ["弯举", "curl"],
    ["提踵", "calf raise"],
    ["夹胸", "crossover"],
    ["飞鸟", "fly", "flyes"]
  ];
  let cached = exerciseSearchCache.get(e);
  if (!cached || cached.locale !== locale) {
  const fields = [e.n, e.id, entry.name, entry.sourceName, e.eq, e.cat, e.lv, e.mech, ...(e.pm || []), ...(e.sm || [])];
  const base = fields.flatMap(v => [v, terms[norm(v)], terms[v]]).filter(Boolean);
  const initial = base.map(compact);
  const wordFields = base.map(v => norm(v).replace(/[_\-–—/]+/g, " "));
  const hasAlias = v => /[a-z]/i.test(v) ? wordFields.some(f => (" " + f.replace(/[^a-z0-9 ]/g," ") + " ").includes(" " + norm(v).replace(/[_\-–—/]+/g," ") + " ")) : initial.some(f => f.includes(compact(v)));
  for (const group of aliases) {
    if (group.some(hasAlias)) base.push(...group);
  }
  cached = {locale, haystack: base.map(compact).join(" ")};
  exerciseSearchCache.set(e, cached);
  }
  const haystack = cached.haystack;
  if (haystack.includes(compact(q))) return true;
  const tokens = q.split(/[\s,，、]+/).filter(Boolean);
  if (tokens.length > 1) return tokens.every(t => haystack.includes(compact(t)));
  // Chinese users often omit spaces: e.g. "哑铃卧推", "绳索二头".
  // Segment only by known search terms, requiring every segment to match.
  const needle = compact(q);
  const vocabulary = [...new Set(aliases.flat().concat(["哑铃","杠铃","弹力带","壶铃","器械","坐姿","站姿","俯身","仰卧","上斜","下斜","平板","单臂","双臂","单腿","宽握","窄握","反握","正握","胸部","背部","腿部","肩部","臀部","核心"]).map(compact))].filter(v => v.length > 1).sort((a,b)=>b.length-a.length);
  const reachable = new Set([0]);
  for (let i=0; i<needle.length; i++) {
    if (!reachable.has(i)) continue;
    for (const term of vocabulary) if (needle.startsWith(term,i) && haystack.includes(term)) reachable.add(i+term.length);
  }
  return reachable.has(needle.length);
}

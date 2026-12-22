/* Sentences for the structured simulation description (simdesc.py): initial set-up, what we do, pass rule.
   Each template returns a string; `x` marks an identifier (drawn in mono). Values are numbers or ids, never translated. */
"use strict";
const SIMTXT = (() => {
const v3 = a => "[" + (a || []).join(", ") + "]";
const id = x => "`" + x + "`";
const ids = (a, sep) => (a || []).map(id).join(sep || ", ");
const lim = (L, ge, le, u, w) => ge != null && le != null ? w.between(ge, le, u) : ge != null ? w.atleast(ge, u) : le != null ? w.atmost(le, u) : "";
const travel = (p, deg, mm) => p.deg != null ? p.deg + deg : p.mm != null ? p.mm + mm : "";
function mk(W) {
  const pt = p => !p.pt || p.pt[0] === "com" ? W.com : W.ptw(p.pt.filter(t => t !== "box").map(t => { const m = /^(\w+):(\d+)$/.exec(t); return m ? W.at[m[1]](m[2]) : W.tok[t] || t; })) + (p.off ? W.off(v3(p.off)) : "");
  const dir = d => W.dir[d] || "";
  return { pt, dir, W };
}
const EN = mk({
  com: "at its centre of mass", ptw: a => a.length ? "at the " + a.join(", ") + " of the part" : "at the part",
  off: o => " (offset " + o + " mm)",
  tok: { top: "top", bottom: "bottom", midheight: "mid-height", front: "front", back: "back", middepth: "middle (front to back)", side: "side edge", midwidth: "centre (side to side)" },
  at: { midheight: n => n + "% of its height", middepth: n => n + "% of its depth from the front", midwidth: n => n + "% along its width" },
  dir: { down: "downward", up: "upward", forward: "forward (toward the front)", backward: "backward", sideways: "sideways", horizontal: "horizontally", angled_down: "at an angle, downward", angled_up: "at an angle, upward" },
  between: (a, b, u) => "between " + a + " and " + b + " " + u, atleast: (a, u) => "at least " + a + " " + u, atmost: (b, u) => "at most " + b + " " + u
});
const ZH = mk({
  com: "作用于其质心", ptw: a => a.length ? "作用于零件的" + a.join("、") : "作用于该零件",
  off: o => "（偏移 " + o + " mm）",
  tok: { top: "顶部", bottom: "底部", midheight: "半高处", front: "前侧", back: "后侧", middepth: "前后居中", side: "侧边", midwidth: "左右居中" },
  at: { midheight: n => "高度 " + n + "% 处", middepth: n => "距前侧 " + n + "% 深度处", midwidth: n => "沿宽度 " + n + "% 处" },
  dir: { down: "向下", up: "向上", forward: "向前（朝正面）", backward: "向后", sideways: "侧向", horizontal: "水平", angled_down: "斜向下", angled_up: "斜向上" },
  between: (a, b, u) => "在 " + a + " 到 " + b + " " + u + " 之间", atleast: (a, u) => "至少 " + a + " " + u, atmost: (b, u) => "最多 " + b + " " + u
});
const HI = mk({
  com: "उसके द्रव्यमान केंद्र पर", ptw: a => a.length ? "भाग के " + a.join(", ") + " पर" : "भाग पर",
  off: o => " (ऑफ़सेट " + o + " mm)",
  tok: { top: "ऊपरी भाग", bottom: "निचला भाग", midheight: "आधी ऊँचाई", front: "सामने का भाग", back: "पीछे का भाग", middepth: "आगे-पीछे के बीच", side: "बगल का किनारा", midwidth: "चौड़ाई के बीच" },
  at: { midheight: n => "ऊँचाई के " + n + "% पर", middepth: n => "सामने से गहराई के " + n + "% पर", midwidth: n => "चौड़ाई के " + n + "% पर" },
  dir: { down: "नीचे की ओर", up: "ऊपर की ओर", forward: "आगे की ओर (सामने की तरफ़)", backward: "पीछे की ओर", sideways: "बगल की ओर", horizontal: "क्षैतिज दिशा में", angled_down: "तिरछा नीचे की ओर", angled_up: "तिरछा ऊपर की ओर" },
  between: (a, b, u) => a + " और " + b + " " + u + " के बीच", atleast: (a, u) => "कम से कम " + a + " " + u, atmost: (b, u) => "अधिकतम " + b + " " + u
});
const T = {
en: { ...EN,
 tdir: { fb: " (front to back)", side: " (sideways)" },
 s: {
  obj_stand: p => "The object stands on the floor as designed, with nothing on it" + (p.root ? " (reference part " + id(p.root) + ")" : "") + ".",
  obj_drop: p => "The object is held " + p.mm + " mm above the floor.",
  obj_lift: p => "A person holds the object by " + ids(p.parts) + ", lifted " + p.mm + " mm off the floor.",
  pose: p => "Before the start, joints are set to " + p.j.map(([j, v, u]) => id(j) + " = " + v + " " + u).join(", ") + " (relative to the drawn pose); only the design itself keeps them there.",
  floor: p => "Floor: " + (p.kind === "tile" ? "hard tile" : p.kind) + ", friction coefficient μ = " + p.mu + ".",
  slope: (p, X) => "The floor is inclined " + p.deg + "°" + (X.tdir[p.tdir] || "") + ".",
  kerb: p => "A kerb step " + p.h + " mm high, its edge " + p.ahead + " mm ahead.",
  obstacle: p => "An obstacle " + p.h + " mm high, " + p.ahead + " mm ahead.",
  restrain: p => ids(p.parts) + (p.op ? " held still by the person's other hand." : " fixed to the test rig."),
  foot_stops: () => "Low stops on the floor around the feet: the object cannot slide away, but it can still tip.",
  lock_wheels: () => "Wheels and castors are locked.",
  occupant: p => "A seated person" + (p.kg ? " of " + p.kg + " kg" : "") + " (ISO 7176-11 body stand-in) waits just above the seat" + (p.seat ? " " + id(p.seat) : "") + ".",
  stander: p => "A standing person of " + p.kg + " kg, feet on " + ids(p.feet) + ".",
  attendant: p => "A 75 kg attendant stands behind, hands gripping " + (p.grips && p.grips.length ? ids(p.grips) : "the handles") + "; pushes at most 200 N, pulls at most 145 N, lets go above 250 N (EN 1005-3)."
 },
 a: {
  settle: p => "Gravity is switched on over " + p.s + " s; the empty object settles.",
  drop: p => "The object is let go and falls " + p.mm + " mm onto the floor.",
  sit: () => "The person sits down slowly (at most 0.1 m/s) until the object carries their whole weight.",
  stand: () => "The person steps on and stands still.",
  hold: p => "Hold " + p.s + " s with nothing added (is it at rest?).",
  load: (p, X) => (p.rig ? "The test rig pushes " : "A force of ") + p.N + " N " + X.dir(p.dir) + " on " + id(p.part) + ", " + X.pt(p) + "; ramped in over 0.8 s, then held.",
  carried: (p, X) => "A load of " + p.N + " N rests on " + id(p.part) + ", " + X.pt(p) + " (it rides along).",
  load_open: (p, X) => "With the part opened, " + p.N + " N " + X.dir(p.dir) + " is applied on " + id(p.part) + ", " + X.pt(p) + ", then held.",
  load_hold: () => null,
  tilt_sweep: (p, X) => "The floor tilts" + (X.tdir[p.tdir] || "") + " at " + p.rate + "°/s up to " + p.deg + "° (or until the object tips).",
  on_slope: p => "The object stays on the " + p.deg + "° slope; we watch whether it rolls, slides or tips.",
  tip_back: p => "The attendant tips the object back " + p.deg + "° (at " + p.rate + "°/s), holds it " + p.s + " s, then sets it down.",
  walk: p => "The attendant walks forward: speeds up at " + p.a + " m/s² to " + p.v + " m/s and keeps going for " + p.m + " m" + (p.stop ? ", stopping after " + p.stop + " m" : "") + ". The object is moved only by the hands.",
  turn: p => "The attendant turns the object " + p.deg + "° on the spot at up to " + p.rate + "°/s.",
  release: p => "The person first undoes " + ids(p.parts) + " (latch or pin held out of the way).",
  op_turn: (p, X) => "A person turns " + id(p.part) + (p.deg != null ? " by " + p.deg + "°" : p.mm != null ? " (hand travel " + p.mm + " mm)" : "") + (p.joint ? " about joint " + id(p.joint) : p.axis ? " about the axis " + v3(p.axis) : "") + " relative to " + id(p.ref) + ", hand " + X.pt(p) + ", at " + p.speed + "°/s, with at most " + p.N + " N.",
  op_move: (p, X) => "A person moves " + id(p.part) + " " + p.mm + " mm " + X.dir(p.dir) + (p.joint ? " along joint " + id(p.joint) : "") + " relative to " + id(p.ref) + ", hand " + X.pt(p) + ", at " + p.speed + " mm/s, with at most " + p.N + " N.",
  op_back: p => "The person moves " + id(p.part) + " back " + travel(p, "°", " mm") + ", with at most " + p.N + " N.",
  moving: p => "Parts that move with it: " + ids(p.parts) + ".",
  overpull: p => "The hand keeps pulling up to " + p.mm + " mm to find the end stop.",
  let_go: p => "The person lets go and waits " + p.s + " s.",
  watch: p => "Then " + p.s + " s of watching: does " + id(p.part) + " move relative to " + id(p.ref) + "?",
  watch_pose: p => "The object is then watched for " + p.s + " s."
 },
 c: {
  loaded_parts_present: p => "Every part the test acts on exists in the design" + (p.parts && p.parts.length ? ": " + ids(p.parts) : "") + ".",
  operates: p => p.steps.map(s => id(s.part) + " reaches its " + travel(s, "°", " mm") + " of travel with at most " + s.N + " N at the hand, staying within " + s.axis + " mm of its axis.").join(" "),
  stops: p => p.steps.map(s => id(s.part) + " is stopped by an end stop before " + s.mm + " mm.").join(" "),
  after_ok: p => p.steps.map(s => "After letting go, " + id(s.part) + (s.expect === "return" ? " returns to its start" : " stays where it was left") + " (within " + s.tol + " mm).").join(" "),
  watch_ok: p => p.w.map(w => id(w.part) + " moves " + [w.max_mm != null && "at most " + w.max_mm + " mm", w.max_deg != null && "at most " + w.max_deg + "°", w.min_mm != null && "at least " + w.min_mm + " mm", w.min_deg != null && "at least " + w.min_deg + "°"].filter(Boolean).join(" and ") + " relative to " + id(w.ref) + ".").join(" "),
  pose_reached: () => "The posed joints start at their set position.",
  pose_held: () => "The posed joints stay within 2° / 5 mm of it.",
  completes: p => "The attendant completes the " + (p.m != null ? p.m + " m " : "") + "push within human force limits.",
  force_to_operate: () => "The push force stays within the stated limit.",
  turning_circle: () => "The turn is completed; the space swept stays within the stated diameter.",
  fasteners_ok: () => "No fastener breaks or tears out (a fastener breaks when its load is above its rated capacity for 20 ms).",
  stays_together: () => "Nothing comes off and no fastener breaks.",
  no_collapse: p => "No part moves more than " + p.mm + " mm from its place on the object (measured against " + id(p.root) + ").",
  no_tip: p => "The object tilts at most " + p.deg + "°.",
  stays_upright: p => "The object stays upright: " + id(p.root) + " and the heaviest fixed part tilt at most " + p.deg + "°.",
  tip_angle: p => "The object does not tip over before the floor reaches " + p.deg + "°.",
  no_slide: p => id(p.root) + " slides at most " + p.mm + " mm on the floor.",
  stays_put: p => id(p.root) + " moves at most " + p.mm + " mm on the floor.",
  occupant_stays: p => "The seated person ends less than " + p.mm + " mm from where they sat."
 },
 how: { static: m => "We measure on the design: " + m + ".", formula: m => "We calculate from the design: " + m + ".", design: m => "We check on the design: " + m + ".", cost: m => "We estimate the cost: " + m + "." },
 lim: (L, X) => "The value is " + lim(L, L.ge, L.le, L.u, X.W) + ".", has: "The design has this feature.", none_pass: "Cannot be judged yet; counted as not verified.", pend_pass: "Not judged until the simulator or formula exists."
},
zh: { ...ZH,
 tdir: { fb: "（前后方向）", side: "（侧向）" },
 s: {
  obj_stand: p => "物体按设计立在地面上，上面没有任何东西" + (p.root ? "（参考零件 " + id(p.root) + "）" : "") + "。",
  obj_drop: p => "物体被举在离地 " + p.mm + " mm 处。",
  obj_lift: p => "一个人握住 " + ids(p.parts) + "，把物体抬离地面 " + p.mm + " mm。",
  pose: p => "开始前，关节被设置为 " + p.j.map(([j, v, u]) => id(j) + " = " + v + " " + u).join("，") + "（相对绘制姿态）；只靠设计本身保持在该位置。",
  floor: p => "地面：" + (p.kind === "tile" ? "硬质瓷砖" : p.kind) + "，摩擦系数 μ = " + p.mu + "。",
  slope: (p, X) => "地面倾斜 " + p.deg + "°" + (X.tdir[p.tdir] || "") + "。",
  kerb: p => "前方 " + p.ahead + " mm 处有一个高 " + p.h + " mm 的路沿台阶。",
  obstacle: p => "前方 " + p.ahead + " mm 处有一个高 " + p.h + " mm 的障碍物。",
  restrain: p => ids(p.parts) + (p.op ? " 由人的另一只手固定不动。" : " 固定在试验台上。"),
  foot_stops: () => "地面上围绕支脚放置低挡块：物体不能滑走，但仍可能倾翻。",
  lock_wheels: () => "车轮和脚轮已锁定。",
  occupant: p => "一个" + (p.kg ? " " + p.kg + " kg 的" : "") + "坐姿人体（ISO 7176-11 人体替代模型）在座面" + (p.seat ? " " + id(p.seat) + " " : "") + "上方稍高处等待。",
  stander: p => "一个 " + p.kg + " kg 的站立者，双脚踩在 " + ids(p.feet) + " 上。",
  attendant: p => "一名 75 kg 的护理者站在后方，双手握住 " + (p.grips && p.grips.length ? ids(p.grips) : "把手") + "；推力最多 200 N，拉力最多 145 N，超过 250 N 会松手（EN 1005-3）。"
 },
 a: {
  settle: p => "在 " + p.s + " s 内施加重力，空载物体稳定下来。",
  drop: p => "松开物体，让它从 " + p.mm + " mm 高处落到地面。",
  sit: () => "人缓慢坐下（不超过 0.1 m/s），直到物体承担其全部体重。",
  stand: () => "人踩上去并站稳。",
  hold: p => "保持 " + p.s + " s，不再加载（检查是否静止）。",
  load: (p, X) => (p.rig ? "试验台" : "") + "在 " + id(p.part) + " 上" + X.pt(p) + "，" + X.dir(p.dir) + "施加 " + p.N + " N 的力；0.8 s 内逐渐加上，然后保持。",
  carried: (p, X) => id(p.part) + " 上" + X.pt(p) + "放有 " + p.N + " N 的载荷（随物体一起移动）。",
  load_open: (p, X) => "零件打开后，在 " + id(p.part) + " 上" + X.pt(p) + "，" + X.dir(p.dir) + "施加 " + p.N + " N，然后保持。",
  load_hold: () => null,
  tilt_sweep: (p, X) => "地面" + (X.tdir[p.tdir] || "") + "以 " + p.rate + "°/s 倾斜，直到 " + p.deg + "°（或直到物体倾翻）。",
  on_slope: p => "物体停在 " + p.deg + "° 的坡面上；观察它是否滚动、滑动或倾翻。",
  tip_back: p => "护理者将物体向后倾斜 " + p.deg + "°（" + p.rate + "°/s），保持 " + p.s + " s，然后放下。",
  walk: p => "护理者向前走：以 " + p.a + " m/s² 加速到 " + p.v + " m/s，并保持前进 " + p.m + " m" + (p.stop ? "，走 " + p.stop + " m 后停下" : "") + "。物体只由双手推动。",
  turn: p => "护理者以最多 " + p.rate + "°/s 原地转动物体 " + p.deg + "°。",
  release: p => "人先解开 " + ids(p.parts) + "（插销或锁扣被拿开）。",
  op_turn: (p, X) => "一个人相对 " + id(p.ref) + (p.joint ? " 绕关节 " + id(p.joint) : p.axis ? " 绕轴 " + v3(p.axis) : "") + " 转动 " + id(p.part) + (p.deg != null ? " " + p.deg + "°" : p.mm != null ? "（手移动 " + p.mm + " mm）" : "") + "，手" + X.pt(p) + "，速度 " + p.speed + "°/s，手力最多 " + p.N + " N。",
  op_move: (p, X) => "一个人相对 " + id(p.ref) + X.dir(p.dir) + "移动 " + id(p.part) + " " + p.mm + " mm" + (p.joint ? "（沿关节 " + id(p.joint) + "）" : "") + "，手" + X.pt(p) + "，速度 " + p.speed + " mm/s，手力最多 " + p.N + " N。",
  op_back: p => "人把 " + id(p.part) + " 移回 " + travel(p, "°", " mm") + "，手力最多 " + p.N + " N。",
  moving: p => "随之运动的零件：" + ids(p.parts) + "。",
  overpull: p => "手继续拉到 " + p.mm + " mm，以找到终点挡块。",
  let_go: p => "人松手并等待 " + p.s + " s。",
  watch: p => "随后观察 " + p.s + " s：" + id(p.part) + " 相对 " + id(p.ref) + " 是否移动？",
  watch_pose: p => "随后观察物体 " + p.s + " s。"
 },
 c: {
  loaded_parts_present: p => "测试作用的每个零件都存在于设计中" + (p.parts && p.parts.length ? "：" + ids(p.parts) : "") + "。",
  operates: p => p.steps.map(s => id(s.part) + " 达到 " + travel(s, "°", " mm") + " 的行程，手力不超过 " + s.N + " N，且偏离其轴线不超过 " + s.axis + " mm。").join(""),
  stops: p => p.steps.map(s => id(s.part) + " 在 " + s.mm + " mm 之前被终点挡块挡住。").join(""),
  after_ok: p => p.steps.map(s => "松手后，" + id(s.part) + (s.expect === "return" ? " 回到起始位置" : " 停留在松手时的位置") + "（误差 " + s.tol + " mm 以内）。").join(""),
  watch_ok: p => p.w.map(w => id(w.part) + " 相对 " + id(w.ref) + " 的移动" + [w.max_mm != null && "不超过 " + w.max_mm + " mm", w.max_deg != null && "不超过 " + w.max_deg + "°", w.min_mm != null && "至少 " + w.min_mm + " mm", w.min_deg != null && "至少 " + w.min_deg + "°"].filter(Boolean).join("且") + "。").join(""),
  pose_reached: () => "设定姿态的关节从设定位置开始。",
  pose_held: () => "设定姿态的关节保持在 2° / 5 mm 以内。",
  completes: p => "护理者在人体力量限值内完成" + (p.m != null ? " " + p.m + " m 的" : "") + "推行。",
  force_to_operate: () => "推力不超过规定限值。",
  turning_circle: () => "完成转向；扫过的空间不超过规定直径。",
  fasteners_ok: () => "没有紧固件断裂或被拔出（载荷超过其额定承载力并持续 20 ms 即判为断裂）。",
  stays_together: () => "没有零件脱落，也没有紧固件断裂。",
  no_collapse: p => "没有零件偏离其在物体上的位置超过 " + p.mm + " mm（以 " + id(p.root) + " 为基准测量）。",
  no_tip: p => "物体倾斜不超过 " + p.deg + "°。",
  stays_upright: p => "物体保持直立：" + id(p.root) + " 和最重的固定零件倾斜不超过 " + p.deg + "°。",
  tip_angle: p => "地面倾斜到 " + p.deg + "° 之前物体不倾翻。",
  no_slide: p => id(p.root) + " 在地面上滑动不超过 " + p.mm + " mm。",
  stays_put: p => id(p.root) + " 在地面上移动不超过 " + p.mm + " mm。",
  occupant_stays: p => "坐着的人最终离其坐下的位置不到 " + p.mm + " mm。"
 },
 how: { static: m => "在设计上测量：" + m + "。", formula: m => "根据设计计算：" + m + "。", design: m => "在设计上检查：" + m + "。", cost: m => "估算成本：" + m + "。" },
 lim: (L, X) => "数值" + lim(L, L.ge, L.le, L.u, X.W) + "。", has: "设计具有这一特征。", none_pass: "目前无法判定；计为未验证。", pend_pass: "在仿真器或公式就绪之前不判定。"
},
hi: { ...HI,
 tdir: { fb: " (आगे-पीछे की दिशा में)", side: " (बगल की ओर)" },
 s: {
  obj_stand: p => "वस्तु डिज़ाइन के अनुसार फ़र्श पर खड़ी है, उस पर कुछ नहीं है" + (p.root ? " (संदर्भ भाग " + id(p.root) + ")" : "") + "।",
  obj_drop: p => "वस्तु को फ़र्श से " + p.mm + " mm ऊपर पकड़ा गया है।",
  obj_lift: p => "एक व्यक्ति वस्तु को " + ids(p.parts) + " से पकड़कर फ़र्श से " + p.mm + " mm ऊपर उठाए हुए है।",
  pose: p => "शुरू होने से पहले जोड़ इस स्थिति में रखे जाते हैं: " + p.j.map(([j, v, u]) => id(j) + " = " + v + " " + u).join(", ") + " (बनाई गई मुद्रा के सापेक्ष); उन्हें वहाँ केवल डिज़ाइन ही थामे रखता है।",
  floor: p => "फ़र्श: " + (p.kind === "tile" ? "कड़ी टाइल" : p.kind) + ", घर्षण गुणांक μ = " + p.mu + "।",
  slope: (p, X) => "फ़र्श " + p.deg + "° झुका हुआ है" + (X.tdir[p.tdir] || "") + "।",
  kerb: p => "आगे " + p.ahead + " mm पर " + p.h + " mm ऊँचा फ़ुटपाथ का किनारा है।",
  obstacle: p => "आगे " + p.ahead + " mm पर " + p.h + " mm ऊँची रुकावट है।",
  restrain: p => ids(p.parts) + (p.op ? " को व्यक्ति का दूसरा हाथ स्थिर पकड़े रहता है।" : " परीक्षण रिग से स्थिर बँधे हैं।"),
  foot_stops: () => "पायों के चारों ओर फ़र्श पर नीची रोकें: वस्तु खिसक नहीं सकती, पर पलट सकती है।",
  lock_wheels: () => "पहिये और कैस्टर लॉक हैं।",
  occupant: p => (p.kg ? p.kg + " kg का " : "") + "एक बैठा व्यक्ति (ISO 7176-11 शरीर मॉडल) सीट" + (p.seat ? " " + id(p.seat) : "") + " के ठीक ऊपर प्रतीक्षा करता है।",
  stander: p => p.kg + " kg का एक खड़ा व्यक्ति, पैर " + ids(p.feet) + " पर।",
  attendant: p => "75 kg का एक सहायक पीछे खड़ा है, हाथों से " + (p.grips && p.grips.length ? ids(p.grips) : "हैंडल") + " पकड़े; अधिकतम 200 N धकेलता, 145 N खींचता है, 250 N से ऊपर छोड़ देता है (EN 1005-3)।"
 },
 a: {
  settle: p => "गुरुत्व " + p.s + " s में चालू किया जाता है; खाली वस्तु स्थिर होती है।",
  drop: p => "वस्तु छोड़ी जाती है और " + p.mm + " mm नीचे फ़र्श पर गिरती है।",
  sit: () => "व्यक्ति धीरे-धीरे (अधिकतम 0.1 m/s) बैठता है, जब तक वस्तु उसका पूरा भार न उठा ले।",
  stand: () => "व्यक्ति ऊपर चढ़कर स्थिर खड़ा होता है।",
  hold: p => p.s + " s तक कुछ नहीं जोड़ा जाता (क्या वस्तु स्थिर है?)।",
  load: (p, X) => (p.rig ? "परीक्षण रिग " : "") + id(p.part) + " पर, " + X.pt(p) + ", " + X.dir(p.dir) + " " + p.N + " N का बल लगाया जाता है; 0.8 s में बढ़ाकर फिर बनाए रखा जाता है।",
  carried: (p, X) => id(p.part) + " पर, " + X.pt(p) + ", " + p.N + " N का भार रखा है (साथ चलता है)।",
  load_open: (p, X) => "भाग खोलने के बाद " + id(p.part) + " पर, " + X.pt(p) + ", " + X.dir(p.dir) + " " + p.N + " N लगाया जाता है और बनाए रखा जाता है।",
  load_hold: () => null,
  tilt_sweep: (p, X) => "फ़र्श" + (X.tdir[p.tdir] || "") + " " + p.rate + "°/s से " + p.deg + "° तक झुकता है (या जब तक वस्तु पलट न जाए)।",
  on_slope: p => "वस्तु " + p.deg + "° की ढलान पर रहती है; देखा जाता है कि वह लुढ़कती, खिसकती या पलटती है या नहीं।",
  tip_back: p => "सहायक वस्तु को " + p.deg + "° पीछे झुकाता है (" + p.rate + "°/s), " + p.s + " s रोकता है, फिर नीचे रखता है।",
  walk: p => "सहायक आगे चलता है: " + p.a + " m/s² से " + p.v + " m/s तक गति बढ़ाता है और " + p.m + " m चलता है" + (p.stop ? ", " + p.stop + " m के बाद रुकता है" : "") + "। वस्तु केवल हाथों से चलाई जाती है।",
  turn: p => "सहायक वस्तु को उसी जगह " + p.deg + "° घुमाता है, अधिकतम " + p.rate + "°/s।",
  release: p => "व्यक्ति पहले " + ids(p.parts) + " खोलता है (कुंडी या पिन हटा दी जाती है)।",
  op_turn: (p, X) => "एक व्यक्ति " + id(p.part) + " को " + id(p.ref) + " के सापेक्ष" + (p.joint ? " जोड़ " + id(p.joint) + " के चारों ओर" : p.axis ? " अक्ष " + v3(p.axis) + " के चारों ओर" : "") + (p.deg != null ? " " + p.deg + "°" : p.mm != null ? " (हाथ " + p.mm + " mm चलता है)" : "") + " घुमाता है; हाथ " + X.pt(p) + ", " + p.speed + "°/s, अधिकतम " + p.N + " N।",
  op_move: (p, X) => "एक व्यक्ति " + id(p.part) + " को " + id(p.ref) + " के सापेक्ष " + X.dir(p.dir) + " " + p.mm + " mm" + (p.joint ? " (जोड़ " + id(p.joint) + " के साथ)" : "") + " खिसकाता है; हाथ " + X.pt(p) + ", " + p.speed + " mm/s, अधिकतम " + p.N + " N।",
  op_back: p => "व्यक्ति " + id(p.part) + " को " + travel(p, "°", " mm") + " वापस ले जाता है, अधिकतम " + p.N + " N।",
  moving: p => "साथ चलने वाले भाग: " + ids(p.parts) + "।",
  overpull: p => "अंतिम रोक खोजने के लिए हाथ " + p.mm + " mm तक खींचता रहता है।",
  let_go: p => "व्यक्ति छोड़ देता है और " + p.s + " s प्रतीक्षा करता है।",
  watch: p => "फिर " + p.s + " s तक देखा जाता है: क्या " + id(p.part) + " " + id(p.ref) + " के सापेक्ष हिलता है?",
  watch_pose: p => "फिर वस्तु को " + p.s + " s तक देखा जाता है।"
 },
 c: {
  loaded_parts_present: p => "परीक्षण जिन भागों पर काम करता है वे सभी डिज़ाइन में हैं" + (p.parts && p.parts.length ? ": " + ids(p.parts) : "") + "।",
  operates: p => p.steps.map(s => id(s.part) + " अपनी " + travel(s, "°", " mm") + " की चाल पूरी करता है, हाथ का बल अधिकतम " + s.N + " N, और अपनी अक्ष से " + s.axis + " mm के भीतर रहता है।").join(" "),
  stops: p => p.steps.map(s => id(s.part) + " को " + s.mm + " mm से पहले अंतिम रोक थाम लेती है।").join(" "),
  after_ok: p => p.steps.map(s => "छोड़ने के बाद " + id(s.part) + (s.expect === "return" ? " अपनी शुरुआती जगह लौट आता है" : " वहीं रहता है जहाँ छोड़ा गया") + " (" + s.tol + " mm के भीतर)।").join(" "),
  watch_ok: p => p.w.map(w => id(w.part) + " " + id(w.ref) + " के सापेक्ष " + [w.max_mm != null && "अधिकतम " + w.max_mm + " mm", w.max_deg != null && "अधिकतम " + w.max_deg + "°", w.min_mm != null && "कम से कम " + w.min_mm + " mm", w.min_deg != null && "कम से कम " + w.min_deg + "°"].filter(Boolean).join(" और ") + " हिलता है।").join(" "),
  pose_reached: () => "निर्धारित जोड़ अपनी तय स्थिति से शुरू होते हैं।",
  pose_held: () => "निर्धारित जोड़ उस स्थिति से 2° / 5 mm के भीतर रहते हैं।",
  completes: p => "सहायक मानव बल सीमा के भीतर" + (p.m != null ? " " + p.m + " m का" : "") + " धक्का पूरा करता है।",
  force_to_operate: () => "धकेलने का बल बताई गई सीमा के भीतर रहता है।",
  turning_circle: () => "मोड़ पूरा होता है; घेरा गया स्थान बताए गए व्यास के भीतर रहता है।",
  fasteners_ok: () => "कोई फास्टनर टूटता या उखड़ता नहीं (भार 20 ms तक रेटेड क्षमता से ऊपर रहे तो फास्टनर टूटा माना जाता है)।",
  stays_together: () => "कुछ अलग नहीं होता और कोई फास्टनर नहीं टूटता।",
  no_collapse: p => "कोई भाग वस्तु पर अपनी जगह से " + p.mm + " mm से अधिक नहीं हिलता (" + id(p.root) + " के सापेक्ष मापा गया)।",
  no_tip: p => "वस्तु अधिकतम " + p.deg + "° झुकती है।",
  stays_upright: p => "वस्तु सीधी रहती है: " + id(p.root) + " और सबसे भारी स्थिर भाग अधिकतम " + p.deg + "° झुकते हैं।",
  tip_angle: p => "फ़र्श के " + p.deg + "° तक पहुँचने से पहले वस्तु नहीं पलटती।",
  no_slide: p => id(p.root) + " फ़र्श पर अधिकतम " + p.mm + " mm खिसकता है।",
  stays_put: p => id(p.root) + " फ़र्श पर अधिकतम " + p.mm + " mm हिलता है।",
  occupant_stays: p => "बैठा व्यक्ति अंत में अपनी बैठने की जगह से " + p.mm + " mm से कम दूर रहता है।"
 },
 how: { static: m => "डिज़ाइन पर मापा जाता है: " + m + "।", formula: m => "डिज़ाइन से गणना की जाती है: " + m + "।", design: m => "डिज़ाइन पर जाँचा जाता है: " + m + "।", cost: m => "लागत का अनुमान: " + m + "।" },
 lim: (L, X) => "मान " + lim(L, L.ge, L.le, L.u, X.W) + " होना चाहिए।", has: "डिज़ाइन में यह विशेषता है।", none_pass: "अभी आँका नहीं जा सकता; असत्यापित गिना जाता है।", pend_pass: "सिम्युलेटर या सूत्र उपलब्ध होने तक नहीं आँका जाता।"
}};
function line(lang, grp, item) {
  const X = T[lang] || T.en, [k, p] = item;
  const f = (X[grp] && X[grp][k]) || T.en[grp][k];
  if (!f) return k;
  try { return f(p || {}, X); } catch (e) { try { return T.en[grp][k](p || {}, T.en); } catch (e2) { return k; } }
}
/* the same load on several parts (slat_1 .. slat_13) becomes ONE line, with the number of parts and the total */
const SAME = { load: 1, load_open: 1, carried: 1 };
const NOTE = {
  en: (n, tot) => " (" + n + " parts: this force on each, " + tot + " N in total)",
  zh: (n, tot) => "（共 " + n + " 个零件：每个都施加这个力，合计 " + tot + " N）",
  hi: (n, tot) => " (" + n + " भाग: हर एक पर यह बल, कुल " + tot + " N)" };
function names(P) {
  const m = P.map(x => /^(.*?)(\d+)$/.exec(x));
  if (P.length > 2 && m.every(x => x && x[1] === m[0][1])) return P[0] + "` … `" + P[P.length - 1];
  return P.join("`, `");
}
function lines(lang, grp, items) {
  const out = [], at = {};
  for (const it of items) {
    const [k, p] = it;
    if (!SAME[k] || !p || !p.part) { out.push({ it }); continue; }
    const key = k + JSON.stringify(Object.assign({}, p, { part: 0 }));
    if (at[key]) { if (!at[key].P.includes(p.part)) at[key].P.push(p.part); else out.push({ it }); }
    else { at[key] = { it, P: [p.part] }; out.push(at[key]); }
  }
  return out.map(o => {
    if (!o.P || o.P.length < 2) return line(lang, grp, o.it);
    const p = Object.assign({}, o.it[1], { part: names(o.P) }), n = o.P.length;
    return line(lang, grp, [o.it[0], p]) + (NOTE[lang] || NOTE.en)(n, (Math.round(p.N * n)).toLocaleString("en-US"));
  });
}
return { T, line, lines };
})();

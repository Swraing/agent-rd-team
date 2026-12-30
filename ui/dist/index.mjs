import { createContext as e, useCallback as t, useContext as n, useEffect as r, useMemo as i, useRef as a, useState as o, useSyncExternalStore as s } from "react";
import { useAppApi as c, useChatLauncher as l, useNavigate as u } from "@kirocrew/app-sdk";
import { Fragment as d, jsx as f, jsxs as p } from "react/jsx-runtime";
import { MarkdownRenderer as m } from "@kirocrew/app-sdk/ui";
//#region src/board/format.ts
var h = "/api/apps/agent-rd-team", g = 2e3, _ = encodeURIComponent, v = {
	board: (e) => `${h}/board${e ? `?run=${_(e)}` : ""}`,
	runs: () => `${h}/runs`,
	stop: (e) => `${h}/runs/${_(e)}/stop`,
	role: (e, t) => `${h}/runs/${_(e)}/roles/${_(t)}`,
	file: (e, t, n, r) => `${h}/runs/${_(e)}/roles/${_(t)}/file?path=${_(n)}&view=${r}`,
	site: (e) => `${h}/runs/${_(e)}/site`,
	siteStop: (e) => `${h}/runs/${_(e)}/site/stop`,
	retry: (e) => `${h}/runs/${_(e)}/retry`,
	gate: (e) => `${h}/runs/${_(e)}/gate`,
	open: (e) => `${h}/runs/${_(e)}/open`,
	route: () => `${h}/route`,
	models: () => `${h}/models`,
	cleanup: () => `${h}/sessions/cleanup`,
	signoff: (e) => `${h}/runs/${_(e)}/signoff`,
	hide: (e) => `${h}/runs/${_(e)}/hide`,
	events: (e) => `${h}/runs/${_(e)}/events`,
	cto: () => `${h}/cto`,
	ctoOffline: () => `${h}/cto/offline`,
	ctoFlow: (e) => `${h}/cto/flow?run=${encodeURIComponent(e)}`
}, y = {
	waiting: {
		label: "等待中",
		tone: "idle",
		icon: "⏳",
		hint: "前置工作尚未合併，無法開始"
	},
	queued: {
		label: "已排入佇列",
		tone: "queue",
		icon: "⏸",
		hint: "已派工，Kiro Crew 尚未啟動此角色"
	},
	running: {
		label: "執行中",
		tone: "run",
		icon: "●",
		hint: "代理正在工作"
	},
	stalled: {
		label: "停滯",
		tone: "warn",
		icon: "⚠",
		hint: "Kiro Crew 將它標為停滯"
	},
	awaiting_approval: {
		label: "等待你核准",
		tone: "approve",
		icon: "✋",
		hint: "有一項工具呼叫等待你核准"
	},
	done: {
		label: "已完成 · 等待合併",
		tone: "done",
		icon: "✓",
		hint: "代理已完成，分支還未合併至執行分支"
	},
	merged: {
		label: "已合併",
		tone: "ok",
		icon: "✔",
		hint: "角色的分支已合併至執行分支"
	},
	fixing: {
		label: "修正中",
		tone: "fix",
		icon: "↻",
		hint: "測試失敗，退回修正中"
	},
	failed: {
		label: "失敗",
		tone: "bad",
		icon: "✕",
		hint: "此角色執行失敗"
	},
	skipped: {
		label: "已略過",
		tone: "idle",
		icon: "–",
		hint: "本輪不參與，因尚未加入 Crew 或未列入核准後的分工。請查看角色卡片上的原因。"
	}
}, b = {
	starting: {
		label: "啟動中",
		tone: "run",
		active: !0
	},
	running: {
		label: "進行中",
		tone: "run",
		active: !0
	},
	fixing: {
		label: "修正中",
		tone: "fix",
		active: !0
	},
	reviewing: {
		label: "審查中",
		tone: "run",
		active: !0
	},
	gating: {
		label: "等待你核准",
		tone: "approve",
		active: !0
	},
	done: {
		label: "已完成",
		tone: "ok",
		active: !1
	},
	failed: {
		label: "失敗",
		tone: "bad",
		active: !1
	},
	stopped: {
		label: "已停止",
		tone: "idle",
		active: !1
	}
}, x = {
	run: {
		icon: "🏁",
		label: "執行",
		tone: "info"
	},
	handoff: {
		icon: "📨",
		label: "交接",
		tone: "handoff"
	},
	spawned: {
		icon: "▶️",
		label: "開始",
		tone: "run"
	},
	tool: {
		icon: "🔧",
		label: "工具",
		tone: "idle"
	},
	committed: {
		icon: "📝",
		label: "提交",
		tone: "info"
	},
	merged: {
		icon: "⤵️",
		label: "合併",
		tone: "ok"
	},
	conflict: {
		icon: "⚡",
		label: "衝突",
		tone: "bad"
	},
	tests: {
		icon: "🧪",
		label: "測試",
		tone: "info"
	},
	bounce: {
		icon: "↩️",
		label: "已退回",
		tone: "bad"
	},
	violation: {
		icon: "🚫",
		label: "超出範圍",
		tone: "bad"
	},
	done: {
		icon: "✅",
		label: "已完成",
		tone: "ok"
	},
	failed: {
		icon: "❌",
		label: "失敗",
		tone: "bad"
	},
	review: {
		icon: "🔍",
		label: "審查",
		tone: "info"
	},
	ownership: {
		icon: "🧭",
		label: "分派",
		tone: "info"
	},
	skipped: {
		icon: "–",
		label: "已略過",
		tone: "idle"
	},
	gate: {
		icon: "✋",
		label: "等待核准",
		tone: "approve"
	},
	approved: {
		icon: "👍",
		label: "已核准",
		tone: "ok"
	},
	deployed: {
		icon: "🚀",
		label: "部署",
		tone: "ok"
	},
	standards: {
		icon: "📚",
		label: "符合的規範",
		tone: "info"
	},
	signoff: {
		icon: "✍️",
		label: "已簽核",
		tone: "approve"
	},
	plan: {
		icon: "🗂️",
		label: "分工提案",
		tone: "handoff"
	},
	member: {
		icon: "⏸",
		label: "缺少成員",
		tone: "warn"
	},
	talk: {
		icon: "💬",
		label: "討論",
		tone: "approve"
	}
}, S = {
	pass: {
		label: "通過",
		glyph: "✓"
	},
	fail: {
		label: "失敗",
		glyph: "✕"
	},
	skip: {
		label: "已略過",
		glyph: "–"
	}
};
function C(e) {
	return e.status === "done" && e.writable.length === 0 ? {
		label: "已完成",
		tone: "ok",
		icon: "✔",
		hint: "此角色只讀取資料，做完工作即算完成"
	} : y[e.status] ?? {
		label: String(e.status),
		tone: "idle",
		icon: "•",
		hint: ""
	};
}
function w(e) {
	return S[e] ?? {
		label: e,
		glyph: "?"
	};
}
function T(e) {
	return b[e] ?? {
		label: e,
		tone: "idle",
		active: !1
	};
}
var E = (e) => e.status === "merged" || e.status === "done" && e.writable.length === 0, D = JSON.parse(String.raw`{"\u65b0\u5e94\u7528": "New app", "\u65b0\u529f\u80fd": "New feature", "\u4fee\u590d": "Fix", "\u5c0f": "Small", "\u4e2d": "Medium", "\u5927": "Large", "\u7535\u5546": "E-commerce", "\u79fb\u52a8\u5e94\u7528": "Mobile app", "\u5ba2\u6237\u5173\u7cfb\u7ba1\u7406": "CRM", "\u4f9b\u5e94\u94fe": "Supply chain", "\u5185\u90e8\u7cfb\u7edf": "Internal systems", "\u8fd0\u8425\u90e8": "Operations", "\u7528\u6237\u4f53\u9a8c\u7ec4": "UX group", "\u4f1a\u5458\u8fd0\u8425\u90e8": "Membership operations", "\u4f9b\u5e94\u94fe\u7ba1\u7406\u90e8": "Supply chain management", "\u884c\u653f\u90e8": "Administration", "\u4eba\u529b\u8d44\u6e90\u90e8": "HR", "\u5546\u54c1\u90e8": "Merchandising", "\u5e02\u573a\u90e8": "Marketing", "\u5ba2\u670d\u4e2d\u5fc3": "Customer care", "\u7ebf\u4e0a\u76d1\u63a7": "Online monitoring"}`), O = JSON.parse(String.raw`{"\u9700\u6c42": "Requirement", "\u7f3a\u9677": "Defect"}`), k = {
	Requirement: "需求",
	Defect: "缺陷"
}, A = (e) => k[O[e] ?? e] ?? e, j = {
	"New app": "新應用程式",
	"New feature": "新功能",
	Fix: "修正",
	Small: "小型",
	Medium: "中型",
	Large: "大型",
	"E-commerce": "電子商務",
	"Mobile app": "行動應用程式",
	CRM: "CRM",
	"Supply chain": "供應鏈",
	"Internal systems": "內部系統",
	Operations: "營運部",
	"UX group": "使用者體驗組",
	"Membership operations": "會員營運部",
	"Supply chain management": "供應鏈管理部",
	Administration: "行政部",
	HR: "人資部",
	Merchandising: "商品部",
	Marketing: "行銷部",
	"Customer care": "客服中心",
	"Online monitoring": "線上監控"
}, M = (e) => D[e] ?? e, N = (e) => j[M(e)] ?? e, P = [
	{
		key: "ideation",
		n: "1",
		title: "構想",
		en: "Ideation"
	},
	{
		key: "inception",
		n: "2",
		title: "啟動",
		en: "Inception"
	},
	{
		key: "construction",
		n: "3",
		title: "建置",
		en: "Construction"
	},
	{
		key: "review",
		n: "✓",
		title: "審查關卡",
		en: "Review gate"
	},
	{
		key: "operation",
		n: "4",
		title: "營運",
		en: "Operation"
	}
], F = /* @__PURE__ */ new Set([
	"running",
	"fixing",
	"stalled",
	"awaiting_approval"
]), I = /* @__PURE__ */ new Set(["running", "fixing"]), L = /* @__PURE__ */ new Set(["done", "merged"]), R = (e) => b[e]?.active ?? !1;
function z(e) {
	let t = Math.max(0, Math.floor(e)), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
	return `${n ? `${n}:${String(r).padStart(2, "0")}` : r}:${String(i).padStart(2, "0")}`;
}
function B(e) {
	let t = Math.max(0, Math.round(e));
	if (t < 60) return `${t} 秒`;
	let n = Math.round(t / 60);
	if (n < 60) return `${n} 分鐘`;
	let r = Math.floor(n / 60), i = n % 60;
	return i ? `${r} 小時 ${i} 分鐘` : `${r} 小時`;
}
function V(e) {
	let t = Math.max(0, Math.round(e));
	if (t < 5) return "剛剛";
	if (t < 60) return `${t}秒前`;
	let n = Math.floor(t / 60);
	if (n < 60) return `${n}分鐘前`;
	let r = Math.floor(n / 60);
	return r < 24 ? `${r}小時前` : `${Math.floor(r / 24)}天前`;
}
function ee(e) {
	return e == null || !Number.isFinite(e) ? "—" : e >= 100 ? String(Math.round(e)) : (Math.round(e * 10) / 10).toFixed(1);
}
function te(e) {
	return {
		saved_s: Math.max(0, e.serial_s - e.wall_s),
		speedup: e.wall_s > 0 && e.serial_s > 0 ? e.serial_s / e.wall_s : null
	};
}
function ne(e, t) {
	let n = new Map(t.map((e) => [e.key, e]));
	return e.depends_on.map((e) => n.get(e)).filter((e) => !!e && e.status !== "merged");
}
function re(e, t) {
	let n = ne(e, t);
	return n.length ? `正在等待 ${n.map((e) => e.title).join(", ")}` : e.depends_on.length ? "前置工作都已合併，即將開始" : "即將開始";
}
var ie = [
	{
		prefix: "AC",
		label: "功能"
	},
	{
		prefix: "RULE",
		label: "業務規則"
	},
	{
		prefix: "ACC",
		label: "帳號安全"
	},
	{
		prefix: "PII",
		label: "個人資料"
	},
	{
		prefix: "SEC",
		label: "安全"
	},
	{
		prefix: "FE",
		label: "前端工程"
	},
	{
		prefix: "UX",
		label: "使用者體驗"
	},
	{
		prefix: "BR",
		label: "品牌"
	},
	{
		prefix: "COMP",
		label: "合規"
	},
	{
		prefix: "STORE",
		label: "商店上架"
	},
	{
		prefix: "PRC",
		label: "價格合規"
	},
	{
		prefix: "MGN",
		label: "毛利"
	},
	{
		prefix: "PP",
		label: "價格保障"
	},
	{
		prefix: "DATA",
		label: "資料"
	}
];
function ae(e) {
	let t = e ? e.split("-")[0] : "", n = ie.findIndex((e) => e.prefix === t);
	return n < 0 ? ie.length : n;
}
function oe(e) {
	let t = e ? /(\d+)/.exec(e) : null;
	return t ? ae(e) * 1e6 + Number(t[1]) : 1e9;
}
var se = (e) => e.replace(/\/+$/, "").split("/").pop() || e;
function ce(e) {
	let t = 0;
	for (let n of e) t += le(n);
	return t;
}
function le(e) {
	let t = e.codePointAt(0) ?? 0;
	return t === 32 ? .3 : t > 126976 ? 1.2 : t >= 11904 && t <= 40959 || t >= 65280 && t <= 65519 || t >= 12288 && t <= 12351 ? 1 : .58;
}
function H(e, t) {
	if (ce(e) <= t) return e;
	let n = "", r = 0;
	for (let i of e) {
		let e = le(i);
		if (r + e > t - .8) break;
		n += i, r += e;
	}
	return `${n.trimEnd()}…`;
}
function ue(e, t) {
	let n = (e ?? "").toLowerCase(), r = t.toLowerCase();
	return n === "read" || /read|cat\b|view/.test(r) ? "📖" : n === "write" || n === "edit" || /write|edit|patch|replace/.test(r) ? "✏️" : n === "search" || /grep|glob|search|find/.test(r) ? "🔎" : n === "shell" || /bash|shell|exec|command/.test(r) ? "⌘" : /web|fetch|http/.test(r) ? "🌐" : "🔧";
}
function de(e) {
	let t = /(\d+)\s*\/\s*(\d+)/.exec(e);
	if (!t) return null;
	let n = Number(t[1]), r = Number(t[2]);
	return r > 0 && n <= r ? {
		passed: n,
		total: r
	} : null;
}
function U(e, t) {
	return e.role === t || e.from === t || e.to === t;
}
var W = [
	{
		key: "aidlc-product-agent",
		name: "產品"
	},
	{
		key: "aidlc-architect-agent",
		name: "架構"
	},
	{
		key: "aidlc-design-agent",
		name: "設計"
	},
	{
		key: "aidlc-developer-agent",
		name: "開發"
	},
	{
		key: "aidlc-quality-agent",
		name: "品質"
	},
	{
		key: "aidlc-devsecops-agent",
		name: "安全"
	},
	{
		key: "aidlc-compliance-agent",
		name: "合規"
	},
	{
		key: "aidlc-pipeline-deploy-agent",
		name: "部署流程"
	},
	{
		key: "aidlc-aws-platform-agent",
		name: "AWS 平台"
	},
	{
		key: "aidlc-operations-agent",
		name: "營運"
	},
	{
		key: "aidlc-delivery-agent",
		name: "交付"
	},
	{
		key: "aidlc-architecture-reviewer-agent",
		name: "架構審查"
	},
	{
		key: "aidlc-product-lead-agent",
		name: "產品負責人"
	},
	{
		key: "aidlc-composer-agent",
		name: "團隊組合規劃"
	}
], fe = { "larkspur-motion-agent": "品牌動態設計" }, pe = (e) => W.find((t) => t.key === e)?.name ?? fe[e] ?? e;
function me(e) {
	let t = e.replace(/^[a-z0-9]+-(.+-agent)$/, "aidlc-$1");
	return W.some((e) => e.key === t) ? t : "";
}
function he(e) {
	let t = new Set(W.map((e) => e.key)), n = [...new Set(e.flatMap((e) => e.aidlc_agent.split(",").map((e) => e.trim())).filter((e) => e && !t.has(e)))];
	return [...W.map((e) => ({
		...e,
		custom: !1
	})), ...n.map((e) => ({
		key: e,
		name: pe(e),
		custom: !0
	}))];
}
function G(e) {
	let t = (e) => e.split(",").map((e) => e.trim()).filter(Boolean);
	return {
		team: new Set(e.filter((e) => e.status !== "skipped").flatMap((e) => t(e.aidlc_agent))),
		used: new Set(e.filter((e) => e.status !== "skipped" && e.status !== "waiting").flatMap((e) => t(e.aidlc_agent))),
		busy: new Set(e.filter((e) => F.has(e.status) || e.status === "queued").flatMap((e) => t(e.aidlc_agent)))
	};
}
//#endregion
//#region src/board/layout.ts
var ge = 1320, K = 86, _e = 24, ve = 12, q = 26, ye = (e) => e === "review" ? "construction" : e, be = {
	top: 26,
	title: 16,
	group: 17,
	row: 16,
	gap: 3
};
function xe(e, t) {
	let n = [], r = (e, t) => {
		let r = n.find((t) => t.key === e);
		r ? r.keys.push(t) : n.push({
			key: e,
			keys: [t]
		});
	}, i = (e) => (e.aidlc_agent ?? "").split(",")[0]?.trim() || e.key;
	if (t?.length) {
		for (let e of t) r(e.member || e.key, e.key);
		for (let n of e) n.status !== "skipped" && !t.some((e) => e.key === n.key) && r(i(n), n.key);
		return n;
	}
	for (let t of e) t.status !== "skipped" && r(i(t), t.key);
	return n;
}
function Se(e, t) {
	let n = new Set(e.filter((e) => e.status === "skipped").map((e) => e.key));
	if (!n.size) return {
		roles: [...e],
		edges: t.map(([e, t]) => [e, t])
	};
	let r = new Map(e.map((e) => [e.key, e])), i = (e, t) => (r.get(e)?.depends_on ?? []).flatMap((e) => t.has(e) ? [] : (t.add(e), n.has(e) ? i(e, t) : [e])), a = e.filter((e) => !n.has(e.key)).map((e) => ({
		...e,
		depends_on: [...new Set(i(e.key, /* @__PURE__ */ new Set()))]
	}));
	return {
		roles: a,
		edges: a.flatMap((e) => e.depends_on.map((t) => [t, e.key]))
	};
}
var J = (e) => Math.round(e * 10) / 10;
function Ce(e, t) {
	let n = new Set(e.map((e) => e.key)), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = (e, t) => {
		n.has(e) && n.has(t) && e !== t && (r.has(t) || r.set(t, /* @__PURE__ */ new Set()), r.get(t).add(e), i.has(e) || i.set(e, /* @__PURE__ */ new Set()), i.get(e).add(t));
	};
	for (let t of e) for (let e of t.depends_on) a(e, t.key);
	for (let [e, n] of t) a(e, n);
	let o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), c = (e) => {
		let t = o.get(e);
		if (t !== void 0) return t;
		if (s.has(e)) return 0;
		s.add(e);
		let n = 0;
		for (let t of r.get(e) ?? []) n = Math.max(n, c(t) + 1);
		return s.delete(e), o.set(e, n), n;
	};
	for (let t of e) c(t.key);
	let l = new Map(o), u = (e) => !(i.get(e)?.size ?? 0);
	for (let t of e) {
		let e = [...i.get(t.key) ?? []];
		if (!e.length || !e.every(u)) continue;
		let n = Math.min(...e.map((e) => o.get(e) ?? 0)) - 1;
		n > (l.get(t.key) ?? 0) && l.set(t.key, n);
	}
	let d = we(e), f = (e) => (d ? (d.get(e) ?? 0) * 1e3 : 0) + (l.get(e) ?? 0), p = [...new Set(e.map((e) => f(e.key)))].sort((e, t) => e - t), m = new Map(p.map((e, t) => [e, t]));
	return new Map(e.map((e) => [e.key, m.get(f(e.key)) ?? 0]));
}
function we(e) {
	let t = new Map(P.map((e, t) => [e.key, t]));
	return !e.length || !e.every((e) => ye(e.phase) && t.has(ye(e.phase))) ? null : new Map(e.map((e) => [e.key, t.get(ye(e.phase))]));
}
function Te(e, t) {
	let n = 1 - t, r = n * n * n, i = 3 * n * n * t, a = 3 * n * t * t, o = t * t * t;
	return {
		x: r * e[0].x + i * e[1].x + a * e[2].x + o * e[3].x,
		y: r * e[0].y + i * e[1].y + a * e[2].y + o * e[3].y
	};
}
var Ee = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
}), De = (e, t) => [
	e,
	Ee(e, t, 1 / 3),
	Ee(e, t, 2 / 3),
	t
];
function Oe(e, t) {
	let n = (t.x - e.x) / 2;
	return [
		e,
		{
			x: e.x + n,
			y: e.y
		},
		{
			x: t.x - n,
			y: t.y
		},
		t
	];
}
var ke = (e, t) => [
	e,
	{
		x: t.x,
		y: e.y
	},
	{
		x: t.x,
		y: e.y
	},
	t
], Ae = (e, t) => [
	e,
	{
		x: e.x,
		y: t.y
	},
	{
		x: e.x,
		y: t.y
	},
	t
];
function je(e) {
	return e.slice().reverse().map((e) => [
		e[3],
		e[2],
		e[1],
		e[0]
	]);
}
function Me(e) {
	if (!e.length) return "";
	let t = (e) => `${J(e.x)},${J(e.y)}`;
	return `M${t(e[0][0])}${e.map((e) => ` C${t(e[1])} ${t(e[2])} ${t(e[3])}`).join("")}`;
}
function Y(e) {
	let t = e.map((e) => {
		let t = 0, n = e[0];
		for (let r = 1; r <= 12; r++) {
			let i = Te(e, r / 12);
			t += Math.hypot(i.x - n.x, i.y - n.y), n = i;
		}
		return t;
	});
	return {
		segs: e,
		lens: t,
		total: t.reduce((e, t) => e + t, 0)
	};
}
function Ne(e, t) {
	let n = e.segs.length;
	if (!n) return {
		x: 0,
		y: 0
	};
	let r = Math.min(1, Math.max(0, t)) * e.total;
	for (let t = 0; t < n; t++) {
		let i = e.lens[t];
		if (r <= i || t === n - 1) return Te(e.segs[t], i > 0 ? Math.min(1, r / i) : 1);
		r -= i;
	}
	return e.segs[n - 1][3];
}
function Pe(e, t, n, r, i) {
	let a = {
		x: e.x + 92,
		y: e.y
	}, o = {
		x: t.x - 92,
		y: t.y
	};
	if (t.stage <= e.stage) {
		let n = {
			x: Math.max(a.x, t.x + 92) + 40,
			y: (e.y + t.y) / 2
		};
		return [Oe(a, n), Oe(n, {
			x: t.x + 92,
			y: t.y
		})];
	}
	let s = [a];
	for (let c = e.stage + 1; c < t.stage; c++) {
		let e = n[c], t = (e.x - a.x) / (o.x - a.x || 1), l = a.y + (o.y - a.y) * t, u = e.keys.map((e) => r.get(e)).sort((e, t) => e.y - t.y).map((e) => [e.y - 40 - ve, e.y + 40 + ve + q]).reduce((e, t) => {
			let n = e[e.length - 1];
			return n && t[0] <= n[1] ? n[1] = Math.max(n[1], t[1]) : e.push([...t]), e;
		}, []), d = 0;
		for (let [e, t] of u) if (l > e && l < t) {
			d = l - e < t - l ? -1 : 1, l = d < 0 ? e : t;
			break;
		}
		let f = `${c}:${Math.round(l)}`, p = i.get(f) ?? 0;
		i.set(f, p + 1), p && (l += (d || (p % 2 ? 1 : -1)) * 7 * (d ? p : Math.ceil(p / 2))), s.push({
			x: e.x - 92 - 10,
			y: l
		}, {
			x: e.x + 92 + 10,
			y: l
		});
	}
	s.push(o);
	let c = [];
	for (let e = 0; e < s.length - 1; e++) c.push(e % 2 == 1 ? De(s[e], s[e + 1]) : Oe(s[e], s[e + 1]));
	return c;
}
var Fe = 1640, Ie = 176, Le = 96, Re = 92, ze = P.filter((e) => e.key !== "review"), Be = 212;
function Ve(e, t, n) {
	let r = Ce(e, t), i = we(e) !== null, a = Math.max(1, ...e.map((e) => (r.get(e.key) ?? 0) + 1)), o = Array.from({ length: a }, (e, t) => ({
		index: t,
		x: 0,
		keys: [],
		phase: ""
	}));
	for (let t of e) {
		let e = o[r.get(t.key) ?? 0];
		e.keys.push(t.key), i && (e.phase = ye(t.phase) ?? "");
	}
	let s = Math.max(1, ...o.map((e) => e.keys.length)), c = new Set(o.map((e) => e.phase)), l = Math.max(-1, ...ze.map((e, t) => c.has(e.key) ? t : -1)), u = i ? ze.filter((e, t) => t < l && !c.has(e.key)) : [], d = (e) => u.filter((t) => ze.indexOf(t) < ze.findIndex((t) => t.key === e)).length, f = 116 + (i ? Ie : 0), p = 162 + (i ? Le : 0) + u.length * Re, m = Math.max(i ? Fe : ge, J(f + (a - 1) * Be + p)), h = m - p, g = a > 1 ? (h - f) / (a - 1) : 0, _ = i ? xe(e, n) : [], v = K + We.h - 6 + be.top + be.title + _.reduce((e, t) => e + be.group + t.keys.length * be.row + be.gap, 0), y = Math.max(K + (s - 1) * 100 + 80 + 58, i ? v + 40 : 0), b = K + (y - 58 - K) / 2, x = /* @__PURE__ */ new Map(), S = /* @__PURE__ */ new Map();
	o.forEach((e, t) => {
		e.x = J((a > 1 ? f + t * g : ge / 2 - 40) + (i ? d(e.phase) * Re : 0));
		let n = e.keys.length;
		e.keys.forEach((r, i) => {
			x.set(r, {
				key: r,
				stage: t,
				row: i,
				x: e.x,
				y: J(b + (i - (n - 1) / 2) * 100)
			}), S.set(r, J(e.x + 92 + 18 + 20 * i));
		});
	});
	let C = /* @__PURE__ */ new Map(), w = [];
	for (let [e, n] of t) {
		let t = x.get(e), r = x.get(n);
		if (!t || !r || e === n) continue;
		let i = Pe(t, r, o, x, C);
		w.push({
			from: e,
			to: n,
			path: i,
			d: Me(i)
		});
	}
	let T = {
		x: m - 42,
		y,
		r: 28
	}, E = [];
	if (i) {
		for (let e of P) {
			let t = o.filter((t) => t.phase === e.key);
			t.length && E.push({
				...e,
				x1: J(t[0].x - 92 - 14),
				x2: J(t[t.length - 1].x + 92 + 14),
				used: !0
			});
		}
		for (let e = 1; e < E.length; e++) {
			let t = (E[e - 1].x2 - 14 - 92 + 92 + (E[e].x1 + 14)) / 2, n = (E[e - 1].x2 - 14 + (E[e].x1 + 14)) / 2 || t;
			E[e - 1].x2 = J(Math.min(E[e - 1].x2, n - 4)), E[e].x1 = J(Math.max(E[e].x1, n + 4));
		}
		for (let e of [...u].reverse()) {
			let t = E.filter((t) => ze.findIndex((e) => e.key === t.key) > ze.indexOf(e)).sort((e, t) => e.x1 - t.x1)[0];
			if (!t) continue;
			let n = J(t.x1 - 8);
			E.push({
				...e,
				x1: J(n - 80),
				x2: n,
				used: !1
			});
		}
		E.sort((e, t) => e.x1 - t.x1);
		let e = E.length ? E[E.length - 1].x2 : f;
		if (!E.some((e) => e.key === "operation")) {
			let t = P.find((e) => e.key === "operation");
			E.push({
				...t,
				x1: J(e + 16),
				x2: J(m - 20),
				used: !1
			});
		}
		E.length && E.unshift({
			key: "init",
			n: "0",
			title: "初始化",
			en: "Initialization",
			x1: 8,
			x2: J(E[0].x1 - 8),
			used: !0
		});
	}
	let D = i ? {
		x: J(102),
		y: K + We.h / 2 - 6
	} : null;
	return {
		width: m,
		height: y + 44,
		nodes: x,
		stages: o,
		edges: w,
		rail: {
			x1: _e,
			x2: T.x - 28,
			y
		},
		station: T,
		mergeX: S,
		phases: E,
		orch: D
	};
}
var He = "tests", Ue = "orch", We = {
	w: 132,
	h: 76
};
function Ge(e, t, n) {
	if (t === "tests") return {
		x: e.station.x,
		y: e.station.y
	};
	if (t === "run") return {
		x: n,
		y: e.rail.y
	};
	if (t === "orch") return e.orch;
	let r = e.nodes.get(t);
	return r ? {
		x: r.x,
		y: r.y
	} : null;
}
function Ke(e, t, n) {
	if (t === "tests") return {
		x: e.station.x,
		y: e.station.y,
		w: e.station.r * 2,
		h: e.station.r * 2,
		rx: e.station.r
	};
	if (t === "run") return {
		x: n,
		y: e.rail.y,
		w: 22,
		h: 22,
		rx: 11
	};
	if (t === "orch") return e.orch ? {
		...e.orch,
		w: We.w,
		h: We.h,
		rx: 18
	} : null;
	let r = e.nodes.get(t);
	return r ? {
		x: r.x,
		y: r.y,
		w: 184,
		h: 80,
		rx: 16
	} : null;
}
var qe = 64;
function Je(e, t) {
	let n = e.orch, r = e.nodes.get(t);
	if (!n || !r) return null;
	let i = {
		x: n.x + We.w / 2,
		y: n.y
	}, a = r.x - 92 - 18, o = {
		x: Math.min(i.x + 28, a - 18),
		y: qe
	}, s = {
		x: a,
		y: Math.max(82, r.y - 18)
	}, c = {
		x: r.x - 92,
		y: r.y
	};
	return [
		Oe(i, o),
		De(o, {
			x: a - 18,
			y: qe
		}),
		ke({
			x: a - 18,
			y: qe
		}, s),
		Ae(s, c)
	];
}
function Ye(e, t) {
	let n = e.nodes.get(t), r = e.mergeX.get(t);
	if (!n || r === void 0) return null;
	let i = {
		x: n.x + 92,
		y: n.y
	}, a = {
		x: r,
		y: n.y + 24
	};
	return [ke(i, a), De(a, {
		x: r,
		y: e.rail.y
	})];
}
function Xe(e, t, n, r) {
	if (t === n) return null;
	let i = e.station;
	if (t === "orch" && e.orch && e.nodes.has(n)) return Je(e, n);
	if (n === "run" && e.nodes.has(t)) return Ye(e, t);
	if (t === "run" && n === "tests") return [De({
		x: Math.min(r, i.x - i.r - 20),
		y: e.rail.y
	}, {
		x: i.x - i.r,
		y: e.rail.y
	})];
	if (t === "tests" && e.nodes.has(n)) {
		let t = Ye(e, n), r = e.mergeX.get(n);
		return !t || r === void 0 ? null : [De({
			x: i.x - i.r,
			y: e.rail.y
		}, {
			x: r,
			y: e.rail.y
		}), ...je(t)];
	}
	if (e.nodes.has(t) && e.nodes.has(n)) {
		let r = e.edges.find((e) => e.from === t && e.to === n);
		if (r) return r.path;
		let i = e.nodes.get(t), a = e.nodes.get(n);
		return a.x >= i.x ? [Oe({
			x: i.x + 92,
			y: i.y
		}, {
			x: a.x - 92,
			y: a.y
		})] : [Oe({
			x: i.x - 92,
			y: i.y
		}, {
			x: a.x + 92,
			y: a.y
		})];
	}
	let a = Ge(e, t, r), o = Ge(e, n, r);
	return a && o ? [Oe(a, o)] : null;
}
function Ze(e, t) {
	for (let n = t.length - 1; n >= 0; n--) {
		if (t[n].status !== "merged") continue;
		let r = e.mergeX.get(t[n].role);
		if (r !== void 0) return r;
	}
	return e.rail.x1 + 120;
}
var Qe = (e) => e.events.reduce((e, t) => Math.max(e, t.seq), 0), $e = (e) => `${e.role}@${e.sha}@${e.status}`, et = (e, t) => `${e}#${t}`, tt = JSON.parse(String.raw`"\u4ea4\u7ed9"`), nt = JSON.parse(String.raw`"\u628a"`);
function rt(e) {
	let t = /^.+? handed (.+) to .+$/.exec(e);
	if (t) return H(t[1].trim(), 9);
	let n = e.indexOf(tt), r = n > 0 ? e.slice(0, n) : "", i = r.indexOf(nt);
	return i >= 0 && (r = r.slice(i + 1)), r = r.trim(), r ? H(r, 9) : null;
}
function it(e) {
	let t = e.match(/AC-\d+/g);
	return t?.length ? t.length > 2 ? `${t.slice(0, 2).join(", ")}…` : t.join(", ") : null;
}
function at(e, t, n) {
	let r = {
		key: et(t, e.seq),
		t: e.at,
		kind: e.kind
	}, i = (e) => e && n.roles.has(e) ? e : null, a = (e, t, n, i) => e ? {
		...r,
		from: e,
		to: e,
		tone: t,
		shape: n,
		prio: i
	} : null;
	switch (e.kind) {
		case "handoff": {
			let t = i(e.from), n = i(e.to) ?? i(e.role), o = typeof e.data?.carry == "string" && e.data.carry ? H(e.data.carry, 9) : rt(e.text);
			return t && n && t !== n ? {
				...r,
				from: t,
				to: n,
				tone: "handoff",
				shape: "comet",
				prio: 2,
				label: o
			} : a(n ?? t, "handoff", "ring", 2);
		}
		case "merged": {
			let t = i(e.from) ?? i(e.role);
			return t ? {
				...r,
				from: t,
				to: "run",
				tone: "merge",
				shape: "comet",
				prio: 3
			} : a("run", "merge", "check", 3);
		}
		case "tests": {
			let t = (typeof e.data?.passed == "number" && typeof e.data?.total == "number" ? {
				passed: e.data.passed,
				total: e.data.total
			} : null) ?? de(e.text) ?? (n.tests.total ? {
				passed: n.tests.passed,
				total: n.tests.total
			} : null), i = !!t && t.passed === t.total;
			return {
				...r,
				from: "run",
				to: He,
				tone: i ? "pass" : "fail",
				shape: "comet",
				prio: 3,
				label: t ? `${t.passed}/${t.total}` : null
			};
		}
		case "bounce": {
			let t = i(e.to) ?? i(e.role), n = Array.isArray(e.data?.cases) ? e.data.cases.filter((e) => typeof e == "string") : [], o = n.length ? n.length > 2 ? `${n.slice(0, 2).join(", ")}…` : n.join(", ") : it(e.text);
			if (e.from === "person") return a(t, "bounce", "cross", 3);
			let s = i(e.from) ?? (e.from === "run" ? "run" : "tests");
			return t ? {
				...r,
				from: s,
				to: t,
				tone: "bounce",
				shape: "comet",
				prio: 3,
				label: o
			} : a(He, "fail", "cross", 3);
		}
		case "conflict": return a(i(e.role) ?? i(e.from), "danger", "cross", 3);
		case "violation":
		case "failed": return a(i(e.role), "danger", "cross", 3);
		case "spawned": {
			let t = i(e.role);
			return t ? {
				...r,
				from: Ue,
				to: t,
				tone: "run",
				shape: "comet",
				prio: 2,
				label: null
			} : null;
		}
		case "gate": return a(i(e.role), "info", "ring", 3);
		case "member": return a(i(e.role), "info", "ring", 2);
		case "talk": return a(i(e.role), "info", "ring", 2);
		case "approved": return a(i(e.role), "ok", "check", 3);
		case "ownership": return a(Ue, "info", "ring", 2);
		case "skipped": return a(i(e.role), "tool", "ring", 1);
		case "done": return a(i(e.role), "ok", "check", 2);
		case "committed": return a(i(e.role), "info", "spark", 1);
		case "tool": return a(i(e.role), "tool", "spark", 0);
		case "review": return a(i(e.role) ?? i("reviewer"), "info", "ring", 1);
		case "run": return a("run", "info", "ring", 2);
		default: return null;
	}
}
function ot(e, t, n) {
	let r = et(t, e.seq), i = e.role && n.has(e.role) ? e.role : e.from && n.has(e.from) ? e.from : null;
	switch (e.kind) {
		case "conflict": return [...i ? [{
			key: r,
			target: i,
			tone: "bad",
			kind: e.kind
		}] : [], {
			key: r,
			target: "run",
			tone: "bad",
			kind: e.kind
		}];
		case "violation":
		case "failed": return i ? [{
			key: r,
			target: i,
			tone: "bad",
			kind: e.kind
		}] : [];
		default: return [];
	}
}
function st(e) {
	return {
		run: e,
		first: !0,
		fresh: [],
		items: [],
		flashes: [],
		flips: [],
		merges: [],
		lanes: [],
		announce: null
	};
}
function ct(e, t, n = {}) {
	let r = n.lateS ?? 30, i = n.max ?? 24;
	if (!e || e.id !== t.id || n.resync) return st(t.id);
	let a = Qe(e);
	if (Qe(t) < a) return st(t.id);
	let o = t.events.filter((e) => e.seq > a).sort((e, t) => e.seq - t.seq), s = new Set(t.roles.map((e) => e.key)), c = {
		roles: s,
		tests: t.tests
	}, l = [], u = [];
	for (let e of o) {
		if (n.at !== void 0 && n.at - e.at > r) continue;
		let i = at(e, t.id, c);
		i && l.push(i), u.push(...ot(e, t.id, s));
	}
	if (t.tests.total > 0 && t.tests.failed === 0 && (e.tests.failed > 0 || e.tests.total !== t.tests.total) && u.push({
		key: `${t.id}#green@${t.tests.at ?? ""}`,
		target: He,
		tone: "ok",
		kind: "tests"
	}), e.status !== "done" && t.status === "done") for (let e of t.roles) u.push({
		key: `${t.id}#done`,
		target: e.key,
		tone: "ok",
		kind: "run"
	});
	l.length > i && (l = l.slice().sort((e, t) => t.prio - e.prio || e.t - t.t).slice(0, i).sort((e, t) => e.t - t.t));
	let d = new Map(e.tests.cases.map((e) => [e.id, e.status])), f = t.tests.cases.filter((e) => d.has(e.id) && d.get(e.id) !== e.status).map((e) => ({
		id: e.id,
		from: d.get(e.id),
		to: e.status
	})), p = new Map(e.roles.map((e) => [e.key, e.status])), m = t.roles.filter((e) => p.has(e.key) && p.get(e.key) !== e.status).map((e) => ({
		key: e.key,
		from: p.get(e.key),
		to: e.status
	})), h = new Set(e.merges.map($e)), g = t.merges.map($e).filter((e) => !h.has(e));
	return {
		run: t.id,
		first: !1,
		fresh: o,
		items: l,
		flashes: u,
		flips: f,
		merges: g,
		lanes: m,
		announce: lt(e, t, o)
	};
}
function lt(e, t, n) {
	let r = [];
	e.status !== t.status && r.push(`執行狀態：${T(t.status).label.toLowerCase()}`), (e.tests.passed !== t.tests.passed || e.tests.total !== t.tests.total) && r.push(`測試 ${e.tests.passed}/${e.tests.total} → ${t.tests.passed}/${t.tests.total}`);
	let i = [...n].reverse().find((e) => e.kind === "bounce" || e.kind === "conflict" || e.kind === "violation" || e.kind === "failed");
	if (i && r.push(i.text), r.length < 2) {
		let e = [...n].reverse().find((e) => e.kind === "merged" || e.kind === "handoff" || e.kind === "done");
		e && r.push(e.text);
	}
	return r.length ? r.slice(0, 2).join("；") : null;
}
//#endregion
//#region src/board/hooks.ts
function ut(e) {
	let t = a(e);
	return t.current = e, t;
}
var dt = "(prefers-reduced-motion: reduce)";
function ft() {
	try {
		return typeof window < "u" && typeof window.matchMedia == "function" && !!window.matchMedia(dt)?.matches;
	} catch {
		return !1;
	}
}
function pt() {
	let [e, t] = o(ft);
	return r(() => {
		if (typeof window.matchMedia != "function") return;
		let e = window.matchMedia(dt);
		if (!e) return;
		let n = () => t(!!e.matches);
		return e.addEventListener?.("change", n), () => e.removeEventListener?.("change", n);
	}, []), e;
}
var mt = /* @__PURE__ */ new Set(), ht = null, gt = Date.now();
function _t(e) {
	return mt.add(e), ht ||= (gt = Date.now(), setInterval(() => {
		if (!(typeof document < "u" && document.hidden)) {
			gt = Date.now();
			for (let e of mt) e();
		}
	}, 1e3)), () => {
		mt.delete(e), !mt.size && ht && (clearInterval(ht), ht = null);
	};
}
function vt() {
	return s(_t, () => gt, () => gt);
}
var yt = e({
	at: Date.now() / 1e3,
	receivedAt: Date.now()
});
function bt() {
	let { at: e, receivedAt: t } = n(yt), r = vt();
	return e + Math.max(0, r - t) / 1e3;
}
function xt() {
	let { at: e } = n(yt);
	return Math.max(0, bt() - e);
}
function St(e, t = 900, n = !1) {
	let [i, s] = o(e), c = a(e), l = ut(i);
	return r(() => {
		if (n || typeof requestAnimationFrame != "function") {
			s(e);
			return;
		}
		if (c.current = l.current, c.current === e) return;
		let r = performance.now(), i = 0, a = () => {
			let n = Math.min(1, (performance.now() - r) / t), o = 1 - (1 - n) ** 3;
			s(c.current + (e - c.current) * o), n < 1 && (i = requestAnimationFrame(a));
		};
		return i = requestAnimationFrame(a), () => cancelAnimationFrame(i);
	}, [
		e,
		t,
		n,
		l
	]), i;
}
function Ct(e) {
	let t = a({
		v: e,
		n: 0
	});
	return Object.is(t.current.v, e) || (t.current = {
		v: e,
		n: t.current.n + 1
	}), t.current.n;
}
function wt(e, t) {
	if (!e || !t) return null;
	if (t === e) return [t, ""];
	if (t.startsWith(e)) return [e, t.slice(e.length)];
	for (let n = Math.min(e.length, t.length) - 1; n >= 12; n--) if (t.startsWith(e.slice(e.length - n))) return [t.slice(0, n), t.slice(n)];
	return null;
}
function Tt(e, t = !1) {
	let [n, i] = o({
		base: e ?? "",
		added: "",
		n: 0,
		fresh: !1
	}), s = a(e ?? "");
	r(() => {
		let n = e ?? "", r = s.current;
		if (s.current = n, n === r) return;
		let a = wt(r, n);
		if (t || !a || typeof window > "u") {
			i({
				base: n,
				added: "",
				n: 0,
				fresh: !t && !!n && !a
			});
			return;
		}
		let [o, c] = a;
		if (i({
			base: o,
			added: c,
			n: 0,
			fresh: !1
		}), !c) return;
		let l = Math.max(1, Math.ceil(c.length / 45)), u = window.setInterval(() => {
			i((e) => {
				let t = Math.min(e.added.length, e.n + l);
				return t >= e.added.length && window.clearInterval(u), {
					...e,
					n: t
				};
			});
		}, 28);
		return () => window.clearInterval(u);
	}, [e, t]);
	let c = n.n < n.added.length;
	return {
		shown: n.base + n.added.slice(0, n.n),
		typing: c,
		fresh: n.fresh
	};
}
//#endregion
//#region src/board/RoleIcon.tsx
var Et = {
	intent: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("circle", {
			cx: "12",
			cy: "12",
			r: "8.5"
		}),
		/* @__PURE__ */ f("circle", {
			cx: "12",
			cy: "12",
			r: "4.5"
		}),
		/* @__PURE__ */ f("path", { d: "M12 12h.01" })
	] }),
	feasibility: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("path", { d: "M12 4v15.5M8 19.5h8M5 7.5h14" }), /* @__PURE__ */ f("path", { d: "M5 7.5l-2.5 6a2.8 2.8 0 0 0 5 0L5 7.5zM19 7.5l-2.5 6a2.8 2.8 0 0 0 5 0L19 7.5z" })] }),
	scope: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("path", { d: "M10 6.5h10M10 12h10M10 17.5h10" }), /* @__PURE__ */ f("path", { d: "M3.8 6.5l1.4 1.4L8 5M3.8 12l1.4 1.4L8 10.5M3.8 17.5l1.4 1.4L8 16" })] }),
	pm: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("rect", {
			x: "5.5",
			y: "4.5",
			width: "13",
			height: "16",
			rx: "2"
		}),
		/* @__PURE__ */ f("path", { d: "M9.5 4.5V3.5h5v1" }),
		/* @__PURE__ */ f("path", { d: "M9 12.5l2 2 4-4" })
	] }),
	catalog: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("rect", {
			x: "4",
			y: "4",
			width: "6.5",
			height: "6.5",
			rx: "1.2"
		}),
		/* @__PURE__ */ f("rect", {
			x: "13.5",
			y: "4",
			width: "6.5",
			height: "6.5",
			rx: "1.2"
		}),
		/* @__PURE__ */ f("rect", {
			x: "4",
			y: "13.5",
			width: "6.5",
			height: "6.5",
			rx: "1.2"
		}),
		/* @__PURE__ */ f("rect", {
			x: "13.5",
			y: "13.5",
			width: "6.5",
			height: "6.5",
			rx: "1.2"
		})
	] }),
	detail: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("rect", {
			x: "4",
			y: "3.5",
			width: "16",
			height: "17",
			rx: "2"
		}),
		/* @__PURE__ */ f("rect", {
			x: "7",
			y: "6.5",
			width: "10",
			height: "6",
			rx: "1"
		}),
		/* @__PURE__ */ f("path", { d: "M7 15.5h10M7 18h6" })
	] }),
	cart: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("path", { d: "M3 4.5h2.5l2.2 10.5h10.6l2-7.5H6.6" }),
		/* @__PURE__ */ f("circle", {
			cx: "9.5",
			cy: "19",
			r: "1.4"
		}),
		/* @__PURE__ */ f("circle", {
			cx: "17",
			cy: "19",
			r: "1.4"
		})
	] }),
	security: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("path", { d: "M12 3.5l7.5 3v5.5c0 4.5-3.2 7.7-7.5 9-4.3-1.3-7.5-4.5-7.5-9V6.5l7.5-3z" }), /* @__PURE__ */ f("path", { d: "M9 12l2.2 2.2L15.5 10" })] }),
	architect: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("path", { d: "M12 3.5l8.5 4.5-8.5 4.5L3.5 8 12 3.5z" }),
		/* @__PURE__ */ f("path", { d: "M3.5 12.5l8.5 4.5 8.5-4.5" }),
		/* @__PURE__ */ f("path", { d: "M3.5 16.5l8.5 4 8.5-4" })
	] }),
	designer: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("path", { d: "M4.5 19.5l1-4L15.5 5.5l3 3-10 10-4 1z" }), /* @__PURE__ */ f("path", { d: "M13.5 7.5l3 3" })] }),
	tester: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("path", { d: "M9 3.5h6" }),
		/* @__PURE__ */ f("path", { d: "M10 3.5v6l-5 8.5a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3L14 9.5v-6" }),
		/* @__PURE__ */ f("path", { d: "M7.5 15.5h9" })
	] }),
	backend: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("rect", {
			x: "3.5",
			y: "4.5",
			width: "17",
			height: "6.5",
			rx: "1.5"
		}),
		/* @__PURE__ */ f("rect", {
			x: "3.5",
			y: "13",
			width: "17",
			height: "6.5",
			rx: "1.5"
		}),
		/* @__PURE__ */ f("path", { d: "M7 7.75h.01M7 16.25h.01" })
	] }),
	frontend: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("rect", {
		x: "3.5",
		y: "4.5",
		width: "17",
		height: "11.5",
		rx: "1.5"
	}), /* @__PURE__ */ f("path", { d: "M9 20h6M12 16v4" })] }),
	mobile: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("rect", {
		x: "7",
		y: "3",
		width: "10",
		height: "18",
		rx: "2"
	}), /* @__PURE__ */ f("path", { d: "M11 18h2" })] }),
	ops: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("path", { d: "M12 3.5l8 4.5v8L12 20.5 4 16V8l8-4.5z" }),
		/* @__PURE__ */ f("path", { d: "M4 8l8 4.5L20 8" }),
		/* @__PURE__ */ f("path", { d: "M12 12.5v8" })
	] }),
	deploy: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("path", { d: "M12 3c3 2.2 4.5 5.5 4.5 9.5l-2 3h-5l-2-3C7.5 8.5 9 5.2 12 3z" }),
		/* @__PURE__ */ f("circle", {
			cx: "12",
			cy: "9.5",
			r: "1.6"
		}),
		/* @__PURE__ */ f("path", { d: "M9.5 15.5l-2 3.5M14.5 15.5l2 3.5M12 16v4.5" })
	] }),
	motion: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("path", { d: "M3.5 18.5c4-1 7-4 8.5-9" }),
		/* @__PURE__ */ f("path", { d: "M17 3.5l1.1 2.4 2.4 1.1-2.4 1.1L17 10.5l-1.1-2.4-2.4-1.1 2.4-1.1z" }),
		/* @__PURE__ */ f("path", { d: "M6.5 6.5l.6 1.3 1.3.6-1.3.6-.6 1.3-.6-1.3-1.3-.6 1.3-.6z" })
	] }),
	compliance: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("path", { d: "M12 3.5l7 3v5.5c0 4.2-2.9 7.2-7 8.5-4.1-1.3-7-4.3-7-8.5V6.5l7-3z" }), /* @__PURE__ */ f("path", { d: "M9 12l2 2 4-4" })] }),
	reviewer: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("circle", {
		cx: "10.5",
		cy: "10.5",
		r: "6"
	}), /* @__PURE__ */ f("path", { d: "M15 15l5 5" })] }),
	knowledge: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("path", { d: "M12 6.5c-2-1.6-4.6-2-8-2v13c3.4 0 6 .4 8 2 2-1.6 4.6-2 8-2v-13c-3.4 0-6 .4-8 2z" }), /* @__PURE__ */ f("path", { d: "M12 6.5v13" })] }),
	product: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("rect", {
		x: "3.5",
		y: "3.5",
		width: "17",
		height: "17",
		rx: "2"
	}), /* @__PURE__ */ f("path", { d: "M3.5 9h17M9 9v11.5" })] })
}, Dt = {
	wait: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("circle", {
		cx: "12",
		cy: "8",
		r: "3.5"
	}), /* @__PURE__ */ f("path", { d: "M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" })] }),
	approved: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("circle", {
		cx: "12",
		cy: "12",
		r: "8.5"
	}), /* @__PURE__ */ f("path", { d: "M8.5 12.2l2.4 2.4 4.6-4.8" })] }),
	bounce: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("path", { d: "M9 14L4 9l5-5" }), /* @__PURE__ */ f("path", { d: "M20 20v-7a4 4 0 0 0-4-4H4" })] }),
	sign: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("path", { d: "M12 20h8" }), /* @__PURE__ */ f("path", { d: "M16.5 3.6a2.1 2.1 0 0 1 3 3L7 19.1l-4 .9.9-4L16.5 3.6z" })] }),
	merge: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("circle", {
			cx: "18",
			cy: "18",
			r: "2.5"
		}),
		/* @__PURE__ */ f("circle", {
			cx: "6",
			cy: "6",
			r: "2.5"
		}),
		/* @__PURE__ */ f("path", { d: "M6 21V8.5" }),
		/* @__PURE__ */ f("path", { d: "M6 8.5c0 5 4 9.5 9.5 9.5" })
	] }),
	book: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("path", { d: "M12 6.5c-2-1.6-4.6-2-8-2v13c3.4 0 6 .4 8 2 2-1.6 4.6-2 8-2v-13c-3.4 0-6 .4-8 2z" }), /* @__PURE__ */ f("path", { d: "M12 6.5v13" })] }),
	issue: /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("circle", {
		cx: "12",
		cy: "12",
		r: "8.5"
	}), /* @__PURE__ */ f("circle", {
		cx: "12",
		cy: "12",
		r: "1.6"
	})] }),
	pr: /* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ f("circle", {
			cx: "18",
			cy: "18",
			r: "2.5"
		}),
		/* @__PURE__ */ f("circle", {
			cx: "6",
			cy: "6",
			r: "2.5"
		}),
		/* @__PURE__ */ f("path", { d: "M6 8.5V21" }),
		/* @__PURE__ */ f("path", { d: "M12.5 6H16a2 2 0 0 1 2 2v7.5" }),
		/* @__PURE__ */ f("path", { d: "M14.5 3.5L12 6l2.5 2.5" })
	] })
}, Ot = /* @__PURE__ */ f("circle", {
	cx: "12",
	cy: "12",
	r: "7.5"
});
function kt(e) {
	return e && (Et[e] || Et[e.replace(/\d+$/, "")] || Dt[e]) || Ot;
}
function X({ role: e, size: t = 18, className: n = "" }) {
	return /* @__PURE__ */ f("svg", {
		className: `kt-role-icon ${n}`.trim(),
		width: t,
		height: t,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 1.6,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		"aria-hidden": "true",
		focusable: "false",
		children: kt(e)
	});
}
function At({ role: e, cx: t, cy: n, size: r = 22, className: i = "" }) {
	return /* @__PURE__ */ f("svg", {
		className: `kt-role-icon ${i}`.trim(),
		x: t - r / 2,
		y: n - r / 2,
		width: r,
		height: r,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 1.6,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		"aria-hidden": "true",
		children: kt(e)
	});
}
//#endregion
//#region src/board/Conveyor.tsx
function jt({ run: e, fresh: t, focus: n, onRole: i }) {
	let s = bt(), c = new Map(e.roles.map((e) => [e.key, e])), l = e.roles.filter((e) => e.status === "done" && e.writable.length > 0), u = e.merges.filter((e) => e.status === "conflict").length, d = a(null), [m, h] = o(!1);
	return r(() => {
		let e = d.current;
		e && (e.scrollLeft = e.scrollWidth, h(e.scrollLeft > 4));
	}, [e.merges.length, l.length]), /* @__PURE__ */ p("section", {
		className: "kt-card kt-conveyor",
		"data-testid": "kt-conveyor",
		"aria-label": "合併流程",
		children: [/* @__PURE__ */ p("header", {
			className: "kt-card-head",
			children: [/* @__PURE__ */ f("h2", { children: "合併流程" }), /* @__PURE__ */ p("span", {
				className: "kt-dim",
				children: [
					e.merges.filter((e) => e.status === "merged").length,
					" 已合併",
					u ? " · " : "",
					u ? /* @__PURE__ */ p("span", {
						className: "tone-bad",
						children: [u, " 衝突"]
					}) : null
				]
			})]
		}), /* @__PURE__ */ p("ol", {
			className: `kt-belt${m ? " has-older" : ""}`,
			ref: d,
			onScroll: (e) => h(e.currentTarget.scrollLeft > 4),
			children: [
				/* @__PURE__ */ p("li", {
					className: "kt-belt-end is-base",
					title: "每個角色都從這筆提交建立分支",
					children: ["基底 ", /* @__PURE__ */ f("code", { children: e.base })]
				}),
				e.merges.map((e) => {
					let r = c.get(e.role), a = $e(e);
					return /* @__PURE__ */ p("li", {
						className: `kt-belt-chip is-${e.status}${t.has(a) ? " is-new" : ""}${n && n !== e.role ? " is-dim" : ""}`,
						children: [
							/* @__PURE__ */ p("button", {
								type: "button",
								className: "kt-belt-role",
								onClick: () => i(e.role),
								title: `只顯示 ${r?.title ?? e.role}`,
								children: [
									r && /* @__PURE__ */ f(X, {
										role: r.icon || r.key,
										size: 14
									}),
									" ",
									r?.title ?? e.role
								]
							}),
							/* @__PURE__ */ p("span", {
								className: "kt-belt-meta",
								children: [
									/* @__PURE__ */ f("code", { children: e.sha }),
									" · ",
									e.files,
									" 個檔案 · ",
									V(s - e.at)
								]
							}),
							e.status === "conflict" && /* @__PURE__ */ p("span", {
								className: "kt-belt-note",
								children: ["⚡ 衝突： ", /* @__PURE__ */ f("code", { children: e.note ?? "未提供路徑" })]
							})
						]
					}, a);
				}),
				l.map((e) => /* @__PURE__ */ p("li", {
					className: `kt-belt-chip is-pending${n && n !== e.key ? " is-dim" : ""}`,
					children: [/* @__PURE__ */ p("button", {
						type: "button",
						className: "kt-belt-role",
						onClick: () => i(e.key),
						children: [
							/* @__PURE__ */ f(X, {
								role: e.icon || e.key,
								size: 14
							}),
							" ",
							e.title
						]
					}), /* @__PURE__ */ f("span", {
						className: "kt-belt-meta",
						children: "已完成 · 等待合併"
					})]
				}, `pending-${e.key}`)),
				/* @__PURE__ */ f("li", {
					className: "kt-belt-end is-head",
					title: "執行分支。各角色的分支依序併入，應用程式會在此執行測試。",
					children: /* @__PURE__ */ f("code", { children: e.branch })
				})
			]
		})]
	});
}
//#endregion
//#region src/board/EventFeed.tsx
var Mt = /* @__PURE__ */ new Set([
	"run",
	"spawned",
	"handoff",
	"merged",
	"tests",
	"bounce",
	"review",
	"gate",
	"approved",
	"ownership",
	"skipped",
	"failed",
	"conflict"
]);
function Nt({ run: e, focus: t, onRole: n, fresh: r, milestones: i = !1 }) {
	let a = bt(), [s, c] = o(!0), l = new Map(e.roles.map((e) => [e.key, e])), u = e.events.slice().reverse().filter((e) => (i ? Mt.has(e.kind) : s || e.kind !== "tool") && (!t || U(e, t))), d = t ? l.get(t) : void 0;
	return /* @__PURE__ */ p("section", {
		className: "kt-card kt-feed",
		"data-testid": "kt-feed",
		"aria-label": "事件",
		children: [/* @__PURE__ */ p("header", {
			className: "kt-card-head",
			children: [
				/* @__PURE__ */ f("h2", { children: "事件" }),
				d && /* @__PURE__ */ p("button", {
					type: "button",
					className: "kt-filter",
					onClick: () => n(d.key),
					"aria-label": `停止只顯示 ${d.title}`,
					children: [
						"只顯示 ",
						/* @__PURE__ */ f(X, {
							role: d.icon || d.key,
							size: 14
						}),
						" ",
						d.title,
						" ✕"
					]
				}),
				/* @__PURE__ */ p("label", {
					className: "kt-check",
					children: [/* @__PURE__ */ f("input", {
						type: "checkbox",
						checked: s,
						onChange: (e) => c(e.target.checked)
					}), "工具呼叫"]
				})
			]
		}), /* @__PURE__ */ p("ol", {
			className: "kt-feed-list",
			children: [u.length === 0 && /* @__PURE__ */ f("li", {
				className: "kt-dim kt-feed-empty",
				children: t ? "此角色尚無事件" : "尚無事件"
			}), u.map((e) => {
				let t = x[e.kind] ?? {
					icon: "•",
					label: e.kind,
					tone: "idle"
				};
				return /* @__PURE__ */ p("li", {
					className: `kt-ev is-${e.kind} tone-${t.tone}${r.has(e.seq) ? " is-new" : ""}`,
					"data-seq": e.seq,
					children: [
						/* @__PURE__ */ f("span", {
							className: "kt-ev-icon",
							"aria-hidden": "true",
							title: t.label,
							children: t.icon
						}),
						/* @__PURE__ */ f("span", {
							className: "kt-ev-text",
							children: e.text
						}),
						/* @__PURE__ */ f(Pt, {
							e,
							byKey: l,
							onRole: n
						}),
						/* @__PURE__ */ f("time", {
							className: "kt-ev-time",
							dateTime: (/* @__PURE__ */ new Date(e.at * 1e3)).toISOString(),
							children: V(a - e.at)
						})
					]
				}, e.seq);
			})]
		})]
	});
}
function Pt({ e, byKey: t, onRole: n }) {
	let r = (e) => {
		let r = e ? t.get(e) : void 0;
		return r ? /* @__PURE__ */ f("button", {
			type: "button",
			className: "kt-ev-role",
			onClick: () => n(r.key),
			title: `只顯示 ${r.title}`,
			"aria-label": `只顯示 ${r.title}`,
			children: /* @__PURE__ */ f(X, {
				role: r.icon || r.key,
				size: 15
			})
		}, r.key) : null;
	};
	if (e.kind === "handoff" && e.from && e.to && t.has(e.from) && t.has(e.to)) return /* @__PURE__ */ p("span", {
		className: "kt-ev-roles",
		children: [
			r(e.from),
			/* @__PURE__ */ f("span", {
				"aria-hidden": "true",
				children: "→"
			}),
			r(e.to)
		]
	});
	let i = e.role ?? (e.from && t.has(e.from) ? e.from : e.to && t.has(e.to) ? e.to : null);
	return /* @__PURE__ */ f("span", {
		className: "kt-ev-roles",
		children: r(i)
	});
}
//#endregion
//#region src/board/useBoard.ts
function Z(e) {
	let t = e instanceof Error ? e.message : String(e), n = /^API (\d{3}): ([\s\S]*)$/.exec(t);
	if (!n) return t;
	let [, r, i] = n;
	try {
		let e = JSON.parse(i);
		if (e && typeof e.error == "string" && e.error) return `${e.error} (${r})`;
	} catch {}
	return r === "401" ? "請先登入 Kiro Crew 控制台（401）" : r === "403" ? "權限不足：只接受控制台擁有者的請求（403）" : r === "404" ? "後端尚未提供此端點（404）" : `請求失敗（${r})${i.trim() ? `: ${i.trim().slice(0, 200)}` : ""}`;
}
function Ft(e) {
	let t = /^API (\d{3}):/.exec(e instanceof Error ? e.message : String(e));
	return t ? Number(t[1]) : 0;
}
function It(e, n) {
	let i = n.pollMs ?? 2e3, [s, c] = o({
		board: null,
		error: "",
		missing: !1,
		loading: !0,
		receivedAt: 0
	}), l = ut(e), u = ut(n.run), d = ut(n.onDiff), f = a(!1), p = a(null), m = a(!1), h = a(0), g = a(() => {}), _ = t(async () => {
		if (f.current) return;
		f.current = !0;
		let e = h.current;
		try {
			let t = await l.current.get(v.board(u.current));
			if (e !== h.current) return;
			let n = t?.run ?? null, r = typeof document > "u" || !document.hidden, i = null;
			n && (i = ct(p.current, n, {
				at: t.at,
				resync: m.current
			})), p.current = n, r && (m.current = !1), c({
				board: t,
				error: "",
				missing: !1,
				loading: !1,
				receivedAt: Date.now()
			}), i && d.current?.(i, t);
		} catch (t) {
			if (e !== h.current) return;
			c((e) => ({
				...e,
				error: Z(t),
				missing: Ft(t) === 404,
				loading: !1
			}));
		} finally {
			f.current = !1, e !== h.current && g.current();
		}
	}, [
		l,
		u,
		d
	]);
	r(() => {
		let e, t = !0, n = 0, r = (t) => {
			clearTimeout(e);
			let r = ++n;
			e = setTimeout(() => void a(r), t);
		}, a = async (e) => {
			t && e === n && (document.hidden ? m.current = !0 : (await _(), t && e === n && r(i)));
		}, o = () => {
			document.hidden ? (m.current = !0, clearTimeout(e), n++) : r(0);
		};
		return g.current = () => r(0), r(0), document.addEventListener("visibilitychange", o), () => {
			t = !1, clearTimeout(e), g.current = () => {}, document.removeEventListener("visibilitychange", o);
		};
	}, [_, i]);
	let y = a(!0);
	r(() => {
		y.current ? y.current = !1 : (h.current++, p.current = null, g.current());
	}, [n.run]);
	let b = t(() => g.current(), []);
	return {
		...s,
		reload: b
	};
}
//#endregion
//#region src/board/Folder.tsx
function Lt({ api: e, run: t, role: n, path: r }) {
	let [i, a] = o(null), s = (r) => {
		a(null), e.post(v.open(t), {
			role: n,
			app: r
		}).then((e) => a({
			ok: !0,
			text: r === "kiro" ? "已用 Kiro 開啟" : "已用 Finder 開啟"
		})).catch((e) => a({
			ok: !1,
			text: Z(e)
		}));
	};
	return /* @__PURE__ */ p("div", {
		className: "kt-folder",
		"data-testid": "kt-folder",
		children: [r && /* @__PURE__ */ f("code", {
			className: "kt-folder-path",
			title: r,
			children: r
		}), /* @__PURE__ */ p("span", {
			className: "kt-folder-acts",
			children: [
				/* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn is-small",
					onClick: () => s("finder"),
					children: "📁 用 Finder 開啟"
				}),
				/* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn is-small",
					onClick: () => s("kiro"),
					children: "用 Kiro 開啟"
				}),
				r && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn is-small",
					onClick: () => {
						if (!r) return;
						let e = () => a({
							ok: !0,
							text: "已複製路徑"
						}), t = () => a({
							ok: !1,
							text: "無法複製，請手動選取上方路徑"
						});
						navigator.clipboard?.writeText ? navigator.clipboard.writeText(r).then(e, t) : t();
					},
					children: "複製路徑"
				}),
				i && /* @__PURE__ */ f("span", {
					role: "status",
					className: i.ok ? "kt-dim" : "kt-error",
					children: i.text
				})
			]
		})]
	});
}
function Rt({ api: e, run: t, folder: n, onClose: r }) {
	return /* @__PURE__ */ p("section", {
		className: "kt-folder-panel",
		"aria-label": "專案資料夾",
		children: [/* @__PURE__ */ p("div", {
			className: "kt-folder-panel-head",
			children: [
				/* @__PURE__ */ f("strong", { children: "專案資料夾" }),
				/* @__PURE__ */ f("span", {
					className: "kt-dim",
					children: "這個資料夾是執行分支，包含團隊已合併的所有程式碼。各角色的工作目錄可從「產出」開啟。"
				}),
				/* @__PURE__ */ f("span", { className: "kt-grow" }),
				/* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn is-small",
					onClick: r,
					"aria-label": "收合專案資料夾",
					children: "✕"
				})
			]
		}), /* @__PURE__ */ f(Lt, {
			api: e,
			run: t,
			role: null,
			path: n
		})]
	});
}
var zt = {
	files: "產出檔案",
	reply: "回覆",
	task: "收到的任務",
	calls: "操作記錄",
	site: "網站"
};
function Bt(e, t) {
	return e === "run" ? ["site", "files"] : t ? [
		"files",
		"reply",
		"task",
		"calls"
	] : [
		"reply",
		"task",
		"calls"
	];
}
function Vt({ api: e, run: t, target: n, onTarget: i, onClose: o }) {
	let s = a(null);
	r(() => s.current?.focus(), []);
	let c = t.roles.findIndex((e) => e.key === n.role), l = [...t.roles.map((e) => e.key), "run"], u = l.indexOf(n.role), d = (e) => {
		let t = l[u + e];
		t && i({ role: t });
	}, m = n.role === "run" ? "完整產品" : t.roles[c]?.title ?? n.role;
	return /* @__PURE__ */ f("div", {
		className: "kt-drawer-backdrop",
		onMouseDown: (e) => e.target === e.currentTarget && o(),
		children: /* @__PURE__ */ p("aside", {
			className: "kt-drawer",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": `產出： ${m}`,
			"data-testid": "kt-outputs",
			children: [
				/* @__PURE__ */ p("div", {
					className: "kt-drawer-top",
					children: [
						/* @__PURE__ */ f("h2", { children: "各步驟的產出" }),
						/* @__PURE__ */ f("span", {
							className: "kt-dim",
							children: t.title
						}),
						/* @__PURE__ */ f("span", { className: "kt-grow" }),
						/* @__PURE__ */ f("button", {
							type: "button",
							className: "kt-btn",
							onClick: () => d(-1),
							disabled: u <= 0,
							"aria-label": "上一步",
							children: "‹ 上一步"
						}),
						/* @__PURE__ */ f("button", {
							type: "button",
							className: "kt-btn",
							onClick: () => d(1),
							disabled: u < 0 || u >= l.length - 1,
							"aria-label": "下一步",
							children: "下一步 ›"
						}),
						/* @__PURE__ */ f("button", {
							ref: s,
							type: "button",
							className: "kt-btn",
							onClick: o,
							"aria-label": "關閉產出",
							children: "✕"
						})
					]
				}),
				/* @__PURE__ */ p("nav", {
					className: "kt-steps",
					"aria-label": "團隊的各個步驟",
					children: [t.roles.map((e, t) => /* @__PURE__ */ p("button", {
						type: "button",
						className: `kt-step tone-${C(e).tone}${e.key === n.role ? " is-on" : ""}`,
						"aria-current": e.key === n.role ? "step" : void 0,
						onClick: () => i({ role: e.key }),
						title: C(e).label,
						children: [
							/* @__PURE__ */ f("span", {
								className: "kt-step-n",
								children: t + 1
							}),
							/* @__PURE__ */ f(X, {
								role: e.icon || e.key,
								size: 16
							}),
							/* @__PURE__ */ f("span", { children: e.title })
						]
					}, e.key)), /* @__PURE__ */ p("button", {
						type: "button",
						className: `kt-step is-product${n.role === "run" ? " is-on" : ""}`,
						"aria-current": n.role === "run" ? "step" : void 0,
						onClick: () => i({ role: "run" }),
						children: [/* @__PURE__ */ f("span", {
							"aria-hidden": "true",
							children: "📦"
						}), /* @__PURE__ */ f("span", { children: "完整產品" })]
					})]
				}),
				t.imported && /* @__PURE__ */ p("p", {
					className: "kt-banner",
					role: "note",
					children: [
						"這次執行是從「",
						t.imported.from,
						"」匯入的，只有執行記錄。你可以查看各成員的任務、回覆及操作，檔案變更與內容須在原本的 Mac 查看。"
					]
				}),
				/* @__PURE__ */ f(Ut, {
					api: e,
					run: t,
					target: n
				}, n.role)
			]
		})
	});
}
function Ht({ slot: e, title: t }) {
	let { openChat: n } = l();
	return /* @__PURE__ */ f("button", {
		type: "button",
		className: "kt-btn is-primary",
		onClick: () => n({
			slotKey: e,
			autoSend: !1
		}),
		title: `"${t} 代理」是 Kiro Crew 的工作階段，你可查看每個步驟並直接輸入訊息。`,
		children: "在 Crew 開啟工作階段"
	});
}
function Ut({ api: e, run: t, target: n }) {
	let i = n.role, a = t.roles.find((e) => e.key === i) ?? null, s = i === "run", c = Bt(i, s || !!a?.writable.length), [l, u] = o(n.tab && c.includes(n.tab) ? n.tab : s && !Wt(t) ? "files" : c[0]), [d, m] = o(null), [h, g] = o(""), _ = s ? `${t.status}|${t.merges.length}` : a ? `${a.status}|${a.attempt}|${a.commits.length}|${a.done_at ?? ""}` : "", y = !!d?.attempts.some((e) => e.live), [b, x] = o(0);
	r(() => {
		if (!y) return;
		let e = setInterval(() => x((e) => e + 1), 4e3);
		return () => clearInterval(e);
	}, [y]), r(() => {
		let n = !0;
		return g(""), e.get(v.role(t.id, i)).then((e) => n && m(e)).catch((e) => n && g(Z(e))), () => {
			n = !1;
		};
	}, [
		e,
		t.id,
		i,
		_,
		b
	]);
	let S = a ? C(a) : T(t.status);
	return /* @__PURE__ */ p("section", {
		className: "kt-pane",
		"aria-label": d?.title ?? i,
		children: [/* @__PURE__ */ p("header", {
			className: "kt-pane-head",
			children: [
				/* @__PURE__ */ p("div", {
					className: "kt-pane-who",
					children: [
						/* @__PURE__ */ f("span", {
							className: "kt-pane-emoji",
							"aria-hidden": "true",
							children: /* @__PURE__ */ f(X, {
								role: s ? "product" : a?.icon || a?.key,
								size: 26
							})
						}),
						/* @__PURE__ */ f("h3", { children: s ? "完整產品" : `產出： ${a?.title ?? i}` }),
						/* @__PURE__ */ f("span", {
							className: `kt-pill tone-${S.tone}`,
							children: S.label
						}),
						d?.branch && /* @__PURE__ */ p("code", {
							className: "kt-dim",
							title: d.base ? `比較基準 ${d.base}` : void 0,
							children: [d.branch, d.head ? ` @ ${d.head}` : ""]
						})
					]
				}),
				a && /* @__PURE__ */ f("p", {
					className: "kt-dim kt-pane-scope",
					children: a.writable.length ? `可寫入： ${a.writable.join(", ")}` : "唯讀，不會修改檔案"
				}),
				(d?.folder || a?.session) && /* @__PURE__ */ p("div", {
					className: "kt-pane-folder",
					children: [a?.session && /* @__PURE__ */ f(Ht, {
						slot: a.session,
						title: a.title
					}), d?.folder && /* @__PURE__ */ f(Lt, {
						api: e,
						run: t.id,
						role: s ? null : i,
						path: d.folder
					})]
				}),
				/* @__PURE__ */ f("div", {
					className: "kt-tabs",
					role: "tablist",
					"aria-label": "要查看的項目",
					children: c.map((e) => /* @__PURE__ */ p("button", {
						type: "button",
						role: "tab",
						className: "kt-tab",
						"aria-selected": l === e,
						onClick: () => u(e),
						children: [e === "reply" && !a?.writable.length ? "審查報告" : zt[e], e === "files" && d ? /* @__PURE__ */ f("sub", { children: d.files.length }) : null]
					}, e))
				})
			]
		}), /* @__PURE__ */ p("div", {
			className: "kt-pane-body",
			role: "tabpanel",
			children: [
				h && /* @__PURE__ */ p("p", {
					className: "kt-error",
					role: "alert",
					children: ["無法讀取： ", h]
				}),
				!d && !h && /* @__PURE__ */ f("p", {
					className: "kt-dim",
					children: "讀取中…"
				}),
				d && l === "files" && /* @__PURE__ */ f(Kt, {
					api: e,
					run: t,
					data: d,
					initial: n.path ?? null
				}),
				d && (l === "reply" || l === "task" || l === "calls") && /* @__PURE__ */ f(Xt, {
					data: d,
					tab: l
				}),
				l === "site" && /* @__PURE__ */ f(en, {
					api: e,
					run: t
				})
			]
		})]
	});
}
var Wt = (e) => e.status === "done" || e.status === "failed" || e.status === "stopped";
function Gt(e) {
	return e.slice().sort((e, t) => Number(t.output) - Number(e.output) || e.path.localeCompare(t.path));
}
function Kt({ api: e, run: t, data: n, initial: a }) {
	let s = i(() => Gt(n.files), [n.files]), [c, l] = o(() => a && s.some((e) => e.path === a) ? a : s[0]?.path ?? null);
	r(() => {
		!c && s[0] && l(s[0].path);
	}, [s, c]);
	let u = i(() => new Map(t.roles.map((e) => [e.key, e])), [t.roles]);
	if (!s.length) return /* @__PURE__ */ f("p", {
		className: "kt-dim",
		children: n.role === "run" ? "還沒有變更合併到執行分支。" : "尚未提交檔案。"
	});
	let m = s.filter((e) => e.output), h = s.filter((e) => !e.output), g = (e) => {
		let t = n.role === "run" && e.owner ? u.get(e.owner) : null, r = e.path.lastIndexOf("/");
		return /* @__PURE__ */ f("li", { children: /* @__PURE__ */ p("button", {
			type: "button",
			className: `kt-frow${c === e.path ? " is-on" : ""}`,
			"aria-current": c === e.path ? "true" : void 0,
			"aria-label": e.path,
			onClick: () => l(e.path),
			title: `${e.path}  +${e.added} −${e.removed}`,
			children: [
				/* @__PURE__ */ f("span", {
					className: `kt-file-st is-${e.status}`,
					children: e.status
				}),
				/* @__PURE__ */ p("span", {
					className: "kt-frow-path kt-mono",
					children: [r >= 0 && /* @__PURE__ */ f("span", {
						className: "kt-dim",
						children: e.path.slice(0, r + 1)
					}), e.path.slice(r + 1)]
				}),
				/* @__PURE__ */ p("span", {
					className: "kt-frow-num kt-mono",
					children: [t && /* @__PURE__ */ p("span", {
						title: t.title,
						children: [/* @__PURE__ */ f(X, {
							role: t.icon || t.key,
							size: 13
						}), " "]
					}), /* @__PURE__ */ p("span", {
						className: "kt-add",
						children: ["+", e.added]
					})]
				})
			]
		}) }, e.path);
	};
	return /* @__PURE__ */ p("div", {
		className: "kt-files-pane",
		children: [/* @__PURE__ */ p("div", {
			className: "kt-flist",
			children: [m.length > 0 && /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("p", {
				className: "kt-flist-h",
				children: n.role === "run" ? "約定產出" : "承諾的交付項目"
			}), /* @__PURE__ */ f("ul", { children: m.map(g) })] }), h.length > 0 && /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("p", {
				className: "kt-flist-h",
				children: m.length ? "其他變更" : "已變更的檔案"
			}), /* @__PURE__ */ f("ul", { children: h.map(g) })] })]
		}), c && /* @__PURE__ */ f(qt, {
			api: e,
			run: t,
			role: n.role,
			path: c,
			head: n.head,
			file: s.find((e) => e.path === c) ?? null
		}, c)]
	});
}
function qt({ api: e, run: t, role: n, path: i, head: a, file: s }) {
	let [c, l] = o(s?.status === "D" ? "diff" : "content"), [u, d] = o("rendered"), [h, g] = o(null), [_, y] = o("");
	r(() => {
		let r = !0;
		return g(null), y(""), e.get(v.file(t.id, n, i, c)).then((e) => r && g(e)).catch((e) => r && y(Z(e))), () => {
			r = !1;
		};
	}, [
		e,
		t.id,
		n,
		i,
		c,
		a
	]);
	let b = h?.lang === "markdown" && c === "content";
	return /* @__PURE__ */ p("div", {
		className: "kt-fview",
		"data-testid": "kt-file-view",
		children: [/* @__PURE__ */ p("div", {
			className: "kt-fview-bar",
			children: [
				/* @__PURE__ */ f("code", {
					className: "kt-fview-path",
					children: i
				}),
				s && /* @__PURE__ */ p("span", {
					className: "kt-mono kt-dim",
					children: [
						/* @__PURE__ */ p("span", {
							className: "kt-add",
							children: ["+", s.added]
						}),
						" ",
						/* @__PURE__ */ p("span", {
							className: "kt-del",
							children: ["−", s.removed]
						})
					]
				}),
				/* @__PURE__ */ f("span", { className: "kt-grow" }),
				b && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn is-small",
					"aria-pressed": u === "source",
					onClick: () => d((e) => e === "rendered" ? "source" : "rendered"),
					children: "來源"
				}),
				/* @__PURE__ */ p("div", {
					className: "kt-seg",
					role: "group",
					"aria-label": "查看內容或變更",
					children: [/* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn is-small",
						"aria-pressed": c === "content",
						onClick: () => l("content"),
						disabled: s?.status === "D",
						children: "內容"
					}), /* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn is-small",
						"aria-pressed": c === "diff",
						onClick: () => l("diff"),
						children: "變更"
					})]
				})
			]
		}), /* @__PURE__ */ p("div", {
			className: "kt-fview-body",
			children: [
				_ && /* @__PURE__ */ f("p", {
					className: "kt-error kt-pad",
					role: "alert",
					children: _
				}),
				!h && !_ && /* @__PURE__ */ f("p", {
					className: "kt-dim kt-pad",
					children: "讀取中…"
				}),
				h && h.binary && /* @__PURE__ */ f("p", {
					className: "kt-dim kt-pad",
					children: "二進位檔案，無法顯示內容"
				}),
				h && !h.binary && !h.text && /* @__PURE__ */ f("p", {
					className: "kt-dim kt-pad",
					children: c === "diff" ? "沒有變更" : "空檔案"
				}),
				h && !h.binary && h.text && (b && u === "rendered" ? /* @__PURE__ */ f("div", {
					className: "kt-md msg-content",
					children: /* @__PURE__ */ f(m, { content: h.text })
				}) : /* @__PURE__ */ f(Yt, {
					text: h.text,
					diff: c === "diff"
				})),
				h?.truncated && /* @__PURE__ */ f("p", {
					className: "kt-dim kt-pad",
					children: "僅顯示前 300 KB"
				})
			]
		})]
	});
}
function Jt(e) {
	return e.startsWith("@@") ? "is-hunk" : /^(diff --git|index |--- |\+\+\+ |new file mode|deleted file mode|similarity |rename )/.test(e) ? "is-meta" : e.startsWith("+") ? "is-add" : e.startsWith("-") ? "is-del" : "";
}
function Yt({ text: e, diff: t }) {
	let n = e.endsWith("\n") ? e.slice(0, -1).split("\n") : e.split("\n");
	return /* @__PURE__ */ f("ol", {
		className: `kt-code${t ? " is-diff" : ""}`,
		children: n.map((e, n) => /* @__PURE__ */ f("li", {
			className: t ? Jt(e) : void 0,
			children: /* @__PURE__ */ f("code", { children: e || " " })
		}, n))
	});
}
function Xt({ data: e, tab: t }) {
	let [n, r] = o(null), i = e.attempts;
	if (!i.length) return /* @__PURE__ */ f("p", {
		className: "kt-dim",
		children: "尚未開始。"
	});
	let a = i.find((e) => e.n === n) ?? i[i.length - 1];
	return /* @__PURE__ */ p("div", {
		className: "kt-attempt",
		children: [
			i.length > 1 && /* @__PURE__ */ f("div", {
				className: "kt-rounds",
				role: "group",
				"aria-label": "選擇輪次",
				children: i.map((e) => /* @__PURE__ */ p("button", {
					type: "button",
					className: "kt-btn is-small",
					"aria-pressed": e.n === a.n,
					onClick: () => r(e.n),
					children: [
						"輪次 ",
						e.n,
						e.label ? ` · ${e.label}` : e.kind === "work" ? " · start" : ""
					]
				}, e.n))
			}),
			/* @__PURE__ */ f(Zt, { att: a }),
			t === "reply" && /* @__PURE__ */ f(Qt, { att: a }),
			t === "task" && /* @__PURE__ */ f("pre", {
				className: "kt-task kt-mono",
				children: a.task
			}),
			t === "calls" && /* @__PURE__ */ f($t, { att: a })
		]
	});
}
function Zt({ att: e }) {
	let t = e.started && e.ended ? z(e.ended - e.started) : null;
	return /* @__PURE__ */ p("p", {
		className: "kt-dim kt-attempt-meta",
		children: [
			e.live ? "還在執行" : t ? `耗時 ${t}` : "未執行",
			e.calls.length > 0 && ` · ${e.calls.length} 次工具呼叫`,
			e.credits !== null && ` · ${e.credits.toFixed(1)} 點數`,
			e.agent && /* @__PURE__ */ p("span", {
				className: "kt-mono",
				children: [" · Kiro Crew 子代理 ", e.agent]
			})
		]
	});
}
function Qt({ att: e }) {
	return e.error && !e.reply ? /* @__PURE__ */ p("p", {
		className: "kt-error",
		children: ["未成功： ", e.error]
	}) : e.reply ? /* @__PURE__ */ p(d, { children: [e.error && /* @__PURE__ */ p("p", {
		className: "kt-error",
		children: ["未成功： ", e.error]
	}), /* @__PURE__ */ f("div", {
		className: "kt-md kt-reply msg-content",
		"data-testid": "kt-reply",
		children: /* @__PURE__ */ f(m, { content: e.reply })
	})] }) : /* @__PURE__ */ f("p", {
		className: "kt-dim",
		children: e.live ? "仍在執行，尚未產生回覆。" : "沒有留下回覆。"
	});
}
function $t({ att: e }) {
	if (!e.calls.length) return /* @__PURE__ */ f("p", {
		className: "kt-dim",
		children: e.live ? "尚無工具呼叫。" : "未記錄任何工具呼叫。"
	});
	let t = e.started ?? e.calls[0].at;
	return /* @__PURE__ */ f("ol", {
		className: "kt-calls",
		"aria-label": "操作記錄",
		children: e.calls.map((e, n) => /* @__PURE__ */ p("li", { children: [
			/* @__PURE__ */ f("time", {
				className: "kt-mono kt-dim",
				children: z(Math.max(0, e.at - t))
			}),
			/* @__PURE__ */ f("span", {
				"aria-hidden": "true",
				children: ue(e.kind, e.tool)
			}),
			/* @__PURE__ */ p("span", {
				className: "kt-mono",
				children: [
					/* @__PURE__ */ f("b", { children: e.tool }),
					" ",
					e.detail
				]
			})
		] }, `${e.at}-${n}`))
	});
}
function en({ api: e, run: n }) {
	let i = Wt(n), [a, s] = o(null), [c, l] = o(!1), [u, m] = o(""), [h, g] = o(0), _ = t(() => {
		e.get(v.site(n.id)).then(s).catch((e) => m(Z(e)));
	}, [e, n.id]);
	r(_, [_]), r(() => {
		if (a?.state !== "running") return;
		let e = setInterval(_, 5e3);
		return () => clearInterval(e);
	}, [a?.state, _]);
	let y = (t) => {
		l(!0), m(""), e.post(t, {}).then(s).catch((e) => m(Z(e))).finally(() => l(!1));
	};
	if (!i) return /* @__PURE__ */ f("p", {
		className: "kt-dim",
		children: "執行結束後才能開啟網站。執行期間，應用程式會在執行分支的資料夾中合併變更並執行測試。"
	});
	let b = a?.state === "running" && a.url;
	return /* @__PURE__ */ p("div", {
		className: "kt-site",
		children: [
			/* @__PURE__ */ f("div", {
				className: "kt-site-bar",
				children: b ? /* @__PURE__ */ p(d, { children: [
					/* @__PURE__ */ f("span", {
						className: "kt-pill tone-ok",
						children: "● 執行中"
					}),
					/* @__PURE__ */ p("a", {
						className: "kt-mono",
						href: a.url,
						target: "_blank",
						rel: "noreferrer",
						children: [a.url, " ↗"]
					}),
					/* @__PURE__ */ f("span", {
						className: "kt-dim",
						children: a.entry
					}),
					/* @__PURE__ */ f("span", { className: "kt-grow" }),
					/* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn is-small",
						onClick: () => g((e) => e + 1),
						children: "重新整理"
					}),
					/* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn is-small is-danger",
						onClick: () => y(v.siteStop(n.id)),
						disabled: c,
						children: "停止"
					})
				] }) : /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn is-primary",
					onClick: () => y(v.site(n.id)),
					disabled: c,
					children: c ? "正在啟動…" : "啟動網站"
				}), /* @__PURE__ */ f("span", {
					className: "kt-dim",
					children: "會在可用的本機連接埠啟動團隊建置的服務（指令為 `npm start`），半小時後自動停止。"
				})] })
			}),
			u && /* @__PURE__ */ f("p", {
				className: "kt-error",
				role: "alert",
				children: u
			}),
			a?.state === "failed" && a.error && /* @__PURE__ */ f("p", {
				className: "kt-error",
				role: "alert",
				children: a.error
			}),
			b && /* @__PURE__ */ f("iframe", {
				src: a.url,
				title: "團隊建置的網站",
				className: "kt-site-frame"
			}, h),
			a && a.log.length > 0 && /* @__PURE__ */ p("details", {
				className: "kt-site-log",
				open: a.state === "failed",
				children: [/* @__PURE__ */ p("summary", { children: [
					"服務輸出（",
					a.log.length,
					" 行）"
				] }), /* @__PURE__ */ f("pre", {
					className: "kt-mono",
					children: a.log.join("\n")
				})]
			})
		]
	});
}
//#endregion
//#region src/board/TestWall.tsx
function tn(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.ac ?? "Other", r = t.get(e);
		r ? r.push(n) : t.set(e, [n]);
	}
	return [...t.entries()].sort(([e], [t]) => oe(e === "Other" ? null : e) - oe(t === "Other" ? null : t) || e.localeCompare(t)).map(([e, t]) => ({
		ac: e,
		cases: t.slice().sort((e, t) => e.name.localeCompare(t.name))
	}));
}
function nn(e, t, n) {
	let r = ae(e.ac === "Other" ? null : e.ac);
	return !n || r >= ie.length || t && ae(t.ac === "Other" ? null : t.ac) === r ? null : ie[r].label;
}
function rn({ tests: e, roles: t, focus: n, onRole: r, flips: i }) {
	let [a, s] = o(null), c = new Map(t.map((e) => [e.key, e])), l = tn(e.cases), u = new Set(l.map((e) => ae(e.ac === "Other" ? null : e.ac))).size > 1, m = e.cases.find((e) => e.id === a) ?? null, h = e.cases.filter((e) => e.status === "fail"), g = /* @__PURE__ */ new Map();
	for (let e of h) g.set(e.owner ?? "", (g.get(e.owner ?? "") ?? 0) + 1);
	let _ = e.total > 0 && e.failed === 0;
	return /* @__PURE__ */ p("section", {
		className: `kt-card kt-wall${_ ? " is-green" : ""}`,
		"data-testid": "kt-wall",
		"aria-label": "測試牆",
		children: [
			/* @__PURE__ */ p("header", {
				className: "kt-card-head",
				children: [
					/* @__PURE__ */ f("h2", { children: "測試牆" }),
					/* @__PURE__ */ p("span", {
						className: `kt-wall-score${_ ? " tone-ok" : e.failed ? " tone-bad" : ""}`,
						children: [
							e.passed,
							"/",
							e.total
						]
					}),
					/* @__PURE__ */ p("span", {
						className: "kt-wall-src",
						title: `每次合併後都由協調程式在執行分支執行測試： ${e.command} （以實際測試結果為準）`,
						children: [
							"公司提供 ",
							e.cases.filter((e) => e.file.startsWith("tests/enterprise/")).length,
							" · 團隊依驗收條件撰寫 ",
							e.cases.filter((e) => !e.file.startsWith("tests/enterprise/")).length
						]
					}),
					/* @__PURE__ */ f(an, { at: e.at })
				]
			}),
			e.history.length > 0 && /* @__PURE__ */ p("div", {
				className: "kt-spark-row",
				children: [/* @__PURE__ */ f("span", {
					title: "應用程式每在執行分支執行一輪測試，就記錄一個資料點",
					children: "已通過"
				}), /* @__PURE__ */ f(on, {
					history: e.history,
					total: e.total
				})]
			}),
			e.cases.length === 0 ? /* @__PURE__ */ f("p", {
				className: "kt-dim kt-wall-empty",
				children: e.at ? "本輪測試沒有案例" : "尚無測試。測試角色會先寫出應當失敗的測試，應用程式在合併後會自行執行。"
			}) : /* @__PURE__ */ f("div", {
				className: "kt-wall-grid",
				children: l.map((e, t) => /* @__PURE__ */ p("div", {
					className: `kt-ac${e.cases.length > 1 ? " is-multi" : ""}`,
					role: "group",
					"aria-label": e.ac === "Other" ? "其他" : e.ac,
					children: [
						nn(e, l[t - 1], u) && /* @__PURE__ */ f("div", {
							className: "kt-group-label",
							children: nn(e, l[t - 1], u)
						}),
						e.cases.length > 1 && /* @__PURE__ */ f("div", {
							className: "kt-ac-label",
							children: e.ac === "Other" ? "其他" : e.ac
						}),
						/* @__PURE__ */ f("div", {
							className: "kt-ac-cells",
							children: e.cases.map((t, a) => {
								let o = t.owner ? c.get(t.owner) : void 0, l = i[t.id] ?? 0, u = w(t.status), d = `${t.name}: ${u.label}${t.message ? `, ${t.message}` : ""}${o ? ` （負責人： ${o.title})` : ""}`;
								return /* @__PURE__ */ f("button", {
									type: "button",
									className: `kt-cell is-${t.status}${n ? t.owner === n ? " is-hot" : " is-dim" : ""}`,
									"data-testid": "kt-cell",
									"data-case": t.id,
									"data-status": t.status,
									"aria-label": d,
									onMouseEnter: () => s(t.id),
									onMouseLeave: () => s((e) => e === t.id ? null : e),
									onFocus: () => s(t.id),
									onBlur: () => s((e) => e === t.id ? null : e),
									onClick: () => t.owner && r(t.owner),
									children: /* @__PURE__ */ p("span", {
										className: `kt-cell-face${l ? " is-flip" : ""}`,
										children: [
											/* @__PURE__ */ f("span", {
												className: "kt-cell-ac",
												children: e.cases.length > 1 ? `${e.ac.replace(/^[A-Z]+-/, "")}·${a + 1}` : (t.ac ?? t.name).replace(/^([A-Z]+)-/, "$1 ")
											}),
											/* @__PURE__ */ f("span", {
												className: "kt-cell-glyph",
												"aria-hidden": "true",
												children: u.glyph
											}),
											o && /* @__PURE__ */ f("span", {
												className: "kt-cell-owner",
												"aria-hidden": "true",
												children: /* @__PURE__ */ f(X, {
													role: o.icon || o.key,
													size: 12
												})
											})
										]
									}, l)
								}, t.id);
							})
						})
					]
				}, e.ac))
			}),
			e.cases.length > 0 && /* @__PURE__ */ f("div", {
				className: `kt-wall-inspect${m ? ` is-${m.status}` : ""}`,
				"data-testid": "kt-inspect",
				children: m ? /* @__PURE__ */ p(d, { children: [
					/* @__PURE__ */ p("strong", { children: [
						w(m.status).glyph,
						" ",
						m.name
					] }),
					/* @__PURE__ */ f("span", {
						className: "kt-mono kt-dim",
						children: m.file
					}),
					m.owner && c.get(m.owner) && /* @__PURE__ */ p("span", { children: [
						/* @__PURE__ */ f(X, {
							role: c.get(m.owner)?.icon || m.owner,
							size: 13
						}),
						" 負責人 ",
						c.get(m.owner).title
					] }),
					m.ms !== null && /* @__PURE__ */ p("span", {
						className: "kt-dim",
						children: [m.ms, " 毫秒"]
					}),
					m.message && /* @__PURE__ */ f("span", {
						className: "kt-fail-msg kt-mono",
						children: m.message
					})
				] }) : h.length ? /* @__PURE__ */ p("span", { children: [
					/* @__PURE__ */ p("strong", {
						className: "tone-bad",
						children: [h.length, " 項失敗"]
					}),
					[...g.entries()].map(([e, t]) => {
						let n = c.get(e);
						return /* @__PURE__ */ p("span", {
							className: "kt-inspect-owner",
							children: [
								n ? /* @__PURE__ */ p(d, { children: [
									/* @__PURE__ */ f(X, {
										role: n.icon || n.key,
										size: 13
									}),
									" ",
									n.title
								] }) : "沒有負責人",
								" ",
								t
							]
						}, e || "none");
					}),
					/* @__PURE__ */ f("span", {
						className: "kt-dim",
						children: " · 游標移到測試格上，或將焦點移到該格，即可查看失敗原因"
					})
				] }) : /* @__PURE__ */ f("strong", {
					className: "tone-ok",
					children: "全部通過 ✓"
				})
			})
		]
	});
}
function an({ at: e }) {
	let t = bt();
	return /* @__PURE__ */ f("span", {
		className: "kt-dim kt-wall-at",
		children: e ? `執行於 ${V(t - e)}` : "尚未執行"
	});
}
function on({ history: e, total: t }) {
	if (!e.length) return null;
	let n = e[0].at, r = e[e.length - 1].at, i = Math.max(1, t, ...e.map((e) => e.passed + e.failed)), a = (e) => r > n ? 5 + (e - n) / (r - n) * 290 : 150, o = (e) => 35 - e / i * 30, s = `M${a(e[0].at).toFixed(1)},${o(e[0].passed).toFixed(1)}`;
	for (let t = 1; t < e.length; t++) s += ` H${a(e[t].at).toFixed(1)} V${o(e[t].passed).toFixed(1)}`;
	let c = e[e.length - 1], l = `${s} V35 H${a(e[0].at).toFixed(1)} Z`;
	return /* @__PURE__ */ p("svg", {
		className: "kt-spark",
		viewBox: "0 0 300 40",
		role: "img",
		"aria-label": `測試通過數變化： ${e.map((e) => e.passed).join(" → ")}`,
		children: [
			/* @__PURE__ */ f("line", {
				className: "kt-spark-total",
				x1: 0,
				x2: 300,
				y1: o(i),
				y2: o(i)
			}),
			/* @__PURE__ */ f("path", {
				className: "kt-spark-area",
				d: l
			}),
			/* @__PURE__ */ f("path", {
				className: "kt-spark-line",
				d: s
			}),
			e.map((t, n) => /* @__PURE__ */ f("circle", {
				className: t.failed ? "kt-spark-pt is-fail" : "kt-spark-pt is-pass",
				cx: a(t.at),
				cy: o(t.passed),
				r: n === e.length - 1 ? 3.4 : 2.2,
				children: /* @__PURE__ */ f("title", { children: `${t.passed}/${t.passed + t.failed}` })
			}, n)),
			/* @__PURE__ */ f("text", {
				className: "kt-spark-label",
				x: Math.min(298, a(c.at)),
				y: Math.max(9, o(c.passed) - 6),
				textAnchor: "end",
				children: c.passed
			})
		]
	});
}
//#endregion
//#region src/board/Header.tsx
var sn = {
	open: "等待合併",
	merged: "已合併",
	signed: "已簽核"
};
function cn({ board: e, run: t, projection: n, follow: r, startOpen: i, onSelect: a, onProjection: o, onFollow: s, onStart: c, onStop: l, onOutputs: u, onRetry: m, onFolder: h, onCleanup: g, onHide: _, onReplay: v, inApp: y = !1, onItem: b, replaying: x = !1, folderOpen: S = !1 }) {
	let C = t ? t.roles.filter((e) => e.status === "failed") : [], w = t ? T(t.status) : null, E = e?.runs ?? [];
	return /* @__PURE__ */ p("header", {
		className: "kt-top",
		children: [/* @__PURE__ */ p("div", {
			className: "kt-title",
			children: [!y && /* @__PURE__ */ f("h1", { children: "Agent R&D Team" }), t && w && /* @__PURE__ */ p(d, { children: [
				b ? /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-run-title kt-run-link",
					onClick: () => b({ run: t.id }),
					title: `交付詳情：週期、時間分配、成本、品質、價值流（${t.requirement || t.title})`,
					children: t.delivery?.name || t.title
				}) : /* @__PURE__ */ f("span", {
					className: "kt-run-title",
					title: t.requirement || t.title,
					children: t.delivery?.name || t.title
				}),
				t.issue && (b ? /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-pill tone-info kt-mono kt-pill-btn",
					"data-testid": "kt-issue",
					onClick: () => b({ run: t.id }),
					title: `Issue ${t.issue.id} · ${A(t.issue.kind)} · 提出者 ${N(t.issue.reporter)} · 交付詳情`,
					children: t.issue.id
				}) : /* @__PURE__ */ f("span", {
					className: "kt-pill tone-info kt-mono",
					"data-testid": "kt-issue",
					title: `Issue ${t.issue.id} · ${A(t.issue.kind)} · 提出者 ${N(t.issue.reporter)}`,
					children: t.issue.id
				})),
				/* @__PURE__ */ p("span", {
					className: `kt-pill tone-${w.tone}${w.active ? " is-live" : ""}`,
					"data-testid": "kt-run-status",
					children: [/* @__PURE__ */ f("i", {
						"aria-hidden": "true",
						children: w.active ? "●" : t.status === "done" ? "✔" : t.status === "failed" ? "✕" : "■"
					}), w.label]
				}),
				t.imported && /* @__PURE__ */ p("span", {
					className: "kt-pill tone-info",
					title: `此輪執行在「${t.imported.from}」上完成。已匯入供查看與重播，程式碼和工作階段仍留在原本那台 Mac。`,
					children: ["已匯入 · ", t.imported.from]
				}),
				!n && t.pr ? /* @__PURE__ */ p("span", {
					className: "kt-run-meta kt-mono",
					"data-testid": "kt-pr",
					title: `${t.pr.files} 個檔案 · +${t.pr.added} −${t.pr.removed} · 檢查 ${t.pr.checks}${t.pr.review ? ` · ${t.pr.review}` : ""}`,
					children: [
						"PR #",
						t.pr.number,
						" · ",
						t.pr.head,
						" → ",
						t.pr.base,
						" · ",
						sn[t.pr.state]
					]
				}) : !n && !t.imported && /* @__PURE__ */ p("span", {
					className: "kt-run-meta kt-mono",
					title: t.repo,
					children: [
						t.branch,
						" ← ",
						t.base
					]
				})
			] })]
		}), /* @__PURE__ */ p("div", {
			className: "kt-actions",
			children: [
				!n && E.length > 1 && t && /* @__PURE__ */ f("select", {
					className: "kt-select",
					"aria-label": "選擇執行項目",
					value: t.id,
					onChange: (e) => a(e.target.value),
					children: E.map((e) => /* @__PURE__ */ p("option", {
						value: e.id,
						children: [
							e.name || e.title,
							e.issue ? ` (${e.issue})` : "",
							" · ",
							e.imported ? "已匯入 · " : "",
							T(e.status).label,
							" · 測試 ",
							e.tests.passed,
							"/",
							e.tests.total
						]
					}, e.id))
				}),
				!n && !x && t && _ && !R(t.status) && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn kt-btn-icon",
					onClick: () => _(t.id),
					title: "從清單移除此輪執行。記錄和程式碼會保留在這台 Mac。",
					"aria-label": "從清單移除此輪執行",
					children: "🗑"
				}),
				t && v && !x && !R(t.status) && t.events.length > 0 && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn",
					onClick: v,
					title: "依記錄重播此輪執行，查看各角色的工作、退回記錄與測試結果。不會呼叫代理或扣除點數。",
					children: "▶ 重播"
				}),
				!n && !x && e && (e.runs.length > 0 || t) && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn is-primary",
					"aria-expanded": i,
					onClick: c,
					children: "新需求"
				}),
				!n && !x && t && R(t.status) && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn is-danger",
					onClick: l,
					children: "停止"
				}),
				!n && !x && g && e && e.runs.length > 0 && !e.runs.some((e) => R(e.status)) && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn",
					onClick: g,
					title: "從 Kiro Crew 側邊欄清除已完成的工作階段。記錄、程式碼及已簽核項目的工作階段會保留，以便重播。",
					children: "清理已完成的工作階段"
				}),
				!n && !x && !t?.imported && m && C.length > 0 && /* @__PURE__ */ p("button", {
					type: "button",
					className: "kt-btn is-danger is-solid",
					onClick: m,
					title: `讓失敗的角色再試一輪： ${C.map((e) => e.title).join(", ")}`,
					children: [
						"↻ 重試 ",
						C.length,
						" 個失敗角色"
					]
				}),
				!n && t && !t.imported && h && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn",
					"aria-expanded": S,
					onClick: h,
					title: "查看專案所在的資料夾，並用 Finder 或 Kiro 開啟。",
					children: "📁 資料夾"
				}),
				t && u && t.roles.length > 0 && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn",
					onClick: () => u({ role: t.roles[0].key }),
					title: "逐步查看每個角色的成果，包括文件、程式碼、回覆與操作記錄。",
					children: "產出"
				}),
				t && u && !t.imported && !R(t.status) && t.base && t.tests.total > 0 && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn",
					onClick: () => u({
						role: "run",
						tab: "site"
					}),
					title: "在這台裝置執行並預覽團隊建置的網站。",
					children: "開啟網站"
				}),
				t && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn",
					"aria-pressed": r,
					onClick: s,
					title: "自動捲動並放大最活躍的泳道。",
					children: "跟隨"
				}),
				t && o && /* @__PURE__ */ f("button", {
					type: "button",
					className: `kt-btn${n ? " is-on" : ""}`,
					onClick: o,
					title: n ? "退出投影模式（Esc）" : "全螢幕、大字顯示，並隱藏操作按鈕",
					children: n ? "退出投影模式" : "投影模式"
				})
			]
		})]
	});
}
var ln = (e) => (e * 47 + 200) % 360;
function un({ run: e, reducedMotion: t, onRole: n }) {
	return /* @__PURE__ */ p("div", {
		className: "kt-kpis",
		role: "group",
		"aria-label": "指標",
		children: [
			/* @__PURE__ */ f(dn, {
				tests: e.tests,
				reducedMotion: t
			}),
			fn(e) ? /* @__PURE__ */ f(pn, { run: e }) : /* @__PURE__ */ f(hn, {
				run: e,
				reducedMotion: t
			}),
			/* @__PURE__ */ f(gn, {
				run: e,
				onRole: n
			}),
			/* @__PURE__ */ f(mn, { run: e }),
			/* @__PURE__ */ f(_n, {
				credits: e.credits,
				reducedMotion: t
			})
		]
	});
}
function dn({ tests: e, reducedMotion: t }) {
	let n = Math.round(St(e.passed, 900, t)), r = Ct(e.passed), i = bt(), a = e.total > 0 && e.failed === 0, o = tn(e.cases).flatMap((e) => e.cases);
	return /* @__PURE__ */ p("div", {
		className: `kt-kpi kt-kpi-tests${a ? " is-green" : ""}`,
		children: [
			/* @__PURE__ */ f("div", {
				className: "kt-kpi-label",
				children: "通過的測試"
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-kpi-value",
				"data-testid": "kt-tests-counter",
				"aria-label": `通過的測試 ${e.passed}/${e.total}`,
				children: [/* @__PURE__ */ f("span", {
					className: `kt-kpi-big${r ? " is-pop" : ""}`,
					children: n
				}, r), /* @__PURE__ */ p("span", {
					className: "kt-kpi-of",
					children: ["/", e.total]
				})]
			}),
			/* @__PURE__ */ f("div", {
				className: "kt-segs",
				"aria-hidden": "true",
				children: o.map((e) => /* @__PURE__ */ f("i", {
					className: `is-${e.status}`,
					title: e.name
				}, e.id))
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-kpi-note",
				children: [e.total ? a ? /* @__PURE__ */ f("b", {
					className: "tone-ok",
					children: "全部通過"
				}) : /* @__PURE__ */ p("b", {
					className: "tone-bad",
					children: [e.failed, " 項失敗"]
				}) : "尚無測試", e.at ? ` · 執行於 ${V(i - e.at)}` : ""]
			})
		]
	});
}
var fn = (e) => e.roles.length > 0 && e.roles.every((e) => !!e.phase);
function pn({ run: e }) {
	let t = e.tests.history[0], n = e.roles.flatMap((e) => e.kinds).filter((e) => e === "fix").length, r = e.review_rounds, i = e.roles.filter((e) => e.gate === "approved").length + e.events.filter((e) => e.kind === "bounce" && e.from === "person").length;
	return /* @__PURE__ */ p("div", {
		className: "kt-kpi kt-kpi-gates",
		children: [
			/* @__PURE__ */ f("div", {
				className: "kt-kpi-label",
				children: "關卡記錄 · 依限制調整的輪次"
			}),
			/* @__PURE__ */ f("div", {
				className: "kt-kpi-value",
				"data-testid": "kt-gates",
				children: t ? /* @__PURE__ */ p("span", {
					className: "kt-gates-score",
					children: [
						/* @__PURE__ */ p("span", {
							className: "kt-kpi-mid",
							children: [
								t.passed,
								"/",
								t.passed + t.failed
							]
						}),
						/* @__PURE__ */ f("span", {
							className: "kt-gates-arrow",
							children: "→"
						}),
						/* @__PURE__ */ f("span", {
							className: "kt-kpi-big",
							children: e.tests.passed
						}),
						/* @__PURE__ */ p("span", {
							className: "kt-kpi-of",
							children: ["/", e.tests.total]
						})
					]
				}) : /* @__PURE__ */ f("span", {
					className: "kt-kpi-mid",
					children: "尚未執行檢查"
				})
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-gates-rows",
				children: [
					/* @__PURE__ */ p("span", {
						className: n ? "is-hit" : "",
						children: [
							"檢查未過退回 ",
							/* @__PURE__ */ f("b", { children: n }),
							"×"
						]
					}),
					/* @__PURE__ */ p("span", {
						className: r ? "is-hit" : "",
						children: [
							"審查退回 ",
							/* @__PURE__ */ f("b", { children: r }),
							" 輪"
						]
					}),
					/* @__PURE__ */ p("span", {
						className: i ? "is-hit" : "",
						children: [
							"人工決策 ",
							/* @__PURE__ */ f("b", { children: i }),
							"×"
						]
					})
				]
			})
		]
	});
}
function mn({ run: e }) {
	let t = new Set(e.roles.filter((e) => e.status !== "skipped").flatMap((e) => e.aidlc_agent.split(",").map((e) => e.trim()).filter(Boolean))), n = e.tests.cases.filter((e) => e.file.startsWith("tests/enterprise/")).length, r = e.tests.cases.length - n, i = e.roles.filter((e) => e.attempt > 0 && e.status !== "waiting" && e.status !== "skipped").length;
	return /* @__PURE__ */ p("div", {
		className: "kt-kpi kt-kpi-used",
		children: [
			/* @__PURE__ */ f("div", {
				className: "kt-kpi-label",
				children: "本輪使用的資源"
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-used-row",
				children: [
					/* @__PURE__ */ f("b", { children: "Kiro Crew" }),
					" 平台 · 工作階段 ×",
					i,
					" · 核准 · 稽核"
				]
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-used-row",
				children: [
					/* @__PURE__ */ f("b", { children: "AI-DLC" }),
					" 位專家 ",
					W.filter((e) => t.has(e.key)).length,
					"/14",
					t.size > W.filter((e) => t.has(e.key)).length ? ` + 自訂 ${t.size - W.filter((e) => t.has(e.key)).length}` : "",
					/* @__PURE__ */ f("span", {
						className: "kt-used-dots",
						"aria-hidden": "true",
						children: W.map((e) => /* @__PURE__ */ f("i", {
							className: t.has(e.key) ? "is-on" : "",
							title: `${e.name}${t.has(e.key) ? "：本輪有使用" : "：本輪未使用"}`
						}, e.key))
					})
				]
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-used-row",
				children: [
					/* @__PURE__ */ f("b", { children: "公司規範" }),
					" ",
					e.standards.length ? `${e.standards.filter((e) => e.kind === "standard").length} 項適用 · ` : "",
					"公司檢查 ",
					n,
					" · 團隊撰寫 ",
					r
				]
			})
		]
	});
}
function hn({ run: e, reducedMotion: t }) {
	let n = xt(), r = e.wall_s + (R(e.status) ? n : 0), { saved_s: i, speedup: a } = te({
		wall_s: r,
		serial_s: e.serial_s
	}), o = Math.round(St(i / 60, 900, t)), s = Math.max(r, e.serial_s, 1), c = e.roles.filter((e) => e.active_s > 0), l = c.reduce((e, t) => e + t.active_s, 0) || 1;
	return /* @__PURE__ */ p("div", {
		className: "kt-kpi kt-kpi-par",
		children: [
			/* @__PURE__ */ f("div", {
				className: "kt-kpi-label",
				children: "平行作業省下的時間 · 實際時間與單一代理依序作業的估算"
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-kpi-value",
				"data-testid": "kt-saving",
				children: [i >= 60 ? /* @__PURE__ */ p("span", {
					className: "kt-saving",
					children: [
						"平行作業節省 ",
						/* @__PURE__ */ f("span", {
							className: "kt-kpi-big",
							children: o
						}),
						" 分鐘"
					]
				}) : /* @__PURE__ */ f("span", {
					className: "kt-kpi-mid",
					children: "目前尚未省時"
				}), a !== null && a > 1.05 && /* @__PURE__ */ p("span", {
					className: "kt-speedup",
					title: "依序作業的估算時間 ÷ 實際經過時間",
					children: ["×", a.toFixed(1)]
				})]
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-bars",
				children: [/* @__PURE__ */ p("div", {
					className: "kt-bar-row",
					children: [
						/* @__PURE__ */ f("span", {
							className: "kt-bar-name",
							children: "實際經過時間"
						}),
						/* @__PURE__ */ f("span", {
							className: "kt-bar",
							title: `實際時間 ${z(r)}`,
							children: /* @__PURE__ */ f("i", {
								className: "kt-bar-wall",
								style: { width: `${r / s * 100}%` }
							})
						}),
						/* @__PURE__ */ f("span", {
							className: "kt-bar-val kt-mono",
							children: z(r)
						})
					]
				}), /* @__PURE__ */ p("div", {
					className: "kt-bar-row",
					children: [
						/* @__PURE__ */ f("span", {
							className: "kt-bar-name",
							children: "依序作業估算"
						}),
						/* @__PURE__ */ f("span", {
							className: "kt-bar is-segs",
							title: `將各角色的工時加總： ${z(e.serial_s)} (${B(e.serial_s)})`,
							children: c.map((t, n) => /* @__PURE__ */ f("i", {
								className: "kt-bar-seg",
								style: {
									width: `${t.active_s / l * (e.serial_s / s) * 100}%`,
									"--h": ln(n)
								},
								title: `${t.title} ${z(t.active_s)}`
							}, t.key))
						}),
						/* @__PURE__ */ f("span", {
							className: "kt-bar-val kt-mono",
							children: z(e.serial_s)
						})
					]
				})]
			})
		]
	});
}
function gn({ run: e, onRole: t }) {
	let n = e.roles.filter((e) => L.has(e.status)).length, r = e.roles.filter((e) => I.has(e.status)).length, i = e.roles.filter((e) => F.has(e.status) && !I.has(e.status)).length, a = e.roles.filter((e) => e.status === "done" && e.writable.length > 0).length;
	return /* @__PURE__ */ p("div", {
		className: "kt-kpi kt-kpi-roles",
		children: [
			/* @__PURE__ */ f("div", {
				className: "kt-kpi-label",
				children: "已完成的角色"
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-kpi-value",
				"data-testid": "kt-roles-counter",
				children: [/* @__PURE__ */ f("span", {
					className: "kt-kpi-big",
					children: n
				}), /* @__PURE__ */ p("span", {
					className: "kt-kpi-of",
					children: ["/", e.roles.length]
				})]
			}),
			/* @__PURE__ */ f("div", {
				className: "kt-role-dots",
				children: e.roles.map((e) => /* @__PURE__ */ f("button", {
					type: "button",
					className: `kt-role-dot tone-${C(e).tone}${I.has(e.status) ? " is-working" : ""}`,
					title: `${e.title}: ${C(e).label} （按一下只顯示此角色）`,
					"aria-label": `${e.title}: ${C(e).label}`,
					onClick: () => t?.(e.key),
					children: /* @__PURE__ */ f(X, {
						role: e.icon || e.key,
						size: 16
					})
				}, e.key))
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-kpi-note",
				children: [
					r ? /* @__PURE__ */ p("b", {
						className: "tone-run",
						children: ["執行中 ", r]
					}) : "目前無角色執行中",
					i ? /* @__PURE__ */ p("b", {
						className: "tone-warn",
						children: [
							" · ",
							i,
							" 個角色停滯或等待你的處理"
						]
					}) : null,
					a ? ` · ${a} 等待合併` : ""
				]
			})
		]
	});
}
function _n({ credits: e, reducedMotion: t }) {
	let n = St(e ?? 0, 900, t);
	return /* @__PURE__ */ p("div", {
		className: "kt-kpi kt-kpi-credits",
		children: [
			/* @__PURE__ */ f("div", {
				className: "kt-kpi-label",
				children: "點數"
			}),
			/* @__PURE__ */ f("div", {
				className: "kt-kpi-value",
				children: /* @__PURE__ */ f("span", {
					className: "kt-kpi-big",
					children: e === null ? "—" : ee(n)
				})
			}),
			/* @__PURE__ */ f("div", {
				className: "kt-kpi-note",
				children: e === null ? "Kiro Crew 尚未回報" : "這次執行的總用量"
			})
		]
	});
}
function vn(e) {
	return e.rate == null ? e.name : `${e.name} · ${e.rate}倍點數`;
}
var yn = [{
	label: "黑色星期五 · 全店促銷",
	hint: "Larkspur Outfitters 網路商店。從活動範本開始，由人員核准上線。",
	text: "黑色星期五（Black Friday）促銷：20 件商品打折，並提供滿額折抵。活動頁（campaign page）顯示倒數、參考價（reference price）與實際售價。營運人員可在後台設定活動並一鍵上線。"
}], bn = [
	{
		value: "auto",
		label: "依需求自動選擇團隊（建議）"
	},
	{
		value: "team-promo.json",
		label: "Larkspur Outfitters · 黑色星期五促銷"
	},
	{
		value: "team-aidlc.json",
		label: "AI-DLC 專家團隊（13 個角色，適用各類新需求）"
	},
	{
		value: "team-bugfix.json",
		label: "修正錯誤 · 雙人小組（須提供專案資料夾）"
	}
];
function xn({ pick: e }) {
	if (!e?.team) return /* @__PURE__ */ f("p", {
		className: "kt-pick is-empty",
		"data-testid": "kt-pick",
		children: "正在依照需求中的關鍵字選擇團隊…"
	});
	let t = e.team, n = new Set(t.agents.flatMap((e) => e.split(",").map((e) => e.trim()))), r = he(t.roles), i = t.roles.filter((e) => e.on_crew === !1), a = e.knowledge, o = P.map((e) => ({
		...e,
		roles: t.roles.filter((t) => t.phase === e.key)
	})).filter((e) => e.roles.length);
	return /* @__PURE__ */ p("section", {
		className: "kt-pick",
		"aria-label": "團隊選擇預覽",
		"data-testid": "kt-pick",
		children: [
			/* @__PURE__ */ p("p", {
				className: "kt-pick-team",
				title: e.matched.length ? `依照需求中的「${e.matched.join("\", \"")}」選擇` : "沒有符合的關鍵字，使用預設流程",
				children: [
					/* @__PURE__ */ f("b", { children: t.name }),
					" · ",
					t.people?.length ? `${t.roles.length} ／ ${t.people.length} 位成員入選` : `${t.roles.length} 位成員`,
					" · ",
					e.why
				]
			}),
			/* @__PURE__ */ f("ol", {
				className: "kt-pick-phases",
				"aria-label": "依 AI-DLC 階段",
				children: o.map((e) => /* @__PURE__ */ p("li", { children: [/* @__PURE__ */ p("span", {
					className: "kt-pick-phase",
					children: [
						e.n,
						" ",
						e.title
					]
				}), e.roles.map((e) => /* @__PURE__ */ p("span", {
					className: `kt-pick-role${e.on_crew === !1 ? " is-absent" : ""}`,
					title: `${e.stage}${e.member ? ` · Crew 成員 ${e.member}` : ""}`,
					children: [/* @__PURE__ */ f(X, {
						role: e.icon || e.key,
						size: 16
					}), /* @__PURE__ */ p("span", { children: [
						e.title,
						" 代理",
						e.gate ? /* @__PURE__ */ f("em", { children: " · 人工審核" }) : null,
						e.assignment && /* @__PURE__ */ f("small", { children: e.assignment })
					] })]
				}, e.key))] }, e.key))
			}),
			t.official_stages ? /* @__PURE__ */ p("p", {
				className: "kt-dim",
				children: [
					"涵蓋 ",
					t.stages.length,
					" 個 AI-DLC ",
					t.scope,
					" 階段： ",
					t.stages.join(", "),
					t.extra_stages.length > 0 && `，另含 ${t.extra_stages.join(", ")} (${t.extra_note})`
				]
			}) : null,
			/* @__PURE__ */ f("div", {
				className: "kt-pick-roster",
				"aria-label": "14 位 AI-DLC 官方專家及公司自訂成員",
				children: r.map((e) => /* @__PURE__ */ f("span", {
					className: `kt-pick-agent${n.has(e.key) ? " is-used" : ""}${e.custom ? " is-custom" : ""}`,
					title: n.has(e.key) ? "本輪會分派任務" : "本輪不會分派任務",
					children: e.name
				}, e.key))
			}),
			i.some((e) => e.optional) && /* @__PURE__ */ f("p", {
				className: "kt-warn",
				"data-testid": "kt-pick-unhired",
				children: /* @__PURE__ */ p("span", {
					title: "選用角色。若交付需求時尚未加入 Crew Agents，這次執行會略過該角色，並保留範本內原有的內容。",
					children: [
						i.filter((e) => e.optional).map((e) => e.title).join(", "),
						" 尚未加入 Crew，本輪不參與（請先將 ",
						i.filter((e) => e.optional).map((e) => e.member).join(", "),
						" 加入 Crew Agents，再將需求交給團隊）"
					]
				})
			}),
			i.some((e) => !e.optional) && /* @__PURE__ */ f("p", {
				className: "kt-warn",
				children: /* @__PURE__ */ p("span", {
					title: "輪到該角色時會暫停，新增成員後會自動繼續。",
					children: [
						i.filter((e) => !e.optional).map((e) => e.title).join(", "),
						" 尚未加入團隊（請將 ",
						i.filter((e) => !e.optional).map((e) => e.member).join(", "),
						" 加入 Crew Agents。若未新增，輪到該角色時會暫停等待）"
					]
				})
			}),
			e.standards && e.standards.length > 0 && /* @__PURE__ */ p("div", {
				className: "kt-pick-std",
				"aria-label": "適用的公司規範",
				children: [/* @__PURE__ */ f("b", { children: "適用規範：" }), e.standards.map((e) => /* @__PURE__ */ p("span", {
					className: `kt-pick-agent is-used is-${e.kind}`,
					title: `${e.owner ? `${e.owner} · ` : ""}${e.why}`,
					children: [e.kind === "data" ? "資料：" : "", e.title]
				}, e.id))]
			}),
			a && /* @__PURE__ */ p("p", {
				className: a.present === !1 ? "kt-warn" : "kt-dim",
				children: [
					"知識庫「",
					a.name,
					"」： ",
					a.present === !1 ? `尚未連結，請將 ${a.path || "knowledge/larkspur"} 加入 Crew 側邊欄的 Knowledge base → Sources` : a.present === null ? "讀取中" : `${a.items ?? 0} 份文件${a.status === "synced" ? " · 已同步" : " · 建立索引中"}`
				]
			}),
			t.source && /* @__PURE__ */ p("p", {
				className: "kt-dim",
				children: ["程式碼儲存庫： ", t.source]
			}),
			t.needs_source && !t.source && /* @__PURE__ */ f("p", {
				className: "kt-warn",
				children: "此團隊在既有專案上工作。請在下方輸入專案的程式碼資料夾。"
			})
		]
	});
}
var Sn = 5e3;
function Cn({ onStart: e, onCancel: t, preview: n, models: i, refreshMs: a = Sn }) {
	let [s, c] = o(yn[0].text), [l, u] = o(""), [d, m] = o("auto"), [h, g] = o(""), [_, v] = o([]);
	r(() => {
		if (!i) return;
		let e = !0;
		return i().then((t) => e && v(t)).catch(() => e && v([])), () => {
			e = !1;
		};
	}, [i]);
	let [y, b] = o(null), [x, S] = o(!1), [C, w] = o(""), [T, E] = o(0);
	return r(() => {
		if (!n || d !== "auto") return;
		let e = setInterval(() => E((e) => e + 1), a);
		return () => clearInterval(e);
	}, [
		n,
		d,
		a
	]), r(() => {
		if (!n || d !== "auto") return;
		let e = !0, t = setTimeout(() => {
			n(s).then((t) => e && b(t)).catch(() => e && b(null));
		}, 250);
		return () => {
			e = !1, clearTimeout(t);
		};
	}, [
		n,
		d,
		s,
		T
	]), /* @__PURE__ */ p("form", {
		className: "kt-start",
		onSubmit: async (t) => {
			if (t.preventDefault(), !x) {
				S(!0), w("");
				try {
					let t = l.trim(), n = d === "team.json" ? void 0 : d;
					await e(s.trim(), {
						...t ? { source: t } : {},
						...n ? { team: n } : {},
						...h ? { model: h } : {}
					});
				} catch (e) {
					w(Z(e));
				} finally {
					S(!1);
				}
			}
		},
		"aria-label": "將需求交給代理團隊",
		children: [
			/* @__PURE__ */ f("div", {
				className: "kt-scenarios",
				role: "group",
				"aria-label": "需求範例",
				children: yn.map((e) => /* @__PURE__ */ p("button", {
					type: "button",
					className: `kt-scenario${s === e.text ? " is-on" : ""}`,
					onClick: () => c(e.text),
					title: e.hint,
					children: [/* @__PURE__ */ f("b", { children: e.label }), /* @__PURE__ */ f("small", { children: e.hint })]
				}, e.label))
			}),
			/* @__PURE__ */ f("label", {
				htmlFor: "kt-req",
				children: "提供給代理團隊的需求"
			}),
			/* @__PURE__ */ f("p", {
				className: "kt-dim kt-req-hint",
				children: "一句話即可。系統會依需求選擇團隊，再由該團隊擬定範圍、驗收條件與分工。經你核准後才會繼續。"
			}),
			/* @__PURE__ */ f("textarea", {
				id: "kt-req",
				value: s,
				rows: 3,
				onChange: (e) => c(e.target.value),
				placeholder: yn[0].text
			}),
			n && d === "auto" && /* @__PURE__ */ f(xn, { pick: y }),
			_.length > 0 && /* @__PURE__ */ p("label", {
				className: "kt-start-field kt-start-model",
				children: [
					/* @__PURE__ */ f("span", { children: "模型（本輪的所有角色共用）" }),
					/* @__PURE__ */ p("select", {
						value: h,
						onChange: (e) => g(e.target.value),
						title: _.find((e) => e.id === h)?.description || "使用團隊檔指定的模型",
						children: [/* @__PURE__ */ f("option", {
							value: "",
							children: "團隊預設"
						}), _.map((e) => /* @__PURE__ */ f("option", {
							value: e.id,
							title: e.description,
							children: vn(e)
						}, e.id))]
					}),
					h && _.find((e) => e.id === h)?.description && /* @__PURE__ */ f("small", {
						className: "kt-dim",
						children: _.find((e) => e.id === h)?.description
					})
				]
			}),
			/* @__PURE__ */ p("details", {
				className: "kt-start-more",
				open: d !== "auto" || !!l,
				children: [/* @__PURE__ */ f("summary", { children: "進階選項" }), /* @__PURE__ */ p("div", {
					className: "kt-start-row",
					children: [/* @__PURE__ */ p("label", {
						className: "kt-start-field",
						children: [/* @__PURE__ */ f("span", { children: "既有專案的程式碼資料夾。修正錯誤或接手既有產品時使用，開新專案時留空。" }), /* @__PURE__ */ f("input", {
							type: "text",
							value: l,
							onChange: (e) => u(e.target.value),
							placeholder: "資料夾的絕對路徑，例如 /Users/you/workplace/agent-rd-team/runs/r1009abcd/wt/_run"
						})]
					}), /* @__PURE__ */ p("label", {
						className: "kt-start-field is-narrow",
						children: [/* @__PURE__ */ f("span", { children: "團隊" }), /* @__PURE__ */ f("select", {
							value: d,
							onChange: (e) => m(e.target.value),
							children: bn.filter((e) => n || e.value !== "auto").map((e) => /* @__PURE__ */ f("option", {
								value: e.value,
								children: e.label
							}, e.value))
						})]
					})]
				})]
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-start-actions",
				children: [
					/* @__PURE__ */ f("button", {
						type: "submit",
						className: "kt-btn is-primary",
						disabled: x,
						children: x ? "正在交給團隊…" : "交給團隊"
					}),
					t && /* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn",
						onClick: t,
						children: "取消"
					}),
					/* @__PURE__ */ f("span", {
						className: "kt-dim",
						children: "依 AI-DLC 流程執行。你先核准需求與分工，交付前還須通過公司檢查與獨立審查。"
					})
				]
			}),
			C && /* @__PURE__ */ f("p", {
				className: "kt-error",
				role: "alert",
				children: C
			})
		]
	});
}
function wn({ run: e, onConfirm: t, onCancel: n }) {
	let [r, i] = o(!1), [a, s] = o(""), c = e.roles.filter((e) => F.has(e.status) || e.status === "queued").length;
	return /* @__PURE__ */ p("div", {
		className: "kt-confirm",
		role: "alertdialog",
		"aria-labelledby": "kt-stop-title",
		"aria-describedby": "kt-stop-desc",
		children: [
			/* @__PURE__ */ p("strong", {
				id: "kt-stop-title",
				children: [
					"停止「",
					e.title,
					"」？"
				]
			}),
			/* @__PURE__ */ f("span", {
				id: "kt-stop-desc",
				children: c ? `${c} 個執行中或排程中的代理將停止，尚未開始的角色也不會收到任務。` : "尚未開始的角色不會收到任務。"
			}),
			/* @__PURE__ */ p("span", {
				className: "kt-confirm-actions",
				children: [/* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn is-danger is-solid",
					onClick: async () => {
						i(!0), s("");
						try {
							await t();
						} catch (e) {
							s(Z(e)), i(!1);
						}
					},
					disabled: r,
					children: r ? "停止中…" : "確認停止"
				}), /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn",
					onClick: n,
					autoFocus: !0,
					children: "取消"
				})]
			}),
			a && /* @__PURE__ */ f("p", {
				className: "kt-error",
				role: "alert",
				children: a
			})
		]
	});
}
var Tn = [
	"New app",
	"New feature",
	"Fix"
], En = [
	"Small",
	"Medium",
	"Large"
], Dn = [
	"E-commerce",
	"Mobile app",
	"CRM",
	"Supply chain",
	"Internal systems"
];
function On({ label: e, who: t = "", decision: n, preset: r, presetRisk: i, split: a, skips: s, report: c, onReport: l, overrule: u = !1, delivery: d, questions: h = [], talk: g = [], outputs: _ = [], onConfirm: v, onCancel: y }) {
	let [b, x] = o(""), [S, C] = o({
		what: "",
		k: ""
	}), [w, T] = o(d ? {
		name: d.name,
		kind: d.kind,
		size: d.size,
		line: d.line
	} : null), [E, D] = o(() => Object.fromEntries(h.map((e) => [e.id, e.multi ? {
		choice: "",
		text: "",
		choices: []
	} : {
		choice: e.recommend || e.options[0]?.key || "",
		text: ""
	}]))), [O, k] = o(!1), [A, j] = o(""), M = n === "approve", P = n === "discuss", F = M && h.length > 0, I = !M && !P, L = () => {
		let e = S.what.trim(), t = Number(S.k);
		return I && (e || t > 0) ? {
			what: e,
			amount: t > 0 ? Math.round(t * 1e3) : null
		} : void 0;
	}, R = (e, t) => D((n) => ({
		...n,
		[e]: {
			...n[e],
			...t
		}
	})), z = (e, t) => D((n) => {
		let r = n[e]?.choices ?? [];
		return {
			...n,
			[e]: {
				...n[e],
				choice: "",
				text: "",
				choices: r.includes(t) ? r.filter((e) => e !== t) : [...r, t]
			}
		};
	}), B = async () => {
		if (u && M && !b.trim()) {
			j("審查仍要求修改。如要推翻審查結果，請填寫理由。");
			return;
		}
		if (P && !b.trim()) {
			j("請輸入想詢問或討論的內容");
			return;
		}
		if (!M && !P && !u && !b.trim()) {
			j("退回時請說明要改什麼");
			return;
		}
		let e = F ? h.find((e) => !e.multi && E[e.id]?.choice === "other" && !E[e.id].text.trim()) : void 0;
		if (e) j(`決策 ${e.id} 已選「其他」，請填寫你的決定`);
		else {
			k(!0), j("");
			try {
				let e = L();
				await (F ? v(b.trim(), w ?? void 0, E) : M && w ? v(b.trim(), w) : e ? v(b.trim(), void 0, void 0, e) : v(b.trim()));
			} catch (e) {
				j(Z(e)), k(!1);
			}
		}
	}, V = P ? `討論 ${e}` : u ? M ? `仍要核准 ${e}` : `退回 ${e} 再做一輪` : M ? `核准 ${e}` : `退回 ${e}`, ee = P ? `請輸入想詢問或討論的內容。 ${t || "該角色"} 會回覆，並在需要時更新自己的文件。關卡會保持開啟，討論完畢後可核准或退回。` : u ? M ? "審查仍要求修改，且已用完退回次數。如果核准，就會推翻審查結論並部署。請填寫理由，理由會列入簽核單。" : "依審查意見再做一輪。如果你沒有指定退回對象，系統會交給審查點名的成員，並一併轉交你的意見。若意見有衝突，以你的為準。完成修改後會再審查，然後回到這道關卡。" : c === void 0 ? M ? F ? "核准後，系統會依這份分工展開下一階段。請選擇每題的答案（預設為建議答案）。之後的每個代理都會收到你的決定及意見。" : "核准後，系統會依這份分工展開下一階段。你可在此留下意見，之後的每個代理都會收到。" : "請說明要改什麼。代理會依你的意見修改，再交由你核准。" : M ? "核准後就會部署。你的意見會列入簽核單。" : "請說明退回給誰，以及要改什麼（例如 \"Send back: Frontend #2\"）。完成修改後會再審查，然後回到這道關卡。";
	return /* @__PURE__ */ p("div", {
		className: `kt-confirm kt-gate-dialog${M ? " is-approve" : ""}${P ? " is-discuss" : ""}`,
		role: "dialog",
		"aria-labelledby": "kt-gate-title",
		"data-testid": "kt-gate-dialog",
		children: [
			/* @__PURE__ */ f("strong", {
				id: "kt-gate-title",
				children: V
			}),
			/* @__PURE__ */ f("span", { children: ee }),
			_.length > 0 && /* @__PURE__ */ p("p", {
				className: "kt-gate-docs",
				"data-testid": "kt-gate-docs",
				children: [/* @__PURE__ */ f("span", {
					className: "kt-dim",
					children: "這個階段的產出："
				}), _.map((e) => /* @__PURE__ */ p("button", {
					type: "button",
					className: "kt-chip-link",
					onClick: e.onOpen,
					children: [
						/* @__PURE__ */ f(X, {
							role: e.icon || e.key,
							size: 13
						}),
						" ",
						e.title,
						" ↗"
					]
				}, e.key))]
			}),
			F && /* @__PURE__ */ f("div", {
				className: "kt-gate-questions",
				"data-testid": "kt-gate-questions",
				children: h.map((e) => {
					let t = E[e.id] ?? {
						choice: "",
						text: ""
					}, n = !!e.recommend && t.choice !== e.recommend;
					if (e.multi) {
						let n = t.choices ?? [];
						return /* @__PURE__ */ p("fieldset", {
							className: "kt-gate-q",
							"aria-label": `決策 ${e.id}`,
							children: [
								/* @__PURE__ */ p("legend", { children: [
									/* @__PURE__ */ p("b", { children: ["決策 ", e.id] }),
									" ",
									e.q
								] }),
								e.options.map((t) => /* @__PURE__ */ p("label", {
									className: n.includes(t.key) ? "is-picked" : void 0,
									children: [/* @__PURE__ */ f("input", {
										type: "checkbox",
										name: `q-${e.id}`,
										checked: n.includes(t.key),
										onChange: () => z(e.id, t.key)
									}), /* @__PURE__ */ p("span", { children: [
										t.key,
										". ",
										t.text
									] })]
								}, t.key)),
								/* @__PURE__ */ p("span", {
									className: "kt-dim",
									children: [n.length ? `${n.length} 項已選` : "未勾選就不會記錄", e.why && `; ${e.why}`]
								})
							]
						}, e.id);
					}
					return /* @__PURE__ */ p("fieldset", {
						className: "kt-gate-q",
						"aria-label": `決策 ${e.id}`,
						children: [
							/* @__PURE__ */ p("legend", { children: [
								/* @__PURE__ */ p("b", { children: ["決策 ", e.id] }),
								" ",
								e.q
							] }),
							e.options.map((n) => /* @__PURE__ */ p("label", {
								className: t.choice === n.key ? "is-picked" : void 0,
								children: [/* @__PURE__ */ f("input", {
									type: "radio",
									name: `q-${e.id}`,
									checked: t.choice === n.key,
									onChange: () => R(e.id, { choice: n.key })
								}), /* @__PURE__ */ p("span", { children: [
									n.key,
									". ",
									n.text,
									n.key === e.recommend && /* @__PURE__ */ f("em", {
										className: "kt-gate-rec",
										children: "建議"
									})
								] })]
							}, n.key)),
							/* @__PURE__ */ p("label", {
								className: t.choice === "other" ? "is-picked" : void 0,
								children: [
									/* @__PURE__ */ f("input", {
										type: "radio",
										name: `q-${e.id}`,
										checked: t.choice === "other",
										onChange: () => R(e.id, { choice: "other" })
									}),
									/* @__PURE__ */ f("span", { children: "其他" }),
									t.choice === "other" && /* @__PURE__ */ f("input", {
										className: "kt-gate-other",
										"aria-label": `決策 ${e.id}：其他答案`,
										value: t.text,
										maxLength: 300,
										onChange: (t) => R(e.id, { text: t.target.value }),
										placeholder: "寫下你的決定"
									})
								]
							}),
							(e.why || n) && /* @__PURE__ */ p("span", {
								className: "kt-dim",
								children: [e.why && `建議理由： ${e.why}`, n && /* @__PURE__ */ p("b", {
									className: "kt-gate-differs",
									children: [
										e.why ? "; " : "",
										"與建議不同（",
										e.recommend,
										")"
									]
								})]
							})
						]
					}, e.id);
				})
			}),
			g.length > 0 && /* @__PURE__ */ f("ol", {
				className: "kt-gate-talk",
				"aria-label": "討論記錄",
				"data-testid": "kt-gate-talk",
				children: g.map((e, n) => /* @__PURE__ */ p("li", {
					className: e.who === "person" ? "is-person" : "is-agent",
					children: [/* @__PURE__ */ f("b", { children: e.who === "person" ? "你" : t || "代理" }), /* @__PURE__ */ p("div", {
						className: "kt-gate-talk-text",
						children: [e.who === "agent" ? /* @__PURE__ */ f(m, { content: e.text }) : e.text, e.changed ? /* @__PURE__ */ f("em", {
							className: "kt-dim",
							children: "（已修改文件）"
						}) : null]
					})]
				}, n))
			}),
			c !== void 0 && !P && /* @__PURE__ */ p("div", {
				className: "kt-gate-report",
				children: [
					/* @__PURE__ */ f("b", { children: u ? "審查仍要求修改： " : "審查結論： " }),
					c || "（尚無結論）",
					l && /* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn",
						onClick: l,
						children: "查看完整審查報告"
					})
				]
			}),
			a && a.length > 0 && !P && /* @__PURE__ */ f("ul", {
				className: "kt-gate-split",
				"aria-label": "分工提案",
				children: a.map((e) => /* @__PURE__ */ p("li", { children: [
					/* @__PURE__ */ f(X, {
						role: e.icon || e.key,
						size: 14
					}),
					" ",
					/* @__PURE__ */ f("b", { children: e.title }),
					" ",
					e.assignment
				] }, e.key))
			}),
			s && s.length > 0 && !P && /* @__PURE__ */ p("ul", {
				className: "kt-gate-split is-out",
				"aria-label": "本輪不參與的成員",
				"data-testid": "kt-gate-skips",
				children: [s.map((e) => /* @__PURE__ */ p("li", { children: [
					/* @__PURE__ */ f(X, {
						role: e.key,
						size: 14
					}),
					" ",
					/* @__PURE__ */ f("b", { children: e.title }),
					" 本輪不參與： ",
					e.why
				] }, e.key)), /* @__PURE__ */ f("li", {
					className: "kt-dim",
					children: "核准後，這些成員和他們負責的檢查都會略過。若要保留，請退回並指名要留下誰。"
				})]
			}),
			M && w && d && /* @__PURE__ */ p("fieldset", {
				className: "kt-gate-delivery",
				"data-testid": "kt-gate-delivery",
				children: [
					/* @__PURE__ */ p("legend", {
						title: "簽核後會在 CTO 檢視中統計這些標籤。",
						children: ["交付標籤", d.why ? `（建議：${d.why}）` : ""]
					}),
					/* @__PURE__ */ f("input", {
						"aria-label": "交付名稱",
						value: w.name,
						maxLength: 20,
						onChange: (e) => T({
							...w,
							name: e.target.value
						})
					}),
					/* @__PURE__ */ f("select", {
						"aria-label": "類型",
						value: w.kind,
						onChange: (e) => T({
							...w,
							kind: e.target.value
						}),
						children: Tn.map((e) => /* @__PURE__ */ f("option", {
							value: e,
							children: N(e)
						}, e))
					}),
					/* @__PURE__ */ f("select", {
						"aria-label": "規模",
						value: w.size,
						onChange: (e) => T({
							...w,
							size: e.target.value
						}),
						children: En.map((e) => /* @__PURE__ */ f("option", {
							value: e,
							children: N(e)
						}, e))
					}),
					/* @__PURE__ */ f("select", {
						"aria-label": "業務線",
						value: w.line,
						onChange: (e) => T({
							...w,
							line: e.target.value
						}),
						children: Dn.map((e) => /* @__PURE__ */ f("option", {
							value: e,
							children: N(e)
						}, e))
					})
				]
			}),
			I && /* @__PURE__ */ p("fieldset", {
				className: "kt-gate-delivery kt-gate-risk",
				"data-testid": "kt-gate-risk",
				children: [
					/* @__PURE__ */ f("legend", {
						title: "納入 CTO 檢視的「更穩定」，也會記在簽核單。",
						children: "攔下的風險（選填）"
					}),
					/* @__PURE__ */ f("input", {
						"aria-label": "攔下的風險",
						className: "kt-gate-what",
						value: S.what,
						maxLength: 60,
						onChange: (e) => C({
							...S,
							what: e.target.value
						}),
						placeholder: "例如：補差價退款超過核准上限"
					}),
					/* @__PURE__ */ p("label", { children: [
						"金額 ",
						/* @__PURE__ */ f("input", {
							"aria-label": "金額（千美元）",
							className: "kt-gate-amount",
							type: "number",
							min: 0,
							step: .1,
							value: S.k,
							onChange: (e) => C({
								...S,
								k: e.target.value
							}),
							placeholder: "選填"
						}),
						" × 1,000 美元"
					] })
				]
			}),
			/* @__PURE__ */ f("textarea", {
				className: "kt-gate-note",
				rows: 3,
				value: b,
				onChange: (e) => x(e.target.value),
				placeholder: P ? "例如：第 2 題為什麼建議選 B？改選 A 會有什麼影響？" : u && M ? "例如：我接受風險，預留 39,000 美元補差價，活動結束後由財務審查。" : M ? "例如：新增一條業務規則" : "例如：少了一項驗收條件",
				autoFocus: !0,
				"aria-label": P ? "討論" : "意見"
			}),
			/* @__PURE__ */ p("span", {
				className: "kt-confirm-actions",
				children: [
					r && b !== r && !P && /* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn",
						onClick: () => {
							x(r), I && i && C({
								what: i.what,
								k: i.amount == null ? "" : String(i.amount / 1e3)
							});
						},
						title: r,
						children: "帶入預設意見"
					}),
					/* @__PURE__ */ f("button", {
						type: "button",
						className: `kt-btn is-solid${M || P ? " is-primary" : " is-danger"}`,
						onClick: B,
						disabled: O,
						children: O ? "送出中…" : P ? "送出" : u && M ? "確認推翻審查並核准" : M ? "確認核准" : "確認退回"
					}),
					/* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn",
						onClick: y,
						children: "取消"
					})
				]
			}),
			A && /* @__PURE__ */ f("p", {
				className: "kt-error",
				role: "alert",
				children: A
			})
		]
	});
}
var kn = [
	{
		phase: "1 構想",
		title: "一句話需求 → 範圍清單",
		roles: [[{
			key: "intent",
			title: "目的",
			does: "給誰用、為什麼做、如何判斷成功"
		}, {
			key: "feasibility",
			title: "限制",
			does: "依公司規範與商店要求檢查"
		}], [{
			key: "scope",
			title: "範圍",
			does: "交由人員核准"
		}]]
	},
	{
		phase: "2 啟動",
		title: "了解系統、定義介面、安排分工，再交由人員核准",
		roles: [
			[{
				key: "architect",
				title: "架構",
				does: "分析既有系統、介面與分工"
			}],
			[{
				key: "designer",
				title: "介面設計",
				does: "沿用既有樣式"
			}],
			[{
				key: "pm",
				title: "需求",
				does: "彙整驗收條件後交由人員核准"
			}]
		]
	},
	{
		phase: "3 建置",
		title: "先寫檢查，再寫程式碼",
		roles: [[{
			key: "compliance",
			title: "合規與安全",
			does: "把規範轉成檢查，先確認檢查會失敗"
		}, {
			key: "tester",
			title: "測試",
			does: "保護現有功能"
		}], [
			{
				key: "backend",
				title: "後端",
				does: ""
			},
			{
				key: "frontend",
				title: "網頁",
				does: ""
			},
			{
				key: "mobile",
				title: "Android",
				does: ""
			},
			{
				key: "ops",
				title: "營運",
				does: ""
			}
		]]
	},
	{
		phase: "✓ 審查關卡",
		title: "獨立、唯讀的審查，有需修改之處就退回",
		roles: [[{
			key: "reviewer",
			title: "審查",
			does: "最多退回兩輪，再交由人員處理"
		}]]
	}
];
function An({ onStart: e, preview: t, models: n }) {
	return /* @__PURE__ */ p("section", {
		className: "kt-empty",
		"data-testid": "kt-empty",
		"aria-label": "尚無執行項目",
		children: [
			/* @__PURE__ */ p("div", {
				className: "kt-empty-hero",
				children: [
					/* @__PURE__ */ f("h2", { children: "開發成本持續下降，好產品依然稀少" }),
					/* @__PURE__ */ f("p", { children: "AI 可以在幾天內把好點子做成能展示的成果。要讓整間公司用得上、能上架，還符合公司規範，才是真正的挑戰。這個代理團隊從一句話需求開始，依循 AWS AI-DLC 的構想、啟動、建置與審查關卡。系統先依需求關鍵字挑選團隊，沿用 AI-DLC 選定範圍的方式。各角色都是 AI-DLC 定義的領域專家，在 Kiro Crew 中以個別工作階段或子代理運作，只接收必要的背景資訊。統籌程式依團隊設定排程、派工、合併、執行檢查及退回工作。人員核准範圍，程式判定檢查結果，交付則須經獨立審查。" }),
					/* @__PURE__ */ f("p", {
						className: "kt-empty-punch",
						children: "產品須逐關驗收，才能順利交付。"
					})
				]
			}),
			/* @__PURE__ */ f("ol", {
				className: "kt-team-intro is-phased",
				"aria-label": "從左至右依 AI-DLC 階段排列的團隊",
				children: kn.map((e) => /* @__PURE__ */ p("li", {
					className: "kt-intro-phase",
					children: [/* @__PURE__ */ p("div", {
						className: "kt-intro-phase-head",
						children: [/* @__PURE__ */ f("b", { children: e.phase }), /* @__PURE__ */ f("span", { children: e.title })]
					}), /* @__PURE__ */ f("div", {
						className: "kt-intro-phase-body",
						children: e.roles.map((e, t) => /* @__PURE__ */ p("div", {
							className: "kt-intro-stage",
							children: [e.length > 1 && /* @__PURE__ */ p("span", {
								className: "kt-intro-par",
								children: ["平行 ×", e.length]
							}), e.map((e) => /* @__PURE__ */ p("div", {
								className: "kt-intro-role",
								children: [
									/* @__PURE__ */ f(X, {
										role: e.key,
										size: 26,
										className: "kt-intro-emoji"
									}),
									/* @__PURE__ */ p("span", {
										className: "kt-intro-name",
										children: [/* @__PURE__ */ f("b", { children: e.title }), /* @__PURE__ */ f("small", {
											className: "kt-intro-agent",
											children: "代理"
										})]
									}),
									/* @__PURE__ */ f("span", {
										className: "kt-intro-does",
										children: e.does
									})
								]
							}, e.key))]
						}, t))
					})]
				}, e.phase))
			}),
			/* @__PURE__ */ f(Cn, {
				onStart: e,
				preview: t,
				models: n
			})
		]
	});
}
var jn = {
	busy: {
		label: "執行中",
		hint: "這個角色的代理正在工作"
	},
	used: {
		label: "已派工",
		hint: "系統已將任務交給它"
	},
	team: {
		label: "待命",
		hint: "這個角色有任務，還沒輪到它"
	},
	none: {
		label: "未參與",
		hint: "本輪沒有交給這個角色的任務"
	},
	absent: {
		label: "未加入 Crew",
		hint: "團隊需要此角色。請從 Agents 頁面用同名範本將它加入 Crew Agents。新增前會先用同名範本代替。"
	}
};
function Mn({ run: e }) {
	let { team: t, used: n, busy: r } = G(e.roles), i = he(e.roles), a = i.filter((e) => e.custom).length, o = e.crew_members ? new Set(e.crew_members) : null, s = (t) => e.roles.filter((e) => e.status !== "skipped" && e.aidlc_agent.split(",").map((e) => e.trim()).includes(t)), c = (e.crew_members ?? []).filter((t) => !i.some((e) => e.key === t) && !me(t) && !e.roles.some((e) => e.member === t));
	return /* @__PURE__ */ p("section", {
		className: "kt-experts",
		"aria-label": "14 位 AI-DLC 官方專家",
		"data-testid": "kt-experts",
		children: [/* @__PURE__ */ p("span", {
			className: "kt-experts-title",
			children: [
				"14 位 AI-DLC 官方專家",
				a + c.length ? ` + ${a + c.length} 位自訂成員` : "",
				" · 本輪使用 ",
				t.size,
				" 位"
			]
		}), /* @__PURE__ */ p("ul", {
			className: "kt-experts-list",
			children: [i.map((e) => {
				let i = s(e.key), a = o !== null && i.some((e) => e.member && !o.has(e.member)), c = r.has(e.key) ? "busy" : n.has(e.key) ? "used" : t.has(e.key) ? a ? "absent" : "team" : "none", l = i.length, u = i.map((e) => e.title).join(", ");
				return /* @__PURE__ */ p("li", {
					className: `kt-expert is-${c}${e.custom ? " is-custom" : ""}`,
					"data-state": c,
					title: `${e.name} (${e.key}): ${jn[c].hint}${u ? `；本輪： ${u}` : ""}`,
					children: [/* @__PURE__ */ p("b", { children: [e.name, l > 1 ? ` ×${l}` : ""] }), /* @__PURE__ */ f("small", { children: e.custom && c === "none" ? "自訂" : jn[c].label })]
				}, e.key);
			}), c.map((e) => /* @__PURE__ */ p("li", {
				className: "kt-expert is-none is-custom is-joined",
				"data-state": "joined",
				title: `${e}：已加入 Crew Agents，本次需求沒有它的任務`,
				children: [/* @__PURE__ */ f("b", { children: e.replace(/-agent$/, "") }), /* @__PURE__ */ f("small", { children: "已加入 Crew" })]
			}, e))]
		})]
	});
}
//#endregion
//#region src/board/Lanes.tsx
function Nn({ run: e, focus: t, follow: n, bumps: r, onRole: i, reducedMotion: a, projection: o = !1, onOutputs: s, onRetry: c, phase: l = null }) {
	let u = e.roles.filter((e) => e.status === "skipped");
	return /* @__PURE__ */ p("section", {
		className: "kt-lanes",
		"aria-label": "角色泳道",
		"data-testid": "kt-lanes",
		children: [
			/* @__PURE__ */ f(In, { run: e }),
			e.roles.filter((e) => e.status !== "skipped").map((u) => /* @__PURE__ */ f(Rn, {
				lane: u,
				run: e,
				focused: t === u.key,
				dim: t ? t !== u.key : !!l && (u.phase === "review" ? "construction" : u.phase) !== l,
				followed: n === u.key,
				bump: r[u.key] ?? 0,
				onRole: i,
				reducedMotion: a,
				projection: o,
				onOutputs: s,
				onRetry: c
			}, u.key)),
			u.length > 0 && /* @__PURE__ */ p("p", {
				className: "kt-dim kt-lanes-out",
				"data-testid": "kt-lanes-out",
				children: ["本輪未參與： ", u.map((e) => `${e.title} (${e.summary || "此專案不需要此角色"})`).join(", ")]
			})
		]
	});
}
function Pn(e, t, n) {
	let r = t.events.filter((t) => t.role === e.key && (t.kind === "spawned" || t.kind === "done" || t.kind === "failed" || t.kind === "merged")).sort((e, t) => e.at - t.at || e.seq - t.seq), i = [], a = null, o = 0;
	for (let t of r) t.kind === "spawned" ? (a !== null && i.push({
		a,
		b: t.at,
		attempt: o,
		live: !1
	}), a = t.at, o++) : (a === null && !i.length && e.started_at !== null && (a = e.started_at, o = Math.max(o, 1)), a !== null && (i.push({
		a,
		b: t.at,
		attempt: o,
		live: !1
	}), a = null));
	let s = F.has(e.status) || e.status === "queued";
	return a === null ? s && e.agent && !i.some((t) => t.b >= e.agent.started) && i.push({
		a: e.agent.started,
		b: n,
		attempt: e.attempt,
		live: !0
	}) : i.push({
		a,
		b: s ? n : e.done_at ?? n,
		attempt: o,
		live: s
	}), !i.length && e.started_at !== null && i.push({
		a: e.started_at,
		b: e.done_at ?? (s ? n : e.started_at),
		attempt: 1,
		live: s
	}), i;
}
function Fn(e) {
	let t = bt(), n = e.started_at, r = Math.max(n + 1, e.ended_at ?? t);
	return {
		t0: n,
		t1: r,
		pct: (e) => Math.min(100, Math.max(0, (e - n) / (r - n) * 100))
	};
}
function In({ run: e }) {
	let { t0: t, t1: n } = Fn(e), r = n - t;
	return /* @__PURE__ */ p("div", {
		className: "kt-lane kt-lane-axis",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ f("div", {
			className: "kt-axis-title",
			children: "時間軸（從執行開始計算）"
		}), /* @__PURE__ */ f("div", {
			className: "kt-axis",
			children: [
				0,
				.25,
				.5,
				.75,
				1
			].map((e) => /* @__PURE__ */ f("span", {
				className: "kt-axis-tick",
				style: { left: `${e * 100}%` },
				children: z(e * r)
			}, e))
		})]
	});
}
function Ln({ lane: e, run: t }) {
	let n = bt(), { pct: r } = Fn(t), i = Pn(e, t, n), a = [
		...e.commits.map((e) => ({
			at: e.at,
			kind: "commit",
			title: `提交 ${e.sha}： ${e.subject}`
		})),
		...t.merges.filter((t) => t.role === e.key).map((e) => ({
			at: e.at,
			kind: e.status === "conflict" ? "conflict" : "merged",
			title: e.status === "conflict" ? `合併衝突： ${e.note ?? ""}` : `已合併至執行分支 ${e.sha}`
		})),
		...t.events.filter((t) => t.kind === "bounce" && (t.to === e.key || t.role === e.key) || t.kind === "violation" && t.role === e.key).map((e) => ({
			at: e.at,
			kind: e.kind,
			title: e.text
		}))
	];
	return /* @__PURE__ */ p("div", {
		className: "kt-track",
		role: "img",
		"aria-label": `${e.title} 時間軸： ${i.length ? i.map((e) => `第 ${e.attempt} 輪 ${z(e.a - t.started_at)}–${e.live ? "現在" : z(e.b - t.started_at)}`).join(", ") : "尚未開始"}`,
		children: [
			/* @__PURE__ */ f("div", { className: "kt-track-line" }),
			i.map((e, n) => /* @__PURE__ */ f("span", {
				className: `kt-track-span${e.live ? " is-live" : ""}${e.attempt > 1 ? " is-fix" : ""}`,
				style: {
					left: `${r(e.a)}%`,
					width: `${Math.max(.6, r(e.b) - r(e.a))}%`
				},
				title: `第 ${e.attempt} 輪： ${z(e.a - t.started_at)}–${e.live ? "現在" : z(e.b - t.started_at)}`
			}, n)),
			a.map((e, t) => /* @__PURE__ */ f("span", {
				className: `kt-track-mark is-${e.kind}`,
				style: { left: `${r(e.at)}%` },
				title: e.title
			}, `m${t}`))
		]
	});
}
function Rn({ lane: e, run: t, focused: n, dim: i, followed: o, bump: s, onRole: c, reducedMotion: l, projection: u, onOutputs: d, onRetry: m }) {
	let h = a(null);
	r(() => {
		o && h.current?.scrollIntoView?.({
			block: u ? "start" : "nearest",
			behavior: l ? "auto" : "smooth"
		});
	}, [
		o,
		l,
		u
	]);
	let g = C(e), _ = e.status === "waiting";
	return /* @__PURE__ */ p("article", {
		ref: h,
		className: `kt-lane is-${e.status} tone-${g.tone}${n ? " is-focus" : ""}${i ? " is-dim" : ""}${o ? " is-followed" : ""}${_ ? " is-compact" : ""}`,
		"data-testid": "kt-lane",
		"data-role": e.key,
		"data-status": e.status,
		"aria-label": `${e.title}: ${g.label}`,
		children: [
			s > 0 && /* @__PURE__ */ f("span", {
				className: "kt-lane-bump",
				"aria-hidden": "true"
			}, s),
			/* @__PURE__ */ f(zn, {
				lane: e,
				focused: n,
				onRole: c,
				onOutputs: d
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-lane-live",
				children: [/* @__PURE__ */ f(Un, {
					lane: e,
					run: t,
					onRole: c,
					onRetry: m
				}), !_ && /* @__PURE__ */ f(Wn, {
					lane: e,
					reducedMotion: l
				})]
			}),
			/* @__PURE__ */ f("div", {
				className: "kt-lane-work",
				children: !_ && /* @__PURE__ */ f(Kn, {
					lane: e,
					run: t,
					followed: o,
					onOutputs: d
				})
			}),
			/* @__PURE__ */ f(Ln, {
				lane: e,
				run: t
			})
		]
	});
}
function zn({ lane: e, focused: t, onRole: n, onOutputs: r }) {
	let i = C(e), a = e.agent, o = F.has(e.status) || e.status === "queued", s = e.credits ?? a?.credits ?? null;
	return /* @__PURE__ */ p("div", {
		className: "kt-lane-id",
		children: [
			/* @__PURE__ */ f("button", {
				type: "button",
				className: "kt-avatar",
				onClick: () => n(e.key),
				"aria-pressed": t,
				"aria-label": t ? `停止只顯示 ${e.title}` : `只顯示 ${e.title}`,
				title: t ? "再按一次以顯示全部" : "只顯示此角色",
				children: /* @__PURE__ */ f(X, {
					role: e.icon || e.key,
					size: 20
				})
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-lane-who",
				children: [
					/* @__PURE__ */ p("div", {
						className: "kt-lane-name",
						children: [/* @__PURE__ */ f("span", { children: e.title }), e.attempt > 1 && /* @__PURE__ */ p("span", {
							className: "kt-badge tone-fix",
							children: ["輪次 ", e.attempt]
						})]
					}),
					e.doing && /* @__PURE__ */ f("div", {
						className: `kt-lane-doing${e.doing === e.assignment ? "" : " is-sent-back"}`,
						children: e.doing
					}),
					/* @__PURE__ */ p("div", {
						className: "kt-lane-tag",
						children: [/* @__PURE__ */ p("span", {
							className: `kt-pill tone-${i.tone}`,
							title: i.hint,
							children: [/* @__PURE__ */ f("i", {
								"aria-hidden": "true",
								children: i.icon
							}), i.label]
						}), /* @__PURE__ */ f("span", {
							className: "kt-lane-model kt-mono",
							title: `模型 ${e.model}`,
							children: e.model
						})]
					})
				]
			}),
			e.status !== "waiting" && /* @__PURE__ */ p("p", {
				className: "kt-lane-stats",
				children: [
					/* @__PURE__ */ p("span", {
						title: o ? "本輪已經過的時間" : "角色實際工作時間",
						children: [
							"⏱ ",
							/* @__PURE__ */ f("b", { children: o && a ? /* @__PURE__ */ f(Bn, { base: a.elapsed_s }) : z(e.active_s) }),
							o && a ? e.active_s > a.elapsed_s + 1 ? ` 本輪 · 累計 ${z(e.active_s)}` : " 本輪" : " 工時"
						]
					}),
					a && /* @__PURE__ */ p("span", { children: [
						/* @__PURE__ */ f("b", { children: a.turns }),
						" 輪互動 · ",
						/* @__PURE__ */ f("b", { children: a.tool_count }),
						" 次工具呼叫"
					] }),
					(s !== null || o) && /* @__PURE__ */ p("span", { children: [
						/* @__PURE__ */ f("b", { children: ee(s) }),
						" 點數",
						o ? s === null ? " （本輪尚未結算）" : " ＋本輪尚未結算" : ""
					] })
				]
			}),
			e.status !== "waiting" && r && /* @__PURE__ */ p("button", {
				type: "button",
				className: "kt-out-btn",
				onClick: () => r(e.key),
				title: `${e.title} 的產出：檔案、回覆、任務與所有工具呼叫`,
				children: [e.writable.length ? "查看產出" : "查看審查報告", " ›"]
			})
		]
	});
}
function Bn({ base: e }) {
	let t = xt();
	return /* @__PURE__ */ f(d, { children: z(e + t) });
}
function Vn({ at: e }) {
	let t = bt();
	return e ? /* @__PURE__ */ f(d, { children: (() => {
		let n = V(t - e);
		return n === "剛剛" ? n : `已有一段時間無動作： ${n.replace(/ ago$/, "")}`;
	})() }) : null;
}
function Hn({ at: e }) {
	let t = bt();
	return e ? /* @__PURE__ */ f("time", { children: V(t - e) }) : null;
}
function Un({ lane: e, run: t, onRole: n, onRetry: r }) {
	let i = e.agent;
	switch (e.status) {
		case "waiting": {
			if (e.awaiting_member) return /* @__PURE__ */ p("div", {
				className: "kt-situation tone-warn",
				children: [/* @__PURE__ */ p("strong", { children: [
					"⏸ 尚未開始： ",
					e.awaiting_member,
					" 尚未加入 Kiro Crew Agents"
				] }), /* @__PURE__ */ f("span", {
					className: "kt-deps",
					children: "前往 Agents → Add team member，選擇同名範本。加入後會自動開始。"
				})]
			});
			let r = ne(e, t.roles);
			return /* @__PURE__ */ p("div", {
				className: "kt-situation tone-idle",
				children: [/* @__PURE__ */ f("strong", { children: re(e, t.roles) }), r.length > 0 && /* @__PURE__ */ f("span", {
					className: "kt-deps",
					children: r.map((e) => /* @__PURE__ */ p("button", {
						type: "button",
						className: `kt-chip-role tone-${C(e).tone}`,
						onClick: () => n(e.key),
						title: `只顯示 ${e.title}`,
						children: [
							/* @__PURE__ */ f(X, {
								role: e.icon || e.key,
								size: 13
							}),
							" ",
							e.title,
							" · ",
							C(e).label
						]
					}, e.key))
				})]
			});
		}
		case "queued": return /* @__PURE__ */ p("div", {
			className: "kt-situation tone-queue",
			children: [/* @__PURE__ */ f("strong", { children: "⏸ 已排入佇列：" }), i?.queued_reason ?? "Kiro Crew 尚未啟動"]
		});
		case "stalled": return /* @__PURE__ */ p("div", {
			className: "kt-situation tone-warn",
			children: [
				/* @__PURE__ */ f("strong", { children: "⚠ 停滯：" }),
				"Kiro Crew 將它標為停滯",
				i?.last_activity ? /* @__PURE__ */ p(d, { children: [", ", /* @__PURE__ */ f(Vn, { at: i.last_activity })] }) : null,
				i?.last_tool ? `；最後出現在 ${i.last_tool}` : ""
			]
		});
		case "awaiting_approval": return /* @__PURE__ */ p("div", {
			className: "kt-situation tone-approve",
			children: [
				/* @__PURE__ */ f("strong", { children: "✋ 等待你核准：" }),
				i?.last_tool ?? "一項工具呼叫",
				" （請到 Kiro Crew 的 Approvals 處理）"
			]
		});
		case "failed": return /* @__PURE__ */ p("div", {
			className: "kt-situation tone-bad",
			children: [
				/* @__PURE__ */ f("strong", { children: "✕ 失敗：" }),
				i?.error ?? "未提供說明",
				r && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn is-small is-danger kt-retry-btn",
					onClick: () => r(e.key),
					title: "再試一輪。尚未合併的工作會重做，合併後才失敗的工作則會繼續修正。",
					children: "↻ 重試"
				})
			]
		});
		case "done": return e.writable.length ? /* @__PURE__ */ p("div", {
			className: "kt-situation tone-done",
			children: [/* @__PURE__ */ f("strong", { children: "✓ 已完成，等待合併至執行分支" }), e.summary ? /* @__PURE__ */ f("span", {
				className: "kt-summary",
				children: e.summary
			}) : null]
		}) : /* @__PURE__ */ p("div", {
			className: "kt-situation tone-ok",
			children: [/* @__PURE__ */ f("strong", { children: "✔ 已完成" }), /* @__PURE__ */ f("span", {
				className: "kt-summary",
				children: e.summary ?? "唯讀角色，不會修改檔案"
			})]
		});
		case "merged": return /* @__PURE__ */ p("div", {
			className: "kt-situation tone-ok",
			children: [/* @__PURE__ */ f("strong", { children: "✔ 已交付" }), /* @__PURE__ */ f("span", {
				className: "kt-summary",
				children: e.summary ?? "分支已合併至執行分支"
			})]
		});
		default: return null;
	}
}
function Wn({ lane: e, reducedMotion: t }) {
	let n = e.agent, r = F.has(e.status), i = I.has(e.status), a = Tt(r ? n?.text_tail ?? null : null, t);
	return /* @__PURE__ */ p(d, { children: [
		e.violations.map((e) => /* @__PURE__ */ p("div", {
			className: "kt-violation",
			role: "alert",
			children: ["🚫 修改了負責範圍外的檔案 ", /* @__PURE__ */ f("code", { children: e })]
		}, e)),
		r && n?.last_tool && /* @__PURE__ */ p("div", {
			className: `kt-ticker${i ? " is-working" : ""}`,
			title: "最近一次工具呼叫",
			children: [
				/* @__PURE__ */ f("span", {
					className: "kt-ticker-arrow",
					"aria-hidden": "true",
					children: "▸"
				}),
				/* @__PURE__ */ f("span", {
					className: "kt-ticker-text kt-mono",
					children: n.last_tool
				}, n.last_tool),
				i && /* @__PURE__ */ f("span", {
					className: "kt-caret",
					"aria-hidden": "true"
				})
			]
		}),
		r && a.shown && /* @__PURE__ */ f("p", {
			className: `kt-tail${a.fresh ? " is-fresh" : ""}`,
			title: "代理正在寫的內容（最近約 300 個字元）",
			children: /* @__PURE__ */ p("span", { children: [a.shown, a.typing && /* @__PURE__ */ f("span", {
				className: "kt-caret",
				"aria-hidden": "true"
			})] })
		}),
		r && n && n.recent_tools.length > 0 && /* @__PURE__ */ f("ol", {
			className: "kt-tools",
			"aria-label": "最近的工具呼叫",
			children: n.recent_tools.map((e, t) => /* @__PURE__ */ p("li", {
				className: t === n.recent_tools.length - 1 ? "is-last" : "",
				title: `${e.tool}${e.detail ? `: ${e.detail}` : ""}`,
				children: [
					/* @__PURE__ */ f("span", {
						"aria-hidden": "true",
						children: ue(e.kind, e.tool)
					}),
					/* @__PURE__ */ f("span", {
						className: "kt-mono",
						children: e.detail ? /\s/.test(e.detail) ? e.detail : se(e.detail) : e.tool
					}),
					/* @__PURE__ */ f(Hn, { at: e.at })
				]
			}, `${e.at}-${t}`))
		}),
		!r && e.status !== "merged" && e.status !== "done" && e.summary && /* @__PURE__ */ f("p", {
			className: "kt-summary",
			children: e.summary
		})
	] });
}
function Gn(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.ac ?? n.name, r = t.get(e) ?? {
			key: e,
			status: "pass",
			count: 0,
			titles: []
		};
		r.count += 1, r.titles.push(`${n.status === "fail" ? "✗" : n.status === "skip" ? "–" : "✓"} ${n.name}${n.message ? `: ${n.message}` : ""}`), (n.status === "fail" || n.status === "skip" && r.status === "pass") && (r.status = n.status), t.set(e, r);
	}
	return [...t.values()];
}
function Kn({ lane: e, run: t, followed: n, onOutputs: r }) {
	let i = e.files.slice().sort((e, t) => t.added + t.removed - (e.added + e.removed)), a = Math.max(1, ...i.map((e) => e.added + e.removed)), o = n ? i : i.slice(0, 5), s = new Set(e.violations), c = new Map(t.tests.cases.map((e) => [e.id, e])), l = Gn(e.owns_tests.map((e) => c.get(e)).filter((e) => !!e)), u = e.commits.slice().reverse();
	return !e.files.length && !u.length && !l.length ? /* @__PURE__ */ f("p", {
		className: "kt-dim kt-nothing",
		children: "尚無變更"
	}) : /* @__PURE__ */ p(d, { children: [
		e.files.length > 0 && /* @__PURE__ */ p("div", {
			className: "kt-files-head",
			children: [
				/* @__PURE__ */ f("span", { children: "變更" }),
				/* @__PURE__ */ p("span", {
					className: "kt-add",
					children: ["+", e.lines.added]
				}),
				/* @__PURE__ */ p("span", {
					className: "kt-del",
					children: ["−", e.lines.removed]
				}),
				/* @__PURE__ */ p("span", {
					className: "kt-dim",
					children: [e.files.length, " 個檔案"]
				})
			]
		}),
		/* @__PURE__ */ p("ul", {
			className: "kt-files",
			children: [o.map((t) => /* @__PURE__ */ p("li", {
				className: s.has(t.path) ? "is-violation" : "",
				title: `${t.path}  +${t.added} −${t.removed}${s.has(t.path) ? " （超出允許寫入的資料夾範圍）" : ""}`,
				children: [
					/* @__PURE__ */ f("span", {
						className: `kt-file-st is-${t.status}`,
						children: t.status
					}),
					r && t.status !== "D" ? /* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-file-path kt-file-open kt-mono",
						onClick: () => r(e.key, t.path),
						title: `開啟 ${t.path}`,
						children: t.path
					}) : /* @__PURE__ */ f("span", {
						className: "kt-file-path kt-mono",
						children: t.path
					}),
					/* @__PURE__ */ p("span", {
						className: "kt-file-bar",
						"aria-hidden": "true",
						children: [/* @__PURE__ */ f("i", {
							className: "kt-bar-add",
							style: { width: `${t.added / a * 100}%` }
						}), /* @__PURE__ */ f("i", {
							className: "kt-bar-del",
							style: { width: `${t.removed / a * 100}%` }
						})]
					}),
					/* @__PURE__ */ p("span", {
						className: "kt-file-num kt-mono",
						children: [/* @__PURE__ */ p("span", {
							className: "kt-add",
							children: ["+", t.added]
						}), t.removed > 0 && /* @__PURE__ */ p("span", {
							className: "kt-del",
							children: [" −", t.removed]
						})]
					})
				]
			}, t.path)), e.files.length > o.length && /* @__PURE__ */ p("li", {
				className: "kt-more kt-dim",
				children: [
					e.files.length - o.length,
					" 個其他檔案",
					e.files.length - o.length === 1 ? "" : "s"
				]
			})]
		}),
		u.length > 0 && /* @__PURE__ */ f("ul", {
			className: "kt-commits",
			"aria-label": "提交記錄",
			children: u.slice(0, n ? 8 : 2).map((e) => /* @__PURE__ */ p("li", { children: [/* @__PURE__ */ f("code", { children: e.sha }), /* @__PURE__ */ f("span", { children: e.subject })] }, e.sha))
		}),
		l.length > 0 && /* @__PURE__ */ p("div", {
			className: "kt-owned",
			"aria-label": "此角色負責通過的測試",
			children: [/* @__PURE__ */ f("span", {
				className: "kt-dim",
				children: "負責的測試"
			}), l.map((e) => /* @__PURE__ */ p("span", {
				className: `kt-owned-case is-${e.status}`,
				title: e.titles.join("\n"),
				children: [
					e.key,
					" ",
					w(e.status).glyph,
					e.count > 1 && /* @__PURE__ */ p("sub", { children: ["×", e.count] })
				]
			}, e.key))]
		})
	] });
}
var qn = `
.kt-root {
  --kt-run: #3cc4ff; --kt-fix: #ff9f43; --kt-ok: #3ee08f; --kt-ok-solid: #0b7a4b; --kt-done: #7fe3b8;
  --kt-queue: #9ba6ff; --kt-warn: #ffc53d; --kt-approve: #ff6ec7; --kt-bad: #ff5d6c; --kt-bad-solid: #c4253a;
  --kt-handoff: #b48cff; --kt-info: #8fb8ff; --kt-idle: var(--muted, #938f9b);
  --kt-on: #16121b; --kt-seg-l: .74; --kt-seg-c: .12; --kt-glass: color-mix(in srgb, var(--text, #dcdadf) 4%, transparent);
  color: var(--text); font-family: var(--font-body, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif); font-size: 14px; line-height: 1.45;
  display: flex; flex-direction: column; gap: 14px; padding: 16px 20px 28px; min-height: 100%; box-sizing: border-box;
}
:root[data-mode="light"] .kt-root {
  --kt-run: #0a6db5; --kt-fix: #c05200; --kt-ok: #0a7d45; --kt-ok-solid: #0a7d45; --kt-done: #0a7d45;
  --kt-queue: #4a4fd1; --kt-warn: #946200; --kt-approve: #b8237a; --kt-bad: #c8243b; --kt-bad-solid: #c8243b;
  --kt-handoff: #7b3fe4; --kt-info: #285092; --kt-on: #fff; --kt-seg-l: .62; --kt-seg-c: .13;
}
.kt-root *, .kt-root *::before, .kt-root *::after { box-sizing: border-box; }
${[
	"run",
	"fix",
	"ok",
	"done",
	"queue",
	"warn",
	"approve",
	"bad",
	"idle",
	"handoff",
	"info"
].map((e) => `.kt-root .tone-${e} { --kt-tone: var(--kt-${e}); }`).join("\n")}
.kt-root :is(span, strong, b, em, time)[class*="tone-"] { color: var(--kt-tone); }
.kt-mono { font-family: var(--mono, ui-monospace, SFMono-Regular, Menlo, monospace); }
.kt-dim { color: var(--muted); }
.kt-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; }
.kt-root :is(button, select, textarea, summary, input):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.kt-root code { font-family: var(--mono, ui-monospace, monospace); font-size: .92em; }
.kt-loading { color: var(--muted); margin: 24px 0; }

/* ---------- buttons, pills, banners ---------- */
.kt-btn { appearance: none; font: inherit; font-size: .93em; font-weight: 650; padding: 7px 14px; border-radius: 10px; cursor: pointer;
  border: 1px solid var(--border-strong, var(--border)); background: var(--card); color: var(--text); transition: border-color .15s, background .15s; white-space: nowrap; }
.kt-btn:hover { border-color: var(--accent); }
.kt-btn:disabled { opacity: .6; cursor: progress; }
.kt-btn.is-primary { background: var(--accent); border-color: var(--accent); color: var(--accent-fg, #fff); }
.kt-btn.is-primary:hover { filter: brightness(1.08); }
.kt-btn.is-danger { color: var(--kt-bad); border-color: color-mix(in srgb, var(--kt-bad) 55%, var(--border)); }
.kt-btn.is-danger.is-solid { background: var(--kt-bad-solid); border-color: var(--kt-bad-solid); color: #fff; }
.kt-btn[aria-pressed="true"], .kt-btn.is-on { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 18%, var(--card)); color: var(--text-strong); }
.kt-select { font: inherit; font-size: .93em; padding: 7px 10px; border-radius: 10px; border: 1px solid var(--border-strong, var(--border)); background: var(--card); color: var(--text); max-width: 360px; }
.kt-pill { display: inline-flex; align-items: center; gap: 5px; padding: 2px 10px; border-radius: 999px; font-size: .86em; font-weight: 750; white-space: nowrap;
  color: var(--kt-tone); background: color-mix(in srgb, var(--kt-tone) 14%, transparent); border: 1px solid color-mix(in srgb, var(--kt-tone) 42%, transparent); }
.kt-pill i { font-style: normal; font-size: .9em; }
.kt-pill.is-live i { animation: kt-blink 1.6s ease-in-out infinite; }
.kt-root span.kt-badge { display: inline-flex; align-items: center; padding: 1px 8px; border-radius: 999px; font-size: .74em; font-weight: 800; background: var(--kt-tone); color: var(--kt-on); white-space: nowrap; }
.kt-banner { padding: 8px 12px; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--kt-warn) 55%, var(--border)); background: color-mix(in srgb, var(--kt-warn) 10%, var(--card)); }
.kt-banner.is-error { border-color: color-mix(in srgb, var(--kt-bad) 60%, var(--border)); background: color-mix(in srgb, var(--kt-bad) 10%, var(--card)); }
.kt-replay { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 8px 12px; border-radius: 12px;
  border: 1px solid color-mix(in srgb, var(--kt-info, #60a5fa) 45%, var(--border)); background: color-mix(in srgb, var(--kt-info, #60a5fa) 8%, var(--card)); }
.kt-replay-scrub { flex: 1 1 240px; min-width: 160px; accent-color: var(--kt-info, #60a5fa); }
.kt-replay-time { font-size: .93em; min-width: 9ch; }
.kt-replay-speeds { display: inline-flex; gap: 4px; }
.kt-replay-speeds .kt-btn { padding: 4px 9px; font-size: .85em; }
.kt-replay-note { font-size: .86em; }
.kt-error { margin: 0; color: var(--kt-bad); font-weight: 650; }
.kt-focusbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 8px 6px 14px; border-radius: 12px;
  border: 1px solid var(--accent); background: color-mix(in srgb, var(--accent) 10%, var(--card)); }

/* ---------- top bar ---------- */
.kt-top { display: flex; align-items: center; gap: 10px 16px; flex-wrap: wrap; }
.kt-title { display: flex; align-items: center; gap: 8px 12px; flex-wrap: wrap; min-width: 0; flex: 1 1 480px; } /* a laptop-wide window: the buttons go to the next line, not the title into a column */
.kt-title h1 { margin: 0; font-size: 1em; font-weight: 700; color: var(--muted); letter-spacing: .04em; }
.kt-run-title { font-size: 1.65em; font-weight: 800; color: var(--text-strong); letter-spacing: -.01em; }
.kt-run-meta { font-size: .82em; color: var(--muted); }
.kt-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.kt-start { display: grid; gap: 8px; padding: 14px 16px; border: 1px solid var(--border); border-radius: 16px; background: var(--card); }
.kt-start label { font-weight: 750; color: var(--text-strong); }
.kt-start textarea { font: inherit; resize: vertical; min-height: 86px; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--border-strong, var(--border)); background: var(--bg); color: var(--text); }
.kt-start-actions, .kt-confirm-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.kt-pick { display: grid; gap: 6px; padding: 10px 12px; border-radius: 12px; border: 1px dashed var(--border-strong, var(--border)); background: var(--bg); font-size: .92em; }
.kt-pick.is-empty { color: var(--muted); }
.kt-pick p { margin: 0; }
.kt-pick-why b, .kt-pick-team b { color: var(--text-strong); }
.kt-pick-phases { list-style: none; margin: 2px 0; padding: 0; display: grid; gap: 4px; }
.kt-pick-phases li { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.kt-pick-phase { min-width: 6.5em; font-weight: 700; color: var(--muted); }
.kt-pick-role { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; background: var(--card); border: 1px solid var(--border); }
.kt-pick-role em { font-style: normal; color: var(--kt-approve); font-weight: 700; }
.kt-pick-roster { display: flex; flex-wrap: wrap; gap: 4px; }
.kt-pick-agent { padding: 1px 7px; border-radius: 6px; font-size: .86em; color: var(--muted); opacity: .45; border: 1px solid var(--border); }
.kt-pick-agent.is-used { opacity: 1; color: var(--text-strong); border-color: var(--kt-ok, var(--border-strong)); font-weight: 700; }
.kt-warn { color: var(--kt-warn); font-weight: 700; }
.kt-cleanup-msg { margin: 0; cursor: pointer; }
.kt-pick-role > span { display: inline-flex; flex-direction: column; line-height: 1.25; }
.kt-pick-role small { font-size: .82em; color: var(--muted); font-weight: 500; }
.kt-pick-role.is-absent { border-style: dashed; border-color: var(--kt-warn); }
.kt-pick-agent.is-custom::after { content: ' ★'; color: var(--kt-approve); }
.kt-pick-std { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 6px 0; }
.kt-pick-agent.is-data { border-style: dashed; }
.kt-scenarios { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
.kt-scenario { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 10px 14px; border-radius: 12px; border: 1px solid var(--border); background: var(--card); color: var(--text); cursor: pointer; text-align: left; font: inherit; }
.kt-scenario b { font-size: 1.02em; }
.kt-scenario small { color: var(--muted); font-size: .85em; }
.kt-scenario.is-on { border-color: var(--kt-on, var(--kt-run)); box-shadow: 0 0 0 2px color-mix(in srgb, var(--kt-run) 35%, transparent); }
.kt-kb { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 14px; } /* frame: kit.ts */
.kt-kb-col { min-width: 0; }
.kt-kb-head { display: flex; align-items: baseline; gap: 10px; margin: 0 0 6px; flex-wrap: wrap; }
.kt-kb-chips { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; margin: 0; padding: 0; }
.kt-kb-chip { display: inline-flex; align-items: baseline; gap: 6px; padding: 4px 10px; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--kt-info) 55%, var(--border)); background: color-mix(in srgb, var(--kt-info) 10%, transparent); }
.kt-kb-chip.is-data { border-style: dashed; border-color: color-mix(in srgb, var(--kt-handoff) 60%, var(--border)); background: color-mix(in srgb, var(--kt-handoff) 9%, transparent); }
.kt-kb-chip small { color: var(--muted); font-size: .8em; }
.kt-kb-chip .kt-mono { font-size: .82em; color: var(--muted); }
.kt-kb-hits { list-style: none; margin: 0; padding: 0; display: grid; gap: 3px; max-height: 132px; overflow: auto; }
.kt-kb-hits li { display: flex; align-items: baseline; gap: 8px; font-size: .92em; white-space: nowrap; }
.kt-kb-hits li.is-data .kt-kb-what { color: var(--kt-handoff); }
.kt-kb-what { overflow: hidden; text-overflow: ellipsis; min-width: 0; flex: 1; }
.kt-kb-who { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; font-weight: 700; color: var(--text-strong); }
.kt-kb-empty { margin: 4px 0; }
.kt-gate-delivery { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 6px 0 8px; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--border); background: var(--kt-glass); }
.kt-gate-delivery legend { padding: 0 4px; font-size: .9em; color: var(--muted); }
.kt-gate-delivery input, .kt-gate-delivery select { font: inherit; font-size: .93em; padding: 4px 8px; border-radius: 8px; border: 1px solid var(--border-strong, var(--border)); background: var(--card); color: var(--text); }
.kt-gate-delivery input { width: 13em; }
.kt-gate-delivery .kt-gate-amount { width: 6em; }
.kt-gate-risk .kt-gate-what { width: 24em; }
.kt-sign-cto { margin-left: 10px; vertical-align: middle; }
.kt-gate-split { list-style: none; margin: 6px 0 8px; padding: 8px 10px; border-radius: 10px; background: color-mix(in srgb, var(--kt-handoff) 8%, transparent); display: grid; gap: 3px; font-size: .92em; }
.kt-gate-split b { margin-right: 6px; }
.kt-gate-split.is-out { background: color-mix(in srgb, var(--kt-warn) 10%, transparent); }
.kt-focuschip { position: sticky; top: 8px; z-index: 3; margin: -6px 0 6px auto; width: max-content; display: inline-flex; align-items: center; gap: 6px; padding: 4px 6px 4px 10px; border-radius: 999px; border: 1px solid var(--kt-on, var(--border)); background: var(--card); font-size: .9em; font-weight: 700; }
.kt-focuschip button { all: unset; cursor: pointer; padding: 0 6px; border-radius: 999px; color: var(--muted); }
.kt-focuschip button:hover { color: var(--text-strong); }
.kt-wall-src { font-size: .85em; color: var(--muted); }
.kt-req-hint { margin: 2px 0 6px; font-size: .88em; }
.kt-btn-icon { padding-left: 9px; padding-right: 9px; }
.kt-expert.is-joined { opacity: .75; border-style: dashed; }
.kt-start-more { margin: 8px 0; }
.kt-start-more > summary { cursor: pointer; color: var(--muted); font-size: .9em; }
.kt-ncard { position: absolute; z-index: 6; width: 300px; max-width: 34%; padding: 10px 12px; border-radius: 14px; border: 1px solid var(--border-strong, var(--border)); background: var(--card); box-shadow: 0 14px 40px rgba(0,0,0,.35); font-size: 13px; }
.kt-ncard-body p { margin: 0 0 6px; }
.kt-ncard-head { display: flex; align-items: center; gap: 6px; font-size: 14px; }
.kt-ncard-head .kt-pill { margin-left: auto; }
.kt-ncard-task .kt-dim { margin-right: 4px; }
.kt-ncard-back { color: var(--kt-fix); font-weight: 650; }
.kt-ncard-did { color: var(--text); line-height: 1.45; max-height: 6.2em; overflow: hidden; }
.kt-ncard-facts { list-style: none; margin: 0 0 8px; padding: 0; display: grid; gap: 2px; color: var(--muted); }
.kt-ncard-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.kt-ncard-actions .kt-btn { font-size: 12px; padding: 4px 10px; }
.kt-gate-report { margin: 6px 0 8px; padding: 8px 10px; border-radius: 10px; background: color-mix(in srgb, var(--kt-info) 9%, transparent); display: flex; gap: 8px; align-items: baseline; flex-wrap: wrap; font-size: .94em; }
.kt-gate-report .kt-btn { margin-left: auto; font-size: 12px; padding: 3px 9px; }
.kt-sign-back { color: var(--kt-fix); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
/* .kt-sign: framed by kit.ts (a border for its state: magenta waiting, green signed) */

.kt-sign-head { display: flex; align-items: baseline; gap: 14px; flex-wrap: wrap; }
.kt-sign-head h2 { margin: 0; font-size: 1.25em; }
.kt-sign-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px 18px; margin: 10px 0; }
.kt-sign-grid dt { font-size: .82em; color: var(--muted); font-weight: 700; }
.kt-sign-grid dd { margin: 2px 0 0; }
.kt-sign-grid ul { margin: 0; padding-left: 1.1em; }
.kt-sign-groups { display: flex; flex-wrap: wrap; gap: 4px 10px; list-style: none; padding: 0 !important; margin-top: 2px !important; font-size: .88em; }
.kt-sign-groups .is-ok { color: var(--kt-ok); }
.kt-sign-groups .is-bad { color: var(--kt-bad); }
.kt-sign-form { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.kt-sign-form input { padding: 7px 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--card); color: var(--text); font: inherit; }
.kt-sign-form input:first-child { width: 10em; }
.kt-sign-form input:nth-child(2) { flex: 1; min-width: 16em; }
.kt-sign-done { margin: 4px 0 0; font-size: 1.05em; }
.kt-sign-blocked { margin: 10px 0 0; padding: 8px 12px; border-radius: 10px; border: 1px dashed color-mix(in srgb, var(--kt-warn) 55%, var(--border)); color: var(--muted); }
.kt-ok { color: var(--kt-ok); }
.kt-bad { color: var(--kt-bad); }
.kt-lane-doing, .kt-node-task { }
.kt-experts { display: flex; align-items: center; gap: 10px 14px; flex-wrap: wrap; } /* frame: kit.ts */
.kt-experts-title { font-weight: 800; color: var(--text-strong); white-space: nowrap; }
.kt-experts-list { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; margin: 0; padding: 0; }
.kt-expert { display: inline-flex; align-items: baseline; gap: 6px; padding: 3px 10px; border-radius: 999px; border: 1px solid var(--border); font-size: .9em; }
.kt-expert small { font-size: .82em; font-weight: 700; }
.kt-expert.is-busy { border-color: var(--kt-run); background: color-mix(in srgb, var(--kt-run) 16%, transparent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--kt-run) 25%, transparent); }
.kt-expert.is-busy small { color: var(--kt-run); }
.kt-expert.is-used { border-color: color-mix(in srgb, var(--kt-ok) 60%, transparent); background: color-mix(in srgb, var(--kt-ok) 12%, transparent); }
.kt-expert.is-used small { color: var(--kt-ok); }
.kt-expert.is-team { border-style: dashed; color: var(--muted); }
.kt-expert.is-none { color: var(--muted); opacity: .45; }
.kt-expert.is-absent { border-style: dashed; border-color: var(--kt-warn); color: var(--kt-warn); }
.kt-expert.is-custom b::after { content: ' ★'; font-size: .8em; color: var(--kt-approve); }
.kt-confirm { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; padding: 12px 16px; border-radius: 14px;
  border: 1px solid var(--kt-bad); background: color-mix(in srgb, var(--kt-bad) 9%, var(--card)); }
.kt-confirm strong { color: var(--text-strong); }
.kt-gate-dialog { border-color: var(--kt-approve); background: color-mix(in srgb, var(--kt-approve) 9%, var(--card)); }
.kt-gate-docs, .kt-gate-talk, .kt-gate-questions, .kt-gate-split, .kt-gate-report, .kt-gate-risk { flex: 1 1 100%; }
.kt-gate-docs { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; margin: 6px 0; font-size: .93em; }
.kt-gate-docs .kt-chip-link { display: inline-flex; align-items: center; gap: 4px; }
.kt-gate-talk { list-style: none; margin: 6px 0 8px; padding: 8px 10px; border-radius: 10px; background: var(--kt-glass); display: grid; gap: 6px; max-height: 260px; overflow: auto; font-size: .93em; }
.kt-gate-talk li { display: grid; grid-template-columns: 4.5em 1fr; gap: 8px; }
.kt-gate-talk li.is-person .kt-gate-talk-text { white-space: pre-wrap; }
.kt-gate-talk-text p { margin: 0 0 4px; }
.kt-gate-talk-text ul, .kt-gate-talk-text ol { margin: 0 0 4px; padding-left: 1.3em; }
.kt-gate-dialog.is-approve .kt-gate-talk { max-height: 180px; }
.kt-gate-talk li.is-person > b { color: var(--kt-approve); }
.kt-gate-questions { display: grid; gap: 8px; margin: 6px 0 8px; }
.kt-gate-q { margin: 0; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--border); background: var(--kt-glass); display: grid; gap: 4px; }
.kt-gate-q legend { padding: 0 4px; font-size: .95em; }
.kt-gate-q label { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; font-size: .93em; cursor: pointer; }
.kt-gate-q label.is-picked > span { font-weight: 650; color: var(--text-strong); }
.kt-gate-rec { margin-left: 6px; padding: 0 6px; border-radius: 999px; font-style: normal; font-size: .85em; color: var(--kt-ok); border: 1px solid color-mix(in srgb, var(--kt-ok) 55%, var(--border)); }
.kt-gate-other { flex: 1 1 16em; font: inherit; padding: 3px 8px; border-radius: 8px; border: 1px solid var(--border-strong, var(--border)); background: var(--card); color: var(--text); }
.kt-gate-differs { color: var(--kt-warn); font-weight: 650; }
.kt-gate-note { flex: 1 1 100%; min-height: 64px; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--border-strong, var(--border)); background: var(--bg); color: var(--text); font: inherit; resize: vertical; }

/* ---------- the counters ---------- */
.kt-kpis { display: grid; grid-template-columns: minmax(190px, 1.05fr) minmax(300px, 1.75fr) minmax(190px, 1fr) minmax(170px, .85fr) minmax(120px, .65fr); gap: 12px; }
@media (max-width: 1240px) { .kt-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); } .kt-kpi-par, .kt-kpi-gates { grid-column: span 2; order: -1; } }
.kt-kpi { display: flex; flex-direction: column; gap: 5px; min-width: 0; } /* frame, glass, label and number: kit.ts */

.kt-kpi-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } /* type: kit.ts */
.kt-kpi-value { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 8px; color: var(--text-strong); font-weight: 750; font-variant-numeric: tabular-nums; }
.kt-kpi-big { display: inline-block; } /* type: kit.ts */
.kt-kpi-big.is-pop { animation: kt-pop .7s cubic-bezier(.2,1.6,.4,1) 1; }

.kt-kpi-mid { font-size: 1.5em; font-weight: 800; color: var(--muted); }
.kt-kpi-note { font-size: .84em; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.kt-kpi-tests.is-green .kt-kpi-big { color: var(--kt-ok); }
.kt-segs { display: flex; gap: 3px; margin-top: 2px; }
.kt-segs i { flex: 1; height: 9px; border-radius: 3px; background: color-mix(in srgb, var(--muted) 30%, transparent); transition: background .4s; }
.kt-segs i.is-pass { background: var(--kt-ok); box-shadow: 0 0 8px color-mix(in srgb, var(--kt-ok) 55%, transparent); }
.kt-segs i.is-fail { background: var(--kt-bad); }
.kt-saving { display: inline-flex; align-items: baseline; gap: 6px; font-size: 1.15em; }

.kt-speedup { margin-left: auto; align-self: center; padding: 2px 10px; border-radius: 999px; font-size: 1em; font-weight: 800; color: var(--kt-handoff);
  background: color-mix(in srgb, var(--kt-handoff) 14%, transparent); border: 1px solid color-mix(in srgb, var(--kt-handoff) 42%, transparent); }
.kt-bars { display: grid; gap: 5px; margin-top: 2px; }
.kt-bar-row { display: grid; grid-template-columns: 4.6em minmax(0, 1fr) 4.4em; align-items: center; gap: 8px; font-size: .84em; }
.kt-bar-name { color: var(--muted); white-space: nowrap; }
.kt-bar-val { text-align: right; color: var(--text-strong); font-weight: 700; }
.kt-bar { display: flex; height: 11px; border-radius: 6px; background: color-mix(in srgb, var(--muted) 16%, transparent); overflow: hidden; }
.kt-bar.is-segs { gap: 2px; background: none; }
.kt-bar-wall { border-radius: 6px; background: linear-gradient(90deg, var(--kt-run), var(--kt-handoff)); box-shadow: 0 0 12px color-mix(in srgb, var(--kt-run) 45%, transparent); transition: width .9s; }
.kt-bar-seg { height: 100%; border-radius: 3px; background: oklch(var(--kt-seg-l) var(--kt-seg-c) var(--h)); transition: width .9s; }
.kt-role-dots { display: flex; gap: 4px; flex-wrap: wrap; }
.kt-role-dot { width: 26px; height: 26px; padding: 0; display: grid; place-items: center; border-radius: 8px; font: inherit; font-size: 14px; line-height: 1; cursor: pointer; border: 2px solid var(--kt-tone); background: color-mix(in srgb, var(--kt-tone) 14%, transparent); }
.kt-role-dot:hover { transform: translateY(-1px); }
.kt-role-dot.tone-idle { border-style: dashed; filter: grayscale(.9); opacity: .55; }
.kt-role-dot.tone-ok { background: var(--kt-ok-solid); border-color: var(--kt-ok-solid); }
.kt-role-dot.is-working { box-shadow: 0 0 0 3px color-mix(in srgb, var(--kt-tone) 22%, transparent), 0 0 14px color-mix(in srgb, var(--kt-tone) 60%, transparent); animation: kt-glow 2.4s ease-in-out infinite; }
.kt-slots { display: flex; gap: 5px; flex-wrap: wrap; }
.kt-slots i { width: 22px; height: 22px; border-radius: 6px; border: 2px dashed var(--border-strong, var(--border)); }
.kt-slots i.is-on { border: 2px solid var(--kt-run); background: color-mix(in srgb, var(--kt-run) 32%, transparent); box-shadow: 0 0 10px color-mix(in srgb, var(--kt-run) 50%, transparent); }
.kt-slots i.is-queued { border: 2px dashed var(--kt-queue); background: color-mix(in srgb, var(--kt-queue) 20%, transparent); }
.kt-kpi-cap.is-queued { border-color: color-mix(in srgb, var(--kt-queue) 55%, var(--border)); }

.kt-gates-score { display: inline-flex; align-items: baseline; gap: 10px; }
.kt-gates-score .kt-kpi-mid { color: var(--kt-bad); }
.kt-gates-arrow { color: var(--muted); font-size: 22px; font-weight: 700; }
.kt-gates-rows { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 8px; font-size: 13.5px; color: var(--muted); }
.kt-gates-rows b { color: var(--text-strong); font-size: 18px; margin: 0 2px; }
.kt-gates-rows .is-hit b { color: var(--kt-bad); }
.kt-used-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 6px; font-size: 13px; color: var(--muted); }
.kt-used-row b { color: var(--text-strong); font-weight: 800; }
.kt-used-dots { display: inline-flex; gap: 3px; margin-left: 4px; }
.kt-used-dots i { width: 9px; height: 9px; border-radius: 3px; background: color-mix(in srgb, var(--muted) 28%, transparent); }
.kt-used-dots i.is-on { background: var(--kt-ok); box-shadow: 0 0 6px color-mix(in srgb, var(--kt-ok) 55%, transparent); }

/* ---------- the team graph ---------- */
.kt-graph { position: relative; overflow: hidden; /* border, radius: kit.ts */
  background: radial-gradient(110% 80% at 50% -12%, color-mix(in srgb, var(--accent) 15%, transparent), transparent 62%),
    radial-gradient(60% 50% at 100% 100%, color-mix(in srgb, var(--kt-ok) 7%, transparent), transparent 70%), var(--card); }
.kt-graph-stage { position: relative; }
.kt-graph-svg { display: block; width: 100%; height: auto; user-select: none; overflow: visible; }
.kt-g-dot { fill: color-mix(in srgb, var(--muted) 30%, transparent); }
.kt-stage-band { fill: color-mix(in srgb, var(--text) 2.5%, transparent); stroke: color-mix(in srgb, var(--muted) 22%, transparent); stroke-dasharray: 2 6; transition: fill .6s, stroke .6s; }
.kt-stage.is-live .kt-stage-band { fill: color-mix(in srgb, var(--kt-run) 5%, transparent); stroke: color-mix(in srgb, var(--kt-run) 40%, transparent); stroke-dasharray: none; }
.kt-stage-title { fill: var(--muted); font-size: 15px; font-weight: 750; letter-spacing: .02em; }
.kt-stage.is-live .kt-stage-title { fill: var(--text-strong); }
.kt-phase-band { fill: color-mix(in srgb, var(--text) 2.5%, transparent); stroke: color-mix(in srgb, var(--muted) 26%, transparent); stroke-dasharray: 2 6; transition: fill .6s, stroke .6s; }
.kt-phase.is-live .kt-phase-band { fill: color-mix(in srgb, var(--kt-run) 5%, transparent); stroke: color-mix(in srgb, var(--kt-run) 45%, transparent); stroke-dasharray: none; }
.kt-phase.is-done .kt-phase-band { stroke: color-mix(in srgb, var(--kt-ok) 45%, transparent); stroke-dasharray: none; }
.kt-phase-title { fill: var(--muted); font-size: 16px; font-weight: 800; letter-spacing: .02em; }
.kt-phase-title.is-pick { cursor: pointer; }
.kt-phase-title.is-pick:hover { fill: var(--accent); text-decoration: underline; }
.kt-phase.is-focus .kt-phase-band { fill: color-mix(in srgb, var(--accent) 8%, transparent); stroke: var(--accent); stroke-width: 2; stroke-dasharray: none; }
.kt-phase.is-focus .kt-phase-title { fill: var(--accent); }
.kt-phase.is-off { opacity: .55; }
.kt-run-link { border: 0; background: transparent; padding: 0; font: inherit; cursor: pointer; text-align: left; }
.kt-run-link:hover { color: var(--accent); text-decoration: underline; text-underline-offset: 4px; }
.kt-pill-btn { cursor: pointer; font: inherit; }
.kt-focuschip .kt-chip-link { border: 0; background: transparent; color: var(--accent); cursor: pointer; font: inherit; padding: 0 4px; }
.kt-phase.is-live .kt-phase-title, .kt-phase.is-done .kt-phase-title { fill: var(--text-strong); }
.kt-phase-en { font-size: 12px; font-weight: 600; fill-opacity: .7; }
.kt-phase.is-unused .kt-phase-band { fill: none; stroke: color-mix(in srgb, var(--muted) 30%, transparent); stroke-dasharray: 4 6; }
.kt-phase.is-unused .kt-phase-title { fill: color-mix(in srgb, var(--muted) 70%, transparent); }
.kt-phase-note { fill: color-mix(in srgb, var(--muted) 75%, transparent); font-size: 13px; font-weight: 650; }
.kt-orch-body { fill: color-mix(in srgb, var(--kt-run) 10%, var(--card)); stroke: color-mix(in srgb, var(--kt-run) 55%, transparent); stroke-width: 2; }
.kt-orch.is-active .kt-orch-body { stroke: var(--kt-run); }
.kt-orch-title { fill: var(--text-strong); font-size: 15px; font-weight: 850; letter-spacing: .02em; }
.kt-orch-cn { fill: var(--text-strong); font-size: 14px; font-weight: 700; }
.kt-orch-sub { fill: var(--muted); font-size: 11px; font-weight: 600; }
.kt-phase-stages { fill: var(--muted); font-size: 11.5px; font-weight: 600; }
.kt-cmd { fill: none; stroke: var(--kt-run); stroke-width: 2.4; stroke-linecap: round; stroke-dasharray: 7 7; opacity: .9; animation: kt-cmd-flow 1.1s linear infinite; }
.kt-cmd.is-fixing { stroke: var(--kt-fix); }
.kt-cmd.is-queued { stroke: var(--kt-queue); opacity: .55; animation: none; }
.kt-cmd.is-awaiting_approval, .kt-cmd.is-stalled { stroke: var(--kt-approve); }
@keyframes kt-cmd-flow { to { stroke-dashoffset: -28; } }
@media (prefers-reduced-motion: reduce) { .kt-cmd { animation: none; } }
.kt-roster-title { fill: var(--muted); font-size: 11.5px; font-weight: 750; }
.kt-roster-group { fill: var(--muted); font-size: 10.5px; font-weight: 750; letter-spacing: .02em; }
.kt-roster-item.is-busy rect { stroke: var(--kt-run); fill: color-mix(in srgb, var(--kt-run) 16%, transparent); }
.kt-roster-item.is-busy circle { fill: var(--kt-run); }
.kt-roster-item rect { fill: color-mix(in srgb, var(--muted) 8%, transparent); stroke: color-mix(in srgb, var(--muted) 25%, transparent); }
.kt-roster-item circle { fill: color-mix(in srgb, var(--muted) 45%, transparent); }
.kt-roster-item text { fill: color-mix(in srgb, var(--muted) 75%, transparent); font-size: 11.5px; font-weight: 600; }
.kt-roster-item.is-team rect { stroke: color-mix(in srgb, var(--kt-ok) 45%, transparent); stroke-dasharray: 3 3; }
.kt-roster-item.is-team text { fill: var(--text); }
.kt-roster-item.is-team circle { fill: var(--kt-ok); }
.kt-roster-item.is-team rect { stroke: color-mix(in srgb, var(--kt-ok) 70%, transparent); }
.kt-roster-item.is-bench text { fill: var(--muted); }
.kt-roster-item:not(.is-team) { opacity: .38; }
.kt-roster-item:not(.is-team) rect { stroke-dasharray: none; fill: transparent; }
.kt-roster-state { font-size: 10px !important; font-weight: 700 !important; }
.kt-roster-item.is-team:not(.is-used) .kt-roster-state { fill: var(--muted) !important; }
.kt-roster-item.is-used .kt-roster-state { fill: var(--kt-ok) !important; }
.kt-roster-item.is-busy .kt-roster-state { fill: var(--kt-run) !important; }
.kt-roster-item.is-used rect { fill: color-mix(in srgb, var(--kt-ok) 14%, transparent); stroke: color-mix(in srgb, var(--kt-ok) 60%, transparent); stroke-dasharray: none; }
.kt-roster-item.is-used circle { fill: var(--kt-ok); }
.kt-roster-item.is-used text { fill: var(--text-strong); }
.kt-roster-item.is-busy rect { fill: color-mix(in srgb, var(--kt-run) 22%, transparent); stroke: var(--kt-run); }
.kt-roster-item.is-busy circle { fill: var(--kt-run); filter: drop-shadow(0 0 4px var(--kt-run)); }
.kt-node.is-skipped { opacity: .45; }
.kt-node.is-skipped .kt-node-body { fill: none; stroke: color-mix(in srgb, var(--muted) 55%, transparent); stroke-dasharray: 3 5; }
.kt-node.is-skipped .kt-node-emoji { filter: grayscale(1); opacity: .5; }
.kt-node.is-skipped .kt-node-title { fill: var(--muted); }
.kt-gate-chip { cursor: pointer; }
.kt-gate-chip.is-static { cursor: default; }
.kt-gate-chip rect { fill: var(--kt-approve); stroke: color-mix(in srgb, #fff 40%, transparent); stroke-width: 1; }
.kt-gate-chip.is-revise rect { fill: var(--card); stroke: var(--kt-approve); }
.kt-gate-chip text { fill: #fff; font-size: 12.5px; font-weight: 800; }
.kt-gate-chip.is-revise text { fill: var(--kt-approve); }
.kt-gate-chip.is-discuss rect { fill: var(--card); stroke: var(--kt-approve); stroke-dasharray: 3 2; }
.kt-gate-chip.is-discuss text { fill: var(--kt-approve); }
.kt-gate-chip.is-talking rect { fill: color-mix(in srgb, var(--kt-approve) 14%, var(--card)); stroke: var(--kt-approve); }
.kt-gate-chip.is-talking text { fill: var(--kt-approve); font-weight: 700; }
.kt-gate-chip:hover rect, .kt-gate-chip:focus-visible rect { filter: brightness(1.12); stroke-width: 2; }
.kt-par rect { fill: color-mix(in srgb, var(--kt-run) 16%, var(--card)); stroke: var(--kt-run); stroke-width: 1.3; }
.kt-par text { fill: var(--kt-run); font-size: 13px; font-weight: 800; }
.kt-par-dot { fill: var(--kt-run); animation: kt-blink 2.4s ease-in-out infinite; }
.kt-edge { fill: none; stroke-width: 2.2; stroke-linecap: round; transition: opacity .3s, stroke-width .3s; }
.kt-edge.is-pending { stroke: var(--muted); opacity: .38; stroke-dasharray: 5 6; }
.kt-graph.is-phased .kt-edge:not(.is-hot) { opacity: .2; }
.kt-edge.is-ready { stroke: var(--kt-handoff); opacity: .5; }
.kt-edge.is-used { stroke: var(--kt-handoff); opacity: .78; }
.kt-edge.is-dim { opacity: .08; }
.kt-edge.is-hot { opacity: 1; stroke-width: 3.2; }
.kt-arrow.is-pending { fill: var(--muted); }
.kt-arrow.is-ready, .kt-arrow.is-used { fill: var(--kt-handoff); }

.kt-node { cursor: pointer; outline: none; transition: opacity .3s; }
.kt-node.is-dim { opacity: .26; }
.kt-node-body { fill: var(--bg-elevated, var(--card)); stroke: var(--border-strong, var(--muted)); stroke-width: 2; transition: fill .5s, stroke .5s; }
.kt-node-avatar { fill: color-mix(in srgb, var(--text) 7%, var(--card)); stroke: color-mix(in srgb, var(--muted) 40%, transparent); stroke-width: 1.5; }
.kt-node-emoji { color: var(--text-strong); }
.kt-node-title { fill: var(--text-strong); font-size: 18.5px; font-weight: 800; }
.kt-node-agent { font-size: 12px; font-weight: 600; fill-opacity: 0.7; letter-spacing: 0.02em; }
.kt-node-title.is-long { font-size: 15.5px; }
.kt-node-title.is-long .kt-node-agent { font-size: 10.5px; }
.kt-node-sub { fill: var(--muted); font-size: 13.5px; font-weight: 650; font-variant-numeric: tabular-nums; }
.kt-node-task { fill: var(--text); fill-opacity: 0.78; font-size: 12px; font-weight: 600; }
.kt-node-task.is-sent-back { fill: var(--kt-fix); fill-opacity: 1; }
.kt-node.is-waiting .kt-node-task, .kt-node.is-skipped .kt-node-task { fill: var(--muted); }
.kt-node-ticker { fill: var(--kt-run); font-size: 12.5px; font-weight: 600; font-family: var(--mono, ui-monospace, monospace); }
.kt-node.is-fixing .kt-node-ticker { fill: var(--kt-fix); }
.kt-node.is-stalled .kt-node-ticker { fill: var(--kt-warn); }
.kt-node.is-awaiting_approval .kt-node-ticker { fill: var(--kt-approve); }
.kt-node-focus { fill: none; stroke: var(--accent); stroke-width: 3; opacity: 0; }
.kt-node:focus-visible .kt-node-focus, .kt-node.is-focus .kt-node-focus { opacity: 1; }
.kt-node-halo { fill: none; stroke-width: 12; opacity: .4; filter: blur(6px); transform-box: fill-box; transform-origin: center; animation: kt-halo 2.4s ease-in-out infinite; }
.kt-node-spin { fill: none; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 30 130; transform-box: fill-box; transform-origin: center; animation: kt-spin 1.5s linear infinite; }
.kt-node.is-waiting .kt-node-body { fill: color-mix(in srgb, var(--card) 65%, transparent); stroke: color-mix(in srgb, var(--muted) 55%, transparent); stroke-dasharray: 6 5; }
.kt-node.is-waiting .kt-node-emoji { filter: grayscale(1); opacity: .5; }
.kt-graph.is-phased .kt-node.is-waiting { opacity: .5; }
.kt-node.is-waiting .kt-node-title { fill: var(--muted); }
.kt-node.is-running .kt-node-body { stroke: var(--kt-run); stroke-width: 3; fill: color-mix(in srgb, var(--kt-run) 11%, var(--card)); }
.kt-node.is-running .kt-node-sub { fill: var(--kt-run); }
.kt-node.is-running :is(.kt-node-halo, .kt-node-spin) { stroke: var(--kt-run); }
.kt-node.is-fixing .kt-node-body { stroke: var(--kt-fix); stroke-width: 3; fill: color-mix(in srgb, var(--kt-fix) 12%, var(--card)); }
.kt-node.is-fixing .kt-node-sub { fill: var(--kt-fix); }
.kt-node.is-fixing :is(.kt-node-halo, .kt-node-spin) { stroke: var(--kt-fix); }
.kt-node.is-queued .kt-node-body { stroke: color-mix(in srgb, var(--kt-queue) 50%, transparent); stroke-width: 1.5; fill: color-mix(in srgb, var(--kt-queue) 9%, var(--card)); }
.kt-node.is-queued .kt-node-sub { fill: var(--kt-queue); }
.kt-node-ants { fill: none; stroke: var(--kt-queue); stroke-width: 3; stroke-dasharray: 10 8; animation: kt-ants .9s linear infinite; }
.kt-node.is-stalled .kt-node-body { stroke: var(--kt-warn); stroke-width: 3.5; fill: color-mix(in srgb, var(--kt-warn) 10%, var(--card)); }
.kt-node.is-stalled .kt-node-sub { fill: var(--kt-warn); font-weight: 800; }
.kt-node-hatch { pointer-events: none; }
.kt-hatch-line { fill: color-mix(in srgb, var(--kt-warn) 15%, transparent); }
.kt-node.is-awaiting_approval .kt-node-body { stroke: var(--kt-approve); stroke-width: 3.5; fill: color-mix(in srgb, var(--kt-approve) 13%, var(--card)); }
.kt-node.is-awaiting_approval .kt-node-sub { fill: var(--kt-approve); font-weight: 800; }
.kt-node.is-awaiting_approval .kt-node-halo { stroke: var(--kt-approve); animation: kt-beacon 1.1s ease-in-out infinite; }
.kt-node.is-failed .kt-node-body { fill: var(--kt-bad-solid); stroke: var(--kt-bad); stroke-width: 3; }
.kt-node.is-failed :is(.kt-node-title, .kt-node-sub) { fill: #fff; }
.kt-node.is-failed .kt-node-avatar { fill: color-mix(in srgb, #fff 18%, transparent); stroke: none; }
.kt-node.is-done .kt-node-body { stroke: var(--kt-ok); stroke-width: 3; fill: color-mix(in srgb, var(--kt-ok) 9%, var(--card)); }
.kt-node.is-done .kt-node-sub { fill: var(--kt-ok); }
.kt-node:is(.is-merged, .is-final) .kt-node-body { fill: var(--kt-ok-solid); stroke: color-mix(in srgb, var(--kt-ok) 70%, #fff); stroke-width: 1.5; }
.kt-node:is(.is-merged, .is-final) .kt-node-title { fill: #fff; }
.kt-node:is(.is-merged, .is-final) .kt-node-sub { fill: #fff; opacity: .85; }
.kt-node:is(.is-merged, .is-final) .kt-node-avatar { fill: color-mix(in srgb, #fff 17%, transparent); stroke: color-mix(in srgb, #fff 30%, transparent); }
.kt-node-check circle { fill: #fff; }
.kt-node-check path { fill: none; stroke: var(--kt-ok-solid); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.kt-node-retry { cursor: pointer; }
.kt-node-retry rect { fill: var(--kt-bad-solid); stroke: color-mix(in srgb, #fff 40%, transparent); stroke-width: 1; }
.kt-node-retry text { fill: #fff; font-size: 12.5px; font-weight: 800; }
.kt-node-retry:hover rect, .kt-node-retry:focus-visible rect { filter: brightness(1.15); stroke: #fff; stroke-width: 2; }
.kt-retry-btn { margin-left: 8px; }
.kt-node-badge rect { fill: var(--kt-badge, var(--muted)); }
.kt-node-badge text { fill: var(--kt-on); font-size: 12px; font-weight: 800; }
.kt-node-badge.is-fix { --kt-badge: var(--kt-fix); }
.kt-node-badge.is-bad { --kt-badge: var(--kt-bad); }
.kt-node-badge.is-queue { --kt-badge: var(--kt-queue); }
.kt-node-badge.is-warn { --kt-badge: var(--kt-warn); }
.kt-node-badge.is-approve { --kt-badge: var(--kt-approve); }
.kt-node-badge.is-gate { --kt-badge: var(--kt-approve); }
.kt-node-flash { stroke-width: 6; opacity: 0; transform-box: fill-box; transform-origin: center; pointer-events: none; animation: kt-flash 1.4s ease-out 1 forwards; }
.kt-node-flash.is-bad { stroke: var(--kt-bad); fill: color-mix(in srgb, var(--kt-bad) 30%, transparent); }
.kt-node-flash.is-ok { stroke: var(--kt-ok); fill: color-mix(in srgb, var(--kt-ok) 25%, transparent); }

.kt-rail-base { stroke: color-mix(in srgb, var(--muted) 45%, transparent); stroke-width: 6; stroke-linecap: round; stroke-dasharray: 1 9; }
.kt-rail-fill { stroke: var(--kt-ok); stroke-width: 6; stroke-linecap: round; filter: drop-shadow(0 0 5px color-mix(in srgb, var(--kt-ok) 60%, transparent)); transition: x2 .8s; }
.kt-rail-label { fill: var(--text-strong); font-size: 14.5px; font-weight: 800; }
.kt-rail-sub { fill: var(--muted); font-size: 13px; font-weight: 600; }
.kt-rail-label .kt-mono, .kt-rail-sub .kt-mono { font-weight: 500; fill: var(--muted); }
.kt-rail-dot circle { fill: var(--kt-ok-solid); stroke: var(--card); stroke-width: 2.5; }
.kt-rail-dot text { fill: #fff; font-size: 11px; font-weight: 800; }
.kt-rail-dot.is-conflict circle { fill: var(--kt-bad-solid); stroke: var(--kt-bad); }
.kt-rail-dot.is-dim { opacity: .3; }
.kt-rail-flash { fill: none; stroke-width: 4; transform-box: fill-box; transform-origin: center; animation: kt-flash 1.4s ease-out 1 forwards; }
.kt-rail-flash.is-bad { stroke: var(--kt-bad); }
.kt-rail-flash.is-ok { stroke: var(--kt-ok); }
.kt-station-bg { fill: var(--bg-elevated, var(--card)); stroke: var(--border-strong, var(--muted)); stroke-width: 2.5; transition: fill .5s, stroke .5s; }
.kt-station-track { fill: none; stroke: color-mix(in srgb, var(--muted) 28%, transparent); stroke-width: 6; }
.kt-station-pass { fill: none; stroke: var(--kt-ok); stroke-width: 6; transition: stroke-dasharray .8s; }
.kt-station-fail { fill: none; stroke: var(--kt-bad); stroke-width: 6; transition: stroke-dasharray .8s, stroke-dashoffset .8s; }
.kt-station-num { fill: var(--text-strong); font-size: 15px; font-weight: 850; font-variant-numeric: tabular-nums; }
.kt-station-label { fill: var(--text-strong); font-size: 13.5px; font-weight: 800; }
.kt-station.is-pass .kt-station-bg { fill: color-mix(in srgb, var(--kt-ok) 16%, var(--card)); stroke: var(--kt-ok); }
.kt-station.is-fail .kt-station-bg { stroke: color-mix(in srgb, var(--kt-bad) 70%, transparent); }
.kt-station-flash { fill: none; stroke-width: 6; transform-box: fill-box; transform-origin: center; animation: kt-flash 1.6s ease-out 1 forwards; }
.kt-station-flash.is-ok { stroke: var(--kt-ok); fill: color-mix(in srgb, var(--kt-ok) 22%, transparent); }
.kt-station-flash.is-bad { stroke: var(--kt-bad); }

.kt-particles { pointer-events: none; }
.kt-p { color: var(--kt-info); }
.kt-p.is-handoff { color: var(--kt-handoff); }
.kt-p:is(.is-merge, .is-pass, .is-ok) { color: var(--kt-ok); }
.kt-p:is(.is-fail, .is-bounce, .is-danger) { color: var(--kt-bad); }
.kt-p:is(.is-run, .is-tool) { color: var(--kt-run); }
.kt-p-halo { fill: currentColor; opacity: .22; }
.kt-p-tail-glow { fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; opacity: .16; }
.kt-p-tail { fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; opacity: .62; }
.kt-p-head { fill: color-mix(in srgb, currentColor 40%, #fff); stroke: currentColor; stroke-width: 2.2; }
.kt-p-ring { fill: none; stroke: currentColor; }
.kt-p.is-tool .kt-p-ring { opacity: .7; }
.kt-p-cross, .kt-p-check { fill: none; stroke: currentColor; stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; }
.kt-p-label { fill: currentColor; font-size: 13px; font-weight: 800; paint-order: stroke; stroke: var(--card); stroke-width: 4px; stroke-linejoin: round; }

.kt-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; padding: 8px 16px 10px; font-size: 12px; color: var(--muted);
  border-top: 1px solid color-mix(in srgb, var(--border) 70%, transparent); background: color-mix(in srgb, var(--bg) 35%, transparent); }
.kt-legend-item { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.kt-legend-item i { width: 18px; height: 11px; border-radius: 4px; border: 2px solid var(--border-strong, var(--muted)); }
${Object.entries({
	waiting: "idle",
	queued: "queue",
	running: "run",
	stalled: "warn",
	awaiting_approval: "approve",
	done: "done",
	merged: "ok",
	fixing: "fix",
	failed: "bad"
}).map(([e, t]) => `.kt-legend-item.is-${e} i { border-color: var(--kt-${t}); background: color-mix(in srgb, var(--kt-${t}) 16%, transparent); }`).join("\n")}
.kt-legend-item.is-waiting i { border-style: dashed; background: none; }
.kt-legend-item.is-skipped i { border-style: dotted; background: none; opacity: .6; }
.kt-legend-item.is-queued i { border-style: dashed; }
.kt-legend-item.is-merged i, .kt-legend-item.is-failed i { background: var(--kt-ok-solid); }
.kt-legend-item.is-failed i { background: var(--kt-bad-solid); }
.kt-legend-item b { width: 9px; height: 9px; border-radius: 50%; background: var(--kt-info); box-shadow: 0 0 8px currentColor; }
.kt-legend-item.is-p-handoff b { background: var(--kt-handoff); color: var(--kt-handoff); }
.kt-legend-item:is(.is-p-merge, .is-p-pass) b { background: var(--kt-ok); color: var(--kt-ok); }
.kt-legend-item.is-p-fail b { background: var(--kt-bad); color: var(--kt-bad); }
.kt-legend-sep { width: 1px; height: 14px; background: var(--border); }
.kt-legend-note { margin-left: auto; font-style: italic; }

/* ---------- cards: conveyor, wall, feed ---------- */
.kt-card { min-width: 0; } /* frame: kit.ts */
.kt-card-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 10px; margin-bottom: 10px; }

.kt-belt { list-style: none; margin: 0; padding: 4px 2px 6px; display: flex; align-items: center; gap: 10px; overflow-x: auto; position: relative; scrollbar-width: thin; scroll-behavior: smooth; }
.kt-belt::before { content: ''; position: absolute; left: 8px; right: 8px; top: 50%; height: 4px; margin-top: -2px; border-radius: 2px;
  background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--muted) 38%, transparent) 0 10px, transparent 10px 17px); }
.kt-belt > li { position: relative; z-index: 1; flex: none; }
.kt-belt.has-older { -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 56px); mask-image: linear-gradient(90deg, transparent 0, #000 56px); }
.kt-belt-end { display: flex; align-items: center; gap: 6px; padding: 7px 12px; border-radius: 10px; font-size: .86em; font-weight: 750; border: 1px solid var(--border-strong, var(--border)); background: var(--bg-elevated, var(--card)); color: var(--muted); }
.kt-belt-end.is-head { margin-left: auto; color: var(--kt-ok); border-color: var(--kt-ok); background: color-mix(in srgb, var(--kt-ok) 10%, var(--card)); box-shadow: 0 0 20px -6px var(--kt-ok); }
.kt-belt-chip { display: flex; flex-direction: column; gap: 1px; padding: 5px 11px 6px; border-radius: 12px; transition: opacity .3s;
  border: 1px solid color-mix(in srgb, var(--kt-ok) 50%, var(--border)); background: color-mix(in srgb, var(--kt-ok) 10%, var(--card)); }
.kt-belt-chip.is-conflict { border: 2px solid var(--kt-bad); background: color-mix(in srgb, var(--kt-bad) 14%, var(--card)); }
.kt-belt-chip.is-pending { border: 1px dashed var(--border-strong, var(--muted)); background: var(--card); }
.kt-belt-chip.is-new { animation: kt-slide-in 1s cubic-bezier(.2,.8,.2,1) 1; }
.kt-belt-chip.is-dim { opacity: .3; }
.kt-belt-role { appearance: none; border: 0; background: none; padding: 0; font: inherit; font-weight: 800; color: var(--text-strong); cursor: pointer; text-align: left; white-space: nowrap; }
.kt-belt-meta { font-size: .78em; color: var(--muted); white-space: nowrap; }
.kt-belt-meta code { color: var(--text); }
.kt-belt-note { font-size: .82em; font-weight: 800; color: var(--kt-bad); white-space: nowrap; }

.kt-body { display: grid; grid-template-columns: minmax(0, 1fr) minmax(360px, 400px); gap: 14px; align-items: start; }
.kt-col { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.kt-side { position: sticky; top: 12px; display: flex; flex-direction: column; gap: 14px; min-width: 0; max-height: calc(100vh - 24px); overflow-y: auto; scrollbar-width: thin; }
.kt-side .kt-feed { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 240px; }
.kt-side .kt-feed-list { flex: 1 1 auto; min-height: 0; max-height: none; }
@media (max-width: 1240px) { .kt-body { grid-template-columns: minmax(0, 1fr); } .kt-side { position: static; max-height: none; } .kt-side .kt-feed-list { max-height: 460px; } }

.kt-wall-score { font-size: 1.4em; font-weight: 850; font-variant-numeric: tabular-nums; color: var(--text-strong); }
.kt-wall-cmd { padding: 1px 7px; border-radius: 6px; font-size: .8em; color: var(--muted); background: color-mix(in srgb, var(--text) 6%, transparent); }
.kt-wall-at { font-size: .8em; }

.kt-wall-empty { margin: 4px 0; }
.kt-spark-row { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 10px; margin: -2px 0 10px; font-size: .78em; color: var(--muted); }
.kt-spark { display: block; width: 100%; height: 40px; overflow: visible; }
.kt-spark-total { stroke: var(--border-strong, var(--muted)); stroke-dasharray: 3 3; }
.kt-spark-area { fill: color-mix(in srgb, var(--kt-ok) 20%, transparent); }
.kt-spark-line { fill: none; stroke: var(--kt-ok); stroke-width: 2; stroke-linejoin: round; }
.kt-spark-pt.is-pass { fill: var(--kt-ok); } .kt-spark-pt.is-fail { fill: var(--kt-bad); }
.kt-spark-label { fill: var(--text-strong); font-size: 10px; font-weight: 800; }
.kt-wall-grid { display: flex; flex-wrap: wrap; gap: 6px; }
.kt-ac { display: flex; flex-direction: column; gap: 3px; }
.kt-ac-label { padding-left: 3px; font-size: .74em; font-weight: 800; color: var(--muted); }
.kt-group-label { padding-left: 3px; font-size: .82em; font-weight: 900; letter-spacing: .04em; color: var(--text-strong); }
.kt-ac-cells { display: flex; gap: 4px; }
.kt-ac.is-multi .kt-ac-cells { padding: 3px; border-radius: 13px; border: 1px dashed var(--border-strong, var(--border)); }
.kt-cell { position: relative; width: 54px; height: 54px; padding: 0; border: 0; border-radius: 12px; background: none; font: inherit; cursor: pointer; perspective: 320px; transition: opacity .3s; }
.kt-cell.is-pass { --kt-c: var(--kt-ok); } .kt-cell.is-fail { --kt-c: var(--kt-bad); } .kt-cell.is-skip { --kt-c: var(--muted); }
.kt-cell-face { position: absolute; inset: 0; display: grid; grid-template-rows: auto 1fr; padding: 4px 6px; border-radius: 12px; text-align: left;
  border: 2px solid var(--kt-c); background: color-mix(in srgb, var(--kt-c) 15%, var(--card)); color: var(--text-strong); transform-origin: 50% 50%; backface-visibility: hidden; }
.kt-cell.is-pass .kt-cell-face { background: var(--kt-ok-solid); border-color: color-mix(in srgb, var(--kt-ok) 75%, transparent); color: #fff; }
.kt-cell.is-skip .kt-cell-face { border-style: dashed; color: var(--muted); }
.kt-cell-ac { font-size: .72em; font-weight: 850; white-space: nowrap; }
.kt-cell-glyph { align-self: center; justify-self: center; margin-top: -4px; font-size: 1.4em; font-weight: 900; line-height: 1; }
.kt-cell.is-fail .kt-cell-glyph { color: var(--kt-bad); }
.kt-cell-owner { position: absolute; right: 3px; bottom: 1px; font-size: 13px; }
.kt-cell-face.is-flip { animation: kt-flip .85s cubic-bezier(.2,.8,.25,1) 1, kt-burst 1.3s ease-out 1; }
.kt-cell:hover .kt-cell-face, .kt-cell:focus-visible .kt-cell-face { box-shadow: 0 0 0 2px var(--accent); }
.kt-cell.is-dim { opacity: .28; }
.kt-cell.is-hot .kt-cell-face { box-shadow: 0 0 0 2px var(--accent); }
.kt-wall-inspect { display: flex; flex-wrap: wrap; align-items: baseline; gap: 3px 10px; min-height: 2.6em; margin-top: 10px; padding: 7px 10px; border-radius: 10px; font-size: .86em; background: color-mix(in srgb, var(--text) 4.5%, transparent); }
.kt-wall-inspect.is-fail { background: color-mix(in srgb, var(--kt-bad) 9%, transparent); }
.kt-wall-inspect strong { color: var(--text-strong); }
.kt-fail-msg { color: var(--kt-bad); font-weight: 750; }
.kt-inspect-owner { margin-left: 8px; }

.kt-feed-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 1px; max-height: 460px; overflow-y: auto; scrollbar-width: thin; }
.kt-ev { display: grid; grid-template-columns: 1.6em minmax(0, 1fr) auto auto; align-items: center; gap: 8px; padding: 5px 6px; border-radius: 8px; font-size: .88em; }
.kt-ev:hover { background: color-mix(in srgb, var(--text) 5%, transparent); }
.kt-ev-icon { text-align: center; }
.kt-ev-text { min-width: 0; overflow-wrap: anywhere; color: var(--text); }
.kt-ev.is-tool .kt-ev-text { color: var(--muted); }
.kt-ev.tone-bad .kt-ev-text { color: var(--kt-bad); font-weight: 750; }
.kt-ev.is-merged .kt-ev-text, .kt-ev.is-done .kt-ev-text { color: var(--kt-ok); }
.kt-ev.is-handoff .kt-ev-text { color: var(--kt-handoff); }
.kt-ev.is-new { animation: kt-ev-in 1.6s ease-out 1; }
.kt-ev-roles { display: inline-flex; align-items: center; gap: 2px; color: var(--muted); font-size: .9em; }
.kt-ev-role { appearance: none; padding: 0 4px; border-radius: 7px; border: 1px solid var(--border); background: var(--bg-elevated, var(--card)); font-size: 13px; line-height: 1.5; cursor: pointer; }
.kt-ev-role:hover { border-color: var(--accent); }
.kt-ev-time { color: var(--muted); font-size: .84em; white-space: nowrap; font-variant-numeric: tabular-nums; }
.kt-feed-empty { padding: 8px 6px; }
.kt-filter { appearance: none; font: inherit; font-size: .82em; font-weight: 700; padding: 2px 10px; border-radius: 999px; cursor: pointer; border: 1px solid var(--accent); background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--text-strong); }
.kt-check { margin-left: auto; display: inline-flex; align-items: center; gap: 4px; font-size: .82em; color: var(--muted); cursor: pointer; }

/* ---------- lanes ---------- */
.kt-lanes { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.kt-lane { position: relative; display: grid; grid-template-columns: 236px minmax(0, 1.2fr) minmax(0, 1fr); grid-template-areas: "id live work" "id track track";
  gap: 6px 16px; padding: 12px 14px 10px 18px; border-radius: 14px; border: 1px solid var(--border); background: var(--card); overflow: hidden;
  transition: opacity .3s, box-shadow .3s, border-color .3s; scroll-margin: 16px; }
.kt-lane::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--kt-tone); }
.kt-lane.is-compact { grid-template-areas: "id live live" "id track track"; }
.kt-lane:is(.is-running, .is-fixing) { border-color: color-mix(in srgb, var(--kt-tone) 55%, var(--border));
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--kt-tone) 30%, transparent), 0 10px 30px -16px var(--kt-tone);
  background: linear-gradient(100deg, color-mix(in srgb, var(--kt-tone) 8%, var(--card)), var(--card) 45%); }
.kt-lane:is(.is-merged, .tone-ok) { background: linear-gradient(100deg, color-mix(in srgb, var(--kt-ok) 6%, var(--card)), var(--card) 40%); }
.kt-lane:is(.is-stalled, .is-awaiting_approval, .is-failed) { border-color: var(--kt-tone); box-shadow: 0 0 0 1px var(--kt-tone); }
.kt-lane.is-stalled { background-image: repeating-linear-gradient(135deg, color-mix(in srgb, var(--kt-warn) 7%, transparent) 0 10px, transparent 10px 20px); }
.kt-lane.is-waiting { background: color-mix(in srgb, var(--card) 70%, transparent); border-style: dashed; }
.kt-lane.is-dim { opacity: .42; }
.kt-lane.is-focus { border-color: var(--accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 55%, transparent); }
.kt-lane.is-followed { font-size: 1.07em; border-color: var(--kt-tone); box-shadow: 0 0 0 2px var(--kt-tone), 0 16px 44px -16px var(--kt-tone); }
.kt-lane.is-followed::after { content: 'Following'; position: absolute; top: 8px; right: 10px; padding: 1px 8px; border-radius: 999px; font-size: .72em; font-weight: 800; background: var(--kt-tone); color: var(--kt-on); }
.kt-lane-bump { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; animation: kt-bump 1.8s ease-out 1 forwards; }
.kt-lane-axis { padding: 0 14px 0 18px; border: 0; background: none; box-shadow: none; }
.kt-lane-axis::before { display: none; }
.kt-axis-title { grid-area: id; align-self: end; font-size: .76em; color: var(--muted); white-space: nowrap; }
.kt-axis { grid-area: track; position: relative; height: 16px; }
.kt-axis-tick { position: absolute; top: 0; transform: translateX(-50%); font-size: .76em; color: var(--muted); font-variant-numeric: tabular-nums; }
.kt-axis-tick:first-child { transform: none; }
.kt-axis-tick:last-child { transform: translateX(-100%); }
.kt-lane-id { grid-area: id; display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 4px 10px; align-content: start; }
.kt-avatar { width: 52px; height: 52px; padding: 0; display: grid; place-items: center; border-radius: 16px; font-size: 27px; cursor: pointer;
  border: 2px solid var(--kt-tone); background: color-mix(in srgb, var(--kt-tone) 13%, var(--card)); transition: box-shadow .3s; }
.kt-lane.is-waiting .kt-avatar span { filter: grayscale(1); opacity: .55; }
.kt-lane:is(.is-merged, .tone-ok) .kt-avatar { background: var(--kt-ok-solid); border-color: var(--kt-ok-solid); }
.kt-lane:is(.is-running, .is-fixing) .kt-avatar { animation: kt-glow 2.4s ease-in-out infinite; }
.kt-lane-who { display: flex; flex-direction: column; justify-content: center; gap: 5px; min-width: 0; }
.kt-lane-name { display: flex; align-items: center; gap: 6px; font-size: 1.18em; line-height: 1.2; font-weight: 850; color: var(--text-strong); }
.kt-lane-doing { font-size: 12px; color: var(--muted); margin: 1px 0 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.kt-lane-doing.is-sent-back { color: var(--kt-fix); font-weight: 650; }
.kt-lane-tag { display: flex; align-items: center; gap: 6px; min-width: 0; }
.kt-lane-model { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .74em; color: var(--muted); }
.kt-lane-stats { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 1px 10px; margin: 6px 0 0; font-size: .82em; color: var(--muted); font-variant-numeric: tabular-nums; }
.kt-lane-stats b { font-weight: 750; color: var(--text); }
.kt-lane-live { grid-area: live; display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.kt-lane-work { grid-area: work; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.kt-situation { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; padding: 6px 10px; border-radius: 10px; font-size: .93em;
  border: 1px solid color-mix(in srgb, var(--kt-tone) 42%, transparent); background: color-mix(in srgb, var(--kt-tone) 10%, transparent); color: var(--text); }
.kt-situation strong { color: var(--kt-tone); font-weight: 800; }
.kt-situation:is(.tone-ok, .tone-done) { padding: 0; border: 0; background: none; }
.kt-situation.tone-idle { background: none; border-style: dashed; }
.kt-situation.tone-idle strong { color: var(--text-strong); }
.kt-situation:is(.tone-warn, .tone-approve, .tone-bad) { font-weight: 600; }
.kt-summary { color: var(--text); overflow-wrap: anywhere; }
.kt-deps { display: flex; flex-wrap: wrap; gap: 6px; }
.kt-chip-role { appearance: none; font: inherit; font-size: .86em; font-weight: 650; padding: 1px 9px; border-radius: 999px; cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--kt-tone) 48%, transparent); background: color-mix(in srgb, var(--kt-tone) 11%, transparent); color: var(--kt-tone); }
.kt-violation { padding: 6px 10px; border-radius: 10px; font-size: .93em; font-weight: 800; color: var(--kt-bad);
  border: 1px solid color-mix(in srgb, var(--kt-bad) 60%, transparent); background: color-mix(in srgb, var(--kt-bad) 13%, transparent); }
.kt-ticker { display: flex; align-items: center; gap: 6px; min-width: 0; font-weight: 700; color: var(--kt-tone); }
.kt-ticker-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; animation: kt-tick-in .45s ease-out 1; }
.kt-caret { display: inline-block; flex: none; width: .5em; height: 1.05em; margin-left: 2px; vertical-align: -.15em; background: currentColor; animation: kt-caret 1s steps(1) infinite; }
.kt-tail { margin: 0; display: flex; flex-direction: column; justify-content: flex-end; max-height: 4.9em; overflow: hidden; padding: 6px 10px; font-size: .92em; line-height: 1.55; color: var(--text);
  border-left: 3px solid color-mix(in srgb, var(--kt-tone) 65%, transparent); border-radius: 0 10px 10px 0; background: color-mix(in srgb, var(--text) 4%, transparent);
  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 1.5em); mask-image: linear-gradient(to bottom, transparent 0, #000 1.5em); }
.kt-tail.is-fresh { animation: kt-fade-in .8s ease-out 1; }
.kt-lane.is-followed .kt-tail { max-height: 8em; }
.kt-tools { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 5px; font-size: .8em; }
.kt-tools li { display: inline-flex; align-items: center; gap: 5px; max-width: 220px; padding: 2px 8px; border-radius: 8px; border: 1px solid var(--border); background: var(--kt-glass); color: var(--muted); }
.kt-tools li .kt-mono { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text); }
.kt-tools li time { font-size: .92em; white-space: nowrap; }
.kt-tools li.is-last { border-color: color-mix(in srgb, var(--kt-tone) 60%, transparent); background: color-mix(in srgb, var(--kt-tone) 12%, transparent); }
.kt-files-head { display: flex; align-items: baseline; gap: 8px; font-size: .84em; font-weight: 750; color: var(--text-strong); }
.kt-add { color: var(--kt-ok); font-weight: 750; } .kt-del { color: var(--kt-bad); font-weight: 750; }
.kt-files { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 3px; font-size: .8em; }
.kt-files li { display: grid; grid-template-columns: 1.3em minmax(0, 1fr) 64px 5.6em; align-items: center; gap: 6px; }
.kt-file-st { text-align: center; font-family: var(--mono, monospace); font-weight: 850; }
.kt-file-st.is-A { color: var(--kt-ok); } .kt-file-st.is-M { color: var(--kt-warn); } .kt-file-st.is-D { color: var(--kt-bad); }
.kt-file-path { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text); }
.kt-file-bar { display: flex; height: 7px; border-radius: 4px; overflow: hidden; background: color-mix(in srgb, var(--muted) 15%, transparent); }
.kt-bar-add { background: var(--kt-ok); } .kt-bar-del { background: var(--kt-bad); }
.kt-file-num { text-align: right; white-space: nowrap; }
.kt-files li.is-violation .kt-file-path { color: var(--kt-bad); font-weight: 800; text-decoration: underline wavy color-mix(in srgb, var(--kt-bad) 70%, transparent); text-underline-offset: 3px; }
.kt-files li.is-violation .kt-file-st { color: var(--kt-bad); }
.kt-files li.kt-more { display: block; font-size: .95em; }
.kt-commits { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; font-size: .8em; }
.kt-commits li { display: flex; gap: 6px; min-width: 0; }
.kt-commits code { flex: none; color: var(--kt-handoff); }
.kt-commits span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kt-owned { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; font-size: .78em; }
.kt-owned-case { padding: 1px 7px; border-radius: 6px; font-weight: 800; font-family: var(--mono, monospace); }
.kt-owned-case sub { font-size: .72em; margin-left: 2px; opacity: .75; vertical-align: baseline; }
.kt-owned-case.is-pass { color: var(--kt-ok); background: color-mix(in srgb, var(--kt-ok) 13%, transparent); }
.kt-owned-case.is-fail { color: var(--kt-bad); background: color-mix(in srgb, var(--kt-bad) 13%, transparent); }
.kt-owned-case.is-skip { color: var(--muted); background: var(--kt-glass); }
.kt-nothing { margin: 0; font-size: .84em; }
.kt-track { grid-area: track; position: relative; height: 14px; margin-top: 2px; }
.kt-track-line { position: absolute; left: 0; right: 0; top: 6px; height: 2px; border-radius: 1px; background: color-mix(in srgb, var(--muted) 22%, transparent); }
.kt-track-span { position: absolute; top: 3px; height: 8px; border-radius: 4px; background: color-mix(in srgb, var(--text) 34%, transparent); }
.kt-track-span.is-fix { background: color-mix(in srgb, var(--kt-fix) 65%, transparent); }
.kt-track-span.is-live { background: var(--kt-tone); box-shadow: 0 0 10px color-mix(in srgb, var(--kt-tone) 70%, transparent); }
.kt-track-span.is-live::after { content: ''; position: absolute; right: -3px; top: -3px; width: 14px; height: 14px; border-radius: 50%; background: var(--kt-tone); box-shadow: 0 0 10px var(--kt-tone); animation: kt-blink 1.4s ease-in-out infinite; }
.kt-track-mark { position: absolute; top: 0; width: 4px; height: 14px; margin-left: -2px; border-radius: 2px; background: var(--muted); }
.kt-track-mark.is-commit { top: 4px; width: 6px; height: 6px; margin-left: -3px; border-radius: 50%; background: var(--text-strong); box-shadow: 0 0 0 2px var(--card); }
.kt-track-mark.is-merged { background: var(--kt-ok); }
.kt-track-mark:is(.is-conflict, .is-bounce, .is-violation) { background: var(--kt-bad); }

/* ---------- the empty state and the probe ---------- */
.kt-empty { display: grid; gap: 22px; padding: 28px 30px; border-radius: 22px; border: 1px solid var(--border);
  background: radial-gradient(90% 90% at 0% 0%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 60%), var(--card); }
.kt-empty-hero h2 { margin: 0 0 8px; font-size: 2.1em; font-weight: 850; color: var(--text-strong); letter-spacing: -.01em; }
.kt-empty-hero p { margin: 0; max-width: 62em; color: var(--text); font-size: 1.04em; line-height: 1.65; }
.kt-team-intro { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 22px; align-items: center; }
@media (max-width: 1000px) { .kt-team-intro { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.kt-team-intro.is-phased { grid-template-columns: 1.15fr 1.15fr 1.6fr .8fr; align-items: stretch; gap: 14px; }
@media (max-width: 1000px) { .kt-team-intro.is-phased { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.kt-intro-phase { display: flex; flex-direction: column; gap: 10px; padding: 12px; border-radius: 16px; border: 1px dashed color-mix(in srgb, var(--muted) 35%, transparent); }
.kt-intro-phase-head { display: flex; flex-direction: column; gap: 2px; }
.kt-intro-phase-head b { color: var(--text-strong); font-size: 1.02em; }
.kt-intro-phase-head span { color: var(--muted); font-size: .86em; }
.kt-intro-phase-body { display: flex; gap: 10px; align-items: center; flex: 1; }
.kt-intro-phase-body > .kt-intro-stage { flex: 1; min-width: 0; }
.kt-intro-stage { position: relative; display: flex; flex-direction: column; gap: 8px; }
.kt-intro-stage:not(:last-child)::after { content: '→'; position: absolute; right: -18px; top: 50%; transform: translateY(-50%); color: var(--kt-handoff); font-weight: 900; font-size: 1.2em; }
.kt-intro-role { display: grid; grid-template-columns: 36px minmax(0, 1fr); grid-template-rows: auto auto; column-gap: 8px; padding: 9px 11px; border-radius: 14px; border: 1px solid var(--border); background: var(--bg-elevated, var(--card)); }
.kt-empty-punch { margin-top: 10px; font-size: 1.12em; font-weight: 850; color: var(--text-strong); }
.kt-intro-emoji { grid-row: span 2; align-self: center; color: var(--text-strong); opacity: .85; }
.kt-role-icon { display: inline-block; vertical-align: -0.18em; flex: none; }
.kt-start-row { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 10px; }
.kt-start-field { display: flex; flex-direction: column; gap: 4px; flex: 1 1 360px; font-size: .9em; }
.kt-start-field span { font-weight: 750; color: var(--text-strong); }
.kt-start-field.is-narrow { flex: 0 1 260px; }
.kt-start-field input, .kt-start-field select { font: inherit; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--border-strong, var(--border)); background: var(--bg); color: var(--text); font-weight: 400; }
.kt-start-field input::placeholder, .kt-start textarea::placeholder { color: var(--muted); font-weight: 400; }
.kt-intro-role b { color: var(--text-strong); }
.kt-intro-does { font-size: .82em; color: var(--muted); }
.kt-intro-name { display: flex; align-items: baseline; gap: 4px; min-width: 0; }
.kt-intro-agent { font-size: 11px; font-weight: 600; color: var(--muted); }
.kt-intro-par { align-self: flex-start; padding: 1px 9px; border-radius: 999px; font-size: .74em; font-weight: 850; color: var(--kt-run); background: color-mix(in srgb, var(--kt-run) 13%, transparent); border: 1px solid color-mix(in srgb, var(--kt-run) 40%, transparent); }
.kt-debug summary { cursor: pointer; font-size: .84em; color: var(--muted); }
.kt-debug pre { max-height: 320px; overflow: auto; margin: 8px 0 0; padding: 10px 12px; border-radius: 10px; font-size: 12px; background: var(--bg-elevated, var(--card)); border: 1px solid var(--border); }

/* ---------- projection ---------- */
.kt-root.is-projection { position: fixed; inset: 0; z-index: 2147483000; height: 100vh; overflow: hidden; background: var(--bg); font-size: 16.5px; padding: 16px 26px 18px; gap: 12px; }
.kt-root.is-projection .kt-body { flex: 1 1 auto; min-height: 0; grid-template-columns: minmax(0, 1fr) minmax(400px, 470px); align-items: stretch; }
.kt-root.is-projection .kt-col { min-height: 0; overflow: hidden; }
.kt-root.is-projection .kt-col > :not(.kt-lanes) { flex: none; }
.kt-root.is-projection > :not(.kt-body) { flex: none; }
.kt-root.is-projection .kt-graph-svg { max-height: 44vh; }
.kt-root.is-projection .kt-graph.is-phased .kt-graph-svg { max-height: 62vh; }
.kt-root.is-projection .kt-body:has(.kt-graph.is-phased) { grid-template-columns: minmax(0, 1fr) minmax(300px, 340px); }
.kt-root.is-projection .kt-lanes { flex: 1 1 auto; min-height: 0; overflow-y: auto; scrollbar-width: thin; padding-right: 4px; }
.kt-root.is-projection .kt-lane { flex: none; }
.kt-root.is-projection .kt-side { position: static; max-height: none; min-height: 0; height: 100%; }
.kt-root.is-projection .kt-lane:is(.is-merged, .is-waiting):not(.is-followed):not(.is-focus) { grid-template-areas: "id live live" "id track track"; padding-top: 8px; padding-bottom: 6px; }
.kt-root.is-projection .kt-lane:is(.is-merged, .is-waiting):not(.is-followed):not(.is-focus) :is(.kt-lane-work, .kt-lane-stats, .kt-lane-model, .kt-deps) { display: none; }
.kt-root.is-projection .kt-lane:is(.is-merged, .is-waiting):not(.is-followed):not(.is-focus) .kt-avatar { width: 40px; height: 40px; font-size: 21px; border-radius: 12px; }
.kt-root.is-projection .kt-lane:is(.is-merged, .is-waiting):not(.is-followed):not(.is-focus) .kt-lane-id { grid-template-columns: 40px minmax(0, 1fr); }
.kt-root:fullscreen { background: var(--bg); }

/* ---------- Outputs: each step's deliverables ---------- */
.kt-grow { flex: 1 1 auto; }
.kt-folder { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.kt-folder-path { padding: 4px 8px; border-radius: 8px; background: var(--kt-glass); border: 1px solid var(--border); overflow-wrap: anywhere; user-select: all; }
.kt-folder-acts { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.kt-folder-panel { display: grid; gap: 8px; padding: 10px 14px; border-radius: 12px; border: 1px solid var(--border); background: var(--card); }
.kt-folder-panel-head { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
.kt-pane-folder { margin-top: 2px; font-size: .9em; }
.kt-pad { padding: 12px 14px; margin: 0; }
.kt-btn.is-small { padding: 4px 10px; font-size: .84em; border-radius: 8px; }
.kt-seg { display: inline-flex; gap: 4px; }
.kt-out-btn { grid-column: 1 / -1; justify-self: start; appearance: none; border: 0; background: none; padding: 2px 0 0; font: inherit; font-size: .84em; font-weight: 750; color: var(--accent); cursor: pointer; }
.kt-out-btn:hover { text-decoration: underline; }
.kt-file-open { appearance: none; border: 0; background: none; padding: 0; font: inherit; text-align: left; cursor: pointer; }
.kt-file-open:hover { color: var(--accent); text-decoration: underline; }
.kt-drawer-backdrop { position: fixed; inset: 0; z-index: 80; display: flex; justify-content: flex-end; background: color-mix(in srgb, #05030a 46%, transparent); animation: kt-fade-in .16s ease-out; }
.kt-drawer { width: min(1240px, 96vw); height: 100%; display: flex; flex-direction: column; min-height: 0; background: var(--bg, var(--card)); color: var(--text);
  border-left: 1px solid var(--border-strong, var(--border)); box-shadow: -30px 0 80px rgba(0, 0, 0, .38); }
.kt-drawer-top { display: flex; align-items: center; gap: 10px; padding: 14px 20px 10px; }
.kt-drawer-top h2 { margin: 0; font-size: 1.12em; color: var(--text-strong); }
.kt-steps { display: flex; gap: 6px; padding: 4px 20px 12px; overflow-x: auto; border-bottom: 1px solid var(--border); }
.kt-step { appearance: none; display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px 5px 6px; border-radius: 999px; cursor: pointer; white-space: nowrap; font: inherit; font-size: .9em; font-weight: 700;
  border: 1px solid color-mix(in srgb, var(--kt-tone, var(--border)) 45%, var(--border)); background: color-mix(in srgb, var(--kt-tone, var(--muted)) 8%, var(--card)); color: var(--text); }
.kt-step-n { display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; font-size: .78em; background: color-mix(in srgb, var(--kt-tone, var(--muted)) 30%, transparent); color: var(--text-strong); }
.kt-step.is-product { padding-left: 12px; }
.kt-step.is-on { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 22%, var(--card)); color: var(--text-strong); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 35%, transparent); }
.kt-pane { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.kt-pane-head { padding: 12px 20px 0; display: grid; gap: 6px; }
.kt-pane-who { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.kt-pane-who h3 { margin: 0; font-size: 1.2em; color: var(--text-strong); }
.kt-pane-emoji { color: var(--text-strong); }
.kt-pane-scope { margin: 0; font-size: .86em; }
.kt-tabs { display: flex; gap: 2px; border-bottom: 1px solid var(--border); margin-top: 4px; }
.kt-tab { appearance: none; border: 0; background: none; padding: 9px 14px; margin-bottom: -1px; font: inherit; font-weight: 750; color: var(--muted); cursor: pointer; border-bottom: 2px solid transparent; }
.kt-tab sub { font-size: .72em; margin-left: 3px; vertical-align: baseline; opacity: .8; }
.kt-tab[aria-selected="true"] { color: var(--text-strong); border-bottom-color: var(--accent); }
.kt-tab:hover { color: var(--text-strong); }
.kt-pane-body { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 14px 20px 26px; }
.kt-files-pane { display: grid; grid-template-columns: minmax(220px, 310px) minmax(0, 1fr); gap: 14px; height: 100%; min-height: 420px; }
.kt-flist { overflow: auto; min-height: 0; }
.kt-flist ul { list-style: none; margin: 0 0 12px; padding: 0; display: grid; gap: 2px; }
.kt-flist-h { margin: 4px 0 6px; font-size: .78em; font-weight: 800; letter-spacing: .04em; color: var(--muted); }
.kt-frow { appearance: none; width: 100%; display: grid; grid-template-columns: 1.3em minmax(0, 1fr) auto; gap: 6px; align-items: center; padding: 5px 8px; border-radius: 8px; border: 1px solid transparent;
  background: none; font: inherit; font-size: .86em; color: var(--text); text-align: left; cursor: pointer; }
.kt-frow:hover { background: var(--kt-glass); }
.kt-frow.is-on { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, transparent); }
.kt-frow-path { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kt-frow-num { font-size: .92em; white-space: nowrap; }
.kt-fview { min-width: 0; min-height: 0; display: flex; flex-direction: column; border: 1px solid var(--border); border-radius: 12px; background: var(--card); overflow: hidden; }
.kt-fview-bar { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-bottom: 1px solid var(--border); flex-wrap: wrap; }
.kt-fview-path { font-weight: 750; color: var(--text-strong); overflow-wrap: anywhere; }
.kt-fview-body { flex: 1 1 auto; min-height: 0; overflow: auto; }
.kt-code { list-style: none; margin: 0; padding: 8px 0 12px; counter-reset: kt-ln; font-family: var(--mono, ui-monospace, monospace); font-size: 12.5px; line-height: 1.6; }
.kt-code li { counter-increment: kt-ln; display: grid; grid-template-columns: 4.4em minmax(0, 1fr); }
.kt-code li::before { content: counter(kt-ln); text-align: right; padding-right: 14px; color: var(--muted); opacity: .65; user-select: none; }
.kt-code code { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 1em; padding-right: 12px; }
.kt-code.is-diff li.is-add { background: color-mix(in srgb, var(--kt-ok) 15%, transparent); }
.kt-code.is-diff li.is-add code { color: var(--text-strong); }
.kt-code.is-diff li.is-del { background: color-mix(in srgb, var(--kt-bad) 15%, transparent); }
.kt-code.is-diff li.is-hunk { color: var(--kt-info); background: color-mix(in srgb, var(--kt-info) 8%, transparent); }
.kt-code.is-diff li.is-meta { color: var(--muted); }
.kt-md { padding: 14px 18px; overflow-wrap: anywhere; }
.kt-reply { max-width: 920px; padding: 4px 2px; }
.kt-rounds { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
.kt-attempt-meta { margin: 0 0 10px; font-size: .86em; }
.kt-task { margin: 0; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--border); background: var(--card); white-space: pre-wrap; overflow-wrap: anywhere; font-size: 12.5px; line-height: 1.6; }
.kt-calls { list-style: none; margin: 0; padding: 0; display: grid; }
.kt-calls li { display: grid; grid-template-columns: 4.2em 1.7em minmax(0, 1fr); gap: 6px; align-items: baseline; padding: 5px 2px; border-bottom: 1px dashed var(--border); font-size: .86em; }
.kt-calls li span:last-child { overflow-wrap: anywhere; }
.kt-site { display: flex; flex-direction: column; gap: 10px; height: 100%; min-height: 520px; }
.kt-site-bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.kt-site-bar a { color: var(--accent); font-weight: 750; }
.kt-site-frame { flex: 1 1 auto; width: 100%; min-height: 560px; border: 1px solid var(--border-strong, var(--border)); border-radius: 12px; background: #fff; }
.kt-site-log pre { margin: 6px 0 0; max-height: 220px; overflow: auto; padding: 10px 12px; border-radius: 10px; background: var(--card); border: 1px solid var(--border); font-size: 12px; white-space: pre-wrap; }
@media (max-width: 900px) { .kt-files-pane { grid-template-columns: minmax(0, 1fr); } }

/* ---------- motion ---------- */
@keyframes kt-halo { 0%, 100% { opacity: .1; transform: scale(.985); } 50% { opacity: .55; transform: scale(1.025); } }
@keyframes kt-spin { to { transform: rotate(360deg); } }
@keyframes kt-ants { to { stroke-dashoffset: -36; } }
@keyframes kt-beacon { 0%, 100% { opacity: .15; } 50% { opacity: .85; } }
@keyframes kt-blink { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }
@keyframes kt-glow { 0%, 100% { box-shadow: 0 0 0 3px color-mix(in srgb, var(--kt-tone) 14%, transparent), 0 0 8px color-mix(in srgb, var(--kt-tone) 25%, transparent); }
  50% { box-shadow: 0 0 0 5px color-mix(in srgb, var(--kt-tone) 26%, transparent), 0 0 22px color-mix(in srgb, var(--kt-tone) 65%, transparent); } }
@keyframes kt-flash { 0% { opacity: 1; transform: scale(1); } 35% { opacity: .9; } 100% { opacity: 0; transform: scale(1.14); } }
@keyframes kt-flip { 0% { transform: rotateX(-92deg); filter: brightness(1.9); } 65% { transform: rotateX(14deg); } 100% { transform: rotateX(0); filter: none; } }
@keyframes kt-burst { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--kt-c) 80%, transparent); } 100% { box-shadow: 0 0 0 16px transparent; } }
@keyframes kt-slide-in { 0% { transform: translateX(-46px) scale(.88); opacity: 0; } 55% { opacity: 1; } 75% { transform: translateX(3px) scale(1.02); } 100% { transform: none; } }
@keyframes kt-ev-in { 0% { transform: translateY(-10px); opacity: 0; background: color-mix(in srgb, var(--accent) 28%, transparent); } 25% { transform: none; opacity: 1; } 100% { background: transparent; } }
@keyframes kt-bump { 0% { opacity: 1; box-shadow: inset 0 0 0 2px var(--kt-tone); background: color-mix(in srgb, var(--kt-tone) 16%, transparent); } 100% { opacity: 0; box-shadow: inset 0 0 0 2px var(--kt-tone); } }
@keyframes kt-pop { 0% { transform: scale(1); } 35% { transform: scale(1.22); color: var(--kt-ok); } 100% { transform: scale(1); } }
@keyframes kt-tick-in { 0% { opacity: 0; transform: translateY(5px); } 100% { opacity: 1; transform: none; } }
@keyframes kt-caret { 50% { opacity: 0; } }
@keyframes kt-fade-in { 0% { opacity: 0; } 100% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .kt-root *, .kt-root *::before, .kt-root *::after { animation: none !important; transition: none !important; }
}
.kt-root[data-motion="reduce"] *, .kt-root[data-motion="reduce"] *::before, .kt-root[data-motion="reduce"] *::after { animation: none !important; transition: none !important; }
`, Jn = 5e3, Yn = 1500;
function Xn(e) {
	return e === "bounce" || e === "fail" ? "cross" : e === "pass" || e === "merge" ? "check" : "ring";
}
var Zn = class {
	now;
	spreadMs;
	base;
	seen = /* @__PURE__ */ new Set();
	order = [];
	queue = [];
	active = [];
	nextId = 1;
	skipToggle = !1;
	calmSince = null;
	hiddenAt = null;
	level;
	dropped = {
		duplicate: 0,
		merged: 0,
		admission: 0,
		level: 0,
		expired: 0
	};
	constructor(e) {
		this.now = e.now, this.spreadMs = e.spreadMs ?? 1600, this.base = e.reducedMotion ? 3 : 0, this.level = this.base;
	}
	get reducedMotion() {
		return this.base === 3;
	}
	get busy() {
		return this.hiddenAt === null && (this.queue.length > 0 || this.active.length > 0);
	}
	history(e) {
		for (let t of e) this.seen.has(t.key) || this.remember(t.key);
	}
	ingest(e, t = this.now()) {
		let n = [];
		for (let t of e) this.seen.has(t.key) ? this.dropped.duplicate++ : (this.remember(t.key), n.push(t));
		if (!n.length) return n;
		let r = Math.min(...n.map((e) => e.t)), i = (Math.max(...n.map((e) => e.t)) - r) * 1e3, a = i > this.spreadMs ? this.spreadMs / i : 1;
		for (let e of n) this.queue.push({
			...e,
			playAt: t + (e.t - r) * 1e3 * a
		});
		return this.queue.sort((e, t) => e.playAt - t.playAt), n;
	}
	frame(e = this.now()) {
		if (this.hiddenAt !== null) return {
			particles: [],
			level: this.level
		};
		for (; this.queue.length && this.queue[0].playAt <= e;) {
			let t = this.queue.shift();
			this.spawn(t, Math.max(t.playAt, e - 100));
		}
		let t = [];
		for (let n of this.active) e - n.start < n.dur ? t.push(n) : n.travel && t.push({
			...n,
			id: this.nextId++,
			from: n.to,
			travel: !1,
			shape: Xn(n.tone),
			start: n.start + n.dur,
			dur: 850
		});
		return this.active = t.filter((t) => e - t.start < t.dur), {
			particles: this.active.map((t) => ({
				...t,
				p: Math.min(1, Math.max(0, (e - t.start) / t.dur))
			})),
			level: this.level
		};
	}
	report(e, t = this.now()) {
		this.base !== 3 && (e > 2 ? (this.level = Math.min(3, this.level + 1), this.calmSince = null) : e < 1.5 ? this.calmSince === null ? this.calmSince = t : t - this.calmSince >= 5e3 && this.level > this.base && (--this.level, this.calmSince = t) : this.calmSince = null);
	}
	setHidden(e, t = this.now()) {
		if (e) {
			this.hiddenAt === null && (this.hiddenAt = t);
			return;
		}
		if (this.hiddenAt === null) return;
		this.hiddenAt = null;
		let n = this.queue.filter((e) => t - e.playAt > Jn);
		this.dropped.expired += n.length, this.queue = this.queue.filter((e) => t - e.playAt <= Jn), this.active = this.active.filter((e) => t - e.start < e.dur);
	}
	remember(e) {
		this.seen.add(e), this.order.push(e), this.order.length > 2048 && this.seen.delete(this.order.shift());
	}
	spawn(e, t) {
		if (this.level >= 3 || this.level >= 2 && e.prio < 2 || this.level === 1 && e.prio < 3 && (this.skipToggle = !this.skipToggle, this.skipToggle)) {
			this.dropped.level++;
			return;
		}
		let n = `${e.kind}|${e.from}|${e.to}`, r = this.active.find((e) => `${e.kind}|${e.from}|${e.to}` === n && Math.abs(t - e.start) < 250);
		if (r) {
			r.count++, r.prio = Math.max(r.prio, e.prio), this.dropped.merged++;
			return;
		}
		let i = `${e.from}>${e.to}`, a = this.active.filter((e) => `${e.from}>${e.to}` === i);
		if (a.length >= 4 && !this.evict(a, e.prio) || this.active.length >= 32 && !this.evict(this.active, e.prio)) {
			this.dropped.admission++;
			return;
		}
		let o = e.from !== e.to;
		this.active.push({
			...e,
			id: this.nextId++,
			start: t,
			dur: o ? Yn : 900,
			count: 1,
			travel: o
		});
	}
	evict(e, t) {
		let n = e.filter((e) => e.prio < 3 && e.prio < t).sort((e, t) => e.prio - t.prio || e.start - t.start)[0];
		return n ? (this.active = this.active.filter((e) => e !== n), this.dropped.admission++, !0) : t === 3;
	}
}, Qn = "http://www.w3.org/2000/svg", $n = 9, er = 96, tr = (e) => typeof requestAnimationFrame == "function" ? requestAnimationFrame(e) : setTimeout(() => e(performance.now()), 16), nr = (e) => typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(e) : clearTimeout(e), rr = (e) => e < .5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2, ir = (e) => 1 - (1 - e) ** 3, ar = (e) => e.toFixed(1), or = class {
	group;
	engine;
	opts;
	pool = [];
	routes = /* @__PURE__ */ new Map();
	handle = null;
	stopped = !1;
	constructor(e, t, n) {
		this.group = e, this.engine = t, this.opts = n;
	}
	get running() {
		return this.handle !== null;
	}
	wake() {
		!this.stopped && this.handle === null && this.engine.busy && (this.handle = (this.opts.raf ?? tr)(this.tick));
	}
	dispose() {
		this.stopped = !0, this.handle !== null && (this.opts.caf ?? nr)(this.handle), this.handle = null;
		for (let e of this.pool) e.remove();
		this.pool.length = 0, this.routes.clear();
	}
	tick = () => {
		this.handle = null;
		let e = this.opts.perf ?? (() => performance.now()), t = e(), n = this.engine.frame(this.opts.now());
		this.draw(n.particles), this.engine.report(e() - t), this.opts.onFrame?.(n), this.engine.busy && !this.stopped ? this.handle = (this.opts.raf ?? tr)(this.tick) : this.hideFrom(0);
	};
	shape(e) {
		let t = this.pool[e];
		if (t) return t;
		let n = document.createElementNS(Qn, "g"), r = (e) => {
			let t = document.createElementNS(Qn, "circle");
			return t.setAttribute("class", e), t;
		}, i = (e, t) => {
			let n = document.createElementNS(Qn, "path");
			return n.setAttribute("class", e), n.setAttribute("d", t), n;
		}, a = (e) => {
			let t = document.createElementNS(Qn, "polyline");
			return t.setAttribute("class", e), t;
		}, o = document.createElementNS(Qn, "rect");
		o.setAttribute("class", "kt-p-ring");
		let s = document.createElementNS(Qn, "text");
		return s.setAttribute("class", "kt-p-label"), s.setAttribute("text-anchor", "middle"), n.append(a("kt-p-tail-glow"), a("kt-p-tail"), r("kt-p-halo"), r("kt-p-head"), o, i("kt-p-cross", "M-6,-6 L6,6 M6,-6 L-6,6"), i("kt-p-check", "M-6,0 L-2,4.5 L6.5,-5"), s), this.group.appendChild(n), this.pool[e] = n, n;
	}
	route(e) {
		if (this.routes.has(e.id)) return this.routes.get(e.id) ?? null;
		let t = this.opts.path(e.from, e.to), n = t && t.length ? Y(t) : null;
		return this.routes.set(e.id, n), n;
	}
	draw(e) {
		let t = /* @__PURE__ */ new Set(), n = 0;
		for (let r of e) {
			if (t.add(r.id), r.travel) {
				let e = this.route(r);
				if (!e) continue;
				let t = this.shape(n++);
				this.mark(t, r);
				let i = Math.min(1.8, 1 + .25 * (r.count - 1)) * (r.prio >= 3 ? 1.15 : 1), a = rr(r.p), o = Ne(e, a), s = t.children, c = Math.min(a, er / Math.max(1, e.total)), l = [];
				for (let t = 0; t <= $n; t++) {
					let n = Ne(e, a - c + c * t / $n);
					l.push(`${ar(n.x)},${ar(n.y)}`);
				}
				let u = l.join(" ");
				for (let e of [0, 1]) s[e].setAttribute("points", u), s[e].setAttribute("stroke-width", ar((e === 0 ? 9 : 3.2) * i)), s[e].setAttribute("display", "inline");
				sr(s[2], o, 12 * i), sr(s[3], o, 5.4 * i);
				for (let e = 4; e < 7; e++) s[e].setAttribute("display", "none");
				let d = s[7];
				r.label ? (d.textContent !== r.label && (d.textContent = r.label), d.setAttribute("x", ar(o.x)), d.setAttribute("y", ar(o.y - 15 * i)), d.setAttribute("display", "inline")) : d.setAttribute("display", "none"), t.setAttribute("opacity", ar(Math.min(1, r.p / .06, (1 - r.p) / .08 + .35)));
				continue;
			}
			let e = this.opts.box(r.to);
			if (!e) continue;
			let i = this.shape(n++);
			this.mark(i, r);
			let a = i.children;
			for (let e of [
				0,
				1,
				2,
				3,
				7
			]) a[e].setAttribute("display", "none");
			let o = ir(r.p), s = (r.shape === "spark" ? 7 : 26) * Math.min(1.6, 1 + .2 * (r.count - 1)) * o, c = a[4];
			c.setAttribute("x", ar(e.x - e.w / 2 - s)), c.setAttribute("y", ar(e.y - e.h / 2 - s)), c.setAttribute("width", ar(e.w + 2 * s)), c.setAttribute("height", ar(e.h + 2 * s)), c.setAttribute("rx", ar(e.rx + s / 2)), c.setAttribute("stroke-width", ar(r.shape === "spark" ? 2 : 4 - 2.5 * o)), c.setAttribute("display", "inline");
			let l = r.shape === "cross" ? a[5] : r.shape === "check" ? a[6] : null;
			for (let e of [5, 6]) a[e] !== l && a[e].setAttribute("display", "none");
			l && (l.setAttribute("display", "inline"), l.setAttribute("transform", `translate(${ar(e.x + e.w / 2 - 4)},${ar(e.y - e.h / 2 - 6 - 10 * o)}) scale(${(1.7 - .5 * o).toFixed(2)})`)), i.setAttribute("opacity", ar(1 - r.p * r.p));
		}
		for (let e of [...this.routes.keys()]) t.has(e) || this.routes.delete(e);
		this.hideFrom(n);
	}
	mark(e, t) {
		e.setAttribute("class", `kt-p is-${t.tone}${t.travel ? " is-travel" : " is-blip"}`), e.setAttribute("data-src", t.key), e.setAttribute("data-kind", t.kind), e.removeAttribute("display");
	}
	hideFrom(e) {
		for (let t = e; t < this.pool.length; t++) {
			let e = this.pool[t];
			e.getAttribute("display") !== "none" && (e.setAttribute("display", "none"), e.removeAttribute("data-src"));
		}
	}
};
function sr(e, t, n) {
	e.setAttribute("cx", ar(t.x)), e.setAttribute("cy", ar(t.y)), e.setAttribute("r", ar(n)), e.setAttribute("display", "inline");
}
//#endregion
//#region src/board/NodeCard.tsx
function cr({ run: e, lane: t, onOutputs: n }) {
	let r = C(t), i = F.has(t.status), a = e.tests.cases.filter((e) => e.owner === t.key), o = a.filter((e) => e.status === "pass").length, s = e.knowledge.hits.filter((e) => e.role === t.key).length, c = t.files.length, l = t.doing && t.doing !== t.assignment, u = i ? t.agent?.last_tool ? `目前：${t.agent.last_tool}` : "剛開始" : t.summary || (t.status === "waiting" ? t.awaiting_member ? "" : "尚未輪到" : t.status === "skipped" ? "本輪未參與" : ""), d = t.status === "waiting" ? t.awaiting_member : null;
	return /* @__PURE__ */ p("div", {
		className: "kt-ncard-body",
		children: [
			/* @__PURE__ */ p("p", {
				className: "kt-ncard-head",
				children: [
					/* @__PURE__ */ f(X, {
						role: t.icon || t.key,
						size: 16
					}),
					" ",
					/* @__PURE__ */ f("b", { children: t.title }),
					/* @__PURE__ */ f("span", {
						className: `kt-pill tone-${r.tone}`,
						children: r.label
					})
				]
			}),
			t.assignment && /* @__PURE__ */ p("p", {
				className: "kt-ncard-task",
				children: [
					/* @__PURE__ */ f("span", {
						className: "kt-dim",
						children: "任務"
					}),
					" ",
					t.assignment
				]
			}),
			d && /* @__PURE__ */ p("p", {
				className: "kt-ncard-back",
				children: [
					"⏸ 尚未開始： ",
					d,
					" 尚未加入 Agents。在 Kiro Crew 的 Agents → Add team member 新增成員，名稱及範本都選 ",
					d,
					" ，加入後會自動開始。"
				]
			}),
			l && /* @__PURE__ */ p("p", {
				className: "kt-ncard-back",
				children: ["本輪： ", t.doing]
			}),
			u && /* @__PURE__ */ f("p", {
				className: "kt-ncard-did",
				children: u
			}),
			/* @__PURE__ */ p("ul", {
				className: "kt-ncard-facts",
				children: [
					(t.active_s > 0 || i) && /* @__PURE__ */ p("li", { children: ["工時 ", z(i && t.agent ? t.agent.elapsed_s : t.active_s)] }),
					t.writable.length > 0 && c > 0 && /* @__PURE__ */ p("li", { children: [
						"已變更 ",
						c,
						" 個檔案 ",
						/* @__PURE__ */ p("span", {
							className: "kt-ok",
							children: ["+", t.lines.added]
						}),
						" ",
						/* @__PURE__ */ p("span", {
							className: "kt-bad",
							children: ["−", t.lines.removed]
						}),
						" · ",
						t.commits.length,
						" 次提交"
					] }),
					t.writable.length === 0 && t.status !== "waiting" && /* @__PURE__ */ f("li", { children: "唯讀：只查看實際變更，不修改程式碼" }),
					a.length > 0 && /* @__PURE__ */ p("li", { children: [
						"負責的檢查： ",
						o,
						"/",
						a.length,
						" 項通過"
					] }),
					s > 0 && /* @__PURE__ */ p("li", { children: ["知識庫搜尋與資料讀取： ", s] }),
					t.credits !== null && /* @__PURE__ */ p("li", { children: [ee(t.credits), " 點數"] })
				]
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-ncard-actions",
				children: [n && t.status !== "waiting" && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-btn",
					onClick: () => n(t.key),
					children: "查看產出"
				}), t.session && /* @__PURE__ */ f(Ht, {
					slot: t.session,
					title: t.title
				})]
			})
		]
	});
}
//#endregion
//#region src/board/TeamGraph.tsx
var lr = "①②③④⑤⑥⑦⑧⑨⑩", ur = 2400, dr = () => `-${Math.round(performance.now() % ur)}ms`;
function fr(e) {
	let [t] = o(dr);
	return e ? void 0 : { animationDelay: t };
}
function pr({ w: e, h: t, reducedMotion: n }) {
	let r = fr(n);
	return /* @__PURE__ */ f("rect", {
		className: "kt-node-halo",
		x: -e / 2 - 8,
		y: -t / 2 - 8,
		width: e + 16,
		height: t + 16,
		rx: 23,
		style: r
	});
}
function mr({ reducedMotion: e }) {
	let t = fr(e);
	return /* @__PURE__ */ f("circle", {
		className: "kt-par-dot",
		cx: -38,
		cy: 0,
		r: 4,
		style: t
	});
}
var hr = (e) => e === "review" ? "construction" : e || "";
function gr({ run: e, lay: n, focus: s, onRole: c, flashes: l, reducedMotion: u, feed: d, onRetry: m, onGate: h, quiet: g = !1, onOutputs: _, phase: v = null, onPhase: y }) {
	let [b, x] = o(null), S = a(null), C = t((e, t) => {
		S.current && clearTimeout(S.current), S.current = setTimeout(() => x(e), t);
	}, []);
	r(() => () => void (S.current && clearTimeout(S.current)), []);
	let w = i(() => new Zn({
		now: () => performance.now(),
		reducedMotion: u
	}), [u]), T = a(null), E = Ze(n, e.merges), D = ut(n), O = ut(E), k = i(() => new Map(e.roles.map((e) => [e.key, e])), [e.roles]), A = t((e) => {
		T.current?.dispose(), T.current = e && !u ? new or(e, w, {
			path: (e, t) => Xe(D.current, e, t, O.current),
			box: (e) => Ke(D.current, e, O.current),
			now: () => performance.now()
		}) : null;
	}, [
		w,
		u,
		D,
		O
	]);
	r(() => (d.current = (e) => {
		w.ingest(e, performance.now()), T.current?.wake();
	}, () => {
		d.current = null;
	}), [w, d]), r(() => {
		let e = () => {
			w.setHidden(document.hidden, performance.now()), document.hidden || T.current?.wake();
		};
		return document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e);
	}, [w]), r(() => () => T.current?.dispose(), []);
	let j = e.roles.filter((e) => I.has(e.status)).length, M = e.roles.filter((e) => e.status === "merged").length, N = `團隊流程圖： ${e.roles.length} 個角色, ${j} 個執行中， ${M} 個已合併；測試 ${e.tests.passed}/${e.tests.total}。按一下角色只顯示該角色。`;
	return /* @__PURE__ */ p("div", {
		className: `kt-graph${n.orch ? " is-phased" : ""}`,
		"data-testid": "kt-graph",
		children: [/* @__PURE__ */ p("div", {
			className: "kt-graph-stage",
			children: [/* @__PURE__ */ p("svg", {
				className: "kt-graph-svg",
				viewBox: `0 0 ${n.width} ${n.height}`,
				role: "group",
				"aria-label": N,
				children: [
					/* @__PURE__ */ f(vr, {}),
					/* @__PURE__ */ f("rect", {
						className: "kt-g-bg",
						x: 0,
						y: 0,
						width: n.width,
						height: n.height,
						fill: "url(#kt-dots)"
					}),
					n.phases.length ? /* @__PURE__ */ f(xr, {
						run: e,
						lay: n,
						byKey: k,
						reducedMotion: u,
						phase: v,
						onPhase: y
					}) : /* @__PURE__ */ f(yr, {
						run: e,
						lay: n,
						byKey: k,
						reducedMotion: u
					}),
					n.orch && /* @__PURE__ */ f(Cr, {
						run: e,
						lay: n
					}),
					n.orch && /* @__PURE__ */ f(Sr, {
						run: e,
						lay: n,
						flash: l.orch
					}),
					n.orch && /* @__PURE__ */ f(wr, {
						run: e,
						lay: n
					}),
					/* @__PURE__ */ f("g", {
						className: "kt-edges",
						"aria-hidden": "true",
						children: n.edges.map((e) => {
							let t = k.get(e.from), n = k.get(e.to), r = t?.status === "merged" ? n && n.status !== "waiting" ? "used" : "ready" : "pending", i = !!s && (e.from === s || e.to === s);
							return /* @__PURE__ */ f("path", {
								className: `kt-edge is-${r}${s ? i ? " is-hot" : " is-dim" : ""}`,
								d: e.d,
								markerEnd: `url(#kt-arrow-${r})`
							}, `${e.from}>${e.to}`);
						})
					}),
					/* @__PURE__ */ f(Tr, {
						run: e,
						lay: n,
						head: E,
						byKey: k,
						focus: s,
						flash: l.run
					}),
					/* @__PURE__ */ f(Er, {
						run: e,
						lay: n,
						flash: l.tests
					}),
					/* @__PURE__ */ p("g", {
						className: "kt-nodes",
						children: [
							e.roles.map((t) => {
								let r = n.nodes.get(t.key);
								return r ? /* @__PURE__ */ f(Ar, {
									lane: t,
									lanes: e.roles,
									box: r,
									focus: s,
									off: !s && !!v && hr(t.phase) !== v,
									flash: l[t.key],
									onRole: c,
									reducedMotion: u,
									quiet: g,
									onHover: (e) => C(e ? t.key : null, e ? 300 : 250)
								}, t.key) : null;
							}),
							m && e.roles.filter((e) => e.status === "failed" && n.nodes.get(e.key)).map((e) => /* @__PURE__ */ f(jr, {
								lane: e,
								box: n.nodes.get(e.key),
								onRetry: m
							}, `retry-${e.key}`)),
							e.roles.filter((e) => (e.gate === "pending" || e.gate === "discussing") && n.nodes.get(e.key)).map((e) => /* @__PURE__ */ f(Mr, {
								lane: e,
								box: n.nodes.get(e.key),
								onGate: h
							}, `gate-${e.key}`))
						]
					}),
					/* @__PURE__ */ f("g", {
						className: "kt-particles",
						"aria-hidden": "true",
						ref: A
					})
				]
			}), b && k.get(b) && n.nodes.get(b) && (() => {
				let t = n.nodes.get(b), r = t.x > n.width * .62, i = {
					...t.y > n.height * .55 ? { bottom: `${Math.max(1, (n.height - (t.y + 40)) / n.height * 100)}%` } : { top: `${Math.max(1, (t.y - 40) / n.height * 100)}%` },
					...r ? { right: `${(n.width - (t.x - 92 - 10)) / n.width * 100}%` } : { left: `${(t.x + 92 + 10) / n.width * 100}%` }
				};
				return /* @__PURE__ */ f("div", {
					ref: _r,
					className: "kt-ncard",
					style: i,
					"data-testid": "kt-ncard",
					role: "dialog",
					"aria-label": `${k.get(b).title} 的操作記錄`,
					onMouseEnter: () => C(b, 0),
					onMouseLeave: () => C(null, 200),
					children: /* @__PURE__ */ f(cr, {
						run: e,
						lane: k.get(b),
						onOutputs: _
					})
				}, b);
			})()]
		}), /* @__PURE__ */ f(Pr, {})]
	});
}
function _r(e) {
	let t = e?.parentElement?.clientHeight;
	if (!e || !t) return;
	let n = Math.max(4, Math.min(e.offsetTop, t - e.offsetHeight - 4));
	n !== e.offsetTop && (e.style.top = `${n}px`, e.style.bottom = "auto");
}
function vr() {
	return /* @__PURE__ */ p("defs", { children: [
		/* @__PURE__ */ f("pattern", {
			id: "kt-dots",
			width: 22,
			height: 22,
			patternUnits: "userSpaceOnUse",
			children: /* @__PURE__ */ f("circle", {
				className: "kt-g-dot",
				cx: 2,
				cy: 2,
				r: 1
			})
		}),
		/* @__PURE__ */ f("pattern", {
			id: "kt-hatch",
			width: 9,
			height: 9,
			patternUnits: "userSpaceOnUse",
			patternTransform: "rotate(45)",
			children: /* @__PURE__ */ f("rect", {
				className: "kt-hatch-line",
				x: 0,
				y: 0,
				width: 3.5,
				height: 9
			})
		}),
		[
			"pending",
			"ready",
			"used"
		].map((e) => /* @__PURE__ */ f("marker", {
			id: `kt-arrow-${e}`,
			viewBox: "0 0 10 10",
			refX: 8.5,
			refY: 5,
			markerWidth: 7,
			markerHeight: 7,
			orient: "auto-start-reverse",
			children: /* @__PURE__ */ f("path", {
				className: `kt-arrow is-${e}`,
				d: "M0,0.8 L9,5 L0,9.2 Z"
			})
		}, e))
	] });
}
function yr({ run: e, lay: t, byKey: n, reducedMotion: r }) {
	return /* @__PURE__ */ f("g", {
		className: "kt-stages",
		"aria-hidden": "true",
		children: t.stages.map((e) => {
			let i = e.keys.map((e) => n.get(e)).filter((e) => !!e), a = i.filter((e) => F.has(e.status)).length, o = i.filter((e) => I.has(e.status)).length, s = H(`${lr[e.index] ?? e.index + 1} ${i.map((e) => e.title).join(" ‖ ")}`, 16);
			return /* @__PURE__ */ p("g", {
				className: `kt-stage${a ? " is-live" : ""}`,
				"data-stage": e.index,
				children: [
					/* @__PURE__ */ f("rect", {
						className: "kt-stage-band",
						x: e.x - 92 - 14,
						y: 8,
						width: 212,
						height: t.rail.y - 34,
						rx: 18
					}),
					/* @__PURE__ */ f("text", {
						className: "kt-stage-title",
						x: e.x,
						y: 30,
						textAnchor: "middle",
						children: s
					}),
					o >= 2 && /* @__PURE__ */ p("g", {
						className: "kt-par",
						transform: `translate(${e.x},54)`,
						children: [
							/* @__PURE__ */ f("rect", {
								x: -52,
								y: -12,
								width: 104,
								height: 24,
								rx: 12
							}),
							/* @__PURE__ */ f(mr, { reducedMotion: r }),
							/* @__PURE__ */ p("text", {
								x: 6,
								y: 4.5,
								textAnchor: "middle",
								children: ["目前執行中 ", o]
							})
						]
					})
				]
			}, e.index);
		})
	});
}
function br(e, t) {
	let n = [...new Set(t.flatMap((e) => [...e.stage.matchAll(/(\d+)\.\d+/g)].map((e) => e[1])))].sort().map((e) => P.find((t) => t.n === e)).filter((e) => !!e);
	return n.length < 2 ? e : {
		n: `${n[0].n}–${n[n.length - 1].n}`,
		title: n.map((e) => e.title).join(" · "),
		en: n.map((e) => e.en).join(" · ")
	};
}
function xr({ run: e, lay: t, byKey: n, reducedMotion: r, phase: i, onPhase: a }) {
	return /* @__PURE__ */ f("g", {
		className: "kt-phases",
		"aria-hidden": "true",
		children: t.phases.map((e) => {
			let o = t.stages.filter((t) => t.phase === e.key).flatMap((e) => e.keys).map((e) => n.get(e)).filter((e) => !!e), s = br(e, o), c = o.some((e) => F.has(e.status)), l = o.filter((e) => I.has(e.status)).length, u = o.length > 0 && o.every((e) => E(e) || e.status === "skipped"), d = (e.x1 + e.x2) / 2;
			return /* @__PURE__ */ p("g", {
				className: `kt-phase${e.used ? "" : " is-unused"}${c ? " is-live" : ""}${u ? " is-done" : ""}${i ? i === e.key ? " is-focus" : " is-off" : ""}`,
				"data-phase": e.key,
				children: [
					/* @__PURE__ */ f("rect", {
						className: "kt-phase-band",
						x: e.x1,
						y: 8,
						width: e.x2 - e.x1,
						height: t.rail.y - 34,
						rx: 18
					}),
					/* @__PURE__ */ p("text", {
						className: `kt-phase-title${a && e.used && e.key !== "init" ? " is-pick" : ""}`,
						x: d,
						y: 30,
						textAnchor: "middle",
						onClick: a && e.used && e.key !== "init" ? () => a(e.key) : void 0,
						children: [
							s.n,
							" ",
							s.title,
							e.x2 - e.x1 > 230 && s.en !== s.title && /* @__PURE__ */ f("tspan", {
								className: "kt-phase-en",
								dx: 6,
								children: s.en
							})
						]
					}),
					/* @__PURE__ */ f("text", {
						className: "kt-phase-stages",
						x: d,
						y: 48,
						textAnchor: "middle",
						children: e.key === "init" ? "選擇流程 · 選擇團隊 · 建立儲存庫" : H([...new Set(o.flatMap((e) => e.stage.split(/\s*·\s*/)).filter(Boolean))].join(" · "), Math.max(6, (e.x2 - e.x1) / 13))
					}),
					!e.used && /* @__PURE__ */ f("text", {
						className: "kt-phase-note",
						x: d,
						y: t.rail.y / 2,
						textAnchor: "middle",
						children: e.key === "operation" ? "本輪未執行" : "本輪不需要"
					}),
					l >= 2 && /* @__PURE__ */ p("g", {
						className: "kt-par",
						transform: `translate(${d},${e.x2 - e.x1 > 300 ? 84 : 72})`,
						children: [
							/* @__PURE__ */ f("rect", {
								x: -52,
								y: -12,
								width: 104,
								height: 24,
								rx: 12
							}),
							/* @__PURE__ */ f(mr, { reducedMotion: r }),
							/* @__PURE__ */ p("text", {
								x: 6,
								y: 4.5,
								textAnchor: "middle",
								children: ["目前執行中 ", l]
							})
						]
					})
				]
			}, e.key);
		})
	});
}
function Sr({ run: e, lay: t, flash: n }) {
	let r = t.orch, { w: i, h: a } = We, o = e.status !== "done" && e.status !== "failed" && e.status !== "stopped";
	return /* @__PURE__ */ p("g", {
		className: `kt-orch${o ? " is-active" : ""}`,
		transform: `translate(${r.x},${r.y})`,
		"data-testid": "kt-orch",
		children: [
			/* @__PURE__ */ f("title", { children: `協調程式：初始化 AI-DLC（選擇流程與團隊、建立儲存庫），再依相依關係派工、合併、檢查與退回。協調程式依固定規則運作。程式碼： ${e.team.orchestrator}` }),
			/* @__PURE__ */ f("rect", {
				className: "kt-orch-body",
				x: -i / 2,
				y: -a / 2,
				width: i,
				height: a,
				rx: 18
			}),
			/* @__PURE__ */ f("text", {
				className: "kt-orch-title",
				y: -14,
				textAnchor: "middle",
				children: "協調程式"
			}),
			/* @__PURE__ */ f("text", {
				className: "kt-orch-cn",
				y: 6,
				textAnchor: "middle",
				children: "協調程式"
			}),
			/* @__PURE__ */ f("text", {
				className: "kt-orch-sub",
				y: 26,
				textAnchor: "middle",
				children: "0 初始化 · 選擇團隊、建立儲存庫"
			}),
			n && /* @__PURE__ */ f("rect", {
				className: `kt-node-flash is-${n.tone}`,
				x: -i / 2 - 5,
				y: -a / 2 - 5,
				width: i + 10,
				height: a + 10,
				rx: 22
			}, n.n)
		]
	});
}
function Cr({ run: e, lay: t }) {
	let n = e.roles.filter((e) => F.has(e.status) || e.status === "queued");
	return /* @__PURE__ */ f("g", {
		className: "kt-cmds",
		"aria-hidden": "true",
		children: n.map((e) => {
			let n = Je(t, e.key);
			return n ? /* @__PURE__ */ f("path", {
				className: `kt-cmd is-${e.status}`,
				d: Me(n)
			}, e.key) : null;
		})
	});
}
function wr({ run: e, lay: t }) {
	let n = t.orch, r = n.y + We.h / 2 + be.top, i = We.w + 12, a = new Map(e.roles.map((e) => [e.key, e])), o = new Map((e.roster ?? []).map((e) => [e.key, e])), s = xe(e.roles, e.roster), c = e.roles.filter((e) => e.status !== "skipped").length, l = be.title;
	return /* @__PURE__ */ p("g", {
		className: "kt-roster",
		transform: `translate(${n.x},${r})`,
		"data-testid": "kt-roster",
		children: [/* @__PURE__ */ f("text", {
			className: "kt-roster-title",
			y: 0,
			textAnchor: "middle",
			children: e.roster?.length ? `已選 ${e.roster.length} · ${c} 位成員參與本輪` : `團隊 · ${c} 位成員入選`
		}), s.map((e) => {
			let t = l;
			l += be.group;
			let n = e.keys.map((e) => {
				let t = a.get(e), n = l;
				if (l += be.row, !t || t.status === "skipped") {
					let r = t?.title ?? o.get(e)?.title ?? e;
					return /* @__PURE__ */ p("g", {
						className: "kt-roster-item is-bench",
						transform: `translate(0,${n})`,
						"data-state": "bench",
						children: [
							/* @__PURE__ */ f("title", { children: `${r}: ${t?.status === "skipped" && t.summary ? `${t.summary}, ` : "此需求不需要這個職務， "}所以未納入流程` }),
							/* @__PURE__ */ f("rect", {
								x: -i / 2 + 8,
								y: -7.5,
								width: i - 8,
								height: 15,
								rx: 7.5
							}),
							/* @__PURE__ */ f("circle", {
								cx: -i / 2 + 18,
								cy: .5,
								r: 3.5
							}),
							/* @__PURE__ */ f("text", {
								x: -i / 2 + 28,
								y: 4.5,
								children: H(r, 8)
							})
						]
					}, e);
				}
				let r = F.has(t.status) || t.status === "queued" ? "busy" : t.status === "waiting" ? "team" : "used";
				return /* @__PURE__ */ p("g", {
					className: `kt-roster-item is-team${r === "team" ? "" : " is-used"}${r === "busy" ? " is-busy" : ""}`,
					transform: `translate(0,${n})`,
					"data-state": r,
					children: [
						/* @__PURE__ */ f("title", { children: `${t.title}: ${t.doing || t.mission}` }),
						/* @__PURE__ */ f("rect", {
							x: -i / 2 + 8,
							y: -7.5,
							width: i - 8,
							height: 15,
							rx: 7.5
						}),
						/* @__PURE__ */ f("circle", {
							cx: -i / 2 + 18,
							cy: .5,
							r: 3.5
						}),
						/* @__PURE__ */ f("text", {
							x: -i / 2 + 28,
							y: 4.5,
							children: H(t.title, 8)
						})
					]
				}, t.key);
			});
			return l += be.gap, /* @__PURE__ */ p("g", { children: [/* @__PURE__ */ p("text", {
				className: "kt-roster-group",
				x: -i / 2,
				y: t + 4,
				children: [
					pe(e.key),
					" 位專家",
					e.keys.length > 1 ? ` ×${e.keys.length}` : ""
				]
			}), n] }, e.key);
		})]
	});
}
function Tr({ run: e, lay: t, head: n, byKey: r, focus: i, flash: a }) {
	let { x1: o, x2: s, y: c } = t.rail, l = /* @__PURE__ */ new Map();
	for (let t of e.merges) {
		let e = l.get(t.role);
		l.set(t.role, {
			status: t.status,
			sha: t.sha,
			count: (e?.count ?? 0) + 1,
			note: t.note
		});
	}
	let u = e.merges.some((e) => e.status === "merged");
	return /* @__PURE__ */ p("g", {
		className: "kt-rail",
		"data-testid": "kt-rail",
		children: [
			/* @__PURE__ */ f("line", {
				className: "kt-rail-base",
				x1: o,
				y1: c,
				x2: s,
				y2: c
			}),
			u && /* @__PURE__ */ f("line", {
				className: "kt-rail-fill",
				x1: o,
				y1: c,
				x2: n,
				y2: c
			}),
			/* @__PURE__ */ p("text", {
				className: "kt-rail-label",
				x: o,
				y: c - 18,
				children: ["執行分支 ", /* @__PURE__ */ f("tspan", {
					className: "kt-mono",
					children: e.branch
				})]
			}),
			/* @__PURE__ */ p("text", {
				className: "kt-rail-sub",
				x: o,
				y: c + 24,
				children: ["基底 ", /* @__PURE__ */ f("tspan", {
					className: "kt-mono",
					children: e.base
				})]
			}),
			[...l.entries()].map(([e, n]) => {
				let a = t.mergeX.get(e), o = r.get(e);
				if (a === void 0 || !o) return null;
				let s = `${o.title}: ${n.status === "conflict" ? `合併衝突${n.note ? ` (${n.note})` : ""}` : `已合併 ${n.sha}`}${n.count > 1 ? `，已合併 ${n.count} 次` : ""}`;
				return /* @__PURE__ */ p("g", {
					className: `kt-rail-dot is-${n.status}${i && i !== e ? " is-dim" : ""}`,
					transform: `translate(${a},${c})`,
					children: [
						/* @__PURE__ */ f("title", { children: s }),
						/* @__PURE__ */ f("circle", { r: 10 }),
						n.status === "conflict" ? /* @__PURE__ */ f("text", {
							y: .5,
							textAnchor: "middle",
							dominantBaseline: "central",
							children: "✕"
						}) : /* @__PURE__ */ f(At, {
							role: o.icon || o.key,
							cx: 0,
							cy: 0,
							size: 13
						})
					]
				}, e);
			}),
			a && /* @__PURE__ */ f("circle", {
				className: `kt-rail-flash is-${a.tone}`,
				cx: n,
				cy: c,
				r: 14
			}, a.n)
		]
	});
}
function Er({ run: e, lay: t, flash: n }) {
	let r = t.station, { passed: i, failed: a, total: o } = e.tests, s = r.r - 5, c = 2 * Math.PI * s, l = o ? i / o * c : 0, u = o ? a / o * c : 0;
	return /* @__PURE__ */ p("g", {
		className: `kt-station is-${o ? a ? "fail" : "pass" : "none"}`,
		transform: `translate(${r.x},${r.y})`,
		"data-testid": "kt-station",
		role: "img",
		"aria-label": o ? `測試 ${i}/${o}` : "尚未執行測試",
		children: [
			/* @__PURE__ */ f("circle", {
				className: "kt-station-bg",
				r: r.r
			}),
			/* @__PURE__ */ f("circle", {
				className: "kt-station-track",
				r: s
			}),
			l > 0 && /* @__PURE__ */ f("circle", {
				className: "kt-station-pass",
				r: s,
				strokeDasharray: `${l} ${c}`,
				transform: "rotate(-90)"
			}),
			u > 0 && /* @__PURE__ */ f("circle", {
				className: "kt-station-fail",
				r: s,
				strokeDasharray: `${u} ${c}`,
				strokeDashoffset: -l,
				transform: "rotate(-90)"
			}),
			/* @__PURE__ */ f("text", {
				className: "kt-station-num",
				y: 1,
				textAnchor: "middle",
				dominantBaseline: "central",
				children: o ? `${i}/${o}` : "—"
			}),
			/* @__PURE__ */ f("text", {
				className: "kt-station-label",
				y: -r.r - 9,
				textAnchor: "middle",
				children: "🧪 測試"
			}),
			n && /* @__PURE__ */ f("circle", {
				className: `kt-station-flash is-${n.tone}`,
				r: r.r + 3
			}, n.n)
		]
	});
}
function Dr({ lane: e }) {
	let t = xt(), n = e.agent, r = !!n && (F.has(e.status) || e.status === "queued");
	return /* @__PURE__ */ f(d, { children: z(r && n ? n.elapsed_s + t : e.active_s) });
}
function Or({ lane: e }) {
	let t = bt(), n = e.agent?.last_activity;
	if (!n) return /* @__PURE__ */ f(d, { children: "停滯" });
	let r = Math.max(0, t - n);
	return /* @__PURE__ */ p(d, { children: ["沒有動作已達 ", r < 60 ? `${Math.round(r)} 秒` : `${Math.round(r / 60)} 分鐘`] });
}
function kr(e, t) {
	if (e.status === "merged" && e.gate === "pending") return `等待核准${e.gate_label ? `: ${e.gate_label}` : ""}`;
	switch (e.status) {
		case "skipped": return H(e.summary || "已略過：此專案不需要這個角色", 8.2);
		case "waiting": return e.awaiting_member ? "等待新增成員" : H(re(e, t), 8.2);
		case "queued": return "等待 Kiro Crew 啟動";
		case "running": return /* @__PURE__ */ p(d, { children: ["執行中 · ", /* @__PURE__ */ f(Dr, { lane: e })] });
		case "fixing": return /* @__PURE__ */ p(d, { children: ["修正中 · ", /* @__PURE__ */ f(Dr, { lane: e })] });
		case "stalled": return /* @__PURE__ */ f(Or, { lane: e });
		case "awaiting_approval": return "✋ 等待你核准";
		case "done": return e.writable.length ? "已完成 · 等待合併" : `已完成 · ${z(e.active_s)}`;
		case "merged": return e.deployed ? `已部署 · :${e.deployed.url.split(":").pop()?.replace(/\/$/, "")}` : `已合併 · ${z(e.active_s)}`;
		case "failed": return "✕ 失敗";
		default: return C(e).label;
	}
}
function Ar({ lane: e, lanes: t, box: n, focus: r, off: i = !1, flash: a, onRole: o, reducedMotion: s, quiet: c = !1, onHover: l }) {
	let u = C(e), d = I.has(e.status), m = !c && F.has(e.status) && e.agent?.last_tool ? e.agent.last_tool : null, h = [];
	e.attempt > 1 && h.push({
		text: `第 ${e.attempt} 輪`,
		tone: "fix"
	}), e.violations.length && h.push({
		text: `超出範圍 ${e.violations.length}`,
		tone: "bad"
	}), e.status === "queued" && h.push({
		text: "已排入佇列",
		tone: "queue"
	}), e.status === "stalled" && h.push({
		text: "⚠ 停滯",
		tone: "warn"
	}), e.gate === "pending" && h.push({
		text: "等待你核准",
		tone: "gate"
	}), e.awaiting_member && e.status === "waiting" && h.push({
		text: "缺少成員",
		tone: "warn"
	});
	let g = r === e.key, _ = `${e.stage ? `${e.stage} · ` : ""}${e.title}${e.doing ? ` (${e.doing})` : ""}: ${u.label}${e.attempt > 1 ? `，第 ${e.attempt} 輪` : ""}${e.violations.length ? `，修改範圍外的檔案： ${e.violations.join(", ")}` : ""}${e.status === "waiting" ? `, ${re(e, t)}` : ""}${m ? `，目前：${m}` : ""}`, v = (t) => {
		(t.key === "Enter" || t.key === " ") && (t.preventDefault(), o(e.key));
	}, y = 84;
	return /* @__PURE__ */ p("g", {
		className: `kt-node is-${e.status}${E(e) ? " is-final" : ""}${r ? g ? " is-focus" : " is-dim" : i ? " is-dim" : ""}`,
		transform: `translate(${n.x},${n.y})`,
		"data-role": e.key,
		"data-status": e.status,
		role: "button",
		tabIndex: 0,
		"aria-label": _,
		"aria-pressed": g,
		onClick: () => o(e.key),
		onKeyDown: v,
		onMouseEnter: () => l?.(!0),
		onMouseLeave: () => l?.(!1),
		children: [
			/* @__PURE__ */ f("title", { children: _ }),
			(d || e.status === "awaiting_approval") && /* @__PURE__ */ f(pr, {
				w: 184,
				h: 80,
				reducedMotion: s
			}),
			/* @__PURE__ */ f("rect", {
				className: "kt-node-body",
				x: -92,
				y: -40,
				width: 184,
				height: 80,
				rx: 16
			}),
			e.status === "stalled" && /* @__PURE__ */ f("rect", {
				className: "kt-node-hatch",
				x: -92,
				y: -40,
				width: 184,
				height: 80,
				rx: 16,
				fill: "url(#kt-hatch)"
			}),
			e.status === "queued" && /* @__PURE__ */ f("rect", {
				className: "kt-node-ants",
				x: -96,
				y: -44,
				width: 192,
				height: 88,
				rx: 19
			}),
			/* @__PURE__ */ f("circle", {
				className: "kt-node-avatar",
				cx: -59,
				cy: 0,
				r: 22.5
			}),
			d && /* @__PURE__ */ f("circle", {
				className: "kt-node-spin",
				cx: -59,
				cy: 0,
				r: 27
			}),
			/* @__PURE__ */ f(At, {
				role: e.icon || e.key,
				cx: -59,
				cy: 0,
				size: 24,
				className: "kt-node-emoji"
			}),
			/* @__PURE__ */ p("text", {
				className: `kt-node-title${e.title.length >= 5 ? " is-long" : ""}`,
				x: -26,
				y: -15,
				children: [H(e.title, 6.2), /* @__PURE__ */ f("tspan", {
					className: "kt-node-agent",
					dx: 5,
					children: "代理"
				})]
			}),
			e.doing && /* @__PURE__ */ f("text", {
				className: `kt-node-task${e.doing === e.assignment ? "" : " is-sent-back"}`,
				x: -26,
				y: 4,
				children: H(e.doing, 9.2)
			}),
			/* @__PURE__ */ f("text", {
				className: "kt-node-sub",
				x: -26,
				y: e.doing ? 23 : 16,
				children: kr(e, t)
			}),
			E(e) && /* @__PURE__ */ p("g", {
				className: "kt-node-check",
				transform: "translate(78,26)",
				children: [/* @__PURE__ */ f("circle", { r: 9 }), /* @__PURE__ */ f("path", { d: "M-4,0 L-1.2,3 L4.2,-3.2" })]
			}),
			h.map((e) => {
				let t = Math.max(34, e.text.length * 11 + 8);
				y -= t;
				let n = y;
				return y -= 4, /* @__PURE__ */ p("g", {
					className: `kt-node-badge is-${e.tone}`,
					transform: `translate(${n + t / 2},-40)`,
					children: [/* @__PURE__ */ f("rect", {
						x: -t / 2,
						y: -10,
						width: t,
						height: 20,
						rx: 10
					}), /* @__PURE__ */ f("text", {
						y: 4.5,
						textAnchor: "middle",
						children: e.text
					})]
				}, e.text);
			}),
			m && /* @__PURE__ */ p("text", {
				className: "kt-node-ticker",
				x: 0,
				y: 58,
				textAnchor: "middle",
				children: ["▸ ", H(m, 25)]
			}),
			a && /* @__PURE__ */ f("rect", {
				className: `kt-node-flash is-${a.tone}`,
				x: -97,
				y: -45,
				width: 194,
				height: 90,
				rx: 20
			}, a.n),
			/* @__PURE__ */ f("rect", {
				className: "kt-node-focus",
				x: -97,
				y: -45,
				width: 194,
				height: 90,
				rx: 20
			})
		]
	});
}
function jr({ lane: e, box: t, onRetry: n }) {
	let r = () => n(e.key);
	return /* @__PURE__ */ p("g", {
		className: "kt-node-retry",
		transform: `translate(${t.x + 92 - 34},${t.y + 40 + 14})`,
		role: "button",
		tabIndex: 0,
		"aria-label": `重試 ${e.title}`,
		onClick: r,
		onKeyDown: (e) => {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), r());
		},
		children: [
			/* @__PURE__ */ f("title", { children: `重試 ${e.title}：再試一輪` }),
			/* @__PURE__ */ f("rect", {
				x: -32,
				y: -12,
				width: 64,
				height: 24,
				rx: 12
			}),
			/* @__PURE__ */ f("text", {
				y: 4.5,
				textAnchor: "middle",
				children: "↻ 重試"
			})
		]
	});
}
function Mr({ lane: e, box: t, onGate: n }) {
	let r = e.gate_label || e.title;
	if (e.gate === "discussing") return /* @__PURE__ */ f("g", {
		className: "kt-gate",
		transform: `translate(${t.x},${t.y + 40 + 22})`,
		"data-testid": "kt-gate",
		children: /* @__PURE__ */ p("g", {
			className: "kt-gate-chip is-talking is-static",
			"aria-label": `${e.title} 正在回覆你的討論`,
			children: [/* @__PURE__ */ f("rect", {
				x: -56,
				y: -13,
				width: 112,
				height: 26,
				rx: 13
			}), /* @__PURE__ */ f("text", {
				y: 5,
				textAnchor: "middle",
				children: "討論中 · 回覆中"
			})]
		})
	});
	let i = (t, r, i, a) => {
		let o = () => n?.(e.key, t);
		return /* @__PURE__ */ p("g", {
			className: `kt-gate-chip is-${t}${n ? "" : " is-static"}`,
			transform: `translate(${i},0)`,
			role: n ? "button" : void 0,
			tabIndex: n ? 0 : void 0,
			"aria-label": n ? `${r}` : void 0,
			onClick: o,
			onKeyDown: (e) => {
				(e.key === "Enter" || e.key === " ") && (e.preventDefault(), o());
			},
			children: [/* @__PURE__ */ f("rect", {
				x: -a / 2,
				y: -13,
				width: a,
				height: 26,
				rx: 13
			}), /* @__PURE__ */ f("text", {
				y: 5,
				textAnchor: "middle",
				children: r
			})]
		});
	};
	return /* @__PURE__ */ f("g", {
		className: "kt-gate",
		transform: `translate(${t.x},${t.y + 40 + 22})`,
		"data-testid": "kt-gate",
		children: e.can_discuss ? /* @__PURE__ */ p(d, { children: [
			e.overrule ? i("approve", "仍要核准", -70, 132) : i("approve", `✓ 核准 ${r}`, -70, 132),
			i("discuss", "討論", 34, 64),
			i("revise", e.overrule ? "再做一輪" : "退回", e.overrule ? 118 : 108, e.overrule ? 96 : 76)
		] }) : /* @__PURE__ */ p(d, { children: [e.overrule ? i("approve", "仍要核准", -66, 132) : i("approve", `✓ 核准 ${r}`, -66, 132), i("revise", e.overrule ? "再做一輪" : "退回", e.overrule ? 62 : 50, e.overrule ? 96 : 84)] })
	});
}
var Nr = [
	{
		status: "running",
		text: "執行中"
	},
	{
		status: "fixing",
		text: "修正中"
	},
	{
		status: "queued",
		text: "已排入佇列"
	},
	{
		status: "stalled",
		text: "停滯"
	},
	{
		status: "awaiting_approval",
		text: "等待你核准"
	},
	{
		status: "done",
		text: "已完成 · 等待合併"
	},
	{
		status: "merged",
		text: "已合併"
	},
	{
		status: "failed",
		text: "失敗"
	},
	{
		status: "waiting",
		text: "等待前置工作"
	},
	{
		status: "skipped",
		text: "已略過"
	}
];
function Pr() {
	return /* @__PURE__ */ p("div", {
		className: "kt-legend",
		role: "note",
		"aria-label": "圖例",
		children: [
			Nr.map((e) => /* @__PURE__ */ p("span", {
				className: `kt-legend-item is-${e.status}`,
				children: [/* @__PURE__ */ f("i", { "aria-hidden": "true" }), e.text]
			}, e.status)),
			/* @__PURE__ */ f("span", {
				className: "kt-legend-sep",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ p("span", {
				className: "kt-legend-item is-p-handoff",
				children: [/* @__PURE__ */ f("b", { "aria-hidden": "true" }), "交接"]
			}),
			/* @__PURE__ */ p("span", {
				className: "kt-legend-item is-p-merge",
				children: [/* @__PURE__ */ f("b", { "aria-hidden": "true" }), "已合併至執行分支"]
			}),
			/* @__PURE__ */ p("span", {
				className: "kt-legend-item is-p-pass",
				children: [/* @__PURE__ */ f("b", { "aria-hidden": "true" }), "測試全部通過"]
			}),
			/* @__PURE__ */ p("span", {
				className: "kt-legend-item is-p-fail",
				children: [/* @__PURE__ */ f("b", { "aria-hidden": "true" }), "測試失敗／退回"]
			})
		]
	});
}
//#endregion
//#region src/board/Knowledge.tsx
function Fr(e) {
	let t = e.knowledge.source;
	if (!t) return "";
	if (t.present === null) return "讀取中…";
	if (!t.present) return `尚未連結，請將 ${t.path || "knowledge/larkspur"} 加入 Crew 側邊欄的 Knowledge base → Sources`;
	let n = t.status === "synced" ? "已同步" : t.files_total ? `建立索引中 ${t.files_done ?? 0}/${t.files_total}` : t.status || "建立索引中";
	return `${t.items ?? 0} 份文件 · ${n}`;
}
function Ir({ s: e }) {
	let t = e.rules.length ? `${e.rules[0]}${e.rules.length > 1 ? `–${e.rules[e.rules.length - 1].split("-")[1]}` : ""}` : "";
	return /* @__PURE__ */ p("li", {
		className: `kt-kb-chip is-${e.kind}`,
		title: `${e.owner ? `依據 ${e.owner}` : ""}${e.doc ? ` · ${e.doc} （在知識庫中）` : ""}; ${e.why}`,
		children: [/* @__PURE__ */ p("b", { children: [
			e.kind === "data" ? "資料" : "規範",
			": ",
			e.title
		] }), t && /* @__PURE__ */ f("span", {
			className: "kt-mono",
			children: t
		})]
	});
}
function Lr({ run: e, onRole: t }) {
	let n = bt(), r = e.knowledge.source;
	if (!r && e.standards.length === 0) return null;
	let i = new Map(e.roles.map((e) => [e.key, e])), a = [...e.knowledge.hits].reverse(), o = e.knowledge.hits.filter((e) => e.kind === "search").length, s = e.knowledge.hits.length - o;
	return /* @__PURE__ */ p("section", {
		className: "kt-kb",
		"aria-label": "知識庫與公司規範",
		"data-testid": "kt-kb",
		children: [/* @__PURE__ */ p("div", {
			className: "kt-kb-col",
			children: [/* @__PURE__ */ p("p", {
				className: "kt-kb-head",
				children: [/* @__PURE__ */ p("b", { children: [
					/* @__PURE__ */ f(X, {
						role: "book",
						size: 16
					}),
					" 知識庫",
					r ? ` "${r.name}"` : ""
				] }), /* @__PURE__ */ f("span", {
					className: `kt-dim${r && r.present === !1 ? " kt-warn" : ""}`,
					children: Fr(e)
				})]
			}), /* @__PURE__ */ f("ul", {
				className: "kt-kb-chips",
				"aria-label": "適用的公司規範與資料",
				children: e.standards.map((e) => /* @__PURE__ */ f(Ir, { s: e }, e.id))
			})]
		}), /* @__PURE__ */ p("div", {
			className: "kt-kb-col is-hits",
			children: [/* @__PURE__ */ p("p", {
				className: "kt-kb-head",
				children: [/* @__PURE__ */ f("b", { children: "代理查閱的內容" }), /* @__PURE__ */ p("span", {
					className: "kt-dim",
					children: [
						o,
						" 次知識庫搜尋 · ",
						s,
						" 次資料讀取"
					]
				})]
			}), a.length === 0 ? /* @__PURE__ */ f("p", {
				className: "kt-dim kt-kb-empty",
				children: "尚未查閱資料"
			}) : /* @__PURE__ */ f("ol", {
				className: "kt-kb-hits",
				children: a.slice(0, 8).map((e, r) => {
					let a = i.get(e.role);
					return /* @__PURE__ */ p("li", {
						className: `is-${e.kind}`,
						children: [
							/* @__PURE__ */ p("button", {
								type: "button",
								className: "kt-kb-who",
								onClick: () => t?.(e.role),
								children: [
									/* @__PURE__ */ f(X, {
										role: a?.icon || e.role,
										size: 13
									}),
									" ",
									a?.title ?? e.role
								]
							}),
							/* @__PURE__ */ f("span", {
								className: "kt-kb-what",
								children: e.kind === "search" ? `在知識庫中搜尋「${e.text}」` : `讀取資料 ${e.text}`
							}),
							/* @__PURE__ */ f("small", {
								className: "kt-dim",
								children: V(n - e.at)
							})
						]
					}, `${e.at}-${r}`);
				})
			})]
		})]
	});
}
//#endregion
//#region src/cto/metrics.ts
var Rr = {
	app: "New app",
	feat: "New feature",
	fix: "Fix"
}, zr = [
	"app",
	"feat",
	"fix"
], Br = {
	S: "Small",
	M: "Medium",
	L: "Large"
}, Vr = {
	app: "var(--s1)",
	feat: "var(--s2)",
	fix: "var(--s3)"
}, Q = (e) => Math.round(e).toLocaleString("en-US"), Hr = (e) => e == null ? "" : e >= 1e4 ? `$${(e / 1e3).toFixed(1)}k` : `$${Q(e)}`, Ur = (e) => e >= 1e7 ? `${(e / 1e6).toFixed(2)}M` : `${Q(e / 1e3)}k`, Wr = (e) => e >= 10 ? Math.round(e) : Math.round(e * 10) / 10, Gr = (e) => e.length ? e.reduce((e, t) => e + t, 0) / e.length : 0, Kr = (e) => e.slice(5), qr = (e) => e < 1 ? `${Math.max(1, Math.round(e * 60))} 分鐘` : `${e.toFixed(1)} 小時`;
function Jr(e, t) {
	let [n, r, i] = e.split("-").map(Number), a = new Date(n, r - 1, i - t);
	return `${a.getFullYear()}-${String(a.getMonth() + 1).padStart(2, "0")}-${String(a.getDate()).padStart(2, "0")}`;
}
function Yr(e) {
	let t = {};
	for (let n of [
		"S",
		"M",
		"L"
	]) t[n] = Gr(e.filter((e) => e.period === "base" && e.size === n).map((e) => e.cyc));
	return t;
}
var Xr = (e) => (t) => e < 0 || t.line === e;
function Zr(e, t, n) {
	let r = e.meta, i = e.items.filter(Xr(t)), a = i.filter((e) => e.period === "base"), o = i.filter((e) => e.period === "agent"), s = (e, t) => e.filter((e) => e.kind === t).length, c = (e) => Gr(o.filter((t) => t.size === e && !t.real).map((e) => e.cyc)), l = o.reduce((e, t) => e + r.eq[t.size], 0), u = o.reduce((e, t) => e + r.human[t.size], 0), d = r.peoplePerLine * (t < 0 ? r.lines.length : 1), f = d * r.seatUsdMonth * r.months * r.fx, p = u * r.dayRate + f, m = l ? p / l : 0, h = o.filter((e) => e.kind !== "fix");
	return {
		before: a,
		agent: o,
		seats: d,
		eq: l,
		human: u,
		sub: f,
		unit: m,
		built: h,
		adv: Gr(h.map((e) => Math.max(0, n[e.size] - e.cyc))),
		count: s,
		cycle: c,
		steady: Qr(a, o),
		ratio: a.length ? o.length / a.length : 0,
		save: l * r.dayRate - p,
		real: o.filter((e) => e.real).length
	};
}
function Qr(e, t) {
	let n = (e) => e.filter((e) => e.kind !== "fix" && !e.real), r = (e) => e.reduce((e, t) => e + (t.defects?.length ?? 0), 0), i = (e) => e.length ? r(e) / e.length * 100 : 0, a = n(e), o = n(t), s = t.filter((e) => e.real), c = {
		checks: 0,
		review: 0,
		person: 0
	};
	for (let e of s) c.checks += e.caught?.checks ?? 0, c.review += e.caught?.review ?? 0, c.person += e.caught?.person ?? 0;
	let l = s.flatMap((e) => (e.risks ?? []).map((t) => ({
		...t,
		item: e
	}))).sort((e, t) => (t.amount ?? 0) - (e.amount ?? 0));
	return {
		before: i(a),
		now: i(o),
		defectsBefore: r(a),
		defectsNow: r(o),
		watchedBefore: a.length,
		watchedNow: o.length,
		caught: c,
		caughtAll: c.checks + c.review + c.person,
		reals: s.length,
		risks: l,
		kept: l.reduce((e, t) => e + (t.amount ?? 0), 0)
	};
}
function $r(e, t) {
	let n = e.filter(Xr(t)), r = n.filter((e) => e.period === "base").length;
	return r ? n.filter((e) => e.period === "agent").length / r : 0;
}
function ei(e, t, n) {
	let r = (/* @__PURE__ */ new Date(`${t.weeks[0]}T00:00:00`)).getTime(), i = t.weeks.map((e) => ({
		start: e,
		app: 0,
		feat: 0,
		fix: 0,
		total: 0
	}));
	for (let t of e.filter(Xr(n))) {
		let e = Math.floor(((/* @__PURE__ */ new Date(`${t.ship}T00:00:00`)).getTime() - r) / 864e5 / 7);
		e >= 0 && e < i.length && (i[e][t.kind] += 1, i[e].total += 1);
	}
	return i;
}
function ti(e, t, n, r, i, a = {}) {
	let o = a.week, s = o ? Jr(o, -7) : "", c = e.filter((e) => (o ? e.ship >= o && e.ship < s : e.period === "agent") && Xr(t)(e));
	a.size && (c = c.filter((e) => e.size === a.size)), a.defects && (c = c.filter((e) => (e.defects?.length ?? 0) > 0)), n !== "all" && (c = c.filter((e) => e.kind === n)), r && (c = c.filter((e) => e.real));
	let l = (e) => e.real && i.has(e.real) ? 0 : e.real ? 1 : 2;
	return [...c].sort((e, t) => l(e) - l(t) || (e.ship < t.ship ? 1 : e.ship > t.ship ? -1 : 0));
}
function ni(e, t, n) {
	let r = (e) => /[",\n]/.test(String(e)) ? `"${String(e).replace(/"/g, "\"\"")}"` : String(e), i = [
		"Delivery",
		"Business line",
		"Type",
		"Size",
		"Issue",
		"Raised by",
		"Issue created",
		"Release date",
		"Cycle (days)",
		"Average cycle before (same size, days)",
		"Signed by",
		"PR",
		"Post-release defects",
		"Fixed Issue",
		"Source",
		"Run id"
	], a = e.map((e) => [
		e.t,
		M(t.lines[e.line]),
		Rr[e.kind],
		Br[e.size],
		e.issue ?? "",
		M(e.reporter ?? ""),
		e.created ?? "",
		e.ship,
		(e.mins == null ? e.cyc : e.mins / 1440).toFixed(2),
		n[e.size].toFixed(1),
		e.signer,
		e.pr ? `#${e.pr}` : "",
		(e.defects ?? []).join(" "),
		e.origin ?? "",
		e.real ? "Measured" : "Simulated",
		e.real ?? ""
	].map(r).join(","));
	return "﻿" + [i.join(","), ...a].join("\r\n");
}
//#endregion
//#region src/cto/vocab.ts
var ri = {
	Backlog: "待處理",
	"New app": "新應用程式",
	"New feature": "新功能",
	Fix: "修正",
	Small: "小型",
	Medium: "中型",
	Large: "大型",
	Ideation: "構想",
	Inception: "啟動",
	Construction: "建置",
	Operation: "營運",
	Delivered: "已交付",
	Scope: "範圍",
	Requirements: "需求",
	Plan: "計畫",
	"Build start": "開始建置",
	Release: "發佈",
	Lessons: "經驗回顧",
	Security: "安全",
	"Sign-off": "簽核",
	Approved: "已核准",
	"Sent back": "已退回",
	Signed: "已簽核",
	"Awaiting approval": "等待核准",
	"Agent working": "代理執行中",
	"Set up repository": "建立儲存庫",
	Rework: "重做",
	"Deployed locally": "已部署至本機",
	"No further comment": "無其他意見",
	"One more round": "再做一輪"
};
function $(e) {
	if (!e) return "";
	if (Object.hasOwn(ri, e)) return ri[e];
	let [t, n] = e.split(" · ", 2);
	if (t === "Awaiting approval" && n) return `等待核准 · ${$(n)}`;
	if (e.endsWith(": awaiting approval")) return `${$(e.slice(0, -19))}：等待核准`;
	if (e.endsWith(" gate")) return `${$(e.slice(0, -5))}關卡`;
	for (let t of ["Approved", "Sent back"]) if (e.startsWith(`${t} `)) return `${ri[t]} ${$(e.slice(t.length + 1))}`;
	return e;
}
var ii = $, ai = $, oi = "agent-rd-team:signer";
function si(e) {
	let t = e.pr;
	return t ? t.state === "open" ? "等待合併：簽核後併入 main" : t.state === "merged" ? `已併入 main（${t.sha}）` : e.imported ? "已簽核。此輪執行從其他電腦匯入，這裡沒有程式碼儲存庫，因此未在這裡合併。" : "已簽核。執行期間 main 有新提交，因此無法直接合併。" : "";
}
var ci = new RegExp(String.raw`^\u4eba`);
function li({ run: e, onSign: t, onCto: n, onItem: r }) {
	let [i, a] = o(() => typeof localStorage < "u" && localStorage.getItem(oi) || ""), [s, c] = o(""), [l, u] = o(!1), [d, m] = o(""), h = e.tests, g = ie.map((e, t) => {
		let n = h.cases.filter((e) => ae(e.ac) === t);
		return {
			...e,
			total: n.length,
			passed: n.filter((e) => e.status === "pass").length
		};
	}).filter((e) => e.total > 0), _ = e.overruled, v = e.roles.filter((t) => t.gate_label && e.gate_notes[t.key] && t.key !== _?.role), y = e.events.filter((e) => e.kind === "bounce" && e.from === "person"), b = (t) => Math.max(-1, ...e.events.filter((e) => e.kind === "approved" && e.role === t).map((e) => e.seq)), x = [...y.map((e) => ({
		seq: e.seq,
		key: `b${e.seq}`,
		back: !0,
		text: e.text.replace(ci, "")
	})), ...v.map((t) => ({
		seq: b(t.key),
		key: t.key,
		back: !1,
		text: `Approved ${t.gate_label}: ${e.gate_notes[t.key]}`
	}))].sort((e, t) => (e.seq < 0 ? Infinity : e.seq) - (t.seq < 0 ? Infinity : t.seq)), S = e.roles.find((e) => e.writable.length === 0), C = e.roles.find((e) => e.deployed)?.deployed ?? null, w = e.roles.reduce((e, t) => e + t.commits.length, 0), T = e.roles.filter((e) => e.status !== "skipped"), E = h.total > 0 && h.failed === 0;
	return /* @__PURE__ */ p("section", {
		id: "kt-signoff",
		className: `kt-sign${e.signoff ? " is-signed" : ""}`,
		"aria-label": "簽核單",
		"data-testid": "kt-sign",
		children: [
			/* @__PURE__ */ p("header", {
				className: "kt-sign-head",
				children: [/* @__PURE__ */ f("h2", { children: "簽核單" }), /* @__PURE__ */ f("p", {
					className: "kt-dim",
					children: "發佈前由負責人確認"
				})]
			}),
			/* @__PURE__ */ p("dl", {
				className: "kt-sign-grid",
				children: [
					/* @__PURE__ */ p("div", { children: [/* @__PURE__ */ f("dt", { children: "需求" }), /* @__PURE__ */ f("dd", { children: e.requirement || e.title })] }),
					e.issue && /* @__PURE__ */ p("div", { children: [/* @__PURE__ */ f("dt", { children: "Issue · PR" }), /* @__PURE__ */ p("dd", {
						"data-testid": "kt-sign-pr",
						children: [
							"Issue ",
							e.issue.id,
							" (",
							A(e.issue.kind),
							" · 提出者 ",
							N(e.issue.reporter),
							")",
							e.pr ? ` → PR #${e.pr.number}: ${e.pr.head} → ${e.pr.base} · ${si(e)}` : ""
						]
					})] }),
					/* @__PURE__ */ p("div", { children: [/* @__PURE__ */ f("dt", { children: "人工決策" }), /* @__PURE__ */ f("dd", { children: v.length || y.length || _ ? /* @__PURE__ */ p("ul", { children: [x.map((e) => /* @__PURE__ */ f("li", {
						className: e.back ? "kt-sign-back" : void 0,
						children: e.text
					}, e.key)), _ && /* @__PURE__ */ p("li", {
						className: "kt-sign-back",
						"data-testid": "kt-sign-overruled",
						children: [
							"推翻審查結論並核准 ",
							e.roles.find((e) => e.key === _.role)?.gate_label || _.role,
							": ",
							_.note
						]
					})] }) : "（審核時未留下意見）" })] }),
					(e.risks ?? []).length > 0 && /* @__PURE__ */ p("div", { children: [/* @__PURE__ */ f("dt", { children: "攔下的風險" }), /* @__PURE__ */ f("dd", {
						"data-testid": "kt-sign-risks",
						children: /* @__PURE__ */ f("ul", { children: (e.risks ?? []).map((e, t) => /* @__PURE__ */ p("li", {
							className: "kt-sign-back",
							children: [
								e.what,
								e.amount == null ? "" : ` ${Hr(e.amount)}`,
								" （退回「 ",
								$(e.gate),
								" 」時記錄）"
							]
						}, t)) })
					})] }),
					/* @__PURE__ */ p("div", { children: [/* @__PURE__ */ f("dt", { children: "自動檢查" }), /* @__PURE__ */ p("dd", { children: [/* @__PURE__ */ p("b", {
						className: E ? "kt-ok" : "kt-bad",
						children: [
							h.passed,
							"/",
							h.total,
							" 項通過"
						]
					}), /* @__PURE__ */ f("ul", {
						className: "kt-sign-groups",
						children: g.map((e) => /* @__PURE__ */ p("li", {
							className: e.passed === e.total ? "is-ok" : "is-bad",
							children: [
								e.label,
								" ",
								e.passed,
								"/",
								e.total
							]
						}, e.prefix))
					})] })] }),
					/* @__PURE__ */ p("div", { children: [/* @__PURE__ */ f("dt", { children: "獨立審查" }), /* @__PURE__ */ f("dd", { children: S ? `${S.title} （使用獨立工作階段，只讀取變更）： ${S.summary || "尚無結論"}${_?.role === S.key ? " （此結論已由人員推翻）" : ""}` : "此團隊沒有獨立審查" })] }),
					/* @__PURE__ */ p("div", { children: [/* @__PURE__ */ f("dt", { children: "部署" }), /* @__PURE__ */ f("dd", { children: C ? /* @__PURE__ */ f("a", {
						href: C.url,
						target: "_blank",
						rel: "noreferrer",
						children: C.url
					}) : "尚未部署" })] }),
					/* @__PURE__ */ p("div", { children: [/* @__PURE__ */ f("dt", { children: "代理的工作" }), /* @__PURE__ */ p("dd", { children: [
						T.length,
						" 位成員 · ",
						w,
						" 次提交 · 工時 ",
						B(e.wall_s),
						" · ",
						ee(e.credits),
						" 點數"
					] })] })
				]
			}),
			e.signoff ? /* @__PURE__ */ p("p", {
				className: "kt-sign-done",
				role: "status",
				children: [
					/* @__PURE__ */ f(X, {
						role: "sign",
						size: 16
					}),
					" ",
					/* @__PURE__ */ f("b", { children: e.signoff.by }),
					" 簽核於 ",
					(/* @__PURE__ */ new Date(e.signoff.at * 1e3)).toLocaleString("en-US", { hour12: !1 }),
					e.signoff.note ? `: ${e.signoff.note}` : "",
					" （簽核時的檢查 ",
					e.signoff.tests,
					")",
					n && /* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn is-primary kt-sign-cto",
						onClick: n,
						title: "已簽核的交付會納入 CTO 檢視的交付清單、三張卡片與每週發佈統計。",
						children: "已納入 CTO 檢視 ↗"
					}),
					r && /* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn kt-sign-cto",
						onClick: r,
						title: "查看這次交付的週期、時間分配、成本、品質和價值流。",
						children: "交付詳情 ↗"
					})
				]
			}) : e.sign_block ? /* @__PURE__ */ f("p", {
				className: "kt-sign-blocked",
				role: "status",
				"data-testid": "kt-sign-blocked",
				children: e.sign_block
			}) : t ? /* @__PURE__ */ p("form", {
				className: "kt-sign-form",
				onSubmit: async (e) => {
					if (e.preventDefault(), t && i.trim() && !l) {
						u(!0), m("");
						try {
							localStorage.setItem(oi, i.trim()), await t(i.trim(), s.trim());
						} catch (e) {
							m(e instanceof Error ? e.message : String(e));
						} finally {
							u(!1);
						}
					}
				},
				children: [
					/* @__PURE__ */ f("input", {
						"aria-label": "簽核人",
						placeholder: "簽核人",
						value: i,
						onChange: (e) => a(e.target.value)
					}),
					/* @__PURE__ */ f("input", {
						"aria-label": "備註",
						placeholder: "備註（選填），例如：已在預備環境確認",
						value: s,
						onChange: (e) => c(e.target.value)
					}),
					/* @__PURE__ */ f("button", {
						type: "submit",
						className: "kt-btn is-primary",
						disabled: l || !i.trim(),
						children: l ? "簽核中…" : E ? "簽核" : `${h.failed} 項檢查尚未通過，仍要簽核`
					}),
					d && /* @__PURE__ */ f("span", {
						className: "kt-error",
						children: d
					})
				]
			}) : null
		]
	});
}
//#endregion
//#region src/board/timeline.ts
var ui = new RegExp(String.raw`\u7b2c \d+ \u8f6e\uff1a|, round \d+: `);
function di(e, t) {
	let n = e.started_at, r = t.length ? Math.max(...t.map((e) => e.at)) : n;
	return {
		start: n,
		end: Math.max(e.ended_at ?? r, r, n + 1)
	};
}
var fi = (e) => {
	let t = /[：:]/.exec(e);
	return t ? e.slice(t.index + 1).trim() : "";
};
function pi(e, t, n) {
	let r = di(e, t);
	if (n >= r.end) return {
		...e,
		events: e.events
	};
	let i = t.filter((e) => e.at <= n).sort((e, t) => e.seq - t.seq), a = new Map(e.roles.map((e) => [e.key, e])), o = /* @__PURE__ */ new Map(), s = new Set(t.filter((e) => e.kind === "skipped" && e.role).map((e) => e.role));
	for (let t of e.roles) o.set(t.key, {
		status: t.status === "skipped" && !s.has(t.key) ? "skipped" : "waiting",
		attempts: 0,
		doing: t.assignment,
		summary: null,
		spans: [],
		gate: null,
		deployed: null,
		lastTool: "",
		lastAt: null
	});
	let c = (e, t) => {
		let n = e.spans[e.spans.length - 1];
		n && n.b === null && (n.b = t);
	}, l = null, u = [];
	for (let e of i) {
		let t = e.role ? o.get(e.role) : void 0;
		switch (e.kind) {
			case "spawned":
				t && (t.attempts += 1, t.status = t.attempts > 1 && a.get(e.role)?.writable.length ? "fixing" : "running", t.spans.push({
					a: e.at,
					b: null
				}), t.doing = (ui.test(e.text) ? fi(e.text) : "") || a.get(e.role)?.assignment || "");
				break;
			case "tool":
				t && (t.lastTool = fi(e.text) || e.text, t.lastAt = e.at);
				break;
			case "done":
				t && (c(t, e.at), t.status = "done", t.summary = fi(e.text) || t.summary);
				break;
			case "review":
				t && (c(t, e.at), t.status = "done", t.summary = fi(e.text) || t.summary);
				break;
			case "merged":
				t && (c(t, e.at), t.status = "merged");
				break;
			case "failed":
				t && (c(t, e.at), t.status = "failed");
				break;
			case "skipped":
				t && (t.status = "skipped", t.summary = a.get(e.role)?.summary ?? null);
				break;
			case "gate":
				t && (t.gate = "pending");
				break;
			case "talk":
				t && e.from === "person" && (t.gate = "discussing");
				break;
			case "approved":
				t && (t.gate = "approved");
				break;
			case "bounce": {
				let t = e.to ? o.get(e.to) : void 0;
				e.from === "person" && t ? (t.gate = null, a.get(e.to)?.writable.length || (t.status = "waiting")) : t && t.status !== "waiting" && (t.status = "fixing");
				break;
			}
			case "deployed":
				t && (t.deployed = {
					url: String(e.data?.url ?? ""),
					at: e.at
				});
				break;
			case "tests": {
				l = e;
				let t = e.data;
				t && typeof t.passed == "number" && typeof t.total == "number" && u.push({
					at: e.at,
					passed: t.passed,
					failed: t.total - t.passed
				});
				break;
			}
		}
	}
	let d = e.roles.map((e) => {
		let t = o.get(e.key), r = t.spans.reduce((e, t) => e + Math.max(0, (t.b ?? n) - t.a), 0), i = t.spans[t.spans.length - 1], a = t.status === "running" || t.status === "fixing", s = a && i ? {
			id: `replay-${e.key}`,
			turns: 0,
			tool_count: 0,
			last_tool: t.lastTool,
			last_activity: t.lastAt ?? i.a,
			started: i.a,
			elapsed_s: Math.max(0, n - i.a),
			queued_reason: null,
			error: null,
			recent_tools: [],
			text_tail: null,
			credits: null
		} : null, c = t.status === "merged" || t.status === "done", l = t.attempts >= e.attempt && !a && t.status !== "waiting";
		return {
			...e,
			status: t.status,
			attempt: Math.max(1, t.attempts),
			agent: s,
			doing: t.doing,
			summary: c || t.status === "failed" || t.status === "skipped" ? t.summary ?? e.summary : null,
			active_s: Math.round(r * 10) / 10,
			started_at: t.spans[0]?.a ?? null,
			done_at: c ? t.spans[t.spans.length - 1]?.b ?? null : null,
			gate: e.gate_label ? t.gate : e.gate,
			deployed: t.deployed,
			credits: l ? e.credits : null,
			files: t.status === "merged" ? e.files : [],
			lines: t.status === "merged" ? e.lines : {
				added: 0,
				removed: 0
			},
			commits: e.commits.filter((e) => e.at <= n),
			kinds: e.kinds.slice(0, Math.max(1, t.attempts))
		};
	}), f = /* @__PURE__ */ new Map(), p = l, m = p?.data ?? null;
	for (let [e, t] of m?.cases ?? []) f.set(e, t);
	let h = e.tests.cases.filter((e) => f.has(e.id)).map((e) => ({
		...e,
		status: f.get(e.id),
		message: f.get(e.id) === "fail" ? e.message : null
	})), g = m?.passed ?? h.filter((e) => e.status === "pass").length, _ = m?.total ?? h.length, v = {
		...e.tests,
		at: p?.at ?? null,
		cases: h,
		passed: g,
		failed: _ - g,
		total: _,
		history: u
	}, y = d.some((e) => e.gate === "pending"), b = d.some((e) => e.writable.length === 0 && (e.status === "running" || e.status === "fixing")), x = y ? "gating" : b ? "reviewing" : "running", S = d.filter((e) => e.credits !== null);
	return {
		...e,
		status: x,
		ended_at: null,
		wall_s: Math.round(Math.max(0, n - r.start) * 10) / 10,
		serial_s: d.reduce((e, t) => e + t.active_s, 0),
		credits: S.length ? S.reduce((e, t) => e + (t.credits ?? 0), 0) : null,
		roles: d,
		tests: v,
		merges: e.merges.filter((e) => e.at <= n),
		events: i.slice(-200),
		gate_notes: Object.fromEntries(Object.entries(e.gate_notes).filter(([e]) => d.find((t) => t.key === e)?.gate === "approved")),
		signoff: null,
		knowledge: {
			...e.knowledge,
			hits: e.knowledge.hits.filter((e) => e.at <= n)
		}
	};
}
//#endregion
//#region src/board/Replay.tsx
var mi = [
	10,
	30,
	60,
	120
];
function hi(e) {
	return mi.find((t) => e / t <= 90) ?? mi[mi.length - 1];
}
var gi = {
	id: null,
	events: null,
	t: 0,
	speed: mi[1],
	playing: !1,
	loading: !1,
	error: ""
};
function _i(e, n, s) {
	let [c, l] = o(gi), u = a(null), d = a(!1), f = !!(n && c.id === n.id && c.events), p = i(() => f && n && c.events ? di(n, c.events) : null, [
		f,
		n,
		c.events
	]);
	r(() => {
		c.id && n && n.id !== c.id && l(gi);
	}, [n, c.id]);
	let m = t(() => {
		if (!n) return;
		let t = n.id;
		l({
			...gi,
			id: t,
			loading: !0
		}), e.get(v.events(t)).then((e) => {
			let r = Array.isArray(e?.events) ? e.events : [], i = di(n, r);
			u.current = null, l({
				...gi,
				id: t,
				events: r,
				t: i.start,
				speed: hi(i.end - i.start),
				playing: !0
			});
		}).catch((e) => l({
			...gi,
			error: `無法開啟重播： ${Z(e)}`
		}));
	}, [e, n]), h = t(() => {
		u.current = null, l(gi);
	}, []), g = t(() => {
		l((e) => p ? e.t >= p.end ? (d.current = !0, u.current = null, {
			...e,
			t: p.start,
			playing: !0
		}) : {
			...e,
			playing: !e.playing
		} : e);
	}, [p]), _ = t((e) => {
		d.current = !0, l((t) => ({
			...t,
			t: e
		}));
	}, []), y = t((e) => l((t) => ({
		...t,
		speed: e
	})), []), b = t(() => l((e) => ({
		...e,
		playing: !1
	})), []);
	r(() => {
		if (!f || !c.playing || !p) return;
		let e = setInterval(() => {
			l((e) => {
				let t = Math.min(p.end, e.t + e.speed * 250 / 1e3);
				return {
					...e,
					t,
					playing: t < p.end
				};
			});
		}, 250);
		return () => clearInterval(e);
	}, [
		f,
		c.playing,
		p
	]);
	let x = i(() => f && n && c.events ? pi(n, c.events, c.t) : null, [
		f,
		n,
		c.events,
		c.t
	]);
	r(() => {
		if (!x) return;
		let e = ct(u.current, x, {
			at: c.t,
			resync: d.current,
			lateS: Math.max(30, c.speed * 250 * 2 / 1e3)
		});
		d.current = !1, u.current = x, s(e);
	}, [x]);
	let S = i(() => x ? {
		at: Math.min(c.t, p?.end ?? c.t),
		receivedAt: Infinity
	} : null, [
		x,
		c.t,
		p
	]);
	return {
		id: c.id,
		loading: c.loading,
		error: c.error,
		run: x,
		clock: S,
		span: p,
		t: c.t,
		speed: c.speed,
		playing: c.playing,
		start: m,
		exit: h,
		toggle: g,
		pause: b,
		seek: _,
		setSpeed: y
	};
}
function vi({ rp: e, projection: t }) {
	if (e.loading) return /* @__PURE__ */ f("div", {
		className: "kt-replay",
		role: "status",
		children: "正在讀取這次執行的記錄…"
	});
	if (e.error) return /* @__PURE__ */ f("div", {
		className: "kt-banner is-error",
		role: "alert",
		children: e.error
	});
	if (!e.run || !e.span) return null;
	let { start: n, end: r } = e.span, i = e.t >= r;
	return /* @__PURE__ */ p("div", {
		className: "kt-replay",
		role: "group",
		"aria-label": "重播",
		children: [
			/* @__PURE__ */ f("span", {
				className: "kt-pill tone-info",
				children: "重播"
			}),
			/* @__PURE__ */ f("button", {
				type: "button",
				className: "kt-btn kt-btn-icon",
				onClick: e.toggle,
				"aria-label": e.playing ? "暫停" : i ? "從頭播放" : "播放",
				title: e.playing ? "暫停" : i ? "從頭播放" : "播放",
				children: e.playing ? "⏸" : i ? "↺" : "▶"
			}),
			/* @__PURE__ */ f("input", {
				type: "range",
				className: "kt-replay-scrub",
				"aria-label": "重播進度",
				min: n,
				max: r,
				step: 1,
				value: Math.min(r, e.t),
				onChange: (t) => e.seek(Number(t.target.value))
			}),
			/* @__PURE__ */ p("span", {
				className: "kt-mono kt-replay-time",
				children: [
					z(Math.round(e.t - n)),
					" / ",
					z(Math.round(r - n))
				]
			}),
			!t && /* @__PURE__ */ f("span", {
				className: "kt-replay-speeds",
				role: "radiogroup",
				"aria-label": "速度",
				children: mi.map((t) => /* @__PURE__ */ p("button", {
					type: "button",
					role: "radio",
					"aria-checked": e.speed === t,
					className: `kt-btn${e.speed === t ? " is-on" : ""}`,
					onClick: () => e.setSpeed(t),
					children: [t, "×"]
				}, t))
			}),
			/* @__PURE__ */ f("span", {
				className: "kt-dim kt-replay-note",
				children: i ? "播放完畢。下方是執行結束時的狀態。" : "重播執行記錄，不會呼叫代理。"
			}),
			/* @__PURE__ */ f("button", {
				type: "button",
				className: "kt-btn",
				onClick: e.exit,
				children: "退出重播"
			})
		]
	});
}
//#endregion
//#region src/nav.ts
var yi = /^r[0-9a-z]{4,12}$/, bi = /^[a-z][a-z0-9-]{0,23}$/, xi = /^(?:LK|LO|TY)-\d{4}$/, Si = /^\d{4}-\d{2}-\d{2}$/, Ci = [
	"ideation",
	"inception",
	"construction",
	"review",
	"operation"
], wi = [
	"signoff",
	"tests",
	"cost",
	"lanes"
], Ti = [
	"more",
	"fast",
	"cheap",
	"steady",
	"weekly",
	"flow",
	"ledger"
], Ei = (e) => {
	let t = Number(e ?? "x");
	return e !== null && e !== "" && Number.isFinite(t) && t >= 0 ? Math.round(t) : void 0;
};
function Di(e) {
	let t = new URLSearchParams(e), n = t.get("run") ?? "";
	if (t.get("view") === "item") {
		let e = Ei(t.get("at")), r = t.get("from"), i = {
			...e === void 0 ? {} : { at: e },
			...r === "cto" || r === "board" ? { from: r } : {}
		};
		if (yi.test(n)) return {
			kind: "item",
			run: n,
			...i
		};
		let a = t.get("issue") ?? "";
		return xi.test(a) ? {
			kind: "item",
			issue: a,
			...i
		} : { kind: "cto" };
	}
	if (t.get("view") !== "board") {
		let e = {
			kind: "cto",
			...Oi(t)
		}, n = t.get("hl") ?? "";
		(yi.test(n) || xi.test(n)) && (e.hl = n);
		let r = t.get("at") ?? "";
		return Ti.includes(r) && (e.at = r), e;
	}
	let r = { kind: "board" };
	if (yi.test(n) && (r.run = n), r.run) {
		for (let e of ["gate", "role"]) {
			let n = t.get(e) ?? "";
			bi.test(n) && (r[e] = n);
		}
		let e = t.get("phase") ?? "";
		Ci.includes(e) && (r.phase = e);
		let n = Ei(t.get("at"));
		n !== void 0 && (r.at = n);
		let i = Number(t.get("replay"));
		[
			10,
			30,
			60,
			120
		].includes(i) && (r.replay = i);
		let a = t.get("focus") ?? "";
		wi.includes(a) && (r.focus = a);
		let o = t.get("from");
		(o === "cto" || o === "item") && (r.from = o), t.get("pick") === "latest" && (r.pick = "latest");
	}
	return t.get("new") === "promo" && (r.new = "promo"), r;
}
function Oi(e) {
	let t = {}, n = Number(e.get("line") ?? "x");
	Number.isInteger(n) && n >= 0 && n < 20 && (t.line = n);
	let r = e.get("kind");
	(r === "app" || r === "feat" || r === "fix") && (t.type = r);
	let i = e.get("size");
	(i === "S" || i === "M" || i === "L") && (t.size = i);
	let a = e.get("week") ?? "";
	return Si.test(a) && (t.week = a), e.get("real") === "1" && (t.real = !0), e.get("defect") === "1" && (t.defects = !0), t;
}
function ki(e) {
	let { line: t, type: n, size: r, week: i, real: a, defects: o } = e;
	return Object.fromEntries(Object.entries({
		line: t,
		type: n,
		size: r,
		week: i,
		real: a,
		defects: o
	}).filter(([, e]) => e !== void 0 && e !== !1));
}
function Ai(e) {
	let t = new URLSearchParams();
	if (e.kind === "cto") {
		let n = ki(e);
		n.line !== void 0 && t.set("line", String(n.line)), n.type && t.set("kind", n.type), n.size && t.set("size", n.size), n.week && t.set("week", n.week), n.real && t.set("real", "1"), n.defects && t.set("defect", "1"), e.hl && t.set("hl", e.hl), e.at && t.set("at", e.at);
	} else if (e.kind === "item") t.set("view", "item"), e.run ? t.set("run", e.run) : e.issue && t.set("issue", e.issue), e.at !== void 0 && t.set("at", String(e.at)), e.from && t.set("from", e.from);
	else {
		t.set("view", "board");
		for (let n of [
			"run",
			"phase",
			"gate",
			"role",
			"at",
			"replay",
			"focus",
			"from",
			"pick",
			"new"
		]) {
			let r = e[n];
			r !== void 0 && t.set(n, String(r));
		}
	}
	let n = t.toString();
	return n ? `?${n}` : "";
}
function ji(e) {
	return e.real ? { run: e.real } : { issue: e.issue };
}
//#endregion
//#region src/cto/charts.tsx
function Mi(e = 600) {
	let t = a(null), [n, i] = o(e);
	return r(() => {
		let e = t.current;
		if (!e) return;
		let n = () => e.clientWidth > 0 && i(e.clientWidth);
		if (n(), typeof ResizeObserver > "u") return;
		let r = new ResizeObserver(n);
		return r.observe(e), () => r.disconnect();
	}, []), [t, n];
}
function Ni({ tip: e, width: t }) {
	let n = a(null), [i, s] = o(0);
	return r(() => {
		if (!e || !n.current) return;
		let r = n.current.offsetWidth || 200;
		s(Math.min(Math.max(e.x - r / 2, 0), Math.max(0, t - r)));
	}, [e, t]), e ? /* @__PURE__ */ p("div", {
		ref: n,
		className: "cto-tip",
		role: "tooltip",
		style: {
			left: i,
			top: e.y
		},
		children: [e.when && /* @__PURE__ */ f("div", {
			className: "cto-when",
			children: e.when
		}), e.rows.map(([e, t, n], r) => /* @__PURE__ */ p("div", {
			className: "cto-row",
			children: [
				/* @__PURE__ */ f("b", { children: e }),
				n && /* @__PURE__ */ f("i", {
					className: "cto-key",
					style: { background: n }
				}),
				/* @__PURE__ */ f("span", { children: t })
			]
		}, r))]
	}) : null;
}
function Pi({ x: e, y: t, w: n, h: r, rows: i, onTip: a, when: o, tipY: s, onPick: c, label: l }) {
	let u = () => a({
		x: e + n / 2,
		y: s ?? t + r + 6,
		rows: i,
		when: o
	});
	return /* @__PURE__ */ f("rect", {
		className: `cto-hit${c ? " is-pick" : ""}`,
		x: e,
		y: t,
		width: n,
		height: r,
		rx: 6,
		tabIndex: 0,
		role: c ? "button" : void 0,
		"aria-label": l,
		onPointerEnter: u,
		onFocus: u,
		onPointerLeave: () => a(null),
		onBlur: () => a(null),
		onClick: c,
		onKeyDown: c ? (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), c()) : void 0
	});
}
function Fi({ x: e, y: t, w: n, h: r, fill: i }) {
	let a = Math.min(4, n, r / 2);
	return /* @__PURE__ */ f("path", {
		d: `M${e},${t} H${e + n - a} Q${e + n},${t} ${e + n},${t + a} V${t + r - a} Q${e + n},${t + r} ${e + n - a},${t + r} H${e} Z`,
		fill: i
	});
}
function Ii({ label: e, height: t, children: n }) {
	let [r, i] = Mi(360), [a, s] = o(null);
	return /* @__PURE__ */ p("div", {
		className: "cto-mini",
		ref: r,
		children: [/* @__PURE__ */ f("svg", {
			viewBox: `0 0 ${i} ${t}`,
			height: t,
			role: "img",
			"aria-label": e,
			children: n(i, s)
		}), /* @__PURE__ */ f(Ni, {
			tip: a,
			width: i
		})]
	});
}
function Li({ m: e }) {
	let t = [["前 12 週", e.before], ["最近 12 週", e.agent]];
	return /* @__PURE__ */ f(Ii, {
		label: `交付量：前 12 週 ${e.before.length}，最近 12 週 ${e.agent.length}`,
		height: 62,
		children: (n, r) => {
			let i = Math.max(e.before.length, e.agent.length, 1), a = Math.max(10, n - 64 - 70);
			return t.map(([t, n], o) => {
				let s = 2 + o * 36, c = o === 1, l = 0, u = zr.map((t) => [t, e.count(n, t)]).filter(([, e]) => e > 0), d = u.map(([e, t], n) => {
					let r = 64 + l / i * a + (l > 0 ? 2 : 0), o = 64 + (l + t) / i * a;
					return l += t, o - r <= .5 ? null : n === u.length - 1 ? /* @__PURE__ */ f(Fi, {
						x: r,
						y: s,
						w: o - r,
						h: 22,
						fill: Vr[e]
					}, e) : /* @__PURE__ */ f("rect", {
						x: r,
						y: s,
						width: o - r,
						height: 22,
						fill: Vr[e]
					}, e);
				}), m = 64 + l / i * a;
				return /* @__PURE__ */ p("g", { children: [
					/* @__PURE__ */ f("text", {
						x: 0,
						y: s + 11 + 4,
						className: c ? "is-strong" : void 0,
						children: t
					}),
					d,
					/* @__PURE__ */ f("text", {
						x: m + 8,
						y: s + 11 + 4,
						className: c ? "is-strong" : void 0,
						children: Q(n.length)
					}),
					/* @__PURE__ */ f(Pi, {
						x: 60,
						y: s - 3,
						w: m - 64 + 8,
						h: 28,
						onTip: r,
						rows: [[Q(n.length), `${t} 合計`], ...zr.map((t) => [
							Q(e.count(n, t)),
							$(Rr[t]),
							Vr[t]
						])]
					})
				] }, t);
			});
		}
	});
}
function Ri({ m: e, base: t, onPick: n }) {
	let r = [
		"L",
		"M",
		"S"
	], i = [
		["大型", "L"],
		["中型", "M"],
		["小型", "S"]
	].map(([n, r]) => [
		n,
		t[r],
		e.cycle(r)
	]), a = i.length * 26;
	return /* @__PURE__ */ f(Ii, {
		label: "導入前與現在的交付週期： " + i.map(([e, t, n]) => `${e} ${Wr(t)} 天 → ${Wr(n)} 天`).join(", "),
		height: a,
		children: (e, t) => {
			let o = Math.max(...i.map(([, e, t]) => Math.max(e, t)), 1), s = Math.max(10, e - 40 - 104), c = (e) => 40 + e / o * s;
			return /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("line", {
				x1: 40,
				x2: 40,
				y1: 2,
				y2: a - 2,
				stroke: "var(--border-strong)",
				strokeWidth: 1
			}), i.map(([i, a, o], s) => {
				let l = s * 26 + 13;
				return /* @__PURE__ */ p("g", { children: [
					/* @__PURE__ */ f("text", {
						x: 0,
						y: l + 4,
						className: s === 0 ? "is-strong" : void 0,
						children: i
					}),
					/* @__PURE__ */ f("line", {
						x1: c(o),
						x2: c(a),
						y1: l,
						y2: l,
						stroke: "var(--border-strong)",
						strokeWidth: 2,
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ f("circle", {
						cx: c(a),
						cy: l,
						r: 4.5,
						fill: "var(--deemph)",
						stroke: "var(--card)",
						strokeWidth: 2
					}),
					/* @__PURE__ */ f("circle", {
						cx: c(o),
						cy: l,
						r: 5,
						fill: "var(--s4)",
						stroke: "var(--card)",
						strokeWidth: 2
					}),
					/* @__PURE__ */ p("text", {
						x: e,
						y: l + 4,
						textAnchor: "end",
						children: [
							Wr(a),
							" → ",
							/* @__PURE__ */ p("tspan", {
								style: {
									fill: "var(--text-strong)",
									fontWeight: 600
								},
								children: [Wr(o), " 天"]
							})
						]
					}),
					/* @__PURE__ */ f(Pi, {
						x: 0,
						y: l - 13 + 1,
						w: e,
						h: 24,
						onTip: t,
						rows: [
							[
								`${Wr(a)} 天`,
								"導入前",
								"var(--deemph)"
							],
							[
								`${Wr(o)} 天`,
								"現在",
								"var(--s4)"
							],
							[a ? `${Math.round((1 - o / a) * 100)}%` : "—", "縮短"],
							...n ? [["操作", "查看此規模的交付"]] : []
						],
						onPick: n ? () => n(r[s]) : void 0,
						label: `${i}：查看此規模的交付`
					})
				] }, i);
			})] });
		}
	});
}
function zi({ size: e, before: t, days: n, now: r }) {
	return /* @__PURE__ */ f(Ii, {
		label: `${e}，約 ${Wr(t)} 天（導入前），本次 ${r}`,
		height: 26,
		children: (i, a) => {
			let o = Math.max(10, i - 40 - 132), s = (e) => 40 + Math.min(e, t) / Math.max(t, n, 1e-6) * o;
			return /* @__PURE__ */ p(d, { children: [
				/* @__PURE__ */ f("line", {
					x1: 40,
					x2: 40,
					y1: 2,
					y2: 24,
					stroke: "var(--border-strong)",
					strokeWidth: 1
				}),
				/* @__PURE__ */ f("text", {
					x: 0,
					y: 17,
					className: "is-strong",
					children: e
				}),
				/* @__PURE__ */ f("line", {
					x1: s(n),
					x2: s(t),
					y1: 13,
					y2: 13,
					stroke: "var(--border-strong)",
					strokeWidth: 2,
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ f("circle", {
					cx: s(t),
					cy: 13,
					r: 4.5,
					fill: "var(--deemph)",
					stroke: "var(--card)",
					strokeWidth: 2
				}),
				/* @__PURE__ */ f("circle", {
					cx: s(n),
					cy: 13,
					r: 5,
					fill: "var(--s4)",
					stroke: "var(--card)",
					strokeWidth: 2
				}),
				/* @__PURE__ */ p("text", {
					x: i,
					y: 17,
					textAnchor: "end",
					children: [
						Wr(t),
						" 天 → ",
						/* @__PURE__ */ f("tspan", {
							style: {
								fill: "var(--text-strong)",
								fontWeight: 600
							},
							children: r
						})
					]
				}),
				/* @__PURE__ */ f(Pi, {
					x: 0,
					y: 1,
					w: i,
					h: 24,
					onTip: a,
					rows: [[
						`${Wr(t)} 天`,
						`導入前的同規模案例（${e}）的平均`,
						"var(--deemph)"
					], [
						r,
						"本次",
						"var(--s4)"
					]]
				})
			] });
		}
	});
}
function Bi({ parts: e, total: t }) {
	let n = e.filter((e) => e.s > 0), r = n.reduce((e, t) => e + t.s, 0) || 1;
	return /* @__PURE__ */ f(Ii, {
		label: "時間分配： " + n.map((e) => `${e.label} ${Vi(e.s)}`).join(", "),
		height: 22,
		children: (e, i) => {
			let a = Math.max(10, e - 70 - 8), o = 0;
			return /* @__PURE__ */ p(d, { children: [n.map((e, t) => {
				let s = Math.max(2, e.s / r * a - (t < n.length - 1 ? 2 : 0)), c = o;
				o += e.s / r * a;
				let l = t === n.length - 1 ? /* @__PURE__ */ f(Fi, {
					x: c,
					y: 4,
					w: s,
					h: 14,
					fill: e.color
				}) : /* @__PURE__ */ f("rect", {
					x: c,
					y: 4,
					width: s,
					height: 14,
					fill: e.color
				});
				return /* @__PURE__ */ p("g", { children: [l, /* @__PURE__ */ f(Pi, {
					x: c,
					y: 0,
					w: Math.max(8, s),
					h: 22,
					onTip: i,
					rows: [[
						Vi(e.s),
						e.label,
						e.color
					], [`${Math.round(e.s / r * 100)}%`, "占總時間比例"]],
					onPick: e.onPick,
					label: `${e.label} ${Vi(e.s)}`
				})] }, e.label);
			}), /* @__PURE__ */ f("text", {
				x: a + 8,
				y: 16,
				className: "is-strong",
				children: t
			})] });
		}
	});
}
function Vi(e) {
	let t = Math.max(0, Math.round(e));
	if (t < 60) return `${t} 秒`;
	let n = Math.round(t / 60);
	if (n < 60) return `${n} 分鐘`;
	let r = Math.floor(n / 60);
	return n % 60 ? `${r} 小時 ${n % 60} 分鐘` : `${r} 小時`;
}
function Hi({ m: e }) {
	let t = e.steady, n = [[
		"導入前",
		t.before,
		"var(--deemph)",
		t.defectsBefore,
		t.watchedBefore
	], [
		"現在",
		t.now,
		"var(--s4)",
		t.defectsNow,
		t.watchedNow
	]], r = Math.max(t.before, t.now, .1);
	return /* @__PURE__ */ f(Ii, {
		label: `每 100 筆新應用程式與新功能的發佈後缺陷數：導入前 ${t.before.toFixed(1)}，現在 ${t.now.toFixed(1)}`,
		height: 62,
		children: (e, t) => {
			let i = Math.max(10, e - 40 - 70);
			return n.map(([e, n, a, o, s], c) => {
				let l = 2 + c * 36, u = n / r * i;
				return /* @__PURE__ */ p("g", { children: [
					/* @__PURE__ */ f("text", {
						x: 0,
						y: l + 11 + 4,
						className: c === 1 ? "is-strong" : void 0,
						children: e
					}),
					/* @__PURE__ */ f(Fi, {
						x: 40,
						y: l,
						w: Math.max(u, 1),
						h: 22,
						fill: a
					}),
					/* @__PURE__ */ f("text", {
						x: 40 + u + 8,
						y: l + 11 + 4,
						className: c === 1 ? "is-strong" : void 0,
						children: n.toFixed(1)
					}),
					/* @__PURE__ */ f(Pi, {
						x: 36,
						y: l - 3,
						w: u + 8,
						h: 28,
						onTip: t,
						rows: [
							[n.toFixed(1), "每 100 筆交付的發佈後缺陷數"],
							[Q(o), "發佈後缺陷"],
							[Q(s), "新應用程式與新功能"]
						]
					})
				] }, e);
			});
		}
	});
}
function Ui({ m: e, meta: t }) {
	let n = e.eq ? e.human * t.dayRate / e.eq : 0, r = e.eq ? e.sub / e.eq : 0, i = [[
		"導入前",
		t.dayRate,
		"var(--deemph)"
	], [
		"現在",
		e.unit,
		"var(--s4)"
	]];
	return /* @__PURE__ */ f(Ii, {
		label: `每人日工作成本：導入前 $${Q(t.dayRate)}，現在 $${Q(e.unit)}`,
		height: 62,
		children: (e, a) => {
			let o = Math.max(10, e - 40 - 70);
			return i.map(([e, i, s], c) => {
				let l = 2 + c * 36, u = i / t.dayRate * o;
				return /* @__PURE__ */ p("g", { children: [
					/* @__PURE__ */ f("text", {
						x: 0,
						y: l + 11 + 4,
						className: c === 1 ? "is-strong" : void 0,
						children: e
					}),
					/* @__PURE__ */ f(Fi, {
						x: 40,
						y: l,
						w: Math.max(u, 1),
						h: 22,
						fill: s
					}),
					/* @__PURE__ */ p("text", {
						x: 40 + u + 8,
						y: l + 11 + 4,
						className: c === 1 ? "is-strong" : void 0,
						children: ["$", Q(i)]
					}),
					/* @__PURE__ */ f(Pi, {
						x: 36,
						y: l - 3,
						w: u + 8,
						h: 28,
						onTip: a,
						rows: c === 0 ? [[`$${Q(i)}`, "純人工每人日"]] : [
							[`$${Q(i)}`, "使用代理協作，每人日"],
							[`$${Q(n)}`, "其中的人員工時"],
							[`$${Q(r)}`, "其中的代理訂閱費"]
						]
					})
				] }, e);
			});
		}
	});
}
function Wi(e) {
	let t = 10 ** Math.floor(Math.log10(Math.max(e, 1)));
	for (let n of [
		1,
		1.5,
		2,
		2.5,
		3,
		4,
		5,
		6,
		8,
		10
	]) if (n * t >= e) return n * t;
	return 10 * t;
}
var Gi = (e) => Kr(e).replace(/^0/, "").replace("-0", "-").replace("-", "/");
function Ki({ weeks: e, today: t, onWeek: n }) {
	let [r, i] = o(!1), [a, s] = Mi(1100), [c, l] = o(null), u = Gr(e.slice(0, 12).map((e) => e.total)), d = Gr(e.slice(12).map((e) => e.total)), m = Math.max(10, s - 44 - 12) / e.length, h = Math.min(24, m * .56), g = Wi(Math.max(1, ...e.map((e) => e.total))), _ = (e) => 240 - e / g * 214, v = Math.round(44 + 12 * m) + .5;
	return /* @__PURE__ */ p("section", {
		className: "cto-card",
		"aria-label": "每週發佈",
		"data-anchor": "weekly",
		children: [
			/* @__PURE__ */ p("div", {
				className: "cto-chart-head",
				children: [
					/* @__PURE__ */ f("h3", { children: "每週發佈" }),
					/* @__PURE__ */ p("span", {
						className: "cto-dim",
						children: [
							"前 12 週平均每週 ",
							Q(u),
							" 筆 → 最近 12 週平均每週 ",
							Q(d),
							" 筆；最近一週 ",
							Q(e[e.length - 1]?.total ?? 0),
							" 筆（截至 ",
							Kr(t),
							")"
						]
					}),
					/* @__PURE__ */ f("span", { className: "cto-grow" }),
					/* @__PURE__ */ p("div", {
						className: "cto-seg cto-noprint",
						role: "group",
						"aria-label": "圖表或表格",
						children: [/* @__PURE__ */ f("button", {
							type: "button",
							"aria-pressed": !r,
							onClick: () => i(!1),
							children: "圖表"
						}), /* @__PURE__ */ f("button", {
							type: "button",
							"aria-pressed": r,
							onClick: () => i(!0),
							children: "表格"
						})]
					})
				]
			}),
			!r && /* @__PURE__ */ f("div", {
				className: "cto-legend",
				children: zr.map((e) => /* @__PURE__ */ p("span", { children: [/* @__PURE__ */ f("i", {
					className: "cto-sw",
					style: { background: Vr[e] }
				}), $(Rr[e])] }, e))
			}),
			/* @__PURE__ */ p("div", {
				className: "cto-plot",
				ref: a,
				hidden: r,
				children: [/* @__PURE__ */ p("svg", {
					viewBox: `0 0 ${s} 270`,
					role: "img",
					"aria-label": "每週發佈，依類型堆疊",
					children: [
						[
							0,
							1,
							2,
							3,
							4
						].map((e) => {
							let t = g / 4 * e, n = Math.round(_(t)) + .5;
							return /* @__PURE__ */ p("g", { children: [/* @__PURE__ */ f("line", {
								x1: 44,
								x2: s - 12,
								y1: n,
								y2: n,
								stroke: e === 0 ? "var(--border-strong)" : "var(--border)",
								strokeWidth: 1
							}), /* @__PURE__ */ f("text", {
								x: 36,
								y: n + 4,
								textAnchor: "end",
								children: Q(t)
							})] }, e);
						}),
						/* @__PURE__ */ f("line", {
							x1: v,
							x2: v,
							y1: 18,
							y2: 240,
							stroke: "var(--muted)",
							strokeWidth: 1
						}),
						/* @__PURE__ */ f("text", {
							x: v + 6,
							y: 16,
							className: "cto-mark",
							children: "導入 AI-DLC"
						}),
						/* @__PURE__ */ f("text", {
							x: 44 + 6 * m,
							y: 16,
							className: "cto-mark",
							textAnchor: "middle",
							children: "導入 AI-DLC 前 12 週"
						}),
						e.map((e, t) => {
							let r = 44 + m * t + m / 2, i = r - h / 2, a = 0, o = zr.filter((t) => e[t] > 0), s = o.map((t, n) => {
								let r = _(a) - (a > 0 ? 2 : 0), s = _(a + e[t]);
								a += e[t];
								let c = r - s;
								if (c <= .5) return null;
								if (n === o.length - 1) {
									let e = Math.min(4, c, h / 2);
									return /* @__PURE__ */ f("path", {
										d: `M${i},${r} V${s + e} Q${i},${s} ${i + e},${s} H${i + h - e} Q${i + h},${s} ${i + h},${s + e} V${r} Z`,
										fill: Vr[t]
									}, t);
								}
								return /* @__PURE__ */ f("rect", {
									x: i,
									y: s,
									width: h,
									height: c,
									fill: Vr[t]
								}, t);
							});
							return /* @__PURE__ */ p("g", { children: [
								s,
								t % 2 == 0 && /* @__PURE__ */ f("text", {
									x: r,
									y: 258,
									textAnchor: "middle",
									children: Gi(e.start)
								}),
								/* @__PURE__ */ f(Pi, {
									x: 44 + m * t,
									y: 26,
									w: m,
									h: 214,
									onTip: l,
									tipY: Math.max(0, _(e.total) - 110),
									when: `該週起日 ${Gi(e.start)} · ${t < 12 ? "導入 AI-DLC 前" : `導入 AI-DLC 後第 ${t - 11} 週`}`,
									rows: [
										[Q(e.total), "合計"],
										...zr.map((t) => [
											Q(e[t]),
											$(Rr[t]),
											Vr[t]
										]),
										...n ? [["操作", "查看這週的交付"]] : []
									],
									onPick: n ? () => n(e.start) : void 0,
									label: `該週起日 ${Gi(e.start)}：查看這週的交付`
								})
							] }, e.start);
						})
					]
				}), /* @__PURE__ */ f(Ni, {
					tip: c,
					width: s
				})]
			}),
			r && /* @__PURE__ */ f("div", {
				className: "cto-weeks",
				children: /* @__PURE__ */ p("table", {
					className: "cto-table",
					children: [/* @__PURE__ */ f("thead", { children: /* @__PURE__ */ p("tr", { children: [
						/* @__PURE__ */ f("th", { children: "該週起日" }),
						zr.map((e) => /* @__PURE__ */ f("th", {
							className: "is-num",
							children: $(Rr[e])
						}, e)),
						/* @__PURE__ */ f("th", {
							className: "is-num",
							children: "合計"
						})
					] }) }), /* @__PURE__ */ f("tbody", { children: e.map((e, t) => /* @__PURE__ */ p("tr", { children: [
						/* @__PURE__ */ p("td", { children: [e.start, t === 12 ? " （導入 AI-DLC）" : ""] }),
						zr.map((t) => /* @__PURE__ */ f("td", {
							className: "is-num",
							children: Q(e[t])
						}, t)),
						/* @__PURE__ */ f("td", {
							className: "is-num",
							children: Q(e.total)
						})
					] }, e.start)) })]
				})
			})
		]
	});
}
//#endregion
//#region src/cto/stream.tsx
var qi = {
	agent: "var(--vs-agent)",
	rework: "var(--vs-rework)",
	person: "var(--vs-person)"
}, Ji = {
	agent: "代理執行中",
	rework: "重做",
	person: "等待核准 · 簽核"
}, Yi = (e) => e.who === "person" ? "person" : e.label === "Rework" ? "rework" : "agent", Xi = {
	gate: "wait",
	approved: "approved",
	bounce: "bounce",
	check: "tester",
	review: "reviewer",
	deployed: "deploy",
	signoff: "sign",
	merged: "merge"
}, Zi = {
	gate: "is-wait",
	approved: "is-ok",
	bounce: "is-back",
	check: "is-back",
	review: "is-back",
	deployed: "is-ok",
	signoff: "is-ok",
	merged: "is-ok"
};
function Qi(e, t) {
	return t.gate === "signoff" ? {
		run: e,
		focus: "signoff"
	} : t.gate ? {
		run: e,
		gate: t.gate,
		at: Math.round(t.from)
	} : {
		run: e,
		...t.phase ? { phase: t.phase } : {},
		at: Math.round(t.from)
	};
}
function $i(e, t) {
	return t.kind === "signoff" || t.kind === "merged" ? {
		run: e,
		focus: "signoff"
	} : {
		run: e,
		...t.role ? { role: t.role } : {},
		at: Math.round(t.at)
	};
}
function ea(e, t) {
	if (t === void 0) return -1;
	let n = e.findIndex((e) => t >= e.from && t < e.to);
	return n >= 0 ? n : e.findIndex((e) => e.from > t);
}
var ta = [
	30,
	60,
	120,
	300,
	600,
	900,
	1800,
	3600,
	7200,
	14400,
	28800,
	86400
];
function na({ flow: e, run: t, onBoard: n, hlAt: r }) {
	let [i, a] = Mi(1100), [s, c] = o(null), l = Math.max(1, e.end), u = Math.max(10, a - 6 - 6), m = (e) => 6 + Math.min(Math.max(e, 0), l) / l * u, h = ta.find((e) => l / e <= 8) ?? ta[ta.length - 1], g = Array.from({ length: Math.floor(l / h) + 1 }, (e, t) => t * h), _ = (t) => e.team.find((e) => e.key === t)?.icon ?? t, v = (t) => t.who === "person" ? "負責人" : t.roles.map((t) => e.titles[t] ?? t).join(", "), y = [], b = e.marks.map((e) => {
		let t = Math.min(Math.max(m(e.at), 18), a - 6 - 12), n = y.findIndex((e) => t - e >= 26);
		return n < 0 && (n = y.length < 3 ? y.length : 2), y[n] = t, {
			m: e,
			mx: t,
			my: 148 + n * 26
		};
	}), x = 148 + Math.max(1, y.length) * 26 + 4, S = ea(e.segments, r);
	return /* @__PURE__ */ p("div", {
		className: "cto-plot cto-vs-plot",
		ref: i,
		style: { height: x },
		children: [/* @__PURE__ */ p("svg", {
			viewBox: `0 0 ${a} ${x}`,
			role: "group",
			"aria-label": `價值流： ${e.segments.map((e) => `${ii(e.label)} ${Vi(e.to - e.from)}`).join(", ")}`,
			"data-testid": "item-stream",
			children: [
				g.map((e) => /* @__PURE__ */ p("g", { children: [/* @__PURE__ */ f("line", {
					x1: m(e),
					x2: m(e),
					y1: 30,
					y2: 112,
					stroke: "var(--border)",
					strokeWidth: 1
				}), /* @__PURE__ */ f("text", {
					x: m(e),
					y: 128,
					textAnchor: e === 0 ? "start" : "middle",
					children: z(e)
				})] }, e)),
				/* @__PURE__ */ f("line", {
					x1: 6,
					x2: a - 6,
					y1: 112,
					y2: 112,
					stroke: "var(--border-strong)",
					strokeWidth: 1
				}),
				e.segments.map((r, i) => {
					let a = Yi(r), o = m(r.from), s = m(r.to), l = Math.max(2, s - o - (i < e.segments.length - 1 ? 2 : 0)), u = i === 0, h = i === e.segments.length - 1, g = `M${o + (u ? 4 : 0)},36 H${o + l - (h ? 4 : 0)}${h ? ` Q${o + l},36 ${o + l},40 V56 Q${o + l},60 ${o + l - 4},60` : " V60"} H${o + (u ? 4 : 0)}${u ? ` Q${o},60 ${o},56 V40 Q${o},36 ${o + 4},36` : " V36"} Z`, y = r.who === "person" ? r.gate === "signoff" ? ["sign"] : ["wait"] : r.roles.map(_), b = Math.max(0, Math.floor((l + 2) / 22)), x = y.slice(0, b >= y.length ? y.length : Math.max(0, b - 1)), C = y.length - x.length, w = r.who === "person" ? ii(r.label).replace("等待核准 · ", "") : ii(r.label);
					return /* @__PURE__ */ p("g", {
						className: `cto-vs-seg is-${a}${i === S ? " is-hl" : ""}`,
						"data-hl": i === S ? "true" : void 0,
						children: [
							/* @__PURE__ */ f("path", {
								d: g,
								fill: qi[a]
							}),
							x.map((e, t) => /* @__PURE__ */ p("g", {
								className: `cto-vs-chip ${r.who === "person" ? "is-wait" : "is-ok"}`,
								transform: `translate(${o + t * 22},8)`,
								children: [/* @__PURE__ */ f("rect", {
									width: 20,
									height: 20,
									rx: 6
								}), /* @__PURE__ */ f(At, {
									role: e,
									cx: 10,
									cy: 10,
									size: 14
								})]
							}, t)),
							C > 0 && b > 0 && /* @__PURE__ */ p("text", {
								x: o + x.length * 22 + 2,
								y: 23,
								children: ["+", C]
							}),
							l >= 58 && /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("text", {
								x: o,
								y: 78,
								className: "is-strong",
								children: w.length * 13 > l ? `${w.slice(0, Math.max(1, Math.floor(l / 13) - 1))}…` : w
							}), /* @__PURE__ */ p("text", {
								x: o,
								y: 94,
								children: [Vi(r.to - r.from), r.decision && r.decision !== "Signed" ? ` · ${ai(r.decision)}` : ""]
							})] }),
							/* @__PURE__ */ f(Pi, {
								x: o,
								y: 6,
								w: Math.max(6, l),
								h: 96,
								onTip: c,
								tipY: 100,
								when: `${z(r.from)}–${z(r.to)} · ${Ji[a]}`,
								rows: [
									[
										Vi(r.to - r.from),
										w,
										qi[a]
									],
									[v(r), r.who === "person" ? "決策者" : "執行者"],
									...r.decision ? [[ai(r.decision), "結論"]] : [],
									["操作", r.who === "person" ? "前往看板上的這道關卡" : "前往看板上的這個階段"]
								],
								onPick: () => n(Qi(t, r)),
								label: `${w}, ${Vi(r.to - r.from)}：前往團隊看板的這個步驟`
							})
						]
					}, `${r.from}-${r.label}`);
				}),
				b.map(({ m: e, mx: r, my: i }) => /* @__PURE__ */ p("g", {
					className: `cto-vs-moment ${Zi[e.kind]}`,
					children: [
						/* @__PURE__ */ f("line", {
							x1: r,
							x2: r,
							y1: 60,
							y2: i - 11,
							className: "cto-vs-tick"
						}),
						/* @__PURE__ */ f("circle", {
							cx: r,
							cy: i,
							r: 11
						}),
						/* @__PURE__ */ f(At, {
							role: Xi[e.kind],
							cx: r,
							cy: i,
							size: 14
						}),
						/* @__PURE__ */ f(Pi, {
							x: r - 13,
							y: i - 13,
							w: 26,
							h: 26,
							onTip: c,
							tipY: i + 16,
							when: z(e.at),
							rows: [[$(e.label), ""], ["操作", "在看板重播到這個時間點"]],
							onPick: () => n($i(t, e)),
							label: `${z(e.at)} ${$(e.label)}：在看板重播到這個時間點`
						})
					]
				}, `${e.at}-${e.kind}-${e.label}`))
			]
		}), /* @__PURE__ */ f(Ni, {
			tip: s,
			width: a
		})]
	});
}
//#endregion
//#region src/cto/Flow.tsx
var ra = [
	["Backlog", "已送出，等待團隊"],
	["Ideation", "目的 · 限制 · 範圍"],
	["Inception", "需求 · 設計 · 分工"],
	["Construction", "程式碼 · 測試 · 獨立審查"],
	["Operation", "部署 · 發佈 · 簽核"],
	["Delivered", "最近 7 天 · 按一下可查看交付詳情"]
], ia = [
	"Ideation",
	"Inception",
	"Construction",
	"Operation"
], aa = {
	Ideation: "ideation",
	Inception: "inception",
	Construction: "construction",
	Operation: "operation"
}, oa = {
	"Scope gate": "scope",
	"Requirements gate": "pm",
	"Plan gate": "architect",
	"Release gate": "compliance",
	"Security gate": "security",
	"Sign-off": "sign",
	"範圍 gate": "scope",
	"需求 gate": "pm",
	"開始建置 gate": "architect",
	"發佈 gate": "compliance",
	"經驗回顧 gate": "ops"
};
function sa({ w: e, lines: t, hl: n, h: r }) {
	let i = e.real ?? e.issue ?? "", a = e.live && e.real ? e.state === "wait" && e.role ? {
		run: e.real,
		gate: e.role
	} : { run: e.real } : null, o = () => (e.real || e.issue) && r.onItem(ji(e));
	return /* @__PURE__ */ p("div", {
		className: `cto-kcard cto-pick${a ? ` is-live is-${e.state}` : ""}${n === i ? " is-hl" : ""}`,
		"data-key": i,
		"data-testid": a ? "cto-live-card" : void 0,
		role: "button",
		tabIndex: 0,
		title: "交付詳情",
		onClick: o,
		onKeyDown: (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), o()),
		children: [
			/* @__PURE__ */ f("div", {
				className: "cto-ktop",
				children: e.state === "wait" ? /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ p("span", {
					className: "cto-gate",
					children: [/* @__PURE__ */ f(X, {
						role: e.role || oa[e.gate ?? ""] || "wait",
						size: 13
					}), $(e.gate)]
				}), /* @__PURE__ */ p("span", { children: ["已等待 ", qr(e.hours ?? 0)] })] }) : e.state === "agent" ? /* @__PURE__ */ p("span", { children: [
					e.members,
					" 位成員 · ",
					e.mins,
					" 分鐘已使用"
				] }) : /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("span", { children: "等待團隊分派" }), /* @__PURE__ */ p("span", { children: [
					"於 ",
					e.mins,
					" 分鐘前送出"
				] })] })
			}),
			/* @__PURE__ */ f("div", {
				className: "cto-ktitle",
				title: e.t,
				children: e.t
			}),
			e.state === "wait" && /* @__PURE__ */ f("div", {
				className: "cto-kfocus",
				children: e.focus
			}),
			/* @__PURE__ */ p("div", {
				className: "cto-kmeta",
				title: e.reporter ? `${e.issue ?? ""} · 提出者 ${N(e.reporter)}` : void 0,
				children: [
					N(t[e.line]),
					e.issue ? ` · ${e.issue}` : "",
					e.pr ? ` · PR #${e.pr} 等待合併` : "",
					e.state === "wait" ? ` · 等待 ${e.who}` : ""
				]
			}),
			a && /* @__PURE__ */ f("button", {
				type: "button",
				className: "kt-btn is-small is-primary",
				onClick: (e) => {
					e.stopPropagation(), r.onOpen(a);
				},
				children: e.state === "wait" ? "前往核准 ↗" : "開啟 ↗"
			})
		]
	});
}
function ca({ list: e, lines: t, hl: n, h: r, wait: i, empty: a }) {
	return /* @__PURE__ */ p("div", {
		className: `cto-cell${i ? " is-wait" : ""}`,
		children: [
			e.length === 0 && a && /* @__PURE__ */ f("div", {
				className: "cto-kempty",
				children: a
			}),
			e.slice(0, 2).map((e, i) => /* @__PURE__ */ f(sa, {
				w: e,
				lines: t,
				hl: n,
				h: r
			}, `${e.t}-${i}`)),
			e.length > 2 && /* @__PURE__ */ p("div", {
				className: "cto-kmore",
				children: [
					"+",
					e.length - 2,
					" 筆"
				]
			})
		]
	});
}
function la({ data: e, line: t, fresh: n, hl: r = null, ...i }) {
	let a = e.meta, o = e.wip.filter(Xr(t)), s = o.filter((e) => e.state === "wait"), c = o.filter((e) => e.state === "agent"), l = o.filter((e) => e.state === "pool"), u = (e, t) => +!!t.live - !!e.live, d = Jr(a.today, 6), m = e.items.filter((e) => e.period === "agent" && e.ship >= d && Xr(t)(e)), h = (e) => e.real && n.has(e.real) ? 0 : e.real ? 1 : 2, g = [...m].sort((e, t) => h(e) - h(t) || (e.ship < t.ship ? 1 : -1)).slice(0, 4), _ = (e) => e === "Backlog" ? l.length : e === "Delivered" ? m.length : o.filter((t) => t.col === e && t.state !== "pool").length, v = e.items.find((e) => e.real && Xr(t)(e)) ?? e.items.find((e) => e.real), y = (e) => {
		if (e === "Backlog") return i.onOpen({ new: "promo" });
		if (e === "Delivered") return i.onLedger();
		let t = o.find((t) => t.live && t.real && t.col === e), n = t?.real ?? v?.real;
		n && i.onOpen({
			run: n,
			phase: aa[e],
			...t ? {} : { pick: "latest" }
		});
	}, b = () => {
		let e = [...s].filter((e) => e.live && e.real && e.role).sort((e, t) => (t.hours ?? 0) - (e.hours ?? 0))[0];
		e ? i.onOpen({
			run: e.real,
			gate: e.role
		}) : v?.real && i.onGateOf(v.real);
	}, x = () => {
		let e = c.find((e) => e.live && e.real);
		e ? i.onOpen({ run: e.real }) : v?.real && i.onOpen({
			run: v.real,
			replay: 30,
			pick: "latest"
		});
	}, S = (e) => e === "Backlog" ? "在團隊看板提出新需求" : e === "Delivered" ? "查看下方的交付清單" : `在團隊看板查看「${$(e)}」步驟（${o.some((t) => t.live && t.col === e) ? "目前這輪執行" : "最近一次實測交付"})`;
	return /* @__PURE__ */ p("section", {
		className: "cto-card cto-flow",
		"aria-label": "需求流程",
		"data-anchor": "flow",
		children: [
			/* @__PURE__ */ p("div", {
				className: "cto-flow-head",
				children: [
					/* @__PURE__ */ f("span", {
						className: "cto-live",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ f("h3", { children: "需求流程" }),
					/* @__PURE__ */ f("span", {
						className: "cto-dim",
						children: "即時資料來自 Kiro Crew，每 5 秒更新。按卡片可查看交付詳情，按欄名可到團隊看板查看該步驟。"
					}),
					/* @__PURE__ */ f("span", { className: "cto-grow" }),
					/* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn is-small cto-noprint cto-noproj",
						onClick: () => i.onOpen({ new: "promo" }),
						title: "在團隊看板送出新需求（已帶入黑色星期五促銷範例）",
						children: "新需求 ↗"
					})
				]
			}),
			/* @__PURE__ */ p("div", {
				className: "cto-stats",
				"data-testid": "cto-flow-stats",
				children: [
					"進行中 ",
					Q(s.length + c.length),
					/* @__PURE__ */ f("span", { children: "·" }),
					"代理執行中 ",
					Q(c.length),
					/* @__PURE__ */ f("span", { children: "·" }),
					"等待核准 ",
					Q(s.length),
					/* @__PURE__ */ f("span", { children: "·" }),
					"待處理 ",
					Q(l.length)
				]
			}),
			/* @__PURE__ */ p("div", {
				className: "cto-dim",
				children: [
					"等待核准的項目平均已等待 ",
					qr(Gr(s.map((e) => e.hours ?? 0))),
					" ；代理每輪平均用時 ",
					a.realAvgMins,
					" 分鐘（實測）。"
				]
			}),
			/* @__PURE__ */ p("div", {
				className: "cto-kanban",
				role: "table",
				"aria-label": "需求流程看板",
				children: [
					/* @__PURE__ */ f("div", {}),
					ra.map(([e, t]) => /* @__PURE__ */ f("div", {
						className: "cto-kb-h",
						children: /* @__PURE__ */ p("button", {
							type: "button",
							onClick: () => y(e),
							title: S(e),
							children: [/* @__PURE__ */ p("div", { children: [/* @__PURE__ */ p("b", { children: [$(e), e === "Delivered" ? "" : " ↗"] }), /* @__PURE__ */ f("span", {
								className: "cto-n",
								children: Q(_(e))
							})] }), /* @__PURE__ */ f("div", {
								className: "cto-st",
								children: t
							})]
						})
					}, e)),
					/* @__PURE__ */ f("div", {
						className: "cto-lane is-wait",
						children: /* @__PURE__ */ p("button", {
							type: "button",
							onClick: b,
							title: "前往團隊看板上等待核准的關卡",
							children: [/* @__PURE__ */ f(X, {
								role: "wait",
								size: 15
							}), "等待核准 ↗"]
						})
					}),
					/* @__PURE__ */ p("div", {
						className: "cto-cell is-span",
						children: [[...l].sort((e, t) => (e.mins ?? 0) - (t.mins ?? 0)).slice(0, 2).map((e, t) => /* @__PURE__ */ f(sa, {
							w: e,
							lines: a.lines,
							hl: r,
							h: i
						}, t)), l.length > 2 && /* @__PURE__ */ p("div", {
							className: "cto-kmore",
							children: [
								"+",
								l.length - 2,
								" 筆"
							]
						})]
					}),
					ia.map((e) => /* @__PURE__ */ f(ca, {
						wait: !0,
						lines: a.lines,
						hl: r,
						h: i,
						list: s.filter((t) => t.col === e).sort((e, t) => u(e, t) || (t.hours ?? 0) - (e.hours ?? 0)),
						empty: e === "Construction" ? "此階段無人工關卡。檢查失敗時會自動退回代理。" : "目前沒有"
					}, `w-${e}`)),
					/* @__PURE__ */ p("div", {
						className: "cto-cell is-span",
						children: [g.map((e) => {
							let t = e.real ?? e.issue ?? e.t;
							return /* @__PURE__ */ p("button", {
								type: "button",
								"data-key": t,
								className: `cto-kcard${e.real ? " is-real" : ""}${e.real && n.has(e.real) ? " is-new" : ""}${r === t ? " is-hl" : ""}`,
								title: "交付詳情",
								onClick: () => i.onItem(ji(e)),
								children: [
									/* @__PURE__ */ p("span", {
										className: "cto-ktop",
										children: [/* @__PURE__ */ f("span", { children: e.real && n.has(e.real) ? "剛剛" : Kr(e.ship) }), e.real ? /* @__PURE__ */ f("span", {
											className: "cto-tag is-real",
											children: "實測"
										}) : /* @__PURE__ */ f("span", { children: "模擬" })]
									}),
									/* @__PURE__ */ f("span", {
										className: "cto-ktitle",
										children: e.t
									}),
									/* @__PURE__ */ p("span", {
										className: "cto-kmeta",
										children: [
											N(a.lines[e.line]),
											" · ",
											e.mins == null ? `${Math.round(e.cyc * 10) / 10} 天` : `${e.mins} 分鐘`
										]
									})
								]
							}, `${t}-${e.ship}`);
						}), m.length > g.length && /* @__PURE__ */ p("button", {
							type: "button",
							className: "cto-kmore cto-link",
							onClick: i.onLedger,
							children: [
								"+",
								Q(m.length - g.length),
								" 筆（見下方交付清單）"
							]
						})]
					}),
					/* @__PURE__ */ f("div", {
						className: "cto-lane",
						children: /* @__PURE__ */ f("button", {
							type: "button",
							onClick: x,
							title: "在團隊看板查看代理正在做的事",
							children: "代理執行中 ↗"
						})
					}),
					ia.map((e) => /* @__PURE__ */ f(ca, {
						lines: a.lines,
						hl: r,
						h: i,
						list: c.filter((t) => t.col === e).sort((e, t) => u(e, t) || (t.mins ?? 0) - (e.mins ?? 0))
					}, `a-${e}`))
				]
			})
		]
	});
}
//#endregion
//#region src/cto/styles.ts
var ua = "--bg: #fff; --bg-hover: #f0f0f0; --card: #fff; --text: #4a464f; --text-strong: #19161d; --muted: #5e5966;\n  --border: #e4e4e7; --border-strong: #d4d4d8; --kt-approve: #b8237a; --kt-ok: #0a7d45;", da = "--s1: #2a78d6; --s2: #eb6834; --s3: #b9b6bf; --s4: #6250d6; --deemph: #b9b6bf; --cto-cell: #f7f7f8; --vs-person: #e87ba4; --vs-rework: #eda100;", fa = `
.cto-root { --s1: #3987e5; --s2: #d95926; --s3: #6b6673; --s4: #9085e9; --deemph: #6b6673; --cto-cell: var(--bg, #19161d);
  --vs-agent: var(--s4); --vs-person: #d55181; --vs-rework: #c98500;
  --cto-wash: color-mix(in srgb, var(--accent) 10%, transparent); --cto-fresh: color-mix(in srgb, var(--accent) 16%, transparent);
  --cto-glass: color-mix(in srgb, var(--text) 4%, transparent); gap: 16px; }
:root[data-mode="light"] .cto-root { ${da} }
.cto-root.is-printing { ${ua} ${da} background: #fff; color: #4a464f; }
.cto-root [hidden] { display: none !important; }
.cto-root .kt-btn.is-small { padding: 3px 10px; font-size: 13px; border-radius: 8px; }
.cto-tag { display: inline-block; padding: 1px 8px; border-radius: 999px; font-size: 12px; border: 1px solid var(--border); color: var(--text); }
.cto-tag.is-real { border-color: var(--accent); color: var(--text-strong); background: var(--cto-fresh); }
.cto-dim { color: var(--muted); }

.cto-top { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.cto-top h1 { margin: 0; font-size: 15px; font-weight: 700; color: var(--text); }
.cto-top .cto-org { color: var(--text); font-size: 14px; }
.cto-grow { flex: 1; }
.cto-dl { position: relative; }
.cto-dl summary { list-style: none; }
.cto-dl summary::-webkit-details-marker { display: none; }
.cto-menu { position: absolute; right: 0; top: calc(100% + 6px); z-index: 20; min-width: 280px; padding: 6px; border-radius: 12px; border: 1px solid var(--border-strong); background: var(--card); box-shadow: 0 12px 30px rgba(0,0,0,.3); display: grid; }
.cto-menu button { text-align: left; border: 0; background: transparent; padding: 8px 10px; border-radius: 8px; cursor: pointer; font: inherit; color: var(--text); }
.cto-menu button:hover { background: var(--bg-hover); }

.cto-hero h2 { margin: 6px 0 0; font-size: 32px; line-height: 1.3; font-weight: 700; color: var(--text-strong); }
.cto-hero p { margin: 6px 0 0; color: var(--text); }
.cto-lines { display: flex; flex-wrap: wrap; gap: 8px; }
.cto-lines button { display: inline-flex; align-items: baseline; gap: 8px; padding: 6px 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--card); cursor: pointer; font: inherit; color: var(--text); }
.cto-lines button b { color: var(--text-strong); }
.cto-lines button span { color: var(--muted); font-size: 13px; }
.cto-lines button[aria-pressed="true"] { border-color: var(--accent); background: var(--cto-fresh); }

.cto-card { position: relative; } /* frame, padding, glass: kit.ts */
.cto-cards { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }

.cto-value { margin: 6px 0 2px; } /* type: kit.ts */
.cto-desc { color: var(--text); }
.cto-mini { position: relative; margin-top: 14px; }
.cto-mini svg { display: block; width: 100%; overflow: visible; }
.cto-mini text, .cto-plot text { font-size: 12px; fill: var(--muted); font-variant-numeric: tabular-nums; }
.cto-mini text.is-strong { fill: var(--text-strong); font-weight: 600; font-size: 13px; }
.cto-plot .cto-mark { fill: var(--text); }
.cto-hit { fill: transparent; outline: none; cursor: default; }
.cto-hit:hover, .cto-hit:focus { fill: var(--cto-wash); }
.cto-legend { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 8px; font-size: 13px; color: var(--text); }
.cto-legend > span, .cto-legend > button { display: inline-flex; align-items: center; gap: 6px; }
.cto-legend > button { border: 0; background: transparent; padding: 2px 6px; margin-left: -6px; border-radius: 6px; cursor: pointer; color: inherit; font: inherit; }
.cto-legend > button b { color: var(--text-strong); font-weight: 600; font-variant-numeric: tabular-nums; }
.cto-legend > button:hover, .cto-legend > button[aria-pressed="true"] { background: var(--cto-fresh); }
.cto-sw { width: 10px; height: 10px; border-radius: 2px; display: inline-block; flex: none; }
.cto-dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; flex: none; }
.cto-foot { margin-top: 8px; font-size: 13px; color: var(--text); display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.cto-link { border: 0; background: transparent; color: var(--accent); cursor: pointer; padding: 0; font: inherit; }
.cto-calc { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 6px; font-size: 13px; color: var(--text); }
.cto-calc input { width: 96px; padding: 3px 8px; border-radius: 8px; border: 1px solid var(--border); background: var(--cto-cell); color: var(--text-strong); font: inherit; }
.cto-calc b { color: var(--text-strong); }
.cto-flash { animation: cto-flash 1.6s ease-out; }
@keyframes cto-flash { 0% { background: var(--cto-fresh); } 100% { background: transparent; } }
.cto-tip { position: absolute; z-index: 10; pointer-events: none; background: var(--card); border: 1px solid var(--border-strong); border-radius: 10px; padding: 8px 10px; font-size: 13px; box-shadow: 0 8px 24px rgba(0,0,0,.25); min-width: 200px; }
.cto-tip .cto-when { color: var(--muted); margin-bottom: 4px; white-space: nowrap; }
.cto-tip .cto-row { display: flex; align-items: center; gap: 8px; }
.cto-tip .cto-row b { min-width: 40px; text-align: right; font-variant-numeric: tabular-nums; color: var(--text-strong); }
.cto-tip .cto-key { width: 12px; height: 2px; border-radius: 1px; }
.cto-tip .cto-row span { color: var(--text); }

.cto-chart-head { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.cto-plot { position: relative; height: 270px; }
.cto-plot svg { display: block; width: 100%; height: 100%; }
.cto-seg { display: inline-flex; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
.cto-seg button { border: 0; background: transparent; padding: 5px 12px; cursor: pointer; font: inherit; color: var(--text); }
.cto-seg button[aria-pressed="true"] { background: var(--cto-fresh); font-weight: 600; color: var(--text-strong); }
.cto-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.cto-table th { text-align: left; font-weight: 600; color: var(--text); padding: 8px 10px; border-bottom: 1px solid var(--border); white-space: nowrap; }
.cto-table td { padding: 9px 10px; border-bottom: 1px solid var(--border); vertical-align: top; color: var(--text-strong); }
.cto-table .is-num { text-align: right; font-variant-numeric: tabular-nums; }
.cto-weeks { max-height: 270px; overflow: auto; }

.cto-flow-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.cto-live { width: 8px; height: 8px; border-radius: 50%; background: var(--kt-ok); flex: none; animation: cto-pulse 1.6s infinite; }
@keyframes cto-pulse { 50% { opacity: .35; } }
.cto-stats { font-size: 18px; font-weight: 650; margin-top: 10px; color: var(--text-strong); }
.cto-stats span { color: var(--muted); font-weight: 400; margin: 0 6px; }
.cto-kanban { display: grid; grid-template-columns: 88px repeat(6, minmax(0, 1fr)); gap: 6px; margin-top: 12px; }
.cto-kb-h { padding: 4px 8px; }
.cto-kb-h b { font-size: 14px; color: var(--text-strong); }
.cto-kb-h .cto-n { color: var(--muted); margin-left: 6px; font-variant-numeric: tabular-nums; }
.cto-kb-h .cto-st { color: var(--muted); font-size: 12px; }
.cto-lane { white-space: nowrap; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 13px; font-weight: 600; color: var(--text); border-radius: 10px; background: var(--cto-cell); padding: 6px; }
.cto-lane.is-wait { color: var(--text-strong); background: color-mix(in srgb, var(--kt-approve) 16%, var(--cto-cell)); }
.cto-cell { background: var(--cto-cell); border-radius: 10px; padding: 6px; display: grid; gap: 6px; align-content: start; min-height: 60px; }
.cto-cell.is-wait { background: color-mix(in srgb, var(--kt-approve) 6%, var(--cto-cell)); }
.cto-cell.is-span { grid-row: span 2; }
.cto-kcard { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 6px 8px; font-size: 12.5px; display: grid; gap: 2px; min-width: 0; text-align: left; color: var(--text); font-family: inherit; }
.cto-kcard .cto-ktop { display: flex; justify-content: space-between; gap: 6px; color: var(--muted); font-size: 12px; white-space: nowrap; }
.cto-kcard .cto-gate { color: var(--kt-approve); font-weight: 600; }
.cto-kcard .cto-ktitle { font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--text-strong); }
.cto-kcard .cto-kfocus { color: var(--text); }
.cto-kcard .cto-kmeta { color: var(--muted); font-size: 12px; }
.cto-kcard .kt-btn { justify-self: start; margin-top: 4px; }
.cto-kcard.is-live { cursor: pointer; } /* its border says its state: kit.ts */
.cto-kcard.is-real { cursor: pointer; } /* Measured is its tag, not its border */
.cto-kcard.is-new { animation: cto-flash 2.4s ease-out; }
.cto-kmore, .cto-kempty { color: var(--muted); font-size: 12px; padding: 0 4px; }
.cto-pop { position: absolute; z-index: 15; width: 440px; padding: 14px 16px; border-radius: 14px; border: 1px solid var(--accent); background: var(--card); box-shadow: 0 16px 40px rgba(0,0,0,.35); display: grid; gap: 8px; }
.cto-pop-head { display: flex; align-items: center; gap: 8px; }
.cto-pop-head b { font-size: 15px; color: var(--text-strong); }
.cto-pop-head .cto-x { margin-left: auto; border: 0; background: transparent; color: var(--muted); font-size: 18px; cursor: pointer; line-height: 1; }
.cto-pop-facts { color: var(--text); font-size: 13px; }
.cto-decisions { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; font-size: 14px; color: var(--text-strong); }
.cto-decisions li { display: grid; grid-template-columns: 72px 1fr; gap: 8px; }
.cto-decisions li b { font-weight: 600; white-space: nowrap; }
.cto-pop-act { display: flex; gap: 8px; margin-top: 2px; }

.cto-ledger-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 6px; }
.cto-kind { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.cto-was { color: var(--muted); font-size: 12px; }
.cto-defect { color: var(--kt-warn); font-size: 12px; }
.cto-ids { white-space: nowrap; font-size: 13px; }
.cto-ids .cto-was { font-family: var(--font-body, sans-serif); }
.cto-ids .cto-was.kt-mono { font-family: var(--mono, ui-monospace, monospace); }
.cto-table tr.is-real td { background: color-mix(in srgb, var(--accent) 6%, transparent); }
.cto-table tr.is-new td { animation: cto-flash 2.4s ease-out; }
.cto-src { display: flex; gap: 6px; align-items: center; white-space: nowrap; }
.cto-notes { color: var(--muted); font-size: 13px; }
.cto-notes summary { cursor: pointer; color: var(--text); }
.cto-notes ul { margin: 8px 0 0; padding-left: 18px; display: grid; gap: 4px; }
.cto-assume table, .cto-measured table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
.cto-assume th, .cto-assume td, .cto-measured th, .cto-measured td { text-align: left; padding: 6px 12px 6px 0; border-top: 1px solid var(--border); vertical-align: top; }
.cto-assume th, .cto-measured th { font-weight: 600; color: var(--text-strong); }
.cto-assume td:first-child { color: var(--text-strong); white-space: nowrap; }
.cto-measured h3 { margin: 0 0 4px; }
.cto-measured .cto-est { color: var(--muted); }
.cto-honest { margin: 6px 0 0; color: var(--muted); font-size: 13px; }
.cto-toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 30; padding: 10px 16px; border-radius: 12px; background: var(--bg-hover); border: 1px solid var(--border); font-size: 14px; color: var(--text-strong); max-width: 640px; }

/* Delivery detail: built from the CTO view's cards and charts and the board's pills, chips and icons */
.cto-item-head { display: flex; align-items: center; gap: 8px 12px; flex-wrap: wrap; }
.cto-item-head .kt-run-title { margin: 0; }
.cto-item-head .cto-org { color: var(--text); font-size: 14px; }
.cto-item-now { margin: -6px 0 0; color: var(--text-strong); font-size: 14px; }
.cto-item-act { display: flex; gap: 8px; flex-wrap: wrap; }
.cto-item-cards { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.cto-value .cto-of { font-size: .5em; margin-left: 6px; } /* half the number: as big as the board's "/38" */
.cto-chips { display: flex; gap: 4px; flex-wrap: wrap; margin-top: 14px; }
.cto-chip { width: 26px; height: 26px; display: inline-grid; place-items: center; flex: none; border-radius: 8px; border: 2px solid var(--kt-ok-solid); background: var(--kt-ok-solid); color: #fff; }
.cto-chip.is-small { width: 22px; height: 22px; border-radius: 7px; }
.cto-chip.is-idle { border-style: dashed; border-color: var(--border-strong); background: transparent; color: var(--muted); opacity: .7; }
.cto-chip.is-back { border-color: var(--vs-rework); background: color-mix(in srgb, var(--vs-rework) 18%, transparent); color: var(--text-strong); }
.cto-chip.is-wait { border-color: var(--vs-person); background: color-mix(in srgb, var(--vs-person) 18%, transparent); color: var(--text-strong); }
.cto-chip.is-plain { border-color: var(--border-strong); background: transparent; color: var(--text-strong); }
.cto-segs { border: 0; background: transparent; padding: 0; margin-top: 14px; width: 100%; cursor: pointer; }
.cto-segs i { height: 10px; }
.cto-legend > button:disabled { cursor: default; color: var(--muted); }
.cto-legend > button .kt-role-icon { color: var(--vs-rework); }
.cto-gatecell { display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; font-weight: 600; }
.cto-item-chain { display: flex; gap: 18px; align-items: center; flex-wrap: wrap; margin-top: 10px; }
.cto-chainpart { display: flex; gap: 10px; align-items: flex-start; }
.cto-chainpart b, .cto-chainpart .cto-link { font-size: 15px; color: var(--text-strong); }
.cto-chainpart .cto-link { color: var(--accent); }
.cto-item-arrow { font-size: 22px; color: var(--muted); }
.cto-item-twinrow { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-top: 12px; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--border); background: var(--cto-glass); }
.cto-item-twinrow > div { flex: 1 1 320px; }
.cto-vs-plot { margin-top: 10px; }
.cto-vs-plot text { font-size: 12px; fill: var(--muted); font-variant-numeric: tabular-nums; }
.cto-vs-plot text.is-strong { fill: var(--text-strong); font-weight: 600; font-size: 13px; }
.cto-vs-plot .cto-vs-lane { fill: var(--muted); }
.cto-vs-chip rect { fill: var(--kt-ok-solid); }
.cto-vs-chip .kt-role-icon { color: #fff; }
.cto-vs-chip.is-wait rect { fill: color-mix(in srgb, var(--vs-person) 22%, var(--card)); stroke: var(--vs-person); stroke-width: 1.5; }
.cto-vs-chip.is-wait .kt-role-icon { color: var(--text-strong); }
.cto-vs-tick { stroke: var(--border-strong); stroke-dasharray: 2 3; }
.cto-vs-moment circle { fill: var(--card); stroke: var(--border-strong); stroke-width: 1.5; }
.cto-vs-moment .kt-role-icon { color: var(--text-strong); }
.cto-vs-moment.is-wait circle { stroke: var(--vs-person); }
.cto-vs-moment.is-ok circle { stroke: var(--kt-ok); }
.cto-vs-moment.is-back circle { stroke: var(--vs-rework); }
.cto-vs-seg path { transition: filter .15s; }
.cto-vs-seg:hover path { filter: brightness(1.12); }
.cto-vs-seg.is-hl path { stroke: var(--text-strong); stroke-width: 2; }
.cto-vs-seg.is-hl text.is-strong { fill: var(--accent); }

/* the other two views: rows, cards and headings that open the next layer */
.cto-link-value { border: 0; background: transparent; padding: 0; font-family: inherit; color: var(--text-strong); cursor: pointer; text-align: left; display: block; }
.cto-link-value:hover { color: var(--accent); }
.cto-row-pick { cursor: pointer; }
.cto-row-pick:hover td { background: var(--cto-glass); }
.cto-row-pick:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
.cto-link-value:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 6px; }
.cto-table tr.is-hl td { animation: cto-flash 2.4s ease-out 2; background: var(--cto-fresh); }
.cto-kcard.is-hl { outline: 2px solid var(--accent); outline-offset: 2px; }
.cto-pick { cursor: pointer; }
.cto-kb-h button, .cto-lane button { border: 0; background: transparent; padding: 0; font: inherit; color: inherit; cursor: pointer; text-align: left; display: inline-flex; align-items: center; gap: 6px; }
.cto-kb-h button { display: block; }
.cto-kb-h button:hover b, .cto-lane button:hover { color: var(--accent); }
.cto-lane .kt-role-icon { color: var(--kt-approve); }
.cto-gate { display: inline-flex; align-items: center; gap: 4px; }
.cto-filter { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--accent); border-radius: 999px; padding: 1px 4px 1px 10px; font-size: 13px; color: var(--text-strong); background: var(--cto-fresh); }
.cto-filter button { border: 0; background: transparent; cursor: pointer; color: var(--muted); font: inherit; }
.cto-hit.is-pick { cursor: pointer; }
@media (max-width: 960px) { .cto-item-cards { grid-template-columns: 1fr 1fr; } }

.cto-root.is-projection { position: fixed; inset: 0; z-index: 2147483000; overflow: auto; background: var(--bg); font-size: 18px; padding: 24px 48px 60px; }
.cto-root.is-projection .cto-hero h2 { font-size: 46px; }
.cto-root.is-projection .cto-value { font-size: 56px; }
.cto-root.is-projection .cto-mini text { font-size: 15px; }
.cto-root.is-projection .cto-mini text.is-strong { font-size: 16px; }
.cto-root.is-projection .cto-noproj { display: none !important; }

.cto-print-only { display: none; }
@media print {
  @page { size: A4 landscape; margin: 10mm; }
  body * { visibility: hidden; }
  .cto-root, .cto-root * { visibility: visible; }
  .cto-root { position: absolute; left: 0; top: 0; width: 100%; padding: 0; font-size: 11px; }
  .cto-root .cto-noprint, .cto-root .cto-tip, .cto-root .cto-pop, .cto-root .cto-toast, .cto-root .cto-calc, .cto-root .cto-link { display: none !important; }
  .cto-lines button:not([aria-pressed="true"]) { display: none; }
  .cto-print-only { display: block; color: var(--muted); margin: 4px 0 8px; }
  .cto-card, .cto-cell, .cto-kcard, .cto-table tr { break-inside: avoid; }
  .cto-flow { break-before: page; }
  .cto-hero h2 { font-size: 24px; } .cto-value { font-size: 28px; }
  .cto-plot { height: 220px; }
}
@media (max-width: 1180px) { .cto-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 960px) { .cto-cards { grid-template-columns: 1fr; } .cto-kanban { grid-template-columns: 1fr; } .cto-cell.is-span { grid-row: auto; } .cto-pop { width: auto; left: 12px !important; right: 12px !important; } }
`, pa = ".kt-kpi, .cto-cards > .cto-card", ma = ".kt-card, .kt-experts, .kt-kb, .kt-sign, .kt-start, .cto-root > section.cto-card", ha = `
.kt-root { --kit-r: 16px; --kit-r-cell: 10px; --kit-pad-kpi: 16px 18px; --kit-pad-block: 16px 20px; --kit-gap-row: 12px; --kit-gap-block: 16px;
  --kit-ok: color-mix(in srgb, var(--kt-ok) 55%, var(--border)); --kit-wait: color-mix(in srgb, var(--kt-approve) 55%, var(--border));
  --kit-run: color-mix(in srgb, var(--kt-run) 55%, var(--border)); --kit-bad: color-mix(in srgb, var(--kt-bad) 55%, var(--border)); gap: var(--kit-gap-block); }
${`${pa}, ${ma}, .kt-graph, .kt-lane`} { border-radius: var(--kit-r); border: 1px solid var(--border); }
${pa}, ${ma} { background-color: var(--card); }
${pa} { position: relative; overflow: hidden; padding: var(--kit-pad-kpi); }
.kt-kpi::after, .cto-cards > .cto-card::after { content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
  background: radial-gradient(90% 70% at 100% 0%, color-mix(in srgb, var(--text) 4%, transparent), transparent 70%); }
${ma} { padding: var(--kit-pad-block); margin: 0; }
.kt-kpis, .cto-cards { gap: var(--kit-gap-row); align-items: stretch; }
.cto-kcard, .kt-kb-chip, .cto-cell, .cto-lane { border-radius: var(--kit-r-cell); }

.kt-kpi-label, .cto-eyebrow { font-size: .93em; font-weight: 650; color: var(--muted); letter-spacing: .04em; }
.kt-kpi-big, .cto-value { font-size: 2.85em; font-weight: 800; letter-spacing: -.03em; line-height: 1.1; font-variant-numeric: tabular-nums; color: var(--text-strong); text-shadow: none; }
.kt-kpi-of, .cto-of { font-weight: 700; letter-spacing: 0; color: var(--muted); }
.kt-kpi-of { font-size: 1.43em; } /* beside the number; the CTO view's "credits" and "/37" sit inside it at .5em: the same 20 px */
.kt-card-head h2, .kt-experts-title, .kt-kb-head b, .kt-sign-head h2, .cto-chart-head h3, .cto-flow-head h3, .cto-ledger-head h3 { margin: 0; font-size: 1.1em; font-weight: 700; color: var(--text-strong); letter-spacing: 0; }
.kt-kb-head b { display: inline-flex; align-items: center; gap: 6px; }
.kt-kb-head b .kt-role-icon { color: var(--kt-info); }
.kt-sign-done > .kt-role-icon { vertical-align: -3px; color: var(--kt-ok); }

/* the crumb of a view opened from another: where it is, the way back */
.kit-crumb { display: flex; align-items: center; gap: 6px 8px; flex-wrap: wrap; font-size: .93em; color: var(--muted); }
.kit-crumb button:not(.kt-btn) { border: 0; background: transparent; padding: 0; font: inherit; color: var(--accent); cursor: pointer; }
.kit-crumb button:not(.kt-btn):hover { text-decoration: underline; text-underline-offset: 3px; }
.kit-crumb b { color: var(--text-strong); font-weight: 600; }
.kit-crumb .kt-grow { flex: 1; }
.kt-where-why { padding: 2px 10px; border-radius: 999px; background: color-mix(in srgb, var(--text) 7%, transparent); color: var(--text); } /* a note, not a state: no border */

/* a border says a state */
/* (under .kt-root: a state outranks the frame rules above, \`.cto-root > section.cto-card\` among them) */
.kt-root .kt-kpi-tests.is-green, .kt-root .kt-wall.is-green, .kt-root .kt-sign.is-signed, .kt-root .cto-card.is-ok { border-color: var(--kit-ok); }
.kt-root .kt-sign:not(.is-signed), .kt-root .cto-card.is-wait { border-color: var(--kit-wait); }
.kt-root .cto-card.is-bad { border-color: var(--kit-bad); }
.kt-kpi-tests.is-green .kt-kpi-big, .kt-kpi-gates .kt-kpi-big, .cto-card.is-ok .cto-value { color: var(--kt-ok); }
.cto-card.is-bad .cto-value { color: var(--kt-bad); }
.cto-kcard { border-color: var(--border); box-shadow: none; }
.cto-kcard.is-live.is-wait { border-color: var(--kit-wait); }
.cto-kcard.is-live.is-agent { border-color: var(--kit-run); }
/* only a run in progress glows */
.kt-root.is-live .kt-kpi-tests.is-green, .kt-root.is-live .kt-wall.is-green { box-shadow: 0 0 34px -12px var(--kt-ok); }
.cto-kcard.is-live { box-shadow: 0 0 0 2px color-mix(in srgb, var(--kt-approve) 18%, transparent); }
.cto-kcard.is-live.is-agent { box-shadow: 0 0 0 2px color-mix(in srgb, var(--kt-run) 18%, transparent); }
`, ga = 5e3;
function _a(e, t, n) {
	if (typeof URL.createObjectURL != "function") return !1;
	let r = document.createElement("a");
	return r.href = URL.createObjectURL(new Blob([e], { type: n })), r.download = t, document.body.append(r), r.click(), setTimeout(() => {
		URL.revokeObjectURL(r.href), r.remove();
	}, 0), !0;
}
function va({ onOpen: e, onItem: t = () => {}, onState: n, returning: s = !1, entry: l, pollMs: u = ga, projection: m = !1, onProjection: h }) {
	let g = c(), [_, y] = o(null), [b, x] = o(""), [S, C] = o(l?.line ?? -1), [w, T] = o(l?.type ?? "all"), [E, D] = o(!!l?.real), [O, k] = o(l?.size ?? null), [A, j] = o(l?.week ?? null), [P, F] = o(l?.defects ?? !1), [I, L] = o(null), [R, z] = o(12), [B, V] = o(""), [ee, te] = o(!1), [ne, re] = o(!1), [ie, ae] = o(!1), [oe, se] = o(""), [ce, le] = o(/* @__PURE__ */ new Set()), H = a(null), ue = a(null), de = a(null);
	r(() => {
		let e = !0, t, n = async () => {
			try {
				let t = await g.get(v.cto());
				if (!e) return;
				let n = new Set(t.items.flatMap((e) => e.real ? [e.real] : []));
				if (H.current) {
					let e = [...n].filter((e) => !H.current?.has(e));
					e.length && le((t) => /* @__PURE__ */ new Set([...t, ...e]));
				}
				H.current = n, y(t), x("");
			} catch (t) {
				e && x(Z(t));
			}
			e && (t = setTimeout(() => void n(), u));
		};
		return n(), () => {
			e = !1, clearTimeout(t);
		};
	}, [g, u]), r(() => {
		if (!oe) return;
		let e = setTimeout(() => se(""), 3600);
		return () => clearTimeout(e);
	}, [oe]), r(() => {
		if (!m) return;
		let e = (e) => e.key === "Escape" && h?.(!1);
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	}, [m, h]), r(() => {
		let e = () => ae(!0), t = () => ae(!1);
		return window.addEventListener("beforeprint", e), window.addEventListener("afterprint", t), () => {
			window.removeEventListener("beforeprint", e), window.removeEventListener("afterprint", t);
		};
	}, []);
	let U = i(() => _ ? Yr(_.items) : {
		S: 0,
		M: 0,
		L: 0
	}, [_]), W = i(() => _ ? Zr(_, S, U) : null, [
		_,
		S,
		U
	]), fe = i(() => _ ? ei(_.items, _.meta, S) : [], [_, S]), pe = i(() => _ ? ti(_.items, S, w, E, ce, {
		size: O,
		week: A,
		defects: P
	}) : [], [
		_,
		S,
		w,
		E,
		ce,
		O,
		A,
		P
	]), me = () => ({
		...S >= 0 ? { line: S } : {},
		...w === "all" ? {} : { type: w },
		...O ? { size: O } : {},
		...A ? { week: A } : {},
		...E ? { real: !0 } : {},
		...P ? { defects: !0 } : {}
	}), he = a(me);
	he.current = me;
	let G = a(!0);
	r(() => {
		G.current ? G.current = !1 : n?.(me());
	}, [
		S,
		w,
		E,
		O,
		A,
		P
	]);
	let ge = a(!1);
	if (r(() => {
		if (!_ || ge.current || !l) return;
		ge.current = !0;
		let e = (e, t = "start") => void (s || setTimeout(() => document.querySelector(e)?.scrollIntoView?.({
			behavior: "smooth",
			block: t
		}), 80));
		l.at && e(`[data-anchor="${l.at}"]`);
		let t = l.hl;
		if (!t) return;
		let r = (e) => e.real === t || e.issue === t;
		L(t), setTimeout(() => {
			L(null), n?.(he.current());
		}, 6e3);
		let i = ti(_.items, S, w, E, ce, {
			size: O,
			week: A,
			defects: P
		}).findIndex(r);
		if (i >= 0) {
			z((e) => Math.max(e, i + 1)), e(`[data-key="${t}"]`, "center");
			return;
		}
		let a = ti(_.items, -1, "all", !1, ce).findIndex(r), o = a < 0 ? _.items.find(r) : void 0;
		a >= 0 || o ? (Object.keys(me()).length && se("這筆交付不在原先的篩選範圍內，目前已顯示所有業務線與類型。"), C(-1), T("all"), D(!1), k(null), F(!1), j(o ? _.meta.weeks.filter((e) => e <= o.ship).pop() ?? null : null), z(Math.max(12, o ? 30 : a + 1)), e(`[data-key="${t}"]`, "center")) : _.wip.some((e) => e.real === t || e.issue === t) && e(`[data-key="${t}"]`, "center");
	}, [_]), !_ || !W) return /* @__PURE__ */ p("div", {
		className: "kt-root cto-root",
		"data-testid": "cto-root",
		children: [
			/* @__PURE__ */ f("style", { children: qn }),
			/* @__PURE__ */ f("style", { children: fa }),
			/* @__PURE__ */ f("style", { children: ha }),
			/* @__PURE__ */ f("p", {
				className: "cto-dim",
				children: b ? `無法取得 CTO 檢視的資料： ${b}` : "正在讀取交付資料…"
			})
		]
	});
	let K = _.meta, _e = S < 0 ? "所有業務線" : N(K.lines[S]), ve = S < 0 ? `研發中心 ${W.seats} 人 · ${K.lines.length} 條業務線` : `${N(K.lines[S])} · ${W.seats} 人`, q = W.steady, ye = Number(B) > 0 ? `$${Ur(W.built.length * W.adv * Number(B))}` : "—", be = (e) => {
		T(e), z(12);
	}, xe = () => de.current?.scrollIntoView?.({
		behavior: "smooth",
		block: "start"
	}), Se = _.items.filter((e) => e.real).sort((e, t) => e.ship < t.ship ? 1 : e.ship > t.ship ? -1 : 0), J = _.items.find((e) => e.real && (S < 0 || e.line === S)) ?? _.items.find((e) => e.real), Ce = async (t) => {
		try {
			let n = (await g.get(v.ctoFlow(t))).segments.find((e) => e.who === "person" && e.gate !== "signoff");
			e({
				...n ? Qi(t, n) : { run: t },
				pick: "latest"
			});
		} catch {
			e({
				run: t,
				pick: "latest"
			});
		}
	}, we = (e) => t(ji(e)), Te = (e) => (t) => {
		t.stopPropagation(), e();
	}, Ee = async (e) => {
		if (ue.current && (ue.current.open = !1), e === "pdf") ae(!0), setTimeout(() => window.print(), 60);
		else if (e === "csv") {
			let e = ti(_.items, S, w, E, ce);
			_a(ni(e, K, U), `CTO-view-delivery-list-${S < 0 ? "All business lines" : M(K.lines[S])}-${K.today}.csv`, "text/csv;charset=utf-8") && se(`已匯出 ${Q(e.length)} 筆 (${_e}${w === "all" ? "" : ` · ${$(Rr[w])}`}${E ? " · 僅實測" : ""})`);
		} else try {
			let e = await g.get(v.ctoOffline());
			_a(e.html, e.name, "text/html;charset=utf-8") && se("已下載離線版。資料為當下的快照，無須 Kiro Crew 即可開啟。");
		} catch (e) {
			se(`無法下載離線版： ${Z(e)}`);
		}
	};
	return /* @__PURE__ */ p("div", {
		className: `kt-root cto-root${m ? " is-projection" : ""}${ie ? " is-printing" : ""}`,
		"data-testid": "cto-root",
		children: [
			/* @__PURE__ */ f("style", { children: qn }),
			/* @__PURE__ */ f("style", { children: fa }),
			/* @__PURE__ */ f("style", { children: ha }),
			/* @__PURE__ */ p("header", {
				className: "cto-top",
				children: [
					/* @__PURE__ */ p("span", {
						className: "cto-tag",
						title: "Larkspur Outfitters 是虛構公司。歷史交付資料依「假設」產生。標記為「實測」的交付是已簽核的實際執行項目，也包含從其他電腦匯入的記錄。",
						children: [
							"模擬公司 · ",
							W.real,
							" 筆實測"
						]
					}),
					/* @__PURE__ */ p("span", {
						className: "cto-org",
						children: [
							K.company ?? "Larkspur Outfitters",
							" · ",
							ve,
							" · 導入 AI-DLC 後第 12 週"
						]
					}),
					/* @__PURE__ */ f("span", { className: "cto-grow" }),
					/* @__PURE__ */ p("details", {
						className: "cto-dl cto-noprint cto-noproj",
						ref: ue,
						children: [/* @__PURE__ */ f("summary", {
							className: "kt-btn",
							children: "下載 ▾"
						}), /* @__PURE__ */ p("div", {
							className: "cto-menu",
							children: [
								/* @__PURE__ */ f("button", {
									type: "button",
									onClick: () => void Ee("pdf"),
									children: "PDF（列印版，A4 橫向）"
								}),
								/* @__PURE__ */ f("button", {
									type: "button",
									onClick: () => void Ee("csv"),
									children: "交付清單（CSV，套用目前篩選條件）"
								}),
								/* @__PURE__ */ f("button", {
									type: "button",
									onClick: () => void Ee("html"),
									children: "離線版（HTML，無須 Crew 即可開啟）"
								})
							]
						})]
					})
				]
			}),
			b && /* @__PURE__ */ p("div", {
				className: "kt-banner",
				role: "status",
				children: [
					"無法更新 CTO 檢視： ",
					b,
					"。目前顯示上次取得的資料。"
				]
			}),
			/* @__PURE__ */ p("section", {
				className: "cto-hero",
				children: [
					/* @__PURE__ */ p("h2", { children: [
						"相同的 ",
						W.seats,
						" 人：比較最近 12 週與導入 AI-DLC 前 12 週"
					] }),
					/* @__PURE__ */ p("p", { children: ["模擬公司的歷史資料依下列假設產生 · 只計入已簽核的交付", W.real ? /* @__PURE__ */ p(d, { children: [" · ", /* @__PURE__ */ p("button", {
						type: "button",
						className: "cto-link",
						onClick: () => {
							D(!0), z(12), xe();
						},
						title: "在交付清單中只顯示實測項目",
						children: [W.real, " 筆來自實際執行（實測）"]
					})] }) : " · 尚無實測"] }),
					/* @__PURE__ */ p("p", {
						className: "cto-honest",
						children: ["標記為「實測」的資料來自實際執行。 ", /* @__PURE__ */ f("button", {
							type: "button",
							className: "cto-link",
							onClick: () => {
								re(!0), setTimeout(() => document.querySelector("[data-anchor=\"assumptions\"]")?.scrollIntoView?.({
									behavior: "smooth",
									block: "start"
								}), 60);
							},
							children: "查看假設 ▾"
						})]
					}),
					/* @__PURE__ */ p("div", {
						className: "cto-print-only",
						children: [
							"Larkspur Outfitters · ",
							_e,
							" · 匯出時間 ",
							(/* @__PURE__ */ new Date()).toLocaleString("en-US", { hour12: !1 }),
							" · 計算方式見頁尾"
						]
					})
				]
			}),
			/* @__PURE__ */ f("nav", {
				className: "cto-lines",
				"aria-label": "業務線",
				children: [-1, ...K.lines.map((e, t) => t)].map((e) => /* @__PURE__ */ p("button", {
					type: "button",
					"aria-pressed": S === e,
					onClick: () => {
						C(e), z(12);
					},
					children: [/* @__PURE__ */ f("b", { children: e < 0 ? "全部" : N(K.lines[e]) }), /* @__PURE__ */ p("span", { children: [
						"交付量 ",
						$r(_.items, e).toFixed(1),
						"×"
					] })]
				}, e))
			}),
			/* @__PURE__ */ p("section", {
				className: "cto-cards",
				children: [
					/* @__PURE__ */ p("article", {
						className: `cto-card${ce.size ? " cto-flash" : ""}`,
						"aria-label": "更多",
						"data-anchor": "more",
						children: [
							/* @__PURE__ */ f("div", {
								className: "cto-eyebrow",
								children: "更多"
							}),
							/* @__PURE__ */ p("button", {
								type: "button",
								className: "cto-value cto-link-value",
								"data-testid": "cto-more",
								onClick: xe,
								title: "查看交付清單",
								children: [W.ratio.toFixed(1), "×"]
							}),
							/* @__PURE__ */ p("div", {
								className: "cto-desc",
								children: [
									"交付量 · 同樣是 ",
									W.seats,
									" 人"
								]
							}),
							/* @__PURE__ */ f(Li, { m: W }),
							/* @__PURE__ */ f("div", {
								className: "cto-legend",
								children: zr.map((e) => /* @__PURE__ */ p("button", {
									type: "button",
									"aria-pressed": w === e,
									title: `${W.count(W.before, e)} 筆在前 12 週交付。按一下即可篩選下方的交付清單。`,
									onClick: () => {
										be(w === e ? "all" : e), de.current?.scrollIntoView({ behavior: "smooth" });
									},
									children: [
										/* @__PURE__ */ f("i", {
											className: "cto-sw",
											style: { background: Vr[e] }
										}),
										$(Rr[e]),
										/* @__PURE__ */ f("b", { children: Q(W.count(W.agent, e)) })
									]
								}, e))
							})
						]
					}, `more-${ce.size}`),
					/* @__PURE__ */ p("article", {
						className: "cto-card",
						"aria-label": "更快",
						"data-anchor": "fast",
						children: [
							/* @__PURE__ */ f("div", {
								className: "cto-eyebrow",
								children: "更快"
							}),
							/* @__PURE__ */ p("button", {
								type: "button",
								className: "cto-value cto-link-value",
								"data-testid": "cto-fast",
								onClick: () => {
									k("L"), z(12), xe();
								},
								title: "查看大型需求的交付",
								children: [
									Wr(U.L),
									" 天 → ",
									W.cycle("L") ? `${Wr(W.cycle("L"))} 天` : "—"
								]
							}),
							/* @__PURE__ */ f("div", {
								className: "cto-desc",
								children: "大型需求的交付週期 · 按一列可查看該規模的交付"
							}),
							/* @__PURE__ */ f(Ri, {
								m: W,
								base: U,
								onPick: (e) => {
									k(e), z(12), xe();
								}
							}),
							/* @__PURE__ */ p("div", {
								className: "cto-legend",
								children: [/* @__PURE__ */ p("span", { children: [/* @__PURE__ */ f("i", {
									className: "cto-dot",
									style: { background: "var(--deemph)" }
								}), "導入前"] }), /* @__PURE__ */ p("span", { children: [/* @__PURE__ */ f("i", {
									className: "cto-dot",
									style: { background: "var(--s4)" }
								}), "現在"] })]
							}),
							/* @__PURE__ */ p("div", {
								className: "cto-foot",
								children: [/* @__PURE__ */ p("span", { children: [
									"新應用程式與新功能平均提早 ",
									Wr(W.adv),
									" 天上線"
								] }), /* @__PURE__ */ f("button", {
									type: "button",
									className: "cto-link",
									onClick: () => te((e) => !e),
									children: ee ? "收合 ▾" : "估算效益 ▸"
								})]
							}),
							ee && /* @__PURE__ */ p("label", {
								className: "cto-calc",
								children: [
									"每個項目每日毛利 $",
									/* @__PURE__ */ f("input", {
										type: "number",
										min: 0,
										step: 100,
										value: B,
										onChange: (e) => V(e.target.value),
										placeholder: "輸入金額",
										autoFocus: !0
									}),
									"，估算效益為 ",
									/* @__PURE__ */ f("b", {
										"data-testid": "cto-value",
										children: ye
									})
								]
							})
						]
					}),
					/* @__PURE__ */ p("article", {
						className: "cto-card",
						"aria-label": "更省",
						"data-anchor": "cheap",
						children: [
							/* @__PURE__ */ f("div", {
								className: "cto-eyebrow",
								children: "更省"
							}),
							/* @__PURE__ */ p("div", {
								className: "cto-value",
								"data-testid": "cto-cheap",
								children: [
									"−",
									Math.round((1 - W.unit / K.dayRate) * 100),
									"%"
								]
							}),
							/* @__PURE__ */ f("div", {
								className: "cto-desc",
								children: "每人日的工作成本（估算方式見「假設」）"
							}),
							/* @__PURE__ */ f(Ui, {
								m: W,
								meta: K
							}),
							/* @__PURE__ */ p("div", {
								className: "cto-foot",
								children: [/* @__PURE__ */ p("span", { children: [
									"最近 12 週相當於省下 $",
									Ur(W.save),
									" 的研發支出"
								] }), J?.real && /* @__PURE__ */ f("button", {
									type: "button",
									className: "cto-link",
									onClick: () => we(J),
									title: `${J.t}：代理用量、人員工時與決策`,
									children: "查看一筆實測交付的用量 ↗"
								})]
							})
						]
					}),
					/* @__PURE__ */ p("article", {
						className: "cto-card",
						"aria-label": "更穩定",
						"data-anchor": "steady",
						children: [
							/* @__PURE__ */ f("div", {
								className: "cto-eyebrow",
								children: "更穩定"
							}),
							/* @__PURE__ */ p("button", {
								type: "button",
								className: "cto-value cto-link-value",
								"data-testid": "cto-steady",
								onClick: () => {
									F(!0), z(12), xe();
								},
								title: "查看發佈後發現缺陷的交付",
								children: [
									q.before.toFixed(1),
									" → ",
									q.now.toFixed(1)
								]
							}),
							/* @__PURE__ */ f("div", {
								className: "cto-desc",
								children: "每 100 筆新應用程式與新功能的發佈後缺陷數"
							}),
							/* @__PURE__ */ f(Hi, { m: W }),
							/* @__PURE__ */ p("div", {
								className: "cto-foot cto-foot-steady",
								children: [/* @__PURE__ */ f("span", {
									"data-testid": "cto-caught",
									children: q.reals ? `${q.reals} 筆實測交付 在發佈前發現 ${Q(q.caughtAll)} 項問題 ：檢查 ${q.caught.checks} · 審查 ${q.caught.review} · 人工 ${q.caught.person}` : "發佈前發現的問題（僅計入實測交付）"
								}), q.risks[0] && /* @__PURE__ */ p("button", {
									type: "button",
									className: "cto-link",
									"data-testid": "cto-risk",
									onClick: () => t({
										...ji(q.risks[0].item),
										at: Math.round(q.risks[0].at)
									}),
									title: `${q.risks[0].item.t}：負責人退回時記於 ${$(q.risks[0].gate)} 關卡`,
									children: [
										"攔下的風險： ",
										q.risks[0].what,
										q.risks[0].amount == null ? "" : ` ${Hr(q.risks[0].amount)}`,
										" ↗"
									]
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ p("details", {
				className: "cto-notes cto-assume",
				"data-anchor": "assumptions",
				"data-testid": "cto-assumptions",
				open: ne || ie || void 0,
				onToggle: (e) => re(e.currentTarget.open),
				children: [/* @__PURE__ */ f("summary", { children: "數字採用的假設（模擬公司）" }), /* @__PURE__ */ p("table", { children: [/* @__PURE__ */ f("thead", { children: /* @__PURE__ */ p("tr", { children: [
					/* @__PURE__ */ f("th", { children: "假設" }),
					/* @__PURE__ */ f("th", { children: "數值" }),
					/* @__PURE__ */ f("th", { children: "用途" })
				] }) }), /* @__PURE__ */ p("tbody", { children: [
					/* @__PURE__ */ p("tr", { children: [
						/* @__PURE__ */ f("td", { children: "公司" }),
						/* @__PURE__ */ p("td", { children: [
							K.company ?? "Larkspur Outfitters",
							" （虛構）· ",
							K.lines.length,
							" 條業務線 × ",
							K.peoplePerLine,
							" 人 ＝ ",
							K.lines.length * K.peoplePerLine
						] }),
						/* @__PURE__ */ f("td", { children: "用於計算交付量和成本的人數" })
					] }),
					/* @__PURE__ */ p("tr", { children: [
						/* @__PURE__ */ f("td", { children: "純人工作業" }),
						/* @__PURE__ */ p("td", { children: [
							"小型 ",
							K.eq.S,
							" · 中型 ",
							K.eq.M,
							" · 大型 ",
							K.eq.L,
							" 人日／每筆交付"
						] }),
						/* @__PURE__ */ f("td", { children: "供計算等效工作量及估算實測工作量" })
					] }),
					/* @__PURE__ */ p("tr", { children: [
						/* @__PURE__ */ f("td", { children: "與代理團隊合作" }),
						/* @__PURE__ */ p("td", { children: [
							"小型 ",
							K.human.S,
							" · 中型 ",
							K.human.M,
							" · 大型 ",
							K.human.L,
							" 人日／每筆交付（僅計人員工時）"
						] }),
						/* @__PURE__ */ f("td", { children: "供計算人員成本及估算實測工作量" })
					] }),
					/* @__PURE__ */ p("tr", { children: [
						/* @__PURE__ */ f("td", { children: "每人日成本" }),
						/* @__PURE__ */ p("td", { children: [
							"$",
							Q(K.dayRate),
							" (",
							K.currency ?? "USD",
							"，含所有成本）"
						] }),
						/* @__PURE__ */ f("td", { children: "供比較導入前的人力成本與目前的人力部分" })
					] }),
					/* @__PURE__ */ p("tr", { children: [
						/* @__PURE__ */ f("td", { children: "代理訂閱席位" }),
						/* @__PURE__ */ p("td", { children: [
							"$",
							K.seatUsdMonth,
							" ／人／月 × ",
							K.months,
							" 個月（匯率 ",
							K.fx,
							")"
						] }),
						/* @__PURE__ */ f("td", { children: "計入代理訂閱成本" })
					] }),
					/* @__PURE__ */ p("tr", { children: [
						/* @__PURE__ */ f("td", { children: "交付量、週期及缺陷" }),
						/* @__PURE__ */ f("td", { children: "使用固定亂數種子產生（scripts/cto_history.py）" }),
						/* @__PURE__ */ f("td", { children: "用於展示交付量、速度、穩定性、每週圖表與模擬資料列。以上資料僅供展示。" })
					] }),
					/* @__PURE__ */ p("tr", { children: [
						/* @__PURE__ */ f("td", { children: "實測執行" }),
						/* @__PURE__ */ p("td", { children: [W.real, " 筆至今"] }),
						/* @__PURE__ */ f("td", { children: "工時、點數、檢查與決策均來自實際執行。工作量估算採用上述假設。" })
					] })
				] })] })]
			}),
			/* @__PURE__ */ p("section", {
				className: "cto-card cto-measured",
				"aria-label": "實測與估算比較",
				"data-anchor": "measured",
				"data-testid": "cto-measured",
				children: [/* @__PURE__ */ f("h3", { children: "實測與估算比較" }), Se.length === 0 ? /* @__PURE__ */ p("p", {
					className: "cto-dim",
					children: [
						"尚無實測。請在團隊看板送出需求並完成簽核。這裡會顯示實際時間、點數和檢查結果，並比較純人工所需的估算工時。",
						" ",
						/* @__PURE__ */ f("button", {
							type: "button",
							className: "cto-link cto-noprint",
							onClick: () => e({ new: "promo" }),
							children: "新需求 ↗"
						})
					]
				}) : /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ p("table", { children: [/* @__PURE__ */ f("thead", { children: /* @__PURE__ */ p("tr", { children: [
					/* @__PURE__ */ f("th", { children: "交付" }),
					/* @__PURE__ */ f("th", { children: "實測：本輪執行" }),
					/* @__PURE__ */ f("th", { children: "估算：純人工" }),
					/* @__PURE__ */ f("th", { children: "估算：與代理團隊協作" })
				] }) }), /* @__PURE__ */ f("tbody", { children: Se.map((e) => /* @__PURE__ */ p("tr", { children: [
					/* @__PURE__ */ p("td", { children: [/* @__PURE__ */ f("button", {
						type: "button",
						className: "cto-link",
						onClick: () => we(e),
						children: e.t
					}), /* @__PURE__ */ p("div", {
						className: "cto-was",
						children: [
							$(Br[e.size]),
							" · ",
							$(Rr[e.kind])
						]
					})] }),
					/* @__PURE__ */ p("td", { children: [
						e.mins == null ? "—" : `${e.mins} 分鐘`,
						" 執行時間 · ",
						e.credits == null ? "未記錄點數" : `${Q(e.credits)} 點數`,
						e.tests ? ` · 檢查 ${e.tests}` : "",
						e.members ? ` · ${e.members} 位成員` : ""
					] }),
					/* @__PURE__ */ p("td", {
						className: "cto-est",
						children: [
							K.eq[e.size],
							" 人日 ≈ $",
							Q(K.eq[e.size] * K.dayRate)
						]
					}),
					/* @__PURE__ */ p("td", {
						className: "cto-est",
						children: [
							K.human[e.size],
							" 人日 人員工時 ≈ $",
							Q(K.human[e.size] * K.dayRate),
							"，另計本輪點數"
						]
					})
				] }, e.real)) })] }), /* @__PURE__ */ f("p", {
					className: "cto-dim",
					children: "左欄資料來自實際執行。兩個估算值皆依你在關卡確認的規模和上述假設計算。"
				})] })]
			}),
			/* @__PURE__ */ f(Ki, {
				weeks: fe,
				today: K.today,
				onWeek: (e) => {
					j(e), z(12), xe();
				}
			}),
			/* @__PURE__ */ f(la, {
				data: _,
				line: S,
				fresh: ce,
				hl: I,
				onOpen: e,
				onItem: t,
				onGateOf: (e) => void Ce(e),
				onLedger: xe
			}),
			/* @__PURE__ */ p("section", {
				className: "cto-card",
				ref: de,
				"aria-label": "交付清單",
				"data-anchor": "ledger",
				children: [
					/* @__PURE__ */ p("div", {
						className: "cto-ledger-head",
						children: [
							/* @__PURE__ */ f("h3", { children: "交付清單" }),
							/* @__PURE__ */ f("div", {
								className: "cto-seg cto-noprint",
								role: "group",
								"aria-label": "類型",
								children: ["all", ...zr].map((e) => /* @__PURE__ */ f("button", {
									type: "button",
									"aria-pressed": w === e,
									onClick: () => be(e),
									children: e === "all" ? "全部" : $(Rr[e])
								}, e))
							}),
							/* @__PURE__ */ f("button", {
								type: "button",
								className: `kt-btn is-small cto-noprint${E ? " is-on" : ""}`,
								"aria-pressed": E,
								onClick: () => {
									D((e) => !e), z(12);
								},
								children: "僅實測"
							}),
							O && /* @__PURE__ */ p("span", {
								className: "cto-filter",
								children: [$(Br[O]), /* @__PURE__ */ f("button", {
									type: "button",
									"aria-label": "取消依規模篩選",
									onClick: () => k(null),
									children: "✕"
								})]
							}),
							A && /* @__PURE__ */ p("span", {
								className: "cto-filter",
								children: [
									"該週起日 ",
									Kr(A),
									/* @__PURE__ */ f("button", {
										type: "button",
										"aria-label": "取消依週篩選",
										onClick: () => j(null),
										children: "✕"
									})
								]
							}),
							P && /* @__PURE__ */ p("span", {
								className: "cto-filter",
								children: ["有發佈後缺陷", /* @__PURE__ */ f("button", {
									type: "button",
									"aria-label": "取消依發佈後缺陷篩選",
									onClick: () => F(!1),
									children: "✕"
								})]
							}),
							/* @__PURE__ */ p("span", {
								className: "cto-dim",
								"data-testid": "cto-ledger-count",
								children: [
									Q(pe.length),
									" 筆",
									E ? "" : "，實測優先",
									" · 按一列可查看交付詳情"
								]
							})
						]
					}),
					/* @__PURE__ */ p("table", {
						className: "cto-table",
						children: [/* @__PURE__ */ f("thead", { children: /* @__PURE__ */ p("tr", { children: [
							/* @__PURE__ */ f("th", { children: "交付" }),
							/* @__PURE__ */ f("th", { children: "業務線" }),
							/* @__PURE__ */ f("th", { children: "類型" }),
							/* @__PURE__ */ f("th", { children: "規模" }),
							/* @__PURE__ */ f("th", { children: "發佈日期" }),
							/* @__PURE__ */ f("th", { children: "週期" }),
							/* @__PURE__ */ f("th", { children: "簽核人" }),
							/* @__PURE__ */ f("th", { children: "Issue · PR" }),
							/* @__PURE__ */ f("th", { children: "來源" })
						] }) }), /* @__PURE__ */ f("tbody", { children: pe.slice(0, R).map((n) => {
							let r = !!n.real && ce.has(n.real);
							return /* @__PURE__ */ p("tr", {
								"data-key": n.real ?? n.issue,
								className: `cto-row-pick${n.real ? " is-real" : ""}${r ? " is-new" : ""}${I && I === (n.real ?? n.issue) ? " is-hl" : ""}`,
								onClick: () => we(n),
								title: "交付詳情",
								tabIndex: 0,
								onKeyDown: (e) => (e.key === "Enter" || e.key === " ") && e.target === e.currentTarget && (e.preventDefault(), we(n)),
								children: [
									/* @__PURE__ */ p("td", { children: [
										/* @__PURE__ */ f("div", { children: n.t }),
										n.tests && (n.real ? /* @__PURE__ */ p("button", {
											type: "button",
											className: "cto-was cto-link",
											onClick: Te(() => e({
												run: n.real,
												focus: "tests"
											})),
											title: "團隊看板上的測試牆",
											children: [
												"檢查有 ",
												n.tests,
												" 項通過 ↗"
											]
										}) : /* @__PURE__ */ p("div", {
											className: "cto-was",
											children: [
												"檢查有 ",
												n.tests,
												" 項通過"
											]
										})),
										n.defects?.length ? /* @__PURE__ */ p("div", {
											className: "cto-defect",
											title: `發佈後回報的缺陷： ${n.defects.join(", ")}`,
											children: [
												"發佈後缺陷 ",
												n.defects.length,
												" · 修正於",
												" ",
												n.defects.map((e) => /* @__PURE__ */ f("button", {
													type: "button",
													className: "cto-link",
													onClick: Te(() => t({ issue: e })),
													children: e
												}, e))
											]
										}) : null,
										n.origin && /* @__PURE__ */ p("button", {
											type: "button",
											className: "cto-was cto-link",
											onClick: Te(() => t({ issue: n.origin })),
											children: ["修正此交付的發佈後缺陷： ", n.origin]
										})
									] }),
									/* @__PURE__ */ f("td", { children: K.lines[n.line] }),
									/* @__PURE__ */ f("td", { children: /* @__PURE__ */ p("span", {
										className: "cto-kind",
										children: [/* @__PURE__ */ f("i", {
											className: "cto-sw",
											style: { background: Vr[n.kind] }
										}), $(Rr[n.kind])]
									}) }),
									/* @__PURE__ */ f("td", { children: $(Br[n.size]) }),
									/* @__PURE__ */ f("td", {
										className: "is-num",
										children: r ? "剛剛" : Kr(n.ship)
									}),
									/* @__PURE__ */ p("td", { children: [/* @__PURE__ */ f("div", { children: n.mins == null ? `${Wr(n.cyc)} 天` : `${n.mins} 分鐘` }), /* @__PURE__ */ p("div", {
										className: "cto-was",
										children: [
											"導入前約 ",
											Wr(U[n.size]),
											" 天"
										]
									})] }),
									/* @__PURE__ */ f("td", { children: n.real ? /* @__PURE__ */ p("button", {
										type: "button",
										className: "cto-link",
										onClick: Te(() => e({
											run: n.real,
											focus: "signoff"
										})),
										title: "團隊看板上的簽核單",
										children: [n.signer, " ↗"]
									}) : n.signer }),
									/* @__PURE__ */ f("td", {
										className: "cto-ids",
										children: n.issue ? /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ p("div", {
											title: n.reporter ? `提出者 ${N(n.reporter)}${n.created ? `，建立於 ${Kr(n.created)}` : ""}` : void 0,
											children: [/* @__PURE__ */ f("span", {
												className: "kt-mono",
												children: n.issue
											}), n.reporter && /* @__PURE__ */ p("span", {
												className: "cto-was",
												children: [" ", N(n.reporter)]
											})]
										}), n.pr ? /* @__PURE__ */ p("div", {
											className: "cto-was kt-mono",
											children: ["PR #", n.pr]
										}) : null] }) : "—"
									}),
									/* @__PURE__ */ f("td", { children: /* @__PURE__ */ f("div", {
										className: "cto-src",
										children: n.real ? /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("span", {
											className: "cto-tag is-real",
											children: "實測"
										}), /* @__PURE__ */ f("button", {
											type: "button",
											className: "kt-btn is-small cto-noprint",
											onClick: Te(() => e({
												run: n.real,
												replay: 30
											})),
											children: "▶ 重播 ↗"
										})] }) : /* @__PURE__ */ f("span", {
											className: "cto-tag",
											children: "模擬"
										})
									}) })
								]
							}, `${n.real ?? n.t}-${n.ship}`);
						}) })]
					}),
					pe.length > R && /* @__PURE__ */ p("button", {
						type: "button",
						className: "kt-btn is-small cto-noprint",
						style: { marginTop: 10 },
						onClick: () => z((e) => e + 30),
						children: [
							"顯示更多（剩餘",
							Q(pe.length - R),
							" 筆）"
						]
					})
				]
			}),
			/* @__PURE__ */ p("details", {
				className: "cto-notes",
				open: ie || void 0,
				children: [/* @__PURE__ */ f("summary", { children: "計算方式" }), /* @__PURE__ */ p("ul", { children: [
					/* @__PURE__ */ f("li", { children: "模擬資料：導入 AI-DLC 前的交付，以及導入後的模擬交付，均依本頁上方的假設產生（使用固定亂數種子）。可用來展示頁面，無法評估團隊效率。只有實際執行且經人工簽核的交付才標為「實測」，實測旁的估算仍依假設計算。" }),
					/* @__PURE__ */ p("li", { children: [
						"資料：Larkspur Outfitters 模擬研發中心（",
						K.lines.length,
						" 條業務線，每條 ",
						K.peoplePerLine,
						" 人）在最近 12 週及導入 AI-DLC 前 12 週的交付記錄",
						W.real ? `，另有 ${W.real} 筆 已簽核的實際交付（含從其他電腦匯入的記錄），標為「實測」` : "",
						"。只計入已簽核的交付。"
					] }),
					/* @__PURE__ */ f("li", { children: "更多：最近 12 週發佈的項目數 ÷ 前 12 週發佈的項目數。兩者的組織與人數相同。" }),
					/* @__PURE__ */ f("li", { children: "更快：交付週期＝發佈日期 − Issue 建立日期。「導入前」是導入 AI-DLC 前 12 週同等規模交付的平均週期。模擬歷史中的週期只是範例數值。" }),
					/* @__PURE__ */ p("li", { children: [
						"更省：每人日工作成本＝（實際人日 × $",
						Q(K.dayRate),
						" ＋代理訂閱費）÷ 完成的等效工作量。各規模的等效工作量：小型 ",
						K.eq.S,
						"、中型 ",
						K.eq.M,
						"、大型 ",
						K.eq.L,
						" 人日。代理協作期間的人力：小型 ",
						K.human.S,
						"、中型 ",
						K.human.M,
						"、大型 ",
						K.human.L,
						" 人日。代理訂閱費為每位每月 ",
						K.seatUsdMonth,
						" 美元，換算匯率為 ",
						K.fx,
						"。以上皆為假設，列在本頁上方與 docs/cto-view-data.md。"
					] }),
					/* @__PURE__ */ f("li", { children: "更穩定：每 100 筆新應用程式與新功能的發佈後缺陷數。發佈後缺陷會另立修正交付，並連回原本的交付。實測交付還沒有發佈後觀察期，因此未納入這項比率。發佈前的問題數來自實測交付中，由檢查、獨立審查或人工審核退回的記錄。負責人可在關卡退回時填寫攔下的風險及金額。" }),
					/* @__PURE__ */ f("li", { children: "效益：輸入每個項目的每日毛利後，系統以「新應用程式與新功能數量 × 平均提早天數 × 每日毛利」估算。" }),
					/* @__PURE__ */ f("li", { children: "交付標籤（類型、規模、業務線）由第一道關卡的角色提議，再由負責人確認。" }),
					/* @__PURE__ */ f("li", { children: "Issue 與 PR：每次交付各有一筆 Issue（提出者與建立日期）和一筆併入 main 的 PR。實測交付以執行分支為 PR，待負責人簽核後合併。發佈後若回報缺陷，會另外建立修正交付，並與原交付互相連結。" })
				] })]
			}),
			oe && /* @__PURE__ */ f("div", {
				className: "cto-toast",
				role: "status",
				children: oe
			})
		]
	});
}
//#endregion
//#region src/setup/plan.ts
var ya = "/api/apps/agent-rd-team/setup";
function ba(e, t) {
	let n = t.method.toUpperCase();
	return n === "POST" ? e.post(t.path, t.body ?? {}) : n === "PUT" ? e.put(t.path, t.body ?? {}) : n === "PATCH" ? e.patch(t.path, t.body ?? {}) : n === "DELETE" ? e.del(t.path) : e.get(t.path);
}
async function xa(e, t, n = () => {}) {
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		n(r, i);
		try {
			await ba(e, i.call);
		} catch (e) {
			if (Ft(e) === 409) continue;
			return {
				step: i,
				message: Z(e)
			};
		}
	}
	return null;
}
function Sa(e, t, n) {
	return `步驟 ${e + 1}／${t}：${n.label}`;
}
//#endregion
//#region src/setup/SetupPanel.tsx
var Ca = "agent-rd-team:setup-hidden", wa = "\n.kt-setup { margin: 12px 16px; padding: 16px 18px; border: 1px solid var(--border, #3a3640); border-radius: 14px;\n  background: color-mix(in srgb, var(--accent, #8a63f2) 8%, var(--card, transparent)); color: var(--text, inherit); }\n.kt-setup h2 { margin: 0 0 4px; font-size: 1.1em; }\n.kt-setup p { margin: 4px 0; color: var(--muted, #938f9b); font-size: .93em; line-height: 1.45; }\n.kt-setup ul { list-style: none; margin: 10px 0; padding: 0; display: grid; gap: 4px; }\n.kt-setup li { display: flex; gap: 8px; align-items: baseline; font-size: .95em; }\n.kt-setup li i { font-style: normal; width: 1.2em; text-align: center; }\n.kt-setup li.is-done i { color: var(--kt-ok, #3ee08f); }\n.kt-setup blockquote { margin: 8px 0; padding: 8px 12px; border-left: 3px solid var(--accent, #8a63f2); font-size: .93em; line-height: 1.45;\n  background: color-mix(in srgb, var(--text, #dcdadf) 5%, transparent); border-radius: 0 8px 8px 0; }\n.kt-setup .kt-setup-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 10px; }\n.kt-setup button { appearance: none; font: inherit; font-weight: 650; padding: 7px 14px; border-radius: 10px; cursor: pointer;\n  border: 1px solid var(--border, #3a3640); background: var(--card, transparent); color: inherit; }\n.kt-setup button.is-primary { background: var(--accent, #8a63f2); border-color: var(--accent, #8a63f2); color: var(--accent-fg, #fff); }\n.kt-setup button.is-link { border-color: transparent; background: none; font-weight: 500; color: var(--muted, #938f9b); text-decoration: underline; }\n.kt-setup button:disabled { opacity: .6; cursor: progress; }\n.kt-setup code { font-size: .9em; padding: 1px 6px; border-radius: 6px; background: color-mix(in srgb, var(--text, #dcdadf) 8%, transparent); }\n.kt-setup .kt-setup-error { color: var(--kt-bad, #ff5d6c); font-size: .93em; margin-top: 8px; }\n.kt-setup details { margin-top: 8px; font-size: .88em; color: var(--muted, #938f9b); }\n";
function Ta() {
	try {
		return localStorage.getItem(Ca) === "1";
	} catch {
		return !1;
	}
}
function Ea({ onOpenRun: e }) {
	let n = c(), [i, s] = o(null), [l, u] = o(""), [d, m] = o(""), [h, g] = o(null), [_, v] = o(""), [y, b] = o(Ta), x = a(!0);
	r(() => (x.current = !0, () => {
		x.current = !1;
	}), []);
	let S = t(async () => {
		try {
			let e = await n.get(ya);
			x.current && (s(e), u(""));
		} catch (e) {
			x.current && u([
				401,
				403,
				404
			].includes(Ft(e)) ? "" : Z(e));
		}
	}, [n]);
	r(() => {
		S();
	}, [S]);
	let C = async () => {
		if (!i) return;
		g(null), v("");
		let e = i.plan, t = await xa(n, e, (t, n) => x.current && m(Sa(t, e.length, n)));
		x.current && (m(""), g(t), await S());
	}, w = async () => {
		if (i) {
			v(""), m("正在開始範例交付…");
			try {
				let t = await n.post("/api/apps/agent-rd-team/runs", {
					requirement: i.example.requirement,
					team: i.example.team
				});
				x.current && t?.run && e?.(t.run);
			} catch (e) {
				x.current && v(Z(e));
			} finally {
				x.current && m("");
			}
		}
	}, T = async () => {
		v(""), m("正在載入交付範例…");
		try {
			let t = await n.post(`${ya}/sample`, {});
			await S(), x.current && t?.run && e?.(t.run);
		} catch (e) {
			x.current && v(Z(e));
		} finally {
			x.current && m("");
		}
	}, E = () => {
		try {
			localStorage.setItem(Ca, "1");
		} catch {}
		b(!0);
	};
	if (l) return /* @__PURE__ */ p("section", {
		className: "kt-setup",
		"data-testid": "kt-setup",
		children: [
			/* @__PURE__ */ f("style", { children: wa }),
			/* @__PURE__ */ p("p", {
				className: "kt-setup-error",
				role: "alert",
				children: ["無法讀取設定狀態： ", l]
			}),
			/* @__PURE__ */ f("div", {
				className: "kt-setup-row",
				children: /* @__PURE__ */ f("button", {
					type: "button",
					onClick: () => void S(),
					children: "再試一次"
				})
			})
		]
	});
	if (!i) return null;
	let D = i.status;
	if (D.ready && y) return null;
	if (!D.ready) {
		let e = D.members.created ?? 0, t = [
			[`${D.workspace.name} 工作區`, D.workspace.done === !0],
			[`${D.members.total} 位團隊成員（已新增${e} 位）`, D.members.done === !0],
			[`公司規章（知識庫內有${D.knowledge.documents} 份文件）`, D.knowledge.done === !0]
		];
		return /* @__PURE__ */ p("section", {
			className: "kt-setup",
			"data-testid": "kt-setup",
			children: [
				/* @__PURE__ */ f("style", { children: wa }),
				/* @__PURE__ */ f("h2", { children: "設定範例團隊" }),
				/* @__PURE__ */ f("p", { children: "Larkspur Outfitters 是一家虛構的戶外用品零售商，有自己的交付團隊及公司規章。按一下即可將團隊與規章加入 Kiro Crew，資料全程留在這台裝置。" }),
				/* @__PURE__ */ f("ul", {
					"aria-label": "範例所需項目",
					children: t.map(([e, t]) => /* @__PURE__ */ p("li", {
						className: t ? "is-done" : "",
						children: [/* @__PURE__ */ f("i", {
							"aria-hidden": !0,
							children: t ? "✓" : "○"
						}), e]
					}, e))
				}),
				/* @__PURE__ */ p("div", {
					className: "kt-setup-row",
					children: [/* @__PURE__ */ f("button", {
						type: "button",
						className: "is-primary",
						disabled: !!d,
						onClick: () => void C(),
						children: "設定範例團隊"
					}), d && /* @__PURE__ */ f("span", {
						role: "status",
						children: d
					})]
				}),
				h && /* @__PURE__ */ p("p", {
					className: "kt-setup-error",
					role: "alert",
					children: [
						"停在「",
						h.step.label,
						"」： ",
						h.message,
						"。再按一次即可從這裡繼續。"
					]
				}),
				D.knowledge.state === "error" && !h && /* @__PURE__ */ f("p", {
					className: "kt-setup-error",
					role: "alert",
					children: "Kiro Crew 無法讀取規章文件。請前往「Knowledge base → Sources」查看原因。確認已登入 Kiro 後，再按一次按鈕。"
				}),
				D.knowledge.registered === !0 && D.knowledge.items === 0 && D.knowledge.state !== "error" && !h && /* @__PURE__ */ f("p", {
					"data-testid": "kt-setup-reading",
					role: "status",
					children: "規章文件已加入 Kiro Crew，尚未讀取。讀取約需一分鐘，並須登入 Kiro（Settings → Kiro account）。如果一直沒有文件，請登入後再按一次按鈕。"
				}),
				D.problems.length > 0 && !h && /* @__PURE__ */ p("p", { children: [
					"無法讀取： ",
					D.problems.join("; "),
					"。你仍可按設定按鈕。"
				] }),
				/* @__PURE__ */ p("details", { children: [
					/* @__PURE__ */ f("summary", { children: "新增項目" }),
					/* @__PURE__ */ f("p", { children: i.disclosure }),
					/* @__PURE__ */ p("p", { children: [
						"如果使用終端機，請執行 ",
						/* @__PURE__ */ f("code", { children: i.terminal }),
						" （請在應用程式資料夾內執行）。"
					] })
				] })
			]
		});
	}
	return /* @__PURE__ */ p("section", {
		className: "kt-setup",
		"data-testid": "kt-setup",
		children: [
			/* @__PURE__ */ f("style", { children: wa }),
			/* @__PURE__ */ f("h2", { children: "範例團隊已就緒" }),
			/* @__PURE__ */ f("p", { children: "把這項需求交給團隊，看看它如何依照 Larkspur Outfitters 的規章交付。各關卡都由人員作出決定。" }),
			/* @__PURE__ */ f("blockquote", {
				"data-testid": "kt-setup-requirement",
				children: i.example.requirement
			}),
			/* @__PURE__ */ p("div", {
				className: "kt-setup-row",
				children: [
					/* @__PURE__ */ f("button", {
						type: "button",
						className: "is-primary",
						disabled: !!d || !i.example.requirement,
						onClick: () => void w(),
						children: "開始範例交付"
					}),
					!D.sample.done && D.sample.id && /* @__PURE__ */ f("button", {
						type: "button",
						disabled: !!d,
						onClick: () => void T(),
						children: "先看已完成的交付（不扣點數）"
					}),
					/* @__PURE__ */ f("button", {
						type: "button",
						className: "is-link",
						onClick: E,
						children: "隱藏此區塊"
					}),
					d && /* @__PURE__ */ f("span", {
						role: "status",
						children: d
					})
				]
			}),
			_ && /* @__PURE__ */ f("p", {
				className: "kt-setup-error",
				role: "alert",
				children: _
			})
		]
	});
}
//#endregion
//#region src/cto/ItemView.tsx
var Da = 5e3;
function Oa(e, t) {
	return t.run ? {
		item: e.items.find((e) => e.real === t.run),
		wip: e.wip.find((e) => e.real === t.run)
	} : {
		item: e.items.find((e) => e.issue === t.issue),
		wip: e.wip.find((e) => e.issue === t.issue)
	};
}
function ka(e, t) {
	let n = e.filter((e) => e.real);
	return n.find((e) => e.line === t.line && e.kind === t.kind) ?? n.find((e) => e.kind === t.kind) ?? n.find((e) => e.line === t.line) ?? n[0];
}
var Aa = /* @__PURE__ */ new Set([
	"bounce",
	"check",
	"review"
]), ja = {
	open: "等待合併",
	merged: "已併入 main",
	signed: "已簽核"
}, Ma = (e) => {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
};
function Na({ entry: e, onCto: t, onItem: n, onBoard: s, onBack: l, returning: u = !1, projection: m = !1, pollMs: h = Da }) {
	let g = c(), [_, y] = o(null), [b, x] = o(null), [S, C] = o(""), [w, T] = o(!1);
	r(() => {
		let t = !0, n, r = async () => {
			try {
				let [n, r] = await Promise.all([g.get(v.cto()), e.run ? g.get(v.ctoFlow(e.run)) : Promise.resolve(null)]);
				if (!t) return;
				y(n), x(r), C("");
			} catch (e) {
				t && C(Z(e));
			}
			t && (n = setTimeout(() => void r(), h));
		};
		return r(), () => {
			t = !1, clearTimeout(n);
		};
	}, [
		g,
		e.run,
		e.issue,
		h
	]);
	let E = i(() => _ ? Yr(_.items) : null, [_]), D = a(!1);
	r(() => {
		!b || D.current || e.at === void 0 || u || (D.current = !0, setTimeout(() => document.querySelector("[data-testid=\"item-root\"] section[aria-label=\"價值流\"]")?.scrollIntoView?.({
			behavior: "smooth",
			block: "start"
		}), 80));
	}, [b]), r(() => {
		let t = !e.run && !e.issue ? _?.items.find((e) => e.real) : void 0;
		t?.real && n({ run: t.real });
	}, [_]);
	let O = l && /* @__PURE__ */ p("button", {
		type: "button",
		className: "kt-btn",
		onClick: l,
		children: ["← 返回 ", e.from === "board" ? "團隊看板" : "CTO 檢視"]
	}), k = (e) => /* @__PURE__ */ p("div", {
		className: `kt-root cto-root cto-item${m ? " is-projection" : ""}`,
		"data-testid": "item-root",
		children: [
			/* @__PURE__ */ f("style", { children: qn }),
			/* @__PURE__ */ f("style", { children: fa }),
			/* @__PURE__ */ f("style", { children: ha }),
			e
		]
	});
	if (!_ || !E) return k(/* @__PURE__ */ f("p", {
		className: "cto-dim",
		children: S ? `無法取得交付詳情： ${S}` : "正在讀取交付…"
	}));
	let { item: j, wip: M } = Oa(_, e), P = j ?? M;
	if (!P) return k(/* @__PURE__ */ p(d, { children: [/* @__PURE__ */ p("div", {
		className: "cto-top",
		children: [
			/* @__PURE__ */ f(Pa, {
				name: "找不到交付",
				onCto: () => t({})
			}),
			/* @__PURE__ */ f("span", { className: "cto-grow" }),
			O
		]
	}), /* @__PURE__ */ p("p", {
		className: "cto-dim",
		children: [
			"這筆交付（",
			e.run ?? e.issue,
			"）可能已從 CTO 檢視的清單移除。"
		]
	})] }));
	let F = _.meta, I = e.run ?? e.issue ?? "", L = e.run, R = !!j?.real, B = !j && !!M?.live, V = L ? void 0 : ka(_.items, P), ee = j ? j.mins == null ? `${Wr(j.cyc)} 天` : `${j.mins} 分鐘` : b ? Vi(b.end) : "—", te = j ? j.mins == null ? j.cyc : j.mins / 1440 : b ? b.end / 86400 : 0, ne = j?.created ?? (b ? Ma(b.issue.created_at) : void 0), re = (e) => _.items.find((t) => t.issue === e), ie = `${$(Br[P.size])}`, ae = b ? [
		"agent",
		"rework",
		"person"
	].map((e) => ({
		k: e,
		s: b.segments.filter((t) => Yi(t) === e).reduce((e, t) => e + t.to - t.from, 0)
	})) : [], oe = b?.segments.find((e) => e.who === "person" && e.gate !== "signoff"), se = b?.marks.find((e) => Aa.has(e.kind)), ce = b ? b.sent_back.person + b.sent_back.review + b.sent_back.checks : 0, le = b?.team.filter((e) => !e.skipped) ?? [], H = b?.segments[ea(b.segments, e.at)], ue = (e) => s(e === "person" && oe ? Qi(L, oe) : {
		run: L,
		replay: 30
	});
	return k(/* @__PURE__ */ p(d, { children: [
		/* @__PURE__ */ p("div", {
			className: "cto-top",
			children: [
				/* @__PURE__ */ f(Pa, {
					name: P.t,
					onCto: () => t({ hl: I })
				}),
				/* @__PURE__ */ f("span", { className: "cto-grow" }),
				/* @__PURE__ */ p("div", {
					className: "cto-item-act cto-noprint",
					children: [
						B && M?.state === "wait" && M.role && /* @__PURE__ */ f("button", {
							type: "button",
							className: "kt-btn is-primary",
							onClick: () => s({
								run: L,
								gate: M.role
							}),
							children: "前往核准 ↗"
						}),
						L && /* @__PURE__ */ f("button", {
							type: "button",
							className: "kt-btn",
							onClick: () => s({ run: L }),
							children: "在團隊看板查看 ↗"
						}),
						R && /* @__PURE__ */ f("button", {
							type: "button",
							className: "kt-btn",
							onClick: () => s({
								run: L,
								replay: 30
							}),
							children: "▶ 重播 ↗"
						}),
						O
					]
				})
			]
		}),
		/* @__PURE__ */ p("header", {
			className: "cto-item-head",
			children: [
				/* @__PURE__ */ f("h2", {
					className: "kt-run-title",
					children: P.t
				}),
				P.issue && /* @__PURE__ */ f("button", {
					type: "button",
					className: "kt-pill tone-info kt-mono kt-pill-btn",
					onClick: () => t({ hl: I }),
					title: "在 CTO 檢視的交付清單找出此項目",
					children: P.issue
				}),
				/* @__PURE__ */ p("span", {
					className: `kt-pill ${R ? "tone-ok" : B ? "tone-run is-live" : "tone-idle"}`,
					children: [/* @__PURE__ */ f("i", {
						"aria-hidden": "true",
						children: R ? "✔" : B ? "●" : "○"
					}), R ? "實測" : B ? "進行中" : j ? "模擬" : "模擬 · 進行中"]
				}),
				/* @__PURE__ */ p("span", {
					className: "cto-org",
					children: [
						P.reporter ? `提出者 ${N(P.reporter)} · ` : "",
						N(F.lines[P.line]),
						" · ",
						$(Rr[P.kind]),
						" · ",
						ie
					]
				})
			]
		}),
		M && /* @__PURE__ */ f("p", {
			className: "cto-item-now",
			"data-testid": "item-now",
			children: M.state === "wait" ? `目前：${$(M.gate)}，已等待 ${qr(M.hours ?? 0)}，${M.focus ?? ""}` : M.state === "agent" ? `目前：代理工作中 · ${$(M.col)} · ${M.members} 位成員` : `目前在待處理清單， ${M.mins} 分鐘前送出，正在等待團隊`
		}),
		/* @__PURE__ */ p("section", {
			className: "cto-cards cto-item-cards",
			"aria-label": "本次交付的四項指標",
			children: [
				/* @__PURE__ */ p("article", {
					className: "cto-card",
					"aria-label": "週期",
					children: [
						/* @__PURE__ */ f("div", {
							className: "cto-eyebrow",
							children: "週期"
						}),
						/* @__PURE__ */ f("div", {
							className: "cto-value",
							"data-testid": "item-cycle",
							children: ee
						}),
						/* @__PURE__ */ p("div", {
							className: "cto-desc",
							children: [ne ? `Issue 建立於 ${Kr(ne)}` : "Issue 已建立", j ? ` → 已簽核 ${Kr(j.ship)}` : " → 進行中"]
						}),
						/* @__PURE__ */ f(zi, {
							size: ie,
							before: E[P.size],
							days: te,
							now: ee
						}),
						/* @__PURE__ */ p("div", {
							className: "cto-legend",
							children: [/* @__PURE__ */ p("span", { children: [/* @__PURE__ */ f("i", {
								className: "cto-dot",
								style: { background: "var(--deemph)" }
							}), "導入前的同規模案例"] }), /* @__PURE__ */ p("span", { children: [/* @__PURE__ */ f("i", {
								className: "cto-dot",
								style: { background: "var(--s4)" }
							}), "本次"] })]
						}),
						/* @__PURE__ */ f("div", {
							className: "cto-foot",
							children: /* @__PURE__ */ f("button", {
								type: "button",
								className: "cto-link",
								onClick: () => t({ at: "fast" }),
								children: "CTO 檢視「更快」↗"
							})
						})
					]
				}),
				b ? /* @__PURE__ */ p("article", {
					className: "cto-card",
					"aria-label": "時間分配",
					children: [
						/* @__PURE__ */ f("div", {
							className: "cto-eyebrow",
							children: "時間分配"
						}),
						/* @__PURE__ */ f("div", {
							className: "cto-value",
							children: Vi(b.agent_s)
						}),
						/* @__PURE__ */ p("div", {
							className: "cto-desc",
							children: [
								"代理工作 · 等待核准 ",
								Vi(b.person_s),
								" (",
								b.gates,
								" 關卡)"
							]
						}),
						/* @__PURE__ */ f(Bi, {
							total: Vi(b.end),
							parts: ae.map(({ k: e, s: t }) => ({
								label: Ji[e],
								s: t,
								color: qi[e],
								onPick: () => ue(e)
							}))
						}),
						/* @__PURE__ */ f("div", {
							className: "cto-legend",
							children: ae.filter((e) => e.s > 0).map(({ k: e, s: t }) => /* @__PURE__ */ p("button", {
								type: "button",
								onClick: () => ue(e),
								title: e === "person" ? "前往看板的第一道關卡" : "在看板重播",
								children: [
									/* @__PURE__ */ f("i", {
										className: "cto-sw",
										style: { background: qi[e] }
									}),
									Ji[e],
									/* @__PURE__ */ f("b", { children: Vi(t) })
								]
							}, e))
						})
					]
				}) : /* @__PURE__ */ p("article", {
					className: "cto-card",
					"aria-label": "簽核",
					children: [
						/* @__PURE__ */ f("div", {
							className: "cto-eyebrow",
							children: "簽核"
						}),
						/* @__PURE__ */ f("div", {
							className: "cto-value",
							children: j ? Kr(j.ship) : "—"
						}),
						/* @__PURE__ */ f("div", {
							className: "cto-desc",
							children: j?.signer ? `簽核人 ${j.signer}` : "尚未交付"
						})
					]
				}),
				b ? /* @__PURE__ */ p("article", {
					className: "cto-card",
					"aria-label": "成本",
					children: [
						/* @__PURE__ */ f("div", {
							className: "cto-eyebrow",
							children: "成本"
						}),
						/* @__PURE__ */ p("div", {
							className: "cto-value",
							children: [b.credits ?? "—", /* @__PURE__ */ f("span", {
								className: "cto-of",
								children: "點數"
							})]
						}),
						/* @__PURE__ */ p("div", {
							className: "cto-desc",
							children: [
								le.length,
								" 位代理成員 · 人員作出 ",
								b.decisions.length,
								" 項決策",
								j ? " 及 1 次簽核" : ""
							]
						}),
						/* @__PURE__ */ f("div", {
							className: "cto-chips",
							"aria-label": "成員",
							children: b.team.map((e) => /* @__PURE__ */ f("span", {
								className: `cto-chip${e.skipped ? " is-idle" : ""}`,
								title: e.skipped ? `${e.title}：本輪未參與` : `${e.title}: ${e.credits} 點數`,
								children: /* @__PURE__ */ f(X, {
									role: e.icon,
									size: 16
								})
							}, e.key))
						}),
						/* @__PURE__ */ f("div", {
							className: "cto-foot",
							children: /* @__PURE__ */ f("button", {
								type: "button",
								className: "cto-link",
								onClick: () => s({
									run: L,
									focus: "lanes"
								}),
								children: "查看各成員用量 ↗"
							})
						})
					]
				}) : /* @__PURE__ */ p("article", {
					className: "cto-card",
					"aria-label": "Issue 與 PR",
					children: [
						/* @__PURE__ */ f("div", {
							className: "cto-eyebrow",
							children: "Issue → PR"
						}),
						/* @__PURE__ */ f("div", {
							className: "cto-value kt-mono",
							children: P.issue ?? "—"
						}),
						/* @__PURE__ */ f("div", {
							className: "cto-desc",
							children: P.pr ? `PR #${P.pr} 已併入 main` : "尚無 PR"
						})
					]
				}),
				/* @__PURE__ */ p("article", {
					className: `cto-card${b && b.tests.total ? b.tests.passed === b.tests.total ? " is-ok" : " is-bad" : ""}`,
					"aria-label": "更穩定",
					children: [
						/* @__PURE__ */ f("div", {
							className: "cto-eyebrow",
							children: "更穩定"
						}),
						b ? /* @__PURE__ */ p(d, { children: [
							/* @__PURE__ */ p("div", {
								className: "cto-value",
								children: [b.tests.passed, /* @__PURE__ */ p("span", {
									className: "cto-of",
									children: ["/", b.tests.total]
								})]
							}),
							/* @__PURE__ */ p("div", {
								className: "cto-desc",
								children: [
									"檢查有 ",
									b.tests.passed,
									"/",
									b.tests.total,
									" 項通過 · ",
									b.tests.enterprise,
									" 項由公司提供，代理無法修改"
								]
							}),
							/* @__PURE__ */ f("button", {
								type: "button",
								className: "kt-segs cto-segs",
								"aria-label": "查看團隊看板測試牆的所有項目",
								onClick: () => s({
									run: L,
									focus: "tests"
								}),
								children: Array.from({ length: b.tests.total }, (e, t) => /* @__PURE__ */ f("i", { className: t < b.tests.passed ? "is-pass" : "is-fail" }, t))
							}),
							/* @__PURE__ */ f("div", {
								className: "cto-legend",
								children: /* @__PURE__ */ p("button", {
									type: "button",
									disabled: !se,
									onClick: () => se && s($i(L, se)),
									title: se ? "重播看板到第一次退回" : void 0,
									children: [
										/* @__PURE__ */ f(X, {
											role: "bounce",
											size: 14
										}),
										"退回 ",
										ce,
										"次：人工 ",
										b.sent_back.person,
										" · 審查 ",
										b.sent_back.review,
										" · 檢查 ",
										b.sent_back.checks,
										se ? " ↗" : ""
									]
								})
							}),
							b.risks.map((e, t) => /* @__PURE__ */ f("div", {
								className: "cto-legend",
								children: /* @__PURE__ */ p("button", {
									type: "button",
									"data-testid": "cto-item-risk",
									onClick: () => s({
										run: L,
										...e.role ? { role: e.role } : {},
										at: Math.round(e.at)
									}),
									title: "在看板重播到這次退回",
									children: [
										"攔下的風險： ",
										e.what,
										e.amount == null ? "" : ` ${Hr(e.amount)}`,
										" (",
										$(e.gate),
										" 關卡）↗"
									]
								})
							}, t))
						] }) : /* @__PURE__ */ p("div", {
							className: "cto-value",
							children: [j?.origin ? "修正缺陷" : `${j?.defects?.length ?? 0}`, !j?.origin && /* @__PURE__ */ f("span", {
								className: "cto-of",
								children: "發佈後缺陷"
							})]
						}),
						/* @__PURE__ */ f(Fa, {
							x: P,
							fix: re,
							onItem: n
						})
					]
				})
			]
		}),
		/* @__PURE__ */ p("section", {
			className: "cto-card",
			"aria-label": "價值流",
			children: [/* @__PURE__ */ p("div", {
				className: "cto-chart-head",
				children: [
					/* @__PURE__ */ f("h3", { children: "價值流" }),
					/* @__PURE__ */ f("span", {
						className: "cto-dim",
						children: b ? `從建立 Issue 到 ${b.marks.some((e) => e.kind === "signoff") ? "簽核" : "現在"}: ${Vi(b.end)} 共計 · 按一個區段或時間點可前往團隊看板上的對應步驟` : "模擬交付沒有執行記錄。只有實際執行的交付有詳細步驟。"
					}),
					/* @__PURE__ */ f("span", { className: "cto-grow" }),
					b && /* @__PURE__ */ p("div", {
						className: "cto-seg cto-noprint",
						role: "group",
						"aria-label": "圖表或表格",
						children: [/* @__PURE__ */ f("button", {
							type: "button",
							"aria-pressed": !w,
							onClick: () => T(!1),
							children: "圖表"
						}), /* @__PURE__ */ f("button", {
							type: "button",
							"aria-pressed": w,
							onClick: () => T(!0),
							children: "表格"
						})]
					})
				]
			}), b && L ? /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ p("div", {
				className: "cto-legend",
				children: [
					[
						"agent",
						"rework",
						"person"
					].map((e) => /* @__PURE__ */ p("span", { children: [/* @__PURE__ */ f("i", {
						className: "cto-sw",
						style: { background: qi[e] }
					}), Ji[e]] }, e)),
					/* @__PURE__ */ f("span", {
						className: "cto-dim",
						children: "· 角色列在方塊上方，重要時間點列在下方"
					}),
					H && e.at !== void 0 && /* @__PURE__ */ p("span", {
						className: "kt-where-why",
						"data-testid": "item-at",
						children: [
							z(e.at),
							" 在團隊看板上屬於「",
							ii(H.label),
							"」，以外框標示"
						]
					})
				]
			}), w ? /* @__PURE__ */ p("table", {
				className: "cto-table",
				children: [/* @__PURE__ */ f("thead", { children: /* @__PURE__ */ p("tr", { children: [
					/* @__PURE__ */ f("th", { children: "時間" }),
					/* @__PURE__ */ f("th", { children: "步驟" }),
					/* @__PURE__ */ f("th", { children: "人員" }),
					/* @__PURE__ */ f("th", {
						className: "is-num",
						children: "耗時"
					}),
					/* @__PURE__ */ f("th", { children: "結論" }),
					/* @__PURE__ */ f("th", {})
				] }) }), /* @__PURE__ */ f("tbody", { children: b.segments.map((t, n) => /* @__PURE__ */ p("tr", {
					className: n === ea(b.segments, e.at) ? "is-hl" : void 0,
					children: [
						/* @__PURE__ */ p("td", {
							className: "kt-mono",
							children: [
								z(t.from),
								"–",
								z(t.to)
							]
						}),
						/* @__PURE__ */ f("td", { children: /* @__PURE__ */ p("span", {
							className: "cto-kind",
							children: [/* @__PURE__ */ f("i", {
								className: "cto-sw",
								style: { background: qi[Yi(t)] }
							}), ii(t.label)]
						}) }),
						/* @__PURE__ */ f("td", { children: t.who === "person" ? "負責人" : t.roles.map((e) => b.titles[e] ?? e).join(", ") }),
						/* @__PURE__ */ f("td", {
							className: "is-num",
							children: Vi(t.to - t.from)
						}),
						/* @__PURE__ */ f("td", { children: ai(t.decision) }),
						/* @__PURE__ */ f("td", { children: /* @__PURE__ */ f("button", {
							type: "button",
							className: "cto-link",
							onClick: () => s(Qi(L, t)),
							children: "看板 ↗"
						}) })
					]
				}, `${t.from}-${t.label}`)) })]
			}) : /* @__PURE__ */ f(na, {
				flow: b,
				run: L,
				onBoard: s,
				hlAt: e.at
			})] }) : V?.real && /* @__PURE__ */ p("div", {
				className: "cto-item-twinrow",
				"data-testid": "item-twin",
				children: [
					/* @__PURE__ */ p("div", { children: [
						/* @__PURE__ */ f("div", {
							className: "cto-eyebrow",
							children: "相似的實測交付"
						}),
						/* @__PURE__ */ f("b", { children: V.t }),
						/* @__PURE__ */ p("div", {
							className: "cto-dim",
							children: [
								N(F.lines[V.line]),
								" · ",
								$(Rr[V.kind]),
								" · ",
								V.mins,
								" 分鐘 · 檢查有 ",
								V.tests,
								" 項通過"
							]
						})
					] }),
					/* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn is-primary",
						onClick: () => n({ run: V.real }),
						children: "查看價值流 ↗"
					}),
					/* @__PURE__ */ f("button", {
						type: "button",
						className: "kt-btn",
						onClick: () => s({
							run: V.real,
							replay: 30
						}),
						children: "在團隊看板重播 ↗"
					})
				]
			})]
		}),
		b && L && b.decisions.length > 0 && /* @__PURE__ */ p("section", {
			className: "cto-card",
			"aria-label": "負責人的決策",
			children: [/* @__PURE__ */ p("div", {
				className: "cto-chart-head",
				children: [/* @__PURE__ */ f("h3", { children: "負責人的決策" }), /* @__PURE__ */ p("span", {
					className: "cto-dim",
					children: [b.decisions.length, " · 每一筆都可在團隊看板重播到當時"]
				})]
			}), /* @__PURE__ */ p("table", {
				className: "cto-table",
				children: [/* @__PURE__ */ f("thead", { children: /* @__PURE__ */ p("tr", { children: [
					/* @__PURE__ */ f("th", { children: "時間" }),
					/* @__PURE__ */ f("th", { children: "決策" }),
					/* @__PURE__ */ f("th", { children: "意見" }),
					/* @__PURE__ */ f("th", {})
				] }) }), /* @__PURE__ */ f("tbody", { children: b.decisions.map((e) => {
					let t = e.gate.startsWith("Approved");
					return /* @__PURE__ */ p("tr", { children: [
						/* @__PURE__ */ f("td", {
							className: "kt-mono cto-dim",
							children: z(e.at)
						}),
						/* @__PURE__ */ f("td", { children: /* @__PURE__ */ p("span", {
							className: "cto-gatecell",
							children: [/* @__PURE__ */ f("span", {
								className: `cto-chip is-small${t ? "" : " is-back"}`,
								children: /* @__PURE__ */ f(X, {
									role: t ? "approved" : "bounce",
									size: 14
								})
							}), ai(e.gate)]
						}) }),
						/* @__PURE__ */ f("td", { children: ai(e.note) }),
						/* @__PURE__ */ f("td", { children: /* @__PURE__ */ f("button", {
							type: "button",
							className: "cto-link",
							onClick: () => s({
								run: L,
								gate: e.role,
								at: Math.round(e.at)
							}),
							children: "看板 · 重播到當時 ↗"
						}) })
					] }, `${e.at}-${e.gate}`);
				}) })]
			})]
		}),
		b && /* @__PURE__ */ p("section", {
			className: `cto-card${b.pr?.state === "merged" ? " is-ok" : ""}`,
			"aria-label": "Issue 與 PR",
			children: [/* @__PURE__ */ p("div", {
				className: "cto-chart-head",
				children: [/* @__PURE__ */ f("h3", { children: "Issue → PR" }), /* @__PURE__ */ f("span", {
					className: "cto-dim",
					children: "需求來源與程式碼併入 main 的方式"
				})]
			}), /* @__PURE__ */ p("div", {
				className: "cto-item-chain",
				children: [
					/* @__PURE__ */ p("div", {
						className: "cto-chainpart",
						children: [/* @__PURE__ */ f("span", {
							className: "cto-chip is-plain",
							children: /* @__PURE__ */ f(X, {
								role: "issue",
								size: 16
							})
						}), /* @__PURE__ */ p("div", { children: [/* @__PURE__ */ f("b", {
							className: "kt-mono",
							children: P.issue ?? "—"
						}), /* @__PURE__ */ p("div", {
							className: "cto-dim",
							children: [
								A(b.issue.kind),
								P.reporter ? ` · 提出者 ${N(P.reporter)}` : "",
								ne ? ` · 建立於 ${Kr(ne)}` : ""
							]
						})] })]
					}),
					/* @__PURE__ */ f("span", {
						className: "cto-item-arrow",
						"aria-hidden": "true",
						children: "→"
					}),
					/* @__PURE__ */ p("div", {
						className: "cto-chainpart",
						children: [/* @__PURE__ */ f("span", {
							className: `cto-chip${b.pr?.state === "open" ? " is-wait" : ""}`,
							children: /* @__PURE__ */ f(X, {
								role: b.pr?.state === "merged" ? "merge" : "pr",
								size: 16
							})
						}), /* @__PURE__ */ p("div", { children: [b.pr ? /* @__PURE__ */ p("button", {
							type: "button",
							className: "cto-link kt-mono",
							onClick: () => s({
								run: L,
								focus: "signoff"
							}),
							children: [
								"PR #",
								b.pr.number,
								" ↗"
							]
						}) : /* @__PURE__ */ f("b", {
							className: "kt-mono",
							children: "目前沒有"
						}), /* @__PURE__ */ f("div", {
							className: "cto-dim",
							children: b.pr ? `${b.pr.head} → main · ${b.pr.files} 個檔案 +${b.pr.added} −${b.pr.removed} · ${ja[b.pr.state]}` : "交付後開啟，簽核時併入 main"
						})] })]
					})
				]
			})]
		}),
		S && /* @__PURE__ */ p("div", {
			className: "kt-banner",
			role: "status",
			children: [
				"無法更新交付詳情： ",
				S,
				"。目前顯示上次取得的資料。"
			]
		})
	] }));
}
function Pa({ name: e, onCto: t }) {
	return /* @__PURE__ */ p("nav", {
		className: "kit-crumb",
		"aria-label": "目前位置",
		children: [
			/* @__PURE__ */ f("button", {
				type: "button",
				onClick: t,
				children: "CTO 檢視"
			}),
			/* @__PURE__ */ f("span", {
				"aria-hidden": "true",
				children: "›"
			}),
			/* @__PURE__ */ f("b", { children: e })
		]
	});
}
function Fa({ x: e, fix: t, onItem: n }) {
	let r = "ship" in e ? e : null;
	if (!r) return null;
	if (r.origin) return /* @__PURE__ */ f("div", {
		className: "cto-foot",
		children: /* @__PURE__ */ p("button", {
			type: "button",
			className: "cto-link",
			onClick: () => n({ issue: r.origin }),
			children: [
				"修正此交付的發佈後缺陷： ",
				r.origin,
				" ↗"
			]
		})
	});
	let i = r.defects ?? [];
	return i.length ? /* @__PURE__ */ p("div", {
		className: "cto-foot cto-defect",
		children: [
			"發佈後缺陷 ",
			i.length,
			":",
			i.map((e) => {
				let r = t(e);
				return /* @__PURE__ */ p("button", {
					type: "button",
					className: "cto-link",
					onClick: () => n(r?.real ? { run: r.real } : { issue: e }),
					children: [e, " ↗"]
				}, e);
			})
		]
	}) : /* @__PURE__ */ f("div", {
		className: "cto-foot",
		children: "發佈後缺陷 0"
	});
}
//#endregion
//#region src/AppBar.tsx
var Ia = "\n.kt-app { display: flex; flex-direction: column; min-height: 100%; color: var(--text); font-family: var(--font-body, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif); }\n.kt-appbar { display: flex; align-items: center; gap: 6px 18px; flex-wrap: wrap; padding: 10px 20px 0; border-bottom: 1px solid var(--border); font-size: 14px; }\n.kt-appbar h1 { margin: 0; font-size: 14px; font-weight: 700; color: var(--muted); letter-spacing: .04em; white-space: nowrap; }\n.kt-tabs { display: flex; gap: 4px; align-self: stretch; }\n.kt-tabs button { appearance: none; border: 0; border-bottom: 2px solid transparent; background: transparent; color: var(--text); font: inherit; font-weight: 650;\n  padding: 8px 12px 9px; margin-bottom: -1px; cursor: pointer; white-space: nowrap; }\n.kt-tabs button:hover { color: var(--text-strong); }\n.kt-tabs button[aria-selected=\"true\"] { border-bottom-color: var(--accent); color: var(--text-strong); }\n.kt-tabs button:focus-visible, .kt-appbar .kt-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\n.kt-appbar-grow { flex: 1; }\n.kt-appbar .kt-btn { padding: 5px 12px; margin: 4px 0 6px; }\n.kt-app.is-projection { position: fixed; inset: 0; z-index: 2147483000; height: 100vh; background: var(--bg); }\n.kt-app.is-projection > .kt-appbar { flex: none; padding: 8px 26px 0; }\n.kt-app.is-projection > .kt-root.is-projection { position: relative; inset: auto; z-index: auto; flex: 1 1 auto; min-height: 0; height: auto; }\n", La = [
	[
		"cto",
		"CTO 檢視",
		"所有交付的成果與需求進度"
	],
	[
		"item",
		"交付詳情",
		"單次交付的週期、時間分配、成本、品質、價值流與人工決策"
	],
	[
		"board",
		"團隊看板",
		"查看代理團隊的角色、審核關卡、檢查與簽核"
	]
];
function Ra({ view: e, projection: t, onView: n, onProjection: r, item: i }) {
	return /* @__PURE__ */ p("header", {
		className: "kt-appbar",
		"data-testid": "kt-appbar",
		children: [
			/* @__PURE__ */ f("h1", { children: "Agent R&D Team" }),
			/* @__PURE__ */ f("div", {
				className: "kt-tabs",
				role: "tablist",
				"aria-label": "檢視",
				children: La.map(([t, r, a]) => /* @__PURE__ */ f("button", {
					type: "button",
					role: "tab",
					"aria-selected": e === t,
					title: t === "item" && i ? `${a} (${i})` : a,
					onClick: () => e !== t && n(t),
					children: r
				}, t))
			}),
			/* @__PURE__ */ f("span", { className: "kt-appbar-grow" }),
			/* @__PURE__ */ f("button", {
				type: "button",
				className: `kt-btn${t ? " is-on" : ""}`,
				onClick: r,
				title: t ? "退出投影模式（Esc）" : "全螢幕、大字顯示。切換檢視時會保持開啟。",
				children: t ? "退出投影模式" : "投影模式"
			})
		]
	});
}
//#endregion
//#region src/main.tsx
var za = { Plan: "已核准。再加一點：庫存少於 5 件時，在商品列表和詳情頁顯示「僅剩 N 件」。" }, Ba = {
	run: null,
	flips: {},
	flashes: {},
	bumps: {},
	merges: /* @__PURE__ */ new Set(),
	fresh: /* @__PURE__ */ new Set(),
	announce: ""
};
function Va(e, t) {
	if (t.first || e.run !== t.run) return {
		...Ba,
		run: t.run
	};
	let n = { ...e.flips };
	for (let e of t.flips) n[e.id] = (n[e.id] ?? 0) + 1;
	let r = { ...e.flashes };
	for (let e of t.flashes) r[e.target] = {
		n: (r[e.target]?.n ?? 0) + 1,
		tone: e.tone
	};
	let i = { ...e.bumps };
	for (let e of t.lanes) i[e.key] = (i[e.key] ?? 0) + 1;
	return {
		run: t.run,
		flips: n,
		flashes: r,
		bumps: i,
		merges: new Set(t.merges),
		fresh: new Set(t.fresh.map((e) => e.seq)),
		announce: t.announce ?? e.announce
	};
}
function Ha(e) {
	let t = null, n = -Infinity;
	for (let r of e.roles) {
		if (!F.has(r.status) && r.status !== "queued") continue;
		let e = r.agent?.last_activity ?? r.agent?.started ?? r.started_at ?? 0;
		e > n && (n = e, t = r.key);
	}
	if (t) return t;
	for (let t = e.events.length - 1; t >= 0; t--) {
		let n = e.events[t].role;
		if (n && e.roles.some((e) => e.key === n)) return n;
	}
	return null;
}
var Ua = (e) => `${e.roles.map((e) => `${e.key}${e.status === "skipped" ? "-" : ""}<${e.depends_on.join(",")}`).join(";")}|${e.edges.map((e) => e.join(">")).join(";")}|${(e.roster ?? []).map((e) => e.key).join(",")}`;
function Wa({ pollMs: e = g, entry: n, onCto: s, onItem: l, onRun: u, onBack: m, onPick: h, returning: _ = !1, projection: y, onProjection: b } = {}) {
	let x = c(), S = pt(), [C, w] = o(n?.run ?? null), [T, E] = o(n?.gate ?? n?.role ?? null), [D, O] = o(n?.phase ? hr(n.phase) : null), [k, A] = o(!1), [j, M] = o(!1), N = y !== void 0, P = N ? y : j, [F, I] = o(!!n?.new), [L, z] = o(!1), [B, V] = o(null), [ee, te] = o(null), [ne, re] = o(""), [ie, ae] = o(!1), [oe, se] = o(Ba), ce = a(null), le = a(null), H = a(!1), ue = a(!1), de = t((e) => {
		e.items.length && ce.current?.(e.items), se((t) => Va(t, e));
	}, []), { board: U, error: W, missing: fe, loading: pe, receivedAt: me, reload: he } = It(x, {
		run: C,
		pollMs: e,
		onDiff: t((e) => void (ue.current || de(e)), [de])
	}), G = _i(x, U?.run ?? null, de);
	ue.current = !!G.id;
	let ge = !!G.run, K = G.run ?? U?.run ?? null;
	r(() => se(Ba), [G.id]);
	let _e = a(!1), ve = a(!1);
	r(() => {
		if (_e.current || !n?.run || U?.run?.id !== n.run) return;
		_e.current = !0, ve.current = !R(U.run.status) && (n.at !== void 0 || !!n.phase), (n.replay || ve.current) && G.start();
		let e = n.focus === "signoff" ? "#kt-signoff" : n.focus === "tests" ? "[data-testid=\"kt-wall\"]" : n.focus === "cost" ? ".kt-kpis" : n.focus === "lanes" ? "[data-testid=\"kt-lanes\"]" : n.gate || n.role || n.phase || ve.current ? "[data-testid=\"kt-graph\"]" : "";
		e && !_ && setTimeout(() => le.current?.querySelector(e)?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		}), 50);
	}, [U?.run?.id]);
	let q = a(!1);
	r(() => {
		if (!G.id || !G.span || q.current || (q.current = !0, n?.replay && G.setSpeed(n.replay), !ve.current || !U?.run || !G.span)) return;
		let e = U.run, t = G.span, r = n?.at === void 0 ? null : e.started_at + n.at;
		if (r === null && D) {
			let t = e.roles.filter((e) => hr(e.phase) === D && e.started_at).map((e) => e.started_at);
			r = t.length ? Math.min(...t) : null;
		}
		r !== null && (G.seek(Math.max(t.start, Math.min(r, t.end))), n?.replay || G.pause()), _ || setTimeout(() => le.current?.querySelector(n?.focus === "signoff" ? "#kt-signoff" : "[data-testid=\"kt-graph\"]")?.scrollIntoView?.({
			behavior: "smooth",
			block: "start"
		}), 200);
	}, [G.id, G.span]), r(() => {
		U?.run?.id && u?.(U.run.id);
	}, [U?.run?.id]), r(() => {
		U && !U.run && U.runs.length > 0 && C && w(null);
	}, [U, C]);
	let ye = K ? Ua(K) : "", be = i(() => {
		if (!K) return null;
		let e = Se(K.roles, K.edges);
		return Ve(e.roles, e.edges, K.roster);
	}, [ye]), xe = i(() => ({
		at: U?.at ?? Date.now() / 1e3,
		receivedAt: me || Date.now()
	}), [U?.at, me]), J = G.clock ?? xe, Ce = t((e) => E((t) => t === e ? null : e), []), we = k && K ? Ha(K) : null, Te = t(async () => {
		if (N) return b?.(!0);
		M(!0);
		let e = le.current;
		if (e && typeof e.requestFullscreen == "function" && !document.fullscreenElement) try {
			await e.requestFullscreen(), H.current = !0;
		} catch {
			H.current = !1;
		}
	}, [N, b]), Ee = t(async () => {
		if (N) return b?.(!1);
		M(!1);
		let e = H.current;
		if (H.current = !1, e && document.fullscreenElement && typeof document.exitFullscreen == "function") try {
			await document.exitFullscreen();
		} catch {}
	}, [N, b]);
	r(() => {
		let e = () => {
			!document.fullscreenElement && H.current && (H.current = !1, M(!1));
		};
		return document.addEventListener("fullscreenchange", e), () => document.removeEventListener("fullscreenchange", e);
	}, []), r(() => {
		let e = (e) => {
			e.key === "Escape" && (ee ? te(null) : P ? Ee() : (E(null), O(null)));
		};
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	}, [
		P,
		Ee,
		ee
	]);
	let De = t(async (e, t) => {
		let n = {};
		e && (n.requirement = e), t?.source && (n.source = t.source), t?.team && (n.team = t.team), t?.model && (n.model = t.model);
		let r = await x.post(v.runs(), n), i = typeof r?.run == "string" ? r.run : null;
		I(!1), E(null), w(i), he();
	}, [x, he]), Oe = t(async () => {
		K && (await x.post(v.stop(K.id), {}), z(!1), he());
	}, [
		x,
		K,
		he
	]), ke = t((e) => {
		w(e), E(null), O(null), z(!1), te(null), h?.(e);
	}, [h]), Ae = t((e, t) => te({
		role: e,
		path: t ?? null
	}), []), je = t(async (e) => {
		if (K) {
			re("");
			try {
				await x.post(v.retry(K.id), e ? { roles: [e] } : {});
			} catch (e) {
				re(Z(e));
			}
			he();
		}
	}, [
		x,
		K,
		he
	]), Me = t(async (e, t, n, r) => {
		K && B && (await x.post(v.gate(K.id), {
			role: B.role,
			decision: B.decision,
			note: e,
			...t ? { delivery: t } : {},
			...n ? { answers: n } : {},
			...r ? { risk: r } : {}
		}), V(null), he());
	}, [
		x,
		K,
		B,
		he
	]), Y = B && K ? K.roles.find((e) => e.key === B.role) : void 0, Ne = Y && K && Y.writable.length > 0 ? K.roles.filter((e) => e.phase === Y.phase && e.writable.length > 0 && (e.status === "merged" || e.key === Y.key)).map((e) => ({
		key: e.key,
		title: e.title,
		icon: e.icon,
		onOpen: () => Ae(e.key)
	})) : [], Pe = t(async (e, t) => {
		K && (await x.post(v.signoff(K.id), {
			by: e,
			note: t
		}), he());
	}, [
		x,
		K,
		he
	]), Fe = t((e) => x.post(v.route(), { requirement: e }), [x]), Ie = t(() => x.get(v.models()).then((e) => e?.models ?? []), [x]), Le = t(async (e) => {
		await x.post(v.hide(e), {}), w(null), he();
	}, [x, he]), [Re, ze] = o(""), Be = t(async () => {
		ze("正在清理…");
		try {
			let e = await x.post(v.cleanup(), {});
			ze(`已清理 ${e.sessions} 個已完成的工作階段 並收合 ${e.folders} 個空資料夾`);
		} catch (e) {
			ze(Z(e));
		}
	}, [x]);
	return /* @__PURE__ */ p("div", {
		ref: le,
		className: `kt-root${P ? " is-projection" : ""}${k ? " is-following" : ""}${K && R(K.status) ? " is-live" : ""}`,
		"data-testid": "kt-root",
		"data-projection": P ? "true" : void 0,
		"data-motion": S ? "reduce" : void 0,
		children: [
			/* @__PURE__ */ f("style", { children: qn }),
			/* @__PURE__ */ f("style", { children: ha }),
			/* @__PURE__ */ p(yt.Provider, {
				value: J,
				children: [
					!P && K && n?.from && K.id === n.run && /* @__PURE__ */ f(qa, {
						run: K,
						entry: n,
						phase: D,
						focus: T,
						replayAt: G.id && G.span ? G.t - G.span.start : null,
						playing: G.playing,
						onCto: s ? () => s({ hl: K.id }) : void 0,
						onItem: l ? () => l({ run: K.id }) : void 0,
						onBack: m
					}),
					/* @__PURE__ */ f(cn, {
						board: U,
						run: K,
						projection: P,
						follow: k,
						startOpen: F,
						onSelect: ke,
						onProjection: N ? void 0 : () => void (P ? Ee() : Te()),
						onFollow: () => A((e) => !e),
						onStart: () => I((e) => !e),
						onStop: () => z(!0),
						onOutputs: (e) => te(e),
						onRetry: () => void je(),
						onFolder: () => ae((e) => !e),
						onCleanup: () => void Be(),
						onHide: (e) => void Le(e),
						onReplay: G.start,
						inApp: N,
						onItem: l,
						replaying: !!G.id,
						folderOpen: ie
					}),
					G.id && /* @__PURE__ */ f(vi, {
						rp: G,
						projection: P
					}),
					!P && Re && /* @__PURE__ */ f("p", {
						className: "kt-dim kt-cleanup-msg",
						role: "status",
						onClick: () => ze(""),
						children: Re
					}),
					!P && ie && K && /* @__PURE__ */ f(Rt, {
						api: x,
						run: K.id,
						folder: K.folder,
						onClose: () => ae(!1)
					}),
					ne && /* @__PURE__ */ p("div", {
						className: "kt-banner is-error",
						role: "alert",
						children: ["重試失敗： ", ne]
					}),
					W && /* @__PURE__ */ p("div", {
						className: "kt-banner",
						role: "status",
						children: [fe ? "後端尚未提供看板端點（GET /board 回傳 404）" : `無法更新看板： ${W}`, U ? "。目前顯示上次取得的資料。" : ""]
					}),
					!U && pe && /* @__PURE__ */ f("p", {
						className: "kt-loading",
						children: "正在連線至看板…"
					}),
					!P && !ge && F && K && /* @__PURE__ */ f(Cn, {
						onStart: De,
						preview: Fe,
						models: Ie,
						onCancel: () => I(!1)
					}),
					!P && !ge && L && K && /* @__PURE__ */ f(wn, {
						run: K,
						onConfirm: Oe,
						onCancel: () => z(!1)
					}),
					B && K && /* @__PURE__ */ f(On, {
						label: Y?.gate_label || Y?.title || B.role,
						who: Y?.title,
						questions: Y?.questions,
						talk: Y?.talk,
						outputs: Ne.length > 1 ? Ne : [],
						decision: B.decision,
						preset: B.decision === "discuss" ? void 0 : (B.decision === "revise" ? Y?.gate_revise_preset : Y?.gate_preset) || za[Y?.gate_label || ""],
						presetRisk: B.decision === "revise" ? Y?.gate_revise_risk : void 0,
						split: Y && Y.writable.length === 0 ? void 0 : K.roles.filter((e) => e.key !== B.role && e.status !== "skipped" && !(e.key in K.plan_skip)).map((e) => ({
							key: e.key,
							title: e.title,
							icon: e.icon,
							assignment: e.assignment
						})),
						skips: Y && Y.writable.length > 0 ? Object.entries(K.plan_skip).map(([e, t]) => ({
							key: e,
							title: K.roles.find((t) => t.key === e)?.title ?? e,
							why: t
						})) : void 0,
						overrule: Y?.overrule,
						delivery: Y?.delivery_gate && B.decision === "approve" ? K.delivery : void 0,
						report: Y && Y.writable.length === 0 ? Y.summary || "" : void 0,
						onReport: Y && Y.writable.length === 0 ? () => Ae(Y.key) : void 0,
						onConfirm: Me,
						onCancel: () => V(null)
					}, `${B.role}-${B.decision}-${Y?.talk.length ?? 0}`),
					U && !K && U.runs.length === 0 && /* @__PURE__ */ f(An, {
						onStart: De,
						preview: Fe,
						models: Ie
					}),
					K && be && /* @__PURE__ */ p(d, { children: [
						/* @__PURE__ */ f(un, {
							run: K,
							reducedMotion: S,
							onRole: Ce
						}, `${K.id}${ge ? ":replay" : ""}`),
						K.roles.some((e) => e.phase) && /* @__PURE__ */ f(Mn, { run: K }),
						/* @__PURE__ */ f(Lr, {
							run: K,
							onRole: Ce
						}),
						!R(K.status) && K.tests.total > 0 && /* @__PURE__ */ f(li, {
							run: K,
							onSign: Pe,
							onCto: s ? () => s({ hl: K.id }) : void 0,
							onItem: l ? () => l({ run: K.id }) : void 0
						}),
						/* @__PURE__ */ p("div", {
							className: "kt-body",
							children: [/* @__PURE__ */ p("div", {
								className: "kt-col",
								children: [
									/* @__PURE__ */ f(gr, {
										run: K,
										lay: be,
										focus: T,
										onRole: Ce,
										flashes: oe.flashes,
										reducedMotion: S,
										feed: ce,
										onRetry: P || ge || K.imported ? void 0 : (e) => void je(e),
										onGate: ge ? void 0 : (e, t) => V({
											role: e,
											decision: t
										}),
										quiet: P,
										onOutputs: (e) => Ae(e),
										phase: D,
										onPhase: (e) => {
											E(null), O((t) => t === e ? null : e);
										}
									}, `${K.id}${ge ? ":replay" : ""}`),
									T && /* @__PURE__ */ f(Ya, {
										run: K,
										focus: T,
										onClear: () => E(null),
										onItem: l ? () => l({
											run: K.id,
											at: Ga(K, G, { role: T })
										}) : void 0
									}),
									!T && D && /* @__PURE__ */ f(Ja, {
										run: K,
										phase: D,
										onClear: () => O(null),
										onItem: l ? () => l({
											run: K.id,
											at: Ga(K, G, { phase: D })
										}) : void 0
									}),
									!P && /* @__PURE__ */ f(jt, {
										run: K,
										fresh: oe.merges,
										focus: T,
										onRole: Ce
									}),
									/* @__PURE__ */ f(Nn, {
										run: K,
										focus: T,
										phase: D,
										follow: we,
										bumps: oe.bumps,
										onRole: Ce,
										reducedMotion: S,
										projection: P,
										onOutputs: Ae,
										onRetry: P || ge || K.imported ? void 0 : (e) => void je(e)
									})
								]
							}), /* @__PURE__ */ p("aside", {
								className: "kt-side",
								"aria-label": "測試與事件",
								children: [/* @__PURE__ */ f(rn, {
									tests: K.tests,
									roles: K.roles,
									focus: T,
									onRole: Ce,
									flips: oe.flips
								}), /* @__PURE__ */ f(Nt, {
									run: K,
									focus: T,
									onRole: Ce,
									fresh: oe.fresh,
									milestones: P
								})]
							})]
						})
					] }),
					K && ee && /* @__PURE__ */ f(Vt, {
						api: x,
						run: K,
						target: ee,
						onTarget: te,
						onClose: () => te(null)
					}),
					/* @__PURE__ */ f("div", {
						className: "kt-sr",
						"aria-live": "polite",
						"data-testid": "kt-announce",
						children: oe.announce
					})
				]
			})
		]
	});
}
function Ga(e, t, n) {
	if (t.id) return Math.max(0, Math.round(t.t - e.started_at));
	let r = e.roles.filter((e) => e.started_at && (n.role ? e.key === n.role : hr(e.phase) === n.phase));
	return r.length ? Math.max(0, Math.round(Math.min(...r.map((e) => e.started_at)) - e.started_at)) : void 0;
}
var Ka = {
	signoff: "簽核單",
	tests: "測試牆",
	cost: "指標",
	lanes: "成員泳道"
};
function qa({ run: e, entry: t, phase: n, focus: r, replayAt: i, playing: a, onCto: o, onItem: s, onBack: c }) {
	let l = r ? e.roles.find((e) => e.key === r) : void 0, u = n ? P.find((e) => e.key === n) : void 0, d = [
		u ? `${u.title} 階段` : "",
		l ? l.gate_label ? `${l.gate_label} 審核關卡` : l.title : "",
		t.focus ? Ka[t.focus] : "",
		i === null ? "" : `重播 ${z(i)}${a ? "" : "（已暫停）"}`
	].filter(Boolean), m = t.pick === "latest" ? t.phase ? `目前「${u?.title ?? t.phase}」欄沒有執行項目，已開啟最近一次實測交付。` : t.gate ? "目前沒有執行項目在等人工審核，已開啟最近一次實測交付的第一道關卡。" : "目前沒有代理執行任務，正在重播最近一次實測交付。" : "";
	return /* @__PURE__ */ p("nav", {
		className: "kit-crumb kt-where",
		"aria-label": "目前位置",
		"data-testid": "kt-where",
		children: [
			o ? /* @__PURE__ */ f("button", {
				type: "button",
				onClick: o,
				children: "CTO 檢視"
			}) : /* @__PURE__ */ f("span", { children: "CTO 檢視" }),
			/* @__PURE__ */ f("span", {
				"aria-hidden": "true",
				children: "›"
			}),
			s ? /* @__PURE__ */ f("button", {
				type: "button",
				onClick: s,
				title: "查看這次交付的詳情",
				children: e.delivery?.name || e.title
			}) : /* @__PURE__ */ f("span", { children: e.delivery?.name || e.title }),
			/* @__PURE__ */ f("span", {
				"aria-hidden": "true",
				children: "›"
			}),
			/* @__PURE__ */ p("b", { children: ["團隊看板", d.length ? ` · ${d.join(" · ")}` : ""] }),
			m && /* @__PURE__ */ f("span", {
				className: "kt-where-why",
				children: m
			}),
			/* @__PURE__ */ f("span", { className: "kt-grow" }),
			c && /* @__PURE__ */ p("button", {
				type: "button",
				className: "kt-btn",
				onClick: c,
				children: ["← 返回 ", t.from === "item" ? "交付詳情" : "CTO 檢視"]
			})
		]
	});
}
function Ja({ run: e, phase: t, onClear: n, onItem: r }) {
	let i = P.find((e) => e.key === t), a = e.roles.filter((e) => e.status !== "skipped" && hr(e.phase) === t).length;
	return /* @__PURE__ */ p("div", {
		className: "kt-focuschip",
		role: "status",
		"data-testid": "kt-phasebar",
		children: [
			i ? `${i.n} ${i.title}` : t,
			" · ",
			a,
			" 個角色",
			r && /* @__PURE__ */ f("button", {
				type: "button",
				className: "kt-chip-link",
				onClick: r,
				children: "這次交付的價值流 ↗"
			}),
			/* @__PURE__ */ f("button", {
				type: "button",
				onClick: n,
				"aria-label": "顯示全部",
				title: "顯示全部（Esc）",
				children: "✕"
			})
		]
	});
}
function Ya({ run: e, focus: t, onClear: n, onItem: r }) {
	let i = e.roles.find((e) => e.key === t);
	return i ? /* @__PURE__ */ p("div", {
		className: "kt-focuschip",
		role: "status",
		"data-testid": "kt-focusbar",
		children: [
			/* @__PURE__ */ f(X, {
				role: i.icon || i.key,
				size: 14
			}),
			" ",
			i.title,
			r && /* @__PURE__ */ f("button", {
				type: "button",
				className: "kt-chip-link",
				onClick: r,
				children: "這次交付的價值流 ↗"
			}),
			/* @__PURE__ */ f("button", {
				type: "button",
				onClick: n,
				"aria-label": "顯示全部",
				title: "顯示全部（Esc）",
				children: "✕"
			})
		]
	}) : null;
}
function Xa({ pollMs: e } = {}) {
	let [n, i] = o(() => ({
		...Di(window.location.search),
		n: 0
	})), [s, c] = o(() => Za(Di(window.location.search), {})), [l, d] = o(!1), m = u(), h = a(null), g = a(Di(window.location.search)), _ = a(null), v = a(g.current.kind === "cto" ? ki(g.current) : {}), y = t((e) => {
		g.current = e, e.kind === "cto" && (v.current = ki(e)), c((t) => Za(e, t));
	}, []), b = (e) => `${window.location.pathname}${Ai(e)}`, x = () => Number(window.history.state?.ktDepth ?? 0), S = t(() => {
		let e = h.current;
		if (!e) return null;
		let t = e.querySelector(":scope > .kt-root");
		if (t && t.scrollHeight > t.clientHeight && /auto|scroll/.test(getComputedStyle(t).overflowY)) return t;
		for (let t = e.parentElement; t; t = t.parentElement) if (t.scrollHeight > t.clientHeight && /auto|scroll/.test(getComputedStyle(t).overflowY)) return t;
		return document.scrollingElement;
	}, []), C = t(() => {
		try {
			window.history.replaceState({
				...window.history.state ?? {},
				ktScroll: Math.round(S()?.scrollTop ?? 0)
			}, "", window.location.href);
		} catch {}
	}, [S]), w = t((e) => {
		y(e), window.history.replaceState({
			...window.history.state ?? {},
			ktDepth: x()
		}, "", b(e));
	}, [y]), T = t((e) => {
		let t = g.current;
		if (t.kind === "cto" && e.kind !== "cto") {
			let n = e.kind === "item" ? e.run ?? e.issue : e.run;
			n && w({
				...t,
				hl: n,
				at: void 0
			});
		}
		C();
		let n = x() + 1, r = b(e);
		y(e), i((t) => ({
			...e,
			n: t.n + 1
		})), m(r);
		let a = () => {
			let e = window.history.state;
			`${window.location.pathname}${window.location.search}` === r && e?.ktDepth === void 0 && window.history.replaceState({
				...e ?? {},
				ktDepth: n
			}, "", r);
		};
		a(), setTimeout(a, 0), setTimeout(a, 60);
	}, [
		y,
		w,
		C,
		m
	]);
	r(() => {
		let e = () => {
			let e = Di(window.location.search), t = window.history.state?.ktScroll;
			_.current = typeof t == "number" && t > 0 ? t : null, y(e), i((t) => ({
				...e,
				n: t.n + 1,
				returning: _.current !== null
			}));
		};
		return window.addEventListener("popstate", e), () => window.removeEventListener("popstate", e);
	}, [y]), r(() => {
		let e, t = (t) => {
			let n = S();
			(t.target === n || t.target === document && n === document.scrollingElement) && (clearTimeout(e), e = setTimeout(C, 300));
		};
		return window.addEventListener("scroll", t, {
			capture: !0,
			passive: !0
		}), () => {
			clearTimeout(e), window.removeEventListener("scroll", t, { capture: !0 });
		};
	}, [S, C]), r(() => {
		if (!n.n) return;
		document.querySelector(l ? "[data-testid=\"kt-app\"] > .kt-root" : "[data-testid=\"kt-app\"]")?.scrollIntoView?.({ block: "start" });
		let e = _.current;
		_.current = null;
		let t = S();
		if (e === null || !t) return;
		let r = 0, i = 0, a = setInterval(() => {
			let n = t.scrollHeight - t.clientHeight >= e;
			n && Math.abs(t.scrollTop - e) > 2 ? (t.scrollTop = e, i = 0) : n && (i += 1), i >= 6 ? o() : ++r >= 40 && (t.scrollTop = e, o());
		}, 100), o = () => {
			clearInterval(a);
			for (let e of [
				"wheel",
				"touchstart",
				"keydown"
			]) window.removeEventListener(e, o);
		};
		for (let e of [
			"wheel",
			"touchstart",
			"keydown"
		]) window.addEventListener(e, o, { passive: !0 });
		return o;
	}, [n.n]);
	let E = t(async (e) => {
		d(e);
		let t = h.current;
		try {
			e && t && typeof t.requestFullscreen == "function" && !document.fullscreenElement && await t.requestFullscreen(), !e && document.fullscreenElement && typeof document.exitFullscreen == "function" && await document.exitFullscreen();
		} catch {}
	}, []);
	r(() => {
		let e = () => !document.fullscreenElement && d(!1);
		return document.addEventListener("fullscreenchange", e), () => document.removeEventListener("fullscreenchange", e);
	}, []);
	let D = t((e) => void E(e), [E]), O = t((e = {}) => T({
		kind: "cto",
		...v.current,
		...e
	}), [T]), k = t((e) => {
		let t = g.current.kind;
		T({
			kind: "item",
			...e,
			...!e.from && t !== "item" ? { from: t } : {}
		});
	}, [T]), A = t((e) => {
		let t = g.current.kind;
		T({
			kind: "board",
			...e,
			...e.run && !e.from && t !== "board" ? { from: t } : {}
		});
	}, [T]), j = t((e) => x() > 0 ? window.history.back() : T(e), [T]), M = t((e) => c((t) => t.run === e ? t : { run: e }), []), N = t((e) => w({
		kind: "board",
		run: e
	}), [w]), P = t((e) => w({
		kind: "cto",
		...e
	}), [w]), F;
	if (n.kind === "board") {
		let { kind: t, n: r, returning: i, ...a } = n;
		F = /* @__PURE__ */ f(Wa, {
			pollMs: e,
			entry: a,
			returning: i,
			onCto: (e) => O(e),
			onItem: k,
			onRun: M,
			onPick: N,
			projection: l,
			onProjection: D,
			onBack: a.from ? () => j(a.from === "item" ? {
				kind: "item",
				run: a.run
			} : {
				kind: "cto",
				...v.current,
				hl: a.run
			}) : void 0
		}, r);
	} else if (n.kind === "item") {
		let { kind: t, n: r, returning: i, ...a } = n;
		F = /* @__PURE__ */ f(Na, {
			entry: a,
			returning: i,
			onCto: O,
			onBack: a.from ? () => j(a.from === "board" ? {
				kind: "board",
				run: a.run
			} : {
				kind: "cto",
				...v.current,
				hl: a.run ?? a.issue
			}) : void 0,
			onItem: k,
			onBoard: A,
			projection: l,
			pollMs: e
		}, r);
	} else {
		let { kind: e, n: t, returning: r, ...i } = n;
		F = /* @__PURE__ */ f(va, {
			entry: i,
			returning: r,
			onOpen: A,
			onItem: k,
			onState: P,
			projection: l,
			onProjection: D
		}, t);
	}
	return /* @__PURE__ */ p("div", {
		ref: h,
		className: `kt-app${l ? " is-projection" : ""}`,
		"data-testid": "kt-app",
		children: [
			/* @__PURE__ */ f("style", { children: Ia }),
			/* @__PURE__ */ f(Ra, {
				view: n.kind,
				projection: l,
				item: s.run ?? s.issue,
				onView: (e) => e === "item" ? k({
					run: s.run,
					issue: s.issue
				}) : e === "board" ? A(s.run ? { run: s.run } : {}) : O(s.run || s.issue ? { hl: s.run ?? s.issue } : {}),
				onProjection: () => D(!l)
			}),
			/* @__PURE__ */ f(Ea, { onOpenRun: (e) => A({ run: e }) }),
			F
		]
	});
}
function Za(e, t) {
	return e.kind === "item" ? e.run === t.run && e.issue === t.issue ? t : {
		run: e.run,
		issue: e.issue
	} : e.kind === "board" && e.run ? t.run === e.run ? t : { run: e.run } : t;
}
//#endregion
export { Wa as TeamPage, Va as applyDiff, Xa as default, Ha as mostActive };

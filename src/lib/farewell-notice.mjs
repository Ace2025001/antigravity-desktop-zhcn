// 官方中文版灰度告别提醒与已开启告别卡：在客户端页面右下角显示一张温和的卡片，每种卡片每人只出现一次。
// - 灰测告别卡（grayNotice）：官方中文尚未开启时对所有用户（含看过旧预告卡的老用户）出现一次，说明官方中文已开启灰度测试、切换路径、道别并邀请加入交流群。
// - 告别卡（farewell）：检测到官方中文已开启（chrome.i18n.getUILanguage() 返回 zh*）时出现一次，
//   提供“切换到官方中文”（改为原版界面并停止自动重新汉化）和“彻底卸载汉化包”（打开汉化包自带的卸载程序）。
// “是否已出现过”记录在主进程 agy-zhcn://farewell 接口里（汉化包状态文件），主进程尚未更新时接口或新字段不存在，卡片不会出现。

export const FAREWELL_NOTICE_COMMUNITY_URL = "https://github.com/Ace2025001";
export const FAREWELL_NOTICE_DELAY_MS = 25000;

// 决定本次显示哪张卡片。会被序列化进页面，所以要自包含。
export function decideFarewellNotice({ uiLanguage, state } = {}) {
  if (!state || state.ok !== true || state.handled !== true) return null;
  const official = typeof uiLanguage === "string" && /^zh(?:[-_]|$)/i.test(uiLanguage.trim());
  if (official) return state.farewellShownAt ? null : "farewell";
  if (typeof state.grayNoticeShownAt !== "string") return null;
  return state.grayNoticeShownAt ? null : "grayNotice";
}

// 页面内运行的代码：通过 toString() 序列化进界面包，只能使用参数和浏览器全局对象。
function farewellNoticeRuntime(decide, cfg) {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (typeof fetch !== "function" || typeof setTimeout !== "function") return;
  if (globalThis.__AGY_ZHCN_SSH_OVERLAY__ === true || globalThis.__AGY_ZHCN_PANEL_ONLY__) return;
  try {
    if (window.top !== window) return;
  } catch (_) {
    return;
  }
  if (globalThis.__AGY_ZHCN_FAREWELL_STARTED__) return;
  globalThis.__AGY_ZHCN_FAREWELL_STARTED__ = true;

  const ENDPOINT = "agy-zhcn://farewell";
  const JSON_HEADERS = { "Content-Type": "application/json" };

  const readUiLanguage = () => {
    try {
      const i18n = globalThis.chrome && globalThis.chrome.i18n;
      if (!i18n || typeof i18n.getUILanguage !== "function") return "";
      return String(i18n.getUILanguage() || "");
    } catch (_) {
      return "";
    }
  };

  const callJson = async (url, init) => {
    try {
      const resp = await fetch(url, init);
      const ct = (resp && resp.headers && resp.headers.get && resp.headers.get("content-type")) || "";
      if (!resp || !resp.ok || ct.indexOf("application/json") === -1) return null;
      return await resp.json();
    } catch (_) {
      return null;
    }
  };
  const postJson = (url, body) => callJson(url, { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(body) });

  const isDark = () => {
    try {
      const root = document.documentElement;
      if (root && root.classList && (root.classList.contains("dark") || root.classList.contains("theme-dark"))) return true;
      if (root && root.classList && (root.classList.contains("light") || root.classList.contains("theme-light"))) return false;
      const bg = getComputedStyle(document.body || root).backgroundColor || "";
      const m = bg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?/);
      if (m && (m[4] === undefined || Number(m[4]) > 0.5)) {
        const lum = 0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3]);
        return lum < 128;
      }
      return Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    } catch (_) {
      return false;
    }
  };

  const STYLE = [
    ":host{all:initial}",
    ".card{position:fixed;right:24px;bottom:24px;z-index:2147483000;box-sizing:border-box;width:384px;max-width:calc(100vw - 32px);",
    "padding:20px 20px 14px;border-radius:16px;font-family:'Microsoft YaHei UI','PingFang SC','Segoe UI',system-ui,sans-serif;",
    "font-size:13px;line-height:1.6;color:var(--fg);background:var(--bg);border:1px solid var(--bd);",
    "box-shadow:0 16px 38px rgba(15,23,42,.14),0 2px 8px rgba(15,23,42,.06);opacity:0;transform:translateY(12px);",
    "transition:opacity .26s ease,transform .26s ease;-webkit-font-smoothing:antialiased}",
    ".card.show{opacity:1;transform:none}",
    "@media (prefers-reduced-motion: reduce){.card{transition:none}}",
    ".light{--bg:#ffffff;--fg:#18202c;--sub:#4b5563;--muted:#8b95a5;--bd:#e5e7eb;--box:#f5f7fa;--box-bd:#e8ecf1;--chip:#ffffff;--chip-bd:#d8dee6;--accent:#2563eb;--accent-h:#1d4ed8;--btn:#f3f4f6;--btn-h:#e5e7eb;--ok:#15803d;--warn:#b45309;--grp:#16a34a;--grp-h:#15803d}",
    ".dark{--bg:#1f2329;--fg:#e5e7eb;--sub:#b6bdc8;--muted:#8a93a2;--bd:#343a44;--box:#272c34;--box-bd:#343a44;--chip:#1f2329;--chip-bd:#424955;--accent:#3b82f6;--accent-h:#2563eb;--btn:#2b3038;--btn-h:#353b45;--ok:#4ade80;--warn:#fbbf24;--grp:#16a34a;--grp-h:#15803d}",
    ".badge{font-size:11.5px;color:var(--muted);letter-spacing:.02em;margin:0 28px 6px 0}",
    ".title{font-size:16px;font-weight:600;line-height:1.4;margin:0 28px 12px 0;color:var(--fg);letter-spacing:-.01em}",
    "p{margin:0 0 10px;color:var(--sub)}",
    "p.last{margin-bottom:0}",
    ".tip{margin:10px 0 12px;padding:10px 12px;border-radius:10px;background:var(--box);border:1px solid var(--box-bd);font-size:12.5px;line-height:1.75;color:var(--sub)}",
    ".tip-row{display:flex;flex-wrap:wrap;align-items:center;gap:4px}",
    ".tip-row + .tip-row{margin-top:4px}",
    ".tip-label{color:var(--muted);margin-right:2px}",
    ".chip{display:inline-block;padding:0 6px;border-radius:5px;background:var(--chip);border:1px solid var(--chip-bd);color:var(--fg);font-size:12px;font-weight:500;line-height:1.65;white-space:nowrap}",
    ".arrow-sm{color:var(--muted);font-size:12px}",
    ".note{font-size:12px;color:var(--muted);margin:0 0 12px}",
    ".divider{height:1px;background:var(--box-bd);margin:12px 0}",
    ".close{appearance:none;-webkit-appearance:none;position:absolute;top:12px;right:12px;width:28px;height:28px;border:0;border-radius:8px;background:transparent;",
    "color:var(--muted);font-size:18px;line-height:28px;text-align:center;cursor:pointer;padding:0}",
    ".close:hover{background:var(--btn);color:var(--fg)}",
    ".actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}",
    ".btn{appearance:none;-webkit-appearance:none;border:0;border-radius:8px;padding:7px 14px;font:inherit;font-size:13px;cursor:pointer;text-decoration:none;",
    "display:inline-flex;align-items:center;background:var(--btn);color:var(--fg)}",
    ".btn:hover{background:var(--btn-h)}",
    ".btn.primary{background:var(--accent);color:#fff;font-weight:600}",
    ".btn.primary:hover{background:var(--accent-h)}",
    ".btn[disabled]{opacity:.6;cursor:default}",
    ".group{display:flex;width:100%;box-sizing:border-box;justify-content:center;align-items:center;gap:6px;margin-top:16px;",
    "padding:10px 16px;border-radius:10px;background:var(--grp);color:#fff;font-size:14px;font-weight:600;text-decoration:none;",
    "letter-spacing:.03em;box-shadow:0 4px 12px rgba(22,163,74,.20);transition:background .15s ease}",
    ".group:hover{background:var(--grp-h)}",
    ".group .arrow{font-weight:400;transition:transform .15s ease}",
    ".group:hover .arrow{transform:translateX(2px)}",
    ".foot{display:flex;justify-content:center;margin-top:8px}",
    ".foot button{appearance:none;-webkit-appearance:none;background:transparent;border:0;margin:0;padding:5px 16px;border-radius:7px;",
    "font:inherit;font-size:12.5px;line-height:1.4;color:var(--muted);cursor:pointer;transition:background .15s ease,color .15s ease}",
    ".foot button:hover{background:var(--btn);color:var(--fg)}",
    ".msg{margin-top:10px;font-size:12px;color:var(--ok)}",
    ".msg.warn{color:var(--warn)}",
  ].join("");

  let currentHost = null;

  const render = (kind) => {
    if (!document.body) return null;
    if (currentHost && currentHost.isConnected) currentHost.remove();
    const host = document.createElement("div");
    host.setAttribute("data-agy-zhcn-farewell", kind);
    const root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    const style = document.createElement("style");
    style.textContent = STYLE;
    root.appendChild(style);

    const card = document.createElement("div");
    card.className = "card " + (isDark() ? "dark" : "light");
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-live", "polite");

    const el = (tag, cls, text) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text) node.textContent = text;
      return node;
    };
    const dismiss = () => {
      card.classList.remove("show");
      setTimeout(() => { if (host.isConnected) host.remove(); }, 300);
    };
    const communityLink = (cls, text) => {
      const a = el("a", cls, text);
      a.href = cfg.communityUrl;
      a.target = "_blank";
      a.rel = "noreferrer";
      return a;
    };

    const groupButton = () => {
      const a = communityLink("group", "加入交流群");
      a.appendChild(el("span", "arrow", "→"));
      return a;
    };

    const closeBtn = el("button", "close", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "关闭");
    closeBtn.onclick = dismiss;
    card.appendChild(closeBtn);
    card.appendChild(el("div", "badge", "Antigravity 中文汉化包"));

    if (kind === "farewell") {
      card.appendChild(el("div", "title", "官方中文版已上线"));
      card.appendChild(el("p", "", "检测到 Antigravity 已开启官方中文界面。感谢一路以来使用汉化包！建议切换到官方中文，之后的更新由官方负责，更省心。"));
      card.appendChild(el("p", "", "交流群会继续保留，欢迎留下来一起交流。"));
      const actions = el("div", "actions");
      const btnSwitch = el("button", "btn primary", "切换到官方中文");
      btnSwitch.type = "button";
      const btnUninstall = el("button", "btn", "彻底卸载汉化包");
      btnUninstall.type = "button";
      actions.appendChild(btnSwitch);
      actions.appendChild(btnUninstall);
      card.appendChild(actions);
      card.appendChild(groupButton());
      const foot = el("div", "foot");
      const keep = el("button", "", "暂时保留汉化包");
      keep.type = "button";
      keep.onclick = dismiss;
      foot.appendChild(keep);
      card.appendChild(foot);
      const msg = el("div", "msg");
      msg.hidden = true;
      card.appendChild(msg);
      const showMsg = (text, warn) => {
        msg.textContent = text;
        msg.className = warn ? "msg warn" : "msg";
        msg.hidden = false;
      };

      btnSwitch.onclick = async () => {
        btnSwitch.disabled = true;
        btnUninstall.disabled = true;
        const data = await postJson("agy-zhcn://settings", { uiMode: "original", autoFollow: "off" });
        if (data && data.ok && data.uiMode === "original") {
          showMsg("已切换。刷新后即为官方中文界面，汉化包也不再跟随客户端更新自动重新汉化。");
          btnSwitch.textContent = "立即刷新";
          btnSwitch.disabled = false;
          btnUninstall.disabled = false;
          btnSwitch.onclick = () => { try { location.reload(); } catch (_) {} };
        } else {
          btnSwitch.disabled = false;
          btnUninstall.disabled = false;
          showMsg("暂时无法自动切换。可以点左上角 Antigravity 菜单里的「汉化中心」，把界面切换为原版。", true);
        }
      };
      btnUninstall.onclick = async () => {
        btnUninstall.disabled = true;
        const data = await postJson(ENDPOINT, { action: "uninstall" });
        if (data && data.ok) {
          showMsg("已打开卸载程序，请按弹出窗口里的提示操作（会先提醒你保存工作）。");
        } else {
          btnUninstall.disabled = false;
          showMsg("没有找到卸载程序。请退出客户端后，运行汉化包文件夹里的「卸载汉化」。", true);
        }
      };
    } else {
      card.appendChild(el("div", "title", "官方中文版已开启灰度测试"));
      const tip = el("div", "tip");
      const row1 = el("div", "tip-row");
      row1.appendChild(el("span", "tip-label", "切换路径："));
      row1.appendChild(el("span", "chip", "设置"));
      row1.appendChild(el("span", "arrow-sm", "→"));
      row1.appendChild(el("span", "", "搜索"));
      row1.appendChild(el("span", "chip", "语言"));
      row1.appendChild(el("span", "", "或"));
      row1.appendChild(el("span", "chip", "Language"));
      tip.appendChild(row1);
      const row2 = el("div", "tip-row");
      row2.appendChild(el("span", "", "出现语言选项后，切换为"));
      row2.appendChild(el("span", "chip", "简体中文"));
      row2.appendChild(el("span", "", "即可"));
      tip.appendChild(row2);
      card.appendChild(tip);
      card.appendChild(el("p", "note", "暂未灰测到的朋友，请耐心等待官方逐步上线。"));
      card.appendChild(el("div", "divider"));
      card.appendChild(el("p", "", "感谢一路以来的支持与反馈，这个汉化包也即将完成它的使命，在此和大家道个别，有缘再见！"));
      card.appendChild(el("p", "last", "交流群会继续保留，使用心得、AI 工具与踩坑经验都可以来聊，最后邀你进群坐坐。"));
      card.appendChild(groupButton());
      const foot = el("div", "foot");
      const ok = el("button", "", "知道了");
      ok.type = "button";
      ok.onclick = dismiss;
      foot.appendChild(ok);
      card.appendChild(foot);
    }

    root.appendChild(card);
    document.body.appendChild(host);
    currentHost = host;
    requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add("show")));
    return host;
  };

  // 供维护者在开发者工具里预览：__AGY_ZHCN_PREVIEW_NOTICE__("grayNotice") / ("farewell")，不写入任何记录。
  globalThis.__AGY_ZHCN_PREVIEW_NOTICE__ = (kind) => render(kind === "farewell" ? "farewell" : "grayNotice");

  const run = async () => {
    const state = await callJson(ENDPOINT, { method: "GET" });
    const kind = decide({ uiLanguage: readUiLanguage(), state });
    if (!kind) return;
    // 先登记再显示：多窗口同时打开或客户端被强制关闭时都不会重复出现。
    const mark = await postJson(ENDPOINT, { action: "mark", key: kind });
    if (!mark || mark.ok !== true) return;
    render(kind);
  };

  const schedule = () => {
    setTimeout(() => {
      if (document.visibilityState === "hidden") {
        const onVisible = () => {
          if (document.visibilityState === "hidden") return;
          document.removeEventListener("visibilitychange", onVisible);
          setTimeout(() => { run().catch(() => {}); }, 3000);
        };
        document.addEventListener("visibilitychange", onVisible);
        return;
      }
      run().catch(() => {});
    }, cfg.delayMs);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", schedule, { once: true });
  } else {
    schedule();
  }
}

export function createFarewellNoticeScript({ communityUrl = FAREWELL_NOTICE_COMMUNITY_URL, delayMs = FAREWELL_NOTICE_DELAY_MS } = {}) {
  const cfg = JSON.stringify({ communityUrl, delayMs });
  return `\n;(${farewellNoticeRuntime.toString()})(${decideFarewellNotice.toString()}, ${cfg});\n`;
}

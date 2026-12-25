/*
 * site.js — 간단한 접속 코드 게이트 (client-side access gate)
 *
 * ⚠️ 보안 경고: 이것은 "초대받은 사용자"를 위한 간단한 접근 제한일 뿐,
 *   민감정보 보호 수단이 아닙니다. 접속 코드의 SHA-256 해시가
 *   config/access.json 으로 클라이언트에 그대로 노출되고, 모든 검증이
 *   브라우저에서 이뤄지므로 진짜 보안 경계로 사용하면 안 됩니다.
 *
 * 동작:
 *   1) initAuth()  — 페이지 로드 시 호출. 공통 키(localStorage: leemgs_pages_access_v1)에
 *                    허용된 digest 가 있으면 digest 를 확인하고 통과시키고, 없으면
 *                    전체 화면 게이트를 띄웁니다.
 *   2) unlock(code) — 입력한 코드를 브라우저에서 SHA-256으로 해시한 뒤
 *                    access.json의 digest와 비교. 일치하면 일치한 digest 를 공통 키에
 *                    기록하고 게이트를 닫습니다. leemgs.github.io 의 다른 프로젝트
 *                    사이트와 같은 origin 이라 한 번 입력하면 브라우저를 닫았다 열거나
 *                    다른 프로젝트로 옮겨도 다시 입력하지 않아도 됩니다.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'wf_access_granted';        // 레거시(같은 탭 유지용)
  var SHARED_KEY = 'leemgs_pages_access_v1';   // leemgs.github.io 공통 허용 키(localStorage)
  var CONFIG_URL = 'config/access.json';

  var state = { digests: [], version: null, loaded: false };

  /* ---- 유틸: 공통 키(localStorage) 안전 접근 (막힌 환경은 sessionStorage 폴백) ---- */
  function readShared() {
    try { var v = localStorage.getItem(SHARED_KEY); if (v) return String(v).toLowerCase(); } catch (e) {}
    try { var s = sessionStorage.getItem(SHARED_KEY); if (s) return String(s).toLowerCase(); } catch (e) {}
    return '';
  }
  function isGranted() {
    var saved = readShared();
    return !!saved && state.digests.indexOf(saved) !== -1;
  }
  function markGranted(digest) {
    var d = String(digest || '').toLowerCase();
    try { localStorage.setItem(SHARED_KEY, d); } catch (e) { /* ignore */ }
    try { sessionStorage.setItem(SHARED_KEY, d); } catch (e) { /* ignore */ }
    try { sessionStorage.setItem(STORAGE_KEY, 'granted'); } catch (e) { /* ignore */ }
  }

  /* ---- 브라우저 SHA-256 → 소문자 hex ---- */
  function sha256Hex(text) {
    var subtle = (window.crypto && window.crypto.subtle) || null;
    if (!subtle) {
      return Promise.reject(new Error('insecure-context'));
    }
    var bytes = new TextEncoder().encode(text);
    return subtle.digest('SHA-256', bytes).then(function (buf) {
      var arr = Array.prototype.slice.call(new Uint8Array(buf));
      return arr.map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    });
  }

  /* ---- access.json 로드 ---- */
  function loadConfig() {
    return fetch(CONFIG_URL, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('config ' + res.status);
        return res.json();
      })
      .then(function (cfg) {
        // 하나 이상의 접속 코드를 지원: digests(배열) 우선, 단일 digest도 허용.
        var list = [];
        if (Array.isArray(cfg.digests)) list = cfg.digests;
        else if (cfg.digest) list = [cfg.digest];
        state.digests = list
          .map(function (d) { return String(d || '').toLowerCase(); })
          .filter(Boolean);
        state.version = cfg.version;
        state.loaded = true;
        return state;
      });
  }

  /* ---- 게이트 UI ---- */
  function buildGate() {
    if (document.getElementById('wf-gate')) return;

    var style = document.createElement('style');
    style.id = 'wf-gate-style';
    style.textContent = [
      'html.wf-locked, html.wf-locked body { overflow: hidden !important; }',
      '#wf-gate{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:24px;overflow:hidden;',
      'background:#0B1220;',
      'font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,system-ui,"Noto Sans KR",sans-serif;}',
      '#wf-gate::before{content:"";position:absolute;inset:0;pointer-events:none;',
      'background-image:linear-gradient(to right,rgba(148,163,184,.09) 1px,transparent 1px),linear-gradient(to bottom,rgba(148,163,184,.09) 1px,transparent 1px);',
      'background-size:72px 72px;background-position:center top;}',
      '#wf-gate::after{content:"";position:absolute;inset:0;pointer-events:none;',
      'background:radial-gradient(ellipse 60% 55% at 82% 10%,rgba(56,189,248,.16),transparent 62%),radial-gradient(ellipse 55% 50% at 6% 98%,rgba(15,118,110,.24),transparent 68%);}',
      '#wf-gate .wf-scene{position:absolute;left:0;right:0;bottom:0;width:100%;height:32vh;min-height:170px;max-height:300px;pointer-events:none;opacity:.9;}',
      '#wf-gate .wf-card{position:relative;z-index:2;width:min(430px,100%);padding:42px 34px 26px;border-radius:8px;',
      'background:#FFFFFF;border:1px solid rgba(148,163,184,.32);text-align:center;',
      'box-shadow:0 2px 8px rgba(0,0,0,.25),0 40px 80px -30px rgba(0,0,0,.7);',
      'animation:wfRise .6s cubic-bezier(.2,.8,.2,1) both;}',
      '@keyframes wfRise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}',
      '#wf-gate .wf-card.wf-shake{animation:wfShake .45s ease both;}',
      '@keyframes wfShake{20%{transform:translateX(-8px)}40%{transform:translateX(7px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}',
      '#wf-gate .wf-mark{position:absolute;left:50%;top:-28px;width:56px;height:56px;margin-left:-28px;display:grid;place-items:center;',
      'border-radius:8px;color:#E6EDF6;font-size:24px;border:1px solid rgba(148,163,184,.4);font-family:"Space Grotesk","Pretendard Variable",sans-serif;font-weight:600;',
      'background:#0B1220;box-shadow:0 14px 24px -12px rgba(0,0,0,.7);}',
      '#wf-gate .wf-eyebrow{display:inline-flex;align-items:center;gap:9px;margin-bottom:12px;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:10px;font-weight:500;letter-spacing:.16em;text-transform:uppercase;color:#1D4ED8;}',
      '#wf-gate .wf-eyebrow::before{content:"";display:inline-block;width:20px;height:1px;background:currentColor;opacity:.65;}',
      '#wf-gate h1{margin:0 0 10px;font-size:22px;line-height:1.3;color:#0B1220;letter-spacing:-.03em;font-weight:700;',
      'font-family:"Space Grotesk","Pretendard Variable",Pretendard,sans-serif;word-break:keep-all;}',
      '#wf-gate .wf-lead{margin:0 0 22px;font-size:13px;line-height:1.75;color:#5B6676;word-break:keep-all;}',
      '#wf-gate form{display:flex;flex-direction:column;gap:10px;}',
      '#wf-gate .wf-field{position:relative;display:block;}',
      '#wf-gate .wf-field svg{position:absolute;left:13px;top:50%;width:17px;height:17px;margin-top:-8.5px;color:#8792A2;pointer-events:none;}',
      '#wf-gate input{width:100%;padding:13px 14px 13px 40px;border:1px solid #C3CAD5;border-radius:6px;',
      'font:inherit;font-size:14.5px;letter-spacing:.04em;background:#F4F6F8;color:#0B1220;',
      'transition:border-color .2s,box-shadow .2s,background .2s;}',
      '#wf-gate input::placeholder{color:#9AA4B2;letter-spacing:0;}',
      '#wf-gate input:focus{outline:0;border-color:#1D4ED8;background:#fff;box-shadow:0 0 0 4px rgba(29,78,216,.14);}',
      '#wf-gate button{border:1px solid #0B1220;border-radius:6px;padding:13px 20px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;',
      'color:#fff;background:#0B1220;letter-spacing:.01em;transition:background .2s,border-color .2s,transform .2s;}',
      '#wf-gate button:hover{background:#1D4ED8;border-color:#1D4ED8;transform:translateY(-1px);}',
      '#wf-gate button:disabled{opacity:.6;cursor:progress;transform:none;}',
      '#wf-gate .wf-msg{min-height:20px;margin:12px 0 0;font-size:12.5px;font-weight:600;color:#B91C1C;}',
      '#wf-gate .wf-note{margin:6px 0 0;padding-top:14px;border-top:1px solid #DCE1E8;font-size:11px;line-height:1.6;color:#8792A2;}',
      '@media (max-width:480px){#wf-gate .wf-card{padding:40px 22px 22px;}#wf-gate h1{font-size:20px;}}',
      '@media (prefers-reduced-motion:reduce){#wf-gate *,#wf-gate .wf-card{animation:none !important;}}'
    ].join('');
    document.head.appendChild(style);

    var scene =
      '<svg class="wf-scene" viewBox="0 0 1200 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="wf-horizon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16243D"/><stop offset="1" stop-color="#0B1220"/></linearGradient>' +
      '<linearGradient id="wf-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(56,189,248,.24)"/><stop offset="1" stop-color="rgba(56,189,248,.04)"/></linearGradient>' +
      '</defs>' +
      '<path d="M0 300 H1200 V380 H0Z" fill="url(#wf-horizon)"/>' +
      '<path d="M0 300 H1200" stroke="rgba(148,163,184,.45)" stroke-width="1"/>' +
      // urban skyline (left) — hairline architecture
      '<g fill="none" stroke="rgba(148,163,184,.55)" stroke-width="1.5">' +
      '<rect x="60" y="170" width="70" height="130"/><rect x="140" y="120" width="56" height="180"/>' +
      '<rect x="206" y="200" width="84" height="100"/><rect x="300" y="80" width="48" height="220"/>' +
      '<rect x="358" y="150" width="66" height="150"/><rect x="434" y="220" width="96" height="80"/>' +
      '</g>' +
      '<g fill="rgba(56,189,248,.5)">' +
      '<rect x="72" y="184" width="8" height="8"/><rect x="90" y="184" width="8" height="8"/><rect x="72" y="204" width="8" height="8"/>' +
      '<rect x="152" y="136" width="8" height="8"/><rect x="170" y="156" width="8" height="8"/><rect x="152" y="176" width="8" height="8"/>' +
      '<rect x="312" y="96" width="8" height="8"/><rect x="312" y="120" width="8" height="8"/><rect x="324" y="144" width="8" height="8"/>' +
      '<rect x="372" y="166" width="8" height="8"/><rect x="392" y="186" width="8" height="8"/><rect x="454" y="236" width="8" height="8"/>' +
      '</g>' +
      // signal arc from city to farm
      '<path d="M120 110 Q520 20 860 128" fill="none" stroke="rgba(56,189,248,.45)" stroke-width="1.2" stroke-dasharray="4 7"/>' +
      '<circle cx="120" cy="110" r="4" fill="#38BDF8"/><circle cx="860" cy="128" r="4" fill="#5EEAD4"/>' +
      // greenhouse & farm rows (right)
      '<g fill="none" stroke="rgba(148,163,184,.55)" stroke-width="1.5">' +
      '<path d="M700 300 V236 Q760 176 820 236 V300"/>' +
      '<path d="M820 300 V236 Q880 176 940 236 V300"/>' +
      '<path d="M940 300 V236 Q1000 176 1060 236 V300"/>' +
      '<path d="M760 176 V300 M880 176 V300 M1000 176 V300"/>' +
      '<path d="M1060 300 V214 H1120 V300"/>' +
      '</g>' +
      '<path d="M700 300 V236 Q760 176 820 236 V300 Z" fill="url(#wf-glass)"/>' +
      '<path d="M820 300 V236 Q880 176 940 236 V300 Z" fill="url(#wf-glass)"/>' +
      '<path d="M940 300 V236 Q1000 176 1060 236 V300 Z" fill="url(#wf-glass)"/>' +
      // field furrows
      '<g stroke="rgba(15,118,110,.65)" stroke-width="1.5" fill="none">' +
      '<path d="M0 330 Q300 312 600 330 T1200 326"/><path d="M0 348 Q300 332 600 348 T1200 344"/><path d="M0 366 Q300 352 600 366 T1200 362"/>' +
      '</g>' +
      '<g fill="#5EEAD4"><circle cx="660" cy="318" r="3"/><circle cx="1085" cy="206" r="3"/><circle cx="1150" cy="330" r="3"/></g>' +
      '</svg>';

    var keyIcon =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M16 7l3 3M13.5 9.5l2 2"/></svg>';

    var gate = document.createElement('div');
    gate.id = 'wf-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'wf-gate-title');
    gate.innerHTML =
      scene +
      '<div class="wf-card">' +
      '<div class="wf-mark" aria-hidden="true">葉</div>' +
      '<span class="wf-eyebrow">Weekend Farm · Private Archive</span>' +
      '<h1 id="wf-gate-title">초대받은 분만 들어올 수 있는<br>주말농장 아카이브</h1>' +
      '<p class="wf-lead">초대 때 받은 접속 코드를 입력하고<br>주곡리 주말농장 아지트로 들어오세요.</p>' +
      '<form id="wf-gate-form" autocomplete="off">' +
      '<label class="wf-field">' + keyIcon +
      '<input id="wf-gate-input" type="password" inputmode="text" aria-label="접속 코드" placeholder="접속 코드를 입력하세요" autofocus></label>' +
      '<button type="submit" id="wf-gate-submit">아카이브 입장하기</button>' +
      '</form>' +
      '<p class="wf-msg" id="wf-gate-msg" aria-live="polite"></p>' +
      '<p class="wf-note">정적 사이트의 간단한 접근 제한이며, 민감정보 보호 수단이 아닙니다.</p>' +
      '</div>';

    document.documentElement.classList.add('wf-locked');
    document.body.appendChild(gate);

    var form = gate.querySelector('#wf-gate-form');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      unlock();
    });
    var input = gate.querySelector('#wf-gate-input');
    if (input && typeof input.focus === 'function') { try { input.focus(); } catch (e) {} }
  }

  function setMessage(text) {
    var el = document.getElementById('wf-gate-msg');
    if (el) el.textContent = text || '';
    var card = document.querySelector('#wf-gate .wf-card');
    if (card && text) {
      card.classList.remove('wf-shake');
      void card.offsetWidth;
      card.classList.add('wf-shake');
    }
  }

  function removeGate() {
    document.documentElement.classList.remove('wf-locked');
    var gate = document.getElementById('wf-gate');
    if (gate && gate.parentNode) gate.parentNode.removeChild(gate);
    var style = document.getElementById('wf-gate-style');
    if (style && style.parentNode) style.parentNode.removeChild(style);
  }

  /* ---- 공개 API ---- */
  function unlock(codeArg) {
    var input = document.getElementById('wf-gate-input');
    var submit = document.getElementById('wf-gate-submit');
    var code = typeof codeArg === 'string' ? codeArg : (input ? input.value : '');
    code = String(code || '').trim();

    if (!code) { setMessage('접속 코드를 입력해 주세요.'); return Promise.resolve(false); }
    if (submit) submit.disabled = true;
    setMessage('');

    var ready = state.loaded ? Promise.resolve(state) : loadConfig();

    return ready
      .then(function () {
        if (!state.digests.length) throw new Error('no-digest');
        return sha256Hex(code);
      })
      .then(function (hex) {
        if (state.digests.indexOf(hex) !== -1) {
          markGranted(hex);
          removeGate();
          return true;
        }
        if (submit) submit.disabled = false;
        setMessage('코드가 올바르지 않습니다. 다시 확인해 주세요.');
        if (input) { input.value = ''; try { input.focus(); } catch (e) {} }
        return false;
      })
      .catch(function (err) {
        if (submit) submit.disabled = false;
        if (err && err.message === 'insecure-context') {
          setMessage('이 브라우저 환경에서는 코드 확인이 불가합니다(https 필요).');
        } else {
          setMessage('설정을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
        }
        return false;
      });
  }

  function lock() {
    try { localStorage.removeItem(SHARED_KEY); } catch (e) {}
    try { sessionStorage.removeItem(SHARED_KEY); sessionStorage.removeItem(STORAGE_KEY); } catch (e) {}
    initAuth();
  }

  function initAuth() {
    if (!readShared()) {
      buildGate();
      // digest를 미리 받아둡니다(실패해도 unlock 시 재시도).
      loadConfig().catch(function () { /* unlock 시점에 다시 시도 */ });
      return;
    }
    // 공통 키가 있으면 현재 사이트의 digest 목록과 대조한 뒤 열거나 게이트를 띄운다.
    loadConfig().then(function () {
      if (isGranted()) removeGate();
      else buildGate();
    }).catch(function () {
      buildGate();
    });
  }

  window.SiteAuth = { initAuth: initAuth, unlock: unlock, lock: lock };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuth);
  } else {
    initAuth();
  }
})();

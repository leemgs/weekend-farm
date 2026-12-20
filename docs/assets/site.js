/*
 * site.js — 간단한 접속 코드 게이트 (client-side access gate)
 *
 * ⚠️ 보안 경고: 이것은 "초대받은 사용자"를 위한 간단한 접근 제한일 뿐,
 *   민감정보 보호 수단이 아닙니다. 접속 코드의 SHA-256 해시가
 *   config/access.json 으로 클라이언트에 그대로 노출되고, 모든 검증이
 *   브라우저에서 이뤄지므로 진짜 보안 경계로 사용하면 안 됩니다.
 *
 * 동작:
 *   1) initAuth()  — 페이지 로드 시 호출. sessionStorage에 허용 상태가 없으면
 *                    전체 화면 게이트를 띄우고 config/access.json의 digest를 읽어둡니다.
 *   2) unlock(code) — 입력한 코드를 브라우저에서 SHA-256으로 해시한 뒤
 *                    access.json의 digest와 비교. 일치하면 sessionStorage에
 *                    접근 허용 상태를 기록하고 게이트를 닫습니다.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'wf_access_granted';
  var CONFIG_URL = 'config/access.json';

  var state = { digests: [], version: null, loaded: false };

  /* ---- 유틸: sessionStorage 안전 접근 ---- */
  function isGranted() {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === 'granted';
    } catch (e) {
      return false;
    }
  }
  function markGranted() {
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
      'background:radial-gradient(60% 50% at 15% 10%,rgba(91,117,100,.14) 0%,transparent 62%),',
      'radial-gradient(55% 45% at 88% 8%,rgba(184,93,59,.10) 0%,transparent 60%),',
      'linear-gradient(180deg,#FBF8F4 0%,#F4EFE5 100%);',
      'font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,system-ui,"Noto Sans KR",sans-serif;}',
      '#wf-gate::before{content:"";position:absolute;inset:0;pointer-events:none;',
      'background:radial-gradient(45% 40% at 50% 105%,rgba(91,117,100,.16) 0%,transparent 70%);}',
      '#wf-gate .wf-scene{position:absolute;left:0;right:0;bottom:0;width:100%;height:34vh;min-height:180px;',
      'max-height:320px;pointer-events:none;opacity:.55;}',
      '#wf-gate .wf-cloud{position:absolute;height:26px;border-radius:50px;background:rgba(255,255,255,.65);filter:blur(3px);',
      'animation:wfDrift 18s ease-in-out infinite alternate;}',
      '#wf-gate .wf-cloud::before,#wf-gate .wf-cloud::after{content:"";position:absolute;background:inherit;border-radius:50%;}',
      '#wf-gate .wf-cloud::before{width:36px;height:36px;left:16px;bottom:6px;}',
      '#wf-gate .wf-cloud::after{width:44px;height:38px;right:12px;bottom:4px;}',
      '#wf-gate .wf-cloud.c1{width:96px;left:8%;top:12%;}',
      '#wf-gate .wf-cloud.c2{width:78px;right:10%;top:20%;animation-duration:24s;animation-direction:alternate-reverse;}',
      '@keyframes wfDrift{to{transform:translateX(26px)}}',
      '#wf-gate .wf-house-wide{display:none;}',
      '@media (min-width:900px){#wf-gate .wf-house{display:none;}#wf-gate .wf-house-wide{display:inline;}}',
      '#wf-gate .wf-card{position:relative;z-index:2;width:min(420px,100%);padding:46px 34px 28px;border-radius:20px;',
      'background:rgba(255,255,255,.94);backdrop-filter:blur(10px);border:1px solid rgba(31,58,46,.12);text-align:center;',
      'box-shadow:0 2px 8px rgba(31,58,46,.05),0 30px 60px -28px rgba(31,58,46,.4);',
      'animation:wfRise .7s cubic-bezier(.2,.8,.2,1) both;}',
      '@keyframes wfRise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}',
      '#wf-gate .wf-card.wf-shake{animation:wfShake .45s ease both;}',
      '@keyframes wfShake{20%{transform:translateX(-8px)}40%{transform:translateX(7px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}',
      '#wf-gate .wf-mark{position:absolute;left:50%;top:-28px;width:56px;height:56px;margin-left:-28px;display:grid;place-items:center;',
      'border-radius:14px;color:#F7F2E8;font-size:26px;border:3px solid #FBF8F4;font-family:"Noto Serif KR",Georgia,serif;',
      'background:#1F3A2E;box-shadow:0 14px 24px -12px rgba(31,58,46,.6);}',
      '#wf-gate .wf-eyebrow{display:block;margin-bottom:10px;font-size:10px;font-weight:700;letter-spacing:.2em;color:#B85D3B;}',
      '#wf-gate h1{margin:0 0 10px;font-size:23px;line-height:1.4;color:#1F3A2E;letter-spacing:-.02em;font-weight:600;',
      'font-family:"Noto Serif KR",Georgia,serif;word-break:keep-all;}',
      '#wf-gate .wf-lead{margin:0 0 22px;font-size:13px;line-height:1.75;color:#66736B;word-break:keep-all;}',
      '#wf-gate form{display:flex;flex-direction:column;gap:12px;}',
      '#wf-gate .wf-field{position:relative;display:block;}',
      '#wf-gate .wf-field svg{position:absolute;left:14px;top:50%;width:18px;height:18px;margin-top:-9px;color:#8FA595;pointer-events:none;}',
      '#wf-gate input{width:100%;padding:14px 16px 14px 42px;border:1px solid rgba(31,58,46,.22);border-radius:12px;',
      'font:inherit;font-size:14.5px;letter-spacing:.04em;background:#FAF7F2;color:#1F3A2E;',
      'transition:border-color .2s,box-shadow .2s,background .2s;}',
      '#wf-gate input::placeholder{color:#9AA69C;letter-spacing:0;}',
      '#wf-gate input:focus{outline:0;border-color:#5B7564;background:#fff;box-shadow:0 0 0 4px rgba(91,117,100,.16);}',
      '#wf-gate button{border:0;border-radius:12px;padding:14px 20px;font:inherit;font-size:14.5px;font-weight:700;cursor:pointer;',
      'color:#fff;background:#1F3A2E;letter-spacing:.02em;transition:background .2s,transform .2s;}',
      '#wf-gate button:hover{background:#2A4B3C;transform:translateY(-1px);}',
      '#wf-gate button:disabled{opacity:.6;cursor:progress;transform:none;}',
      '#wf-gate .wf-msg{min-height:20px;margin:12px 0 0;font-size:12.5px;font-weight:600;color:#B85D3B;}',
      '#wf-gate .wf-note{margin:6px 0 0;padding-top:14px;border-top:1px dashed rgba(31,58,46,.16);font-size:11px;line-height:1.6;color:#9AA69C;}',
      '@media (max-width:480px){#wf-gate .wf-card{padding:44px 22px 22px;}#wf-gate h1{font-size:21px;}}',
      '@media (prefers-reduced-motion:reduce){#wf-gate *,#wf-gate .wf-card{animation:none !important;}}'
    ].join('');
    document.head.appendChild(style);

    var scene =
      '<svg class="wf-scene" viewBox="0 0 1200 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="wf-h1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9BFA8"/><stop offset="1" stop-color="#8AA391"/></linearGradient>' +
      '<linearGradient id="wf-h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E6E5B"/><stop offset="1" stop-color="#2A4B3C"/></linearGradient>' +
      '</defs>' +
      '<g>' +
      '<path d="M0 230 Q220 120 460 220 T900 190 T1200 170 V380 H0Z" fill="url(#wf-h1)" opacity=".85"/>' +
      '<path d="M0 290 Q260 200 520 280 T1010 255 T1200 240 V380 H0Z" fill="url(#wf-h2)"/>' +
      '<g fill="#2C4A3B"><path d="M90 300l30-92 30 92z"/><path d="M128 304l24-76 26 76z"/><path d="M1020 270l28-88 31 88z"/><path d="M1064 280l25-76 27 76z"/></g>' +
      '<g class="wf-house" transform="translate(560 190)"><rect x="0" y="58" width="132" height="94" rx="4" fill="#E8DCC4"/>' +
      '<path d="M-16 66L66 4l82 62z" fill="#B85D3B"/><rect x="50" y="94" width="34" height="58" rx="17 17 0 0" fill="#2A4B3C"/>' +
      '<rect x="14" y="82" width="26" height="30" fill="#CBD9D2" stroke="#FBF8F4" stroke-width="5"/>' +
      '<rect x="94" y="82" width="26" height="30" fill="#CBD9D2" stroke="#FBF8F4" stroke-width="5"/>' +
      '<rect x="100" y="14" width="15" height="34" fill="#6B5A4A"/></g>' +
      '<g class="wf-house-wide" transform="translate(905 175) scale(1.1)"><rect x="0" y="58" width="132" height="94" rx="4" fill="#E8DCC4"/>' +
      '<path d="M-16 66L66 4l82 62z" fill="#B85D3B"/><rect x="50" y="94" width="34" height="58" rx="17 17 0 0" fill="#2A4B3C"/>' +
      '<rect x="14" y="82" width="26" height="30" fill="#CBD9D2" stroke="#FBF8F4" stroke-width="5"/>' +
      '<rect x="94" y="82" width="26" height="30" fill="#CBD9D2" stroke="#FBF8F4" stroke-width="5"/>' +
      '<rect x="100" y="14" width="15" height="34" fill="#6B5A4A"/></g>' +
      '<g fill="#E7D8B8"><circle cx="260" cy="300" r="5"/><circle cx="330" cy="288" r="5"/><circle cx="800" cy="296" r="5"/><circle cx="880" cy="284" r="5"/></g>' +
      '<g fill="#D9A28D"><circle cx="292" cy="312" r="5"/><circle cx="840" cy="308" r="5"/></g>' +
      '</g></svg>';

    var keyIcon =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M16 7l3 3M13.5 9.5l2 2"/></svg>';

    var gate = document.createElement('div');
    gate.id = 'wf-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'wf-gate-title');
    gate.innerHTML =
      '<span class="wf-cloud c1" aria-hidden="true"></span><span class="wf-cloud c2" aria-hidden="true"></span>' +
      scene +
      '<div class="wf-card">' +
      '<div class="wf-mark" aria-hidden="true">葉</div>' +
      '<span class="wf-eyebrow">WEEKEND FARM RETREAT</span>' +
      '<h1 id="wf-gate-title">초대받은 분만 들어올 수 있는<br>작은 농장이에요</h1>' +
      '<p class="wf-lead">초대 때 받은 접속 코드를 입력하고<br>바람이 쉬어가는 아지트로 들어오세요.</p>' +
      '<form id="wf-gate-form" autocomplete="off">' +
      '<label class="wf-field">' + keyIcon +
      '<input id="wf-gate-input" type="password" inputmode="text" aria-label="접속 코드" placeholder="접속 코드를 입력하세요" autofocus></label>' +
      '<button type="submit" id="wf-gate-submit">아지트 입장하기</button>' +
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
          markGranted();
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
    try { sessionStorage.removeItem(STORAGE_KEY); } catch (e) {}
    initAuth();
  }

  function initAuth() {
    if (isGranted()) { removeGate(); return; }
    buildGate();
    // digest를 미리 받아둡니다(실패해도 unlock 시 재시도).
    loadConfig().catch(function () { /* unlock 시점에 다시 시도 */ });
  }

  window.SiteAuth = { initAuth: initAuth, unlock: unlock, lock: lock };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuth);
  } else {
    initAuth();
  }
})();

/*
 * Kampen mod AI: skærmflow, pointberegning og quizmaster-panel.
 */
(() => {
  'use strict';

  const C = window.CONTENT;
  const COLORS = ['#ff5a6a', '#34d399', '#f4c95d', '#60c5fa', '#c084fc', '#e5e7eb'];
  const ICONS = ['🎅', '🦌', '🍮', '🍪', '🎄', '⛄'];
  const MEDALS = ['🥇', '🥈', '🥉'];

  // ---------- hjælpere ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = () => State.data;
  const save = () => State.save();
  const color = (t) => COLORS[t % COLORS.length];
  const icon = (t) => ICONS[t % ICONS.length];
  const nTeams = () => S().teams.length;
  const teamName = (t) => (S().teams[t] && S().teams[t].name) || `Hold ${t + 1}`;
  const isRevealed = (key) => !!S().revealed[key];
  const setRevealed = (key, v = true) => {
    if (v) S().revealed[key] = true;
    else delete S().revealed[key];
    save();
  };

  const fmtNum = (x, d = 0) => Number(x).toFixed(d).replace('.', ',');
  const fmtTarget = (task) => `${Number.isInteger(task.target) ? fmtNum(task.target) : fmtNum(task.target, task.decimals)} ${task.unit}`;
  const parseNum = (v) => {
    if (v === null || v === undefined) return null;
    const s = String(v).trim().replace(',', '.');
    if (s === '') return null;
    const x = Number(s);
    return Number.isFinite(x) ? x : null;
  };
  function parseTime(v) {
    if (v === null || v === undefined) return null;
    const s = String(v).trim().replace(',', '.');
    if (!s) return null;
    let sec;
    if (s.includes(':')) {
      const [m, r] = s.split(':');
      sec = (parseInt(m, 10) || 0) * 60 + (parseFloat(r) || 0);
    } else {
      sec = parseFloat(s);
    }
    return Number.isFinite(sec) && sec >= 0 ? Math.round(sec * 10) / 10 : null;
  }
  function fmtTime(sec) {
    if (sec === null || sec === undefined) return '–';
    const tenths = Math.round(sec * 10);
    const m = Math.floor(tenths / 600);
    const rest = (tenths - m * 600) / 10;
    return `${m}:${rest.toFixed(1).padStart(4, '0').replace('.', ',')}`;
  }
  const medal = (p) => MEDALS[p - 1] || `${p}.`;
  const pointsText = () => Array.from({ length: nTeams() }, (_, k) => nTeams() - k).join('/');
  const fill = (s, extra = {}) => {
    let out = String(s)
      .replace(/\{top\}/g, nTeams())
      .replace(/\{points\}/g, pointsText())
      .replace(/\{ai\}/g, C.aiName);
    Object.keys(extra).forEach((k) => { out = out.split(`{${k}}`).join(extra[k]); });
    return out;
  };
  const teamCell = (t) => `<span class="team-tag"><span class="team-dot"></span>${icon(t)} ${esc(teamName(t))}</span>`;

  // ---------- pointberegning ----------
  // Point udregnes altid fra de rå indtastninger, så rettelser slår igennem.
  const Score = {
    rank(entries, cmp) {
      const n = nTeams();
      const out = {};
      entries.forEach((e) => {
        const better = entries.filter((o) => cmp(o, e) < 0).length;
        out[e.t] = { place: better + 1, points: Math.max(n - better, 0) };
      });
      return out;
    },
    r1(t) {
      let p = 0;
      C.round1.statements.forEach((_, i) => {
        const r = S().r1[i] && S().r1[i][t];
        if (r && r.c) p += 1;
        if (r && r.b) p += 1;
      });
      return p;
    },
    r2Task(i) {
      const task = C.round2.tasks[i];
      const vals = S().r2[i] || {};
      const entries = [];
      S().teams.forEach((_, t) => {
        const v = parseNum(vals[t]);
        if (v !== null) entries.push({ t, value: v, dev: Math.abs(v - task.target) });
      });
      const ranks = this.rank(entries, (a, b) => a.dev - b.dev);
      const out = {};
      entries.forEach((e) => {
        out[e.t] = { ...e, ...ranks[e.t], bonus: e.dev <= task.margin + 1e-9 ? 1 : 0 };
      });
      return out;
    },
    r2(t) {
      let p = 0;
      C.round2.tasks.forEach((_, i) => {
        if (!isRevealed(`r2-${i}`)) return;
        const r = this.r2Task(i)[t];
        if (r) p += r.points + r.bonus;
      });
      return p;
    },
    r3Cmp: (a, b) => (a.time - b.time) || ((a.clicks ?? 1e9) - (b.clicks ?? 1e9)),
    r3Attempts(t) {
      return C.round3.pairs.map((_, i) => {
        const d = (S().r3[i] || {})[t] || {};
        return { i, time: parseTime(d.time), clicks: parseNum(d.clicks) };
      });
    },
    r3Best() {
      const entries = [];
      S().teams.forEach((_, t) => {
        const valid = this.r3Attempts(t).filter((a) => a.time !== null);
        if (!valid.length) return;
        valid.sort(this.r3Cmp);
        entries.push({ ...valid[0], t });
      });
      const ranks = this.rank(entries, this.r3Cmp);
      const out = {};
      entries.forEach((e) => { out[e.t] = { ...e, ...ranks[e.t] }; });
      return out;
    },
    r3(t) {
      if (!isRevealed('r3summary')) return 0;
      const b = this.r3Best()[t];
      return b ? b.points : 0;
    },
    adj(t) { return Number(S().adjust[t]) || 0; },
    table() {
      return S().teams.map((tm, t) => {
        const r1 = this.r1(t), r2 = this.r2(t), r3 = this.r3(t), adj = this.adj(t);
        return { t, name: tm.name, r1, r2, r3, adj, total: r1 + r2 + r3 + adj };
      });
    },
    sorted() {
      const rows = this.table().sort((a, b) => b.total - a.total);
      rows.forEach((r) => { r.place = 1 + rows.filter((o) => o.total > r.total).length; });
      return rows;
    },
  };

  // ---------- trin ----------
  function buildSteps() {
    const s = [{ type: 'start', key: 'start', label: 'Startskærm' }];
    const add = (o) => s.push(o);
    add({ type: 'intro', round: 1, key: 'intro-1', label: 'Runde 1: intro' });
    C.round1.statements.forEach((_, i) => add({ type: 'r1', round: 1, i, key: `r1-${i}`, label: `R1 · Udsagn ${i + 1}` }));
    add({ type: 'scores', after: 1, key: 'scores-1', label: 'Stilling efter runde 1' });
    add({ type: 'intro', round: 2, key: 'intro-2', label: 'Runde 2: intro' });
    C.round2.tasks.forEach((tk, i) => add({ type: 'r2', round: 2, i, key: `r2-${i}`, label: `R2 · ${tk.title}` }));
    add({ type: 'scores', after: 2, key: 'scores-2', label: 'Stilling efter runde 2' });
    add({ type: 'intro', round: 3, key: 'intro-3', label: 'Runde 3: intro' });
    C.round3.pairs.forEach((p, i) => add({ type: 'r3', round: 3, i, key: `r3-${i}`, label: `R3 · Forsøg ${i + 1}: ${p.from} → ${p.to}` }));
    add({ type: 'r3summary', round: 3, key: 'r3summary', label: 'R3 · Resultat' });
    add({ type: 'scores', after: 3, key: 'scores-3', label: 'Stilling før finalen' });
    add({ type: 'finale', key: 'finale', label: 'Finale' });
    return s;
  }
  const STEPS = buildSteps();

  function go(n) {
    n = Math.max(0, Math.min(STEPS.length - 1, n));
    if (n === S().step) return;
    S().step = n;
    save();
    render();
  }
  const next = () => go(S().step + 1);
  const prev = () => go(S().step - 1);
  const doAction = () => { if (view && view.action) view.action(); };

  function musicFor(step) {
    switch (step.type) {
      case 'start': return 'jingle';
      case 'intro': return 'ai';
      case 'r1': return 'deck';
      case 'r2': return 'wish';
      case 'r3': return 'jingleFast';
      case 'r3summary':
      case 'scores': return 'silent';
      case 'finale': return isRevealed('finale') ? null : 'ai';
      default: return null;
    }
  }

  // ---------- effekter ----------
  function typewriter(el, lines, onDone, speed = 30) {
    const text = lines.map((l) => `> ${fill(l)}`).join('\n');
    let i = 0, timer = null, done = false;
    const complete = () => {
      if (done) return;
      done = true;
      el.classList.add('done');
      if (onDone) onDone();
    };
    const tick = () => {
      if (i >= text.length) return complete();
      const ch = text[i++];
      el.textContent = text.slice(0, i);
      timer = setTimeout(tick, ch === '\n' ? 420 : speed + Math.random() * 25);
    };
    tick();
    return {
      get done() { return done; },
      stop() { clearTimeout(timer); },
      finish() { clearTimeout(timer); el.textContent = text; complete(); },
    };
  }

  function confetti(count = 160) {
    const box = $('#confetti');
    const colors = ['#ff5a6a', '#34d399', '#f4c95d', '#60c5fa', '#ffffff', '#c084fc'];
    for (let k = 0; k < count; k++) {
      const p = document.createElement('i');
      p.className = 'confetti-piece';
      p.style.left = `${Math.random() * 100}vw`;
      p.style.background = colors[k % colors.length];
      p.style.animationDuration = `${3 + Math.random() * 3}s`;
      p.style.animationDelay = `${Math.random() * 1.5}s`;
      p.style.setProperty('--r', `${Math.random() * 360}deg`);
      p.style.setProperty('--x', `${(Math.random() - 0.5) * 30}vw`);
      box.appendChild(p);
      setTimeout(() => p.remove(), 8000);
    }
  }

  function scoreboardHtml() {
    const rows = Score.sorted();
    const max = Math.max(1, ...rows.map((r) => r.total));
    const items = rows.map((r) => {
      const pct = Math.max(2, (r.total / max) * 100);
      const adj = r.adj ? ` · Just. ${r.adj > 0 ? '+' : ''}${r.adj}` : '';
      return `<div class="sb-row ${r.place === 1 && r.total > 0 ? 'lead' : ''}" style="--team:${color(r.t)}">
        <div class="sb-place">${medal(r.place)}</div>
        <div class="sb-name">${icon(r.t)} ${esc(r.name)}<small>R1 ${r.r1} · R2 ${r.r2} · R3 ${r.r3}${adj}</small></div>
        <div class="sb-bar"><span data-w="${pct}"></span></div>
        <div class="sb-total">${r.total}</div>
      </div>`;
    }).join('');
    const ai = `<div class="sb-row ai-row">
        <div class="sb-place">🤖</div>
        <div class="sb-name">${esc(C.aiName)}<small>forudsagt score</small></div>
        <div class="sb-bar"><span data-w="100"></span></div>
        <div class="sb-total">${esc(C.aiPredicted)}</div>
      </div>`;
    return `<div class="scoreboard">${items}${ai}</div>`;
  }
  const animateBars = (root) => requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('.sb-bar span', root).forEach((s) => { s.style.width = `${s.dataset.w}%`; });
  }));

  // ---------- skærme ----------
  const VIEWS = {
    // ===== START =====
    start() {
      const teams = S().teams;
      const html = `
        <div class="hero">
          <div class="hero-kicker">Julefrokosten ${new Date().getFullYear()} præsenterer</div>
          <h1 class="title">${esc(C.title)}</h1>
          <p class="subtitle">${esc(C.subtitle)}</p>
        </div>
        <div class="terminal slim"><span class="prompt">&gt;</span> ${esc(fill(C.startWarning))}<span class="cursor">█</span></div>
        <div class="start-grid">
          <section class="card">
            <h2>Holdene
              <span class="count-ctrl">
                <button data-act="minus" title="Færre hold" ${teams.length <= 2 ? 'disabled' : ''}>−</button>
                <b>${teams.length}</b>
                <button data-act="plus" title="Flere hold" ${teams.length >= 6 ? 'disabled' : ''}>+</button>
              </span>
            </h2>
            <div class="team-inputs">
              ${teams.map((tm, t) => `<label class="team-input" style="--team:${color(t)}">
                <span class="ti-icon">${icon(t)}</span>
                <input data-team="${t}" value="${esc(tm.name)}" maxlength="22" spellcheck="false">
              </label>`).join('')}
            </div>
          </section>
          <section class="card">
            <h2>Sådan foregår det</h2>
            <ul class="rules-list">${C.rules.map((r) => `<li>${esc(fill(r))}</li>`).join('')}</ul>
          </section>
        </div>
        <button class="big-btn" data-act="start">🎁 Start kampen</button>
        <p class="hint">Quizmaster: tryk <kbd>Q</kbd> for panelet · <kbd>→</kbd> næste · <kbd>Mellemrum</kbd> afslør · <kbd>F</kbd> fuldskærm</p>`;
      return {
        html,
        mount(root) {
          root.addEventListener('input', (e) => {
            const t = e.target.dataset.team;
            if (t === undefined) return;
            S().teams[t].name = e.target.value;
            save();
          });
          root.addEventListener('click', (e) => {
            const act = e.target.closest('[data-act]')?.dataset.act;
            if (act === 'plus' && S().teams.length < 6) {
              const names = [...C.teams.map((x) => x.name), ...C.spareTeamNames];
              const k = S().teams.length;
              S().teams.push({ name: names[k] || `Hold ${k + 1}` });
              save();
              render();
            } else if (act === 'minus' && S().teams.length > 2) {
              S().teams.pop();
              save();
              render();
            } else if (act === 'start') {
              Music.unlock();
              next();
            }
          });
        },
        action: next,
      };
    },

    // ===== RUNDE-INTRO =====
    intro(step) {
      const R = C[`round${step.round}`];
      let tw = null;
      const html = `
        <div class="round-badge">Runde ${step.round}</div>
        <h1 class="round-title">${esc(R.title)}</h1>
        <p class="subtitle">${esc(R.subtitle)}</p>
        <div class="terminal">
          <div class="term-head"><span>🤖 ${esc(C.aiName)}</span><span class="live">● LIVE</span></div>
          <pre class="term-body"></pre>
        </div>
        <ul class="rules-list card pending">${R.rules.map((r) => `<li>${esc(fill(r))}</li>`).join('')}</ul>`;
      return {
        html,
        mount(root) {
          Music.sfx('glitch');
          tw = typewriter($('.term-body', root), R.intro, () => $('.rules-list', root).classList.remove('pending'));
        },
        cleanup() { if (tw) tw.stop(); },
        action() { if (tw && !tw.done) tw.finish(); else next(); },
      };
    },

    // ===== RUNDE 1 =====
    r1(step) {
      const i = step.i;
      const q = C.round1.statements[i];
      const rev = isRevealed(step.key);
      const res = S().r1[i] || (S().r1[i] = {});
      let iv = null;

      const verdict = `<div class="verdict ${q.answer ? 'is-true' : 'is-false'}">
          <span class="v-badge">${q.answer ? '✅ RIGTIGT' : '🤖 OPDIGTET'}</span>
          <p class="explain">${esc(q.explanation)}</p>
        </div>`;
      const teamsHtml = `<div class="r1-teams">${S().teams.map((_, t) => {
        const r = res[t] || {};
        return `<div class="r1-team" style="--team:${color(t)}">
            <span class="r1-name">${icon(t)} ${esc(teamName(t))}</span>
            <button class="tog ${r.c ? 'on' : ''}" data-t="${t}" data-k="c">✓ Rigtigt svar</button>
            ${q.answer ? '' : `<button class="tog bonus ${r.b ? 'on' : ''}" data-t="${t}" data-k="b">★ Bonus</button>`}
          </div>`;
      }).join('')}</div>`;

      const html = `
        <div class="q-meta">Udsagn ${i + 1} / ${C.round1.statements.length}</div>
        <div class="statement card ${rev ? 'revealed' : ''}">
          <div class="ai-tag">🤖 ${esc(C.aiName)} påstår:</div>
          <blockquote>${esc(q.text)}</blockquote>
          ${rev ? verdict : `<div class="countdown" title="Klik for at genstarte"><div class="cd-bar"><span></span></div><div class="cd-num"></div></div>`}
        </div>
        ${rev ? teamsHtml : '<button class="big-btn ghost" data-act="reveal">Afslør svaret</button>'}`;

      const reveal = () => {
        setRevealed(step.key);
        Music.sfx(q.answer ? 'ding' : 'hallucinate');
        render();
      };

      return {
        html,
        mount(root) {
          root.addEventListener('click', (e) => {
            if (e.target.closest('[data-act="reveal"]')) return reveal();
            const b = e.target.closest('.tog');
            if (!b) return;
            const t = b.dataset.t;
            res[t] = res[t] || {};
            res[t][b.dataset.k] = !res[t][b.dataset.k];
            b.classList.toggle('on', res[t][b.dataset.k]);
            Music.sfx(res[t][b.dataset.k] ? 'pop' : 'unpop');
            save();
            renderStrip();
            renderQm();
          });
          if (rev) return;
          const total = C.round1.secondsPerStatement || 30;
          const bar = $('.cd-bar span', root), num = $('.cd-num', root), cd = $('.countdown', root);
          let startAt, lastSec;
          const tick = () => {
            const left = Math.max(0, total - (performance.now() - startAt) / 1000);
            const sec = Math.ceil(left);
            bar.style.width = `${(left / total) * 100}%`;
            num.textContent = left > 0 ? `${sec} sek` : 'Tiden er gået!';
            cd.classList.toggle('urgent', left > 0 && left <= 5);
            cd.classList.toggle('done', left === 0);
            if (sec !== lastSec) {
              if (left > 0 && sec <= 5) Music.sfx('tick');
              if (left === 0) Music.sfx('timeup');
              lastSec = sec;
            }
            if (left === 0) clearInterval(iv);
          };
          const restart = () => {
            clearInterval(iv);
            startAt = performance.now();
            lastSec = null;
            iv = setInterval(tick, 100);
            tick();
          };
          cd.addEventListener('click', restart);
          restart();
        },
        cleanup() { clearInterval(iv); },
        action() { if (!rev) reveal(); else next(); },
      };
    },

    // ===== RUNDE 2 =====
    r2(step) {
      const i = step.i;
      const task = C.round2.tasks[i];
      const rev = isRevealed(step.key);
      const vals = S().r2[i] || (S().r2[i] = {});
      let root = null;

      const html = `
        <div class="q-meta">Opgave ${i + 1} / ${C.round2.tasks.length}</div>
        <div class="task-head">
          <div class="task-icon">${task.icon}</div>
          <div>
            <h1 class="task-title">${esc(task.title)}</h1>
            <p class="task-instr">${esc(task.instruction)}</p>
          </div>
        </div>
        <div class="split">
          <div class="target card">
            <div class="target-label">Målet er</div>
            <div class="target-val">${esc(fmtTarget(task))}</div>
            <div class="target-margin">Bonus inden for ±${fmtNum(task.margin, Number.isInteger(task.margin) ? 0 : task.decimals)} ${esc(task.unit)}</div>
            <div class="ai-perfect"><b>🤖 ${esc(C.aiName)}:</b> ${esc(fill(task.aiLine || C.round2.aiLine, { target: fmtTarget(task) }))}</div>
          </div>
          <table class="results ${rev ? 'is-revealed' : ''}">
            <thead><tr><th>Hold</th><th>Resultat</th><th>Afvigelse</th><th>Plads</th><th>Point</th></tr></thead>
            <tbody>${S().teams.map((_, t) => `
              <tr data-row="${t}" style="--team:${color(t)}; --d:${t * 0.12}s">
                <td>${teamCell(t)}</td>
                <td class="nowrap"><input class="num" data-t="${t}" inputmode="decimal" value="${esc(vals[t] ?? '')}" placeholder="–" autocomplete="off"> <span class="unit">${esc(task.unit)}</span></td>
                <td class="dev">–</td><td class="place">–</td><td class="pts">–</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
        ${rev ? '' : '<button class="big-btn ghost" data-act="reveal">Afslør placeringer</button>'}`;

      const refresh = () => {
        if (!root) return;
        const r = Score.r2Task(i);
        S().teams.forEach((_, t) => {
          const row = $(`tr[data-row="${t}"]`, root);
          const x = r[t];
          row.className = rev && x ? `place-${x.place}` : '';
          $('.dev', row).textContent = x ? (rev ? `${fmtNum(x.dev, task.decimals)} ${task.unit}` : '?') : '–';
          $('.place', row).textContent = x && rev ? medal(x.place) : '–';
          $('.pts', row).innerHTML = x && rev ? `${x.points}${x.bonus ? ' <span class="bonus-star">+1★</span>' : ''}` : '–';
        });
      };

      return {
        html,
        mount(el) {
          root = el;
          root.addEventListener('input', (e) => {
            const t = e.target.dataset.t;
            if (t === undefined) return;
            vals[t] = e.target.value;
            save();
            refresh();
            renderStrip();
          });
          root.addEventListener('click', (e) => {
            if (e.target.closest('[data-act="reveal"]')) this.action();
          });
        },
        refresh,
        action() {
          if (rev) return next();
          setRevealed(step.key);
          Music.sfx('fanfareSmall');
          render();
        },
      };
    },

    // ===== RUNDE 3 =====
    r3(step) {
      const i = step.i;
      const pair = C.round3.pairs[i];
      const data = S().r3[i] || (S().r3[i] = {});
      const sw = () => (S().sw[i] = S().sw[i] || { start: null, acc: 0 });
      const elapsed = () => { const w = sw(); return (w.acc + (w.start ? Date.now() - w.start : 0)) / 1000; };
      let root = null, iv = null;

      const html = `
        <div class="q-meta">Forsøg ${i + 1} / ${C.round3.pairs.length}</div>
        <div class="wiki-pair">
          <div class="wiki-card"><div class="wl">START</div><div class="wt">${esc(pair.from)}</div><div class="wu">${esc(C.round3.wikiBase.replace(/^https?:\/\//, ''))}${esc(pair.from.replace(/ /g, '_'))}</div></div>
          <div class="wiki-arrow">➜</div>
          <div class="wiki-card goal"><div class="wl">MÅL</div><div class="wt">${esc(pair.to)}</div><div class="wu">🎄</div></div>
        </div>
        <div class="split">
          <div class="stopwatch card">
            <div class="sw-time">0:00,0</div>
            <div class="sw-btns">
              <button class="btn" data-act="sw">▶ Start</button>
              <button class="btn subtle" data-act="swreset">↺ Nulstil</button>
            </div>
          </div>
          <table class="results">
            <thead><tr><th>Hold</th><th></th><th>Tid</th><th>Klik</th><th>Bedste</th></tr></thead>
            <tbody>${S().teams.map((_, t) => {
              const d = data[t] || {};
              return `<tr data-row="${t}" style="--team:${color(t)}">
                <td>${teamCell(t)}</td>
                <td><button class="btn finish" data-finish="${t}">🏁 I mål</button></td>
                <td><input class="time" data-t="${t}" data-k="time" value="${esc(d.time ?? '')}" placeholder="m:ss" autocomplete="off"></td>
                <td><input class="clicks" data-t="${t}" data-k="clicks" inputmode="numeric" value="${esc(d.clicks ?? '')}" placeholder="–" autocomplete="off"></td>
                <td class="best">–</td>
              </tr>`;
            }).join('')}
            </tbody>
          </table>
        </div>`;

      const updSw = () => {
        if (!root) return;
        const w = sw();
        $('.sw-time', root).textContent = fmtTime(elapsed());
        $('[data-act="sw"]', root).textContent = w.start ? '⏸ Stop' : (w.acc > 0 ? '▶ Fortsæt' : '▶ Start');
        root.classList.toggle('running', !!w.start);
      };
      const toggleSw = () => {
        const w = sw();
        if (w.start) {
          w.acc += Date.now() - w.start;
          w.start = null;
        } else {
          w.start = Date.now();
          Music.sfx('go');
        }
        save();
        updSw();
      };
      const refresh = () => {
        if (!root) return;
        const best = Score.r3Best();
        S().teams.forEach((_, t) => {
          const b = best[t];
          $(`tr[data-row="${t}"] .best`, root).textContent = b ? `${fmtTime(b.time)}${b.clicks !== null ? ` · ${b.clicks} klik` : ''} (F${b.i + 1})` : '–';
        });
      };
      const allDone = () => S().teams.every((_, t) => data[t] && parseTime(data[t].time) !== null);

      return {
        html,
        mount(el) {
          root = el;
          root.addEventListener('click', (e) => {
            const act = e.target.closest('[data-act]')?.dataset.act;
            if (act === 'sw') return toggleSw();
            if (act === 'swreset') {
              S().sw[i] = { start: null, acc: 0 };
              save();
              return updSw();
            }
            const f = e.target.closest('[data-finish]');
            if (!f) return;
            const t = f.dataset.finish;
            const secs = elapsed();
            if (secs <= 0) return;
            data[t] = data[t] || {};
            data[t].time = fmtTime(secs);
            $(`input[data-t="${t}"][data-k="time"]`, root).value = data[t].time;
            Music.sfx('ding');
            if (sw().start && allDone()) toggleSw();
            save();
            refresh();
          });
          root.addEventListener('input', (e) => {
            const { t, k } = e.target.dataset;
            if (t === undefined || !k) return;
            data[t] = data[t] || {};
            data[t][k] = e.target.value;
            save();
            refresh();
          });
          iv = setInterval(updSw, 100);
          updSw();
        },
        refresh,
        cleanup() { clearInterval(iv); },
        action: toggleSw,
      };
    },

    // ===== RUNDE 3: RESULTAT =====
    r3summary(step) {
      const rev = isRevealed(step.key);
      const best = Score.r3Best();
      const html = `
        <div class="round-badge">Runde 3</div>
        <h1 class="section-title">Wiki-speedrun: resultat</h1>
        <p class="subtitle">Kun holdets bedste forsøg tæller</p>
        <table class="results wide ${rev ? 'is-revealed' : ''}">
          <thead><tr><th>Hold</th>${C.round3.pairs.map((p, k) => `<th>Forsøg ${k + 1}<small>${esc(p.to)}</small></th>`).join('')}<th>Plads</th><th>Point</th></tr></thead>
          <tbody>${S().teams.map((_, t) => {
            const b = best[t];
            return `<tr class="${rev && b ? `place-${b.place}` : ''}" style="--team:${color(t)}; --d:${t * 0.12}s">
              <td>${teamCell(t)}</td>
              ${Score.r3Attempts(t).map((a) => `<td class="${b && b.i === a.i ? 'best-cell' : ''}">${a.time !== null ? `${fmtTime(a.time)}${a.clicks !== null ? `<small>${a.clicks} klik</small>` : ''}` : '–'}</td>`).join('')}
              <td>${rev && b ? medal(b.place) : '?'}</td>
              <td class="pts">${rev && b ? b.points : '?'}</td>
            </tr>`;
          }).join('')}
          </tbody>
        </table>
        ${rev ? '' : '<button class="big-btn ghost" data-act="reveal">Afslør placeringer</button>'}`;
      const action = () => {
        if (rev) return next();
        setRevealed(step.key);
        Music.sfx('fanfareSmall');
        render();
      };
      return {
        html,
        mount(root) {
          root.addEventListener('click', (e) => { if (e.target.closest('[data-act="reveal"]')) action(); });
        },
        action,
      };
    },

    // ===== STILLING =====
    scores(step) {
      const html = `
        <h1 class="section-title">${step.after === 3 ? 'Stillingen før finalen' : `Stillingen efter runde ${step.after}`}</h1>
        <div class="terminal slim"><span class="prompt">&gt;</span> ${esc(fill(C.scoreboardTaunts[step.after - 1] || ''))}</div>
        ${scoreboardHtml()}`;
      return { html, mount: animateBars, action: next };
    },

    // ===== FINALE =====
    finale(step) {
      const rev = isRevealed(step.key);
      let root = null, tw = null;
      const timers = [];
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));

      if (!rev) {
        let busy = false, pctIv = null;
        return {
          html: `
            <h1 class="title small">Den endelige afgørelse</h1>
            <div class="terminal">
              <div class="term-head"><span>🤖 ${esc(C.aiName)}</span><span class="live">● LIVE</span></div>
              <pre class="term-body calc">&gt; Klar til at beregne vinderen.</pre>
              <div class="calc-bar"><span></span></div>
            </div>
            <button class="big-btn" data-act="reveal">🥁 Afslør vinderen</button>`,
          mount(el) {
            root = el;
            root.addEventListener('click', (e) => { if (e.target.closest('[data-act="reveal"]')) this.action(); });
          },
          cleanup() { clearInterval(pctIv); timers.forEach(clearTimeout); },
          action() {
            if (busy) return;
            busy = true;
            Music.stop();
            Music.sfx('drumroll');
            $('[data-act="reveal"]', root).disabled = true;
            const bar = $('.calc-bar span', root);
            requestAnimationFrame(() => { bar.style.width = '100%'; });
            let pct = 0;
            pctIv = setInterval(() => {
              pct = Math.min(100, pct + 2 + Math.floor(Math.random() * 6));
              $('.term-body', root).textContent = `> Beregner vinder... ${pct} %`;
            }, 120);
            later(() => {
              clearInterval(pctIv);
              setRevealed(step.key);
              render();
            }, 3200);
          },
        };
      }

      const rows = Score.sorted();
      const winners = rows.filter((r) => r.place === 1);
      const html = `
        <div class="crown">👑</div>
        <div class="winner-label">${winners.length > 1 ? 'Vinderne er' : 'Vinderen er'}</div>
        <h1 class="winner-name ${winners.length > 1 ? 'multi' : ''}">${winners.map((w) => `${icon(w.t)} ${esc(w.name)}`).join(' &amp; ')}</h1>
        <div class="winner-pts">${winners[0] ? winners[0].total : 0} point</div>
        <div class="final-list">${rows.map((r) => `
          <div class="final-row" style="--team:${color(r.t)}">
            <span>${medal(r.place)}</span><span>${icon(r.t)} ${esc(r.name)}</span><b>${r.total}</b>
          </div>`).join('')}
        </div>
        <div class="terminal dying">
          <div class="term-head"><span>🤖 ${esc(C.aiName)}</span><span class="live">● SHUTDOWN</span></div>
          <pre class="term-body"></pre>
        </div>`;
      return {
        html,
        mount(el) {
          root = el;
          confetti();
          Music.sfx('fanfare');
          later(() => confetti(100), 1800);
          later(() => Music.play('wish'), 2600);
          later(() => {
            tw = typewriter($('.term-body', root), C.finale.lines, () => {
              document.body.classList.add('ai-offline');
              Music.sfx('glitch');
            }, 45);
          }, 1500);
        },
        cleanup() {
          timers.forEach(clearTimeout);
          if (tw) tw.stop();
        },
        action() { confetti(120); Music.sfx('fanfareSmall'); },
      };
    },
  };

  // ---------- rendering ----------
  let view = null;
  function render() {
    if (view && view.cleanup) view.cleanup();
    if (!(S().step >= 0 && S().step < STEPS.length)) S().step = 0;
    const step = STEPS[S().step];
    view = VIEWS[step.type](step);
    const stage = $('#stage');
    stage.innerHTML = `<div class="screen screen-${step.type} enter">${view.html}</div>`;
    stage.scrollTop = 0;
    document.body.dataset.screen = step.type;
    document.body.classList.remove('ai-offline');
    Music.play(musicFor(step));
    if (view.mount) view.mount(stage.firstElementChild);
    if (view.refresh) view.refresh();
    updateTopbar(step);
    renderStrip();
    renderQm();
  }

  function updateTopbar(step) {
    let label = '';
    if (step.round && step.type !== 'scores') label = `Runde ${step.round} · ${C[`round${step.round}`].title}`;
    if (step.type === 'scores') label = 'Stillingen';
    if (step.type === 'finale') label = 'Finale';
    $('#roundLabel').textContent = label;
    $('#aiName').textContent = C.aiName;
    $('#brandTitle').textContent = C.title;
  }

  const prevTotals = {};
  function renderStrip() {
    const strip = $('#scorestrip');
    const step = STEPS[S().step];
    if (step.type === 'start' || step.type === 'finale') {
      strip.innerHTML = '';
      return;
    }
    const rows = Score.table();
    const max = Math.max(...rows.map((r) => r.total));
    strip.innerHTML = rows.map((r) => {
      const lead = max > 0 && r.total === max;
      const bump = prevTotals[r.t] !== undefined && prevTotals[r.t] !== r.total;
      return `<div class="chip ${lead ? 'leader' : ''} ${bump ? 'bump' : ''}" style="--team:${color(r.t)}">
        ${lead ? '<span class="chip-crown">👑</span>' : ''}
        <span class="chip-icon">${icon(r.t)}</span>
        <span class="chip-name">${esc(r.name)}</span>
        <span class="chip-pts">${r.total}</span>
      </div>`;
    }).join('');
    rows.forEach((r) => { prevTotals[r.t] = r.total; });
  }

  // ---------- stilling som overlay (S) ----------
  function toggleOverlay(force) {
    const ov = $('#overlay');
    const show = force === undefined ? ov.hidden : force;
    if (show) {
      ov.innerHTML = `<div class="overlay-inner">
        <h1 class="section-title">Stillingen lige nu</h1>
        ${scoreboardHtml()}
        <p class="hint">Tryk <kbd>S</kbd> eller klik for at lukke</p>
      </div>`;
      ov.hidden = false;
      animateBars(ov);
    } else {
      ov.hidden = true;
    }
  }

  // ---------- quizmaster-panel ----------
  function togglePanel(force) {
    const p = $('#qmPanel');
    const open = force === undefined ? !p.classList.contains('open') : force;
    p.classList.toggle('open', open);
    p.setAttribute('aria-hidden', String(!open));
    if (open) renderQm();
  }

  function renderQm() {
    const p = $('#qmPanel');
    if (!p.classList.contains('open')) return;
    const step = STEPS[S().step];
    const rows = Score.table();
    p.innerHTML = `
      <div class="qm-head"><h2>🎅 Quizmaster</h2><button data-qm="close" title="Luk (Q)">✕</button></div>
      <section>
        <h3>Navigation</h3>
        <div class="qm-row">
          <button data-qm="prev">◀ Forrige</button>
          <button data-qm="action">⏯ Handling</button>
          <button data-qm="next">Næste ▶</button>
        </div>
        <select data-qm="jump">${STEPS.map((s, k) => `<option value="${k}" ${k === S().step ? 'selected' : ''}>${k}. ${esc(s.label)}${isRevealed(s.key) ? ' ✓' : ''}</option>`).join('')}</select>
        <div class="qm-row">
          <button data-qm="scores">📊 Vis stilling</button>
          <button data-qm="unreveal" ${isRevealed(step.key) ? '' : 'disabled'}>↺ Fortryd afsløring</button>
        </div>
      </section>
      <section>
        <h3>Point <small>R1 + R2 + R3 + justering</small></h3>
        ${rows.map((r) => `<div class="qm-team" style="--team:${color(r.t)}">
          <span class="qm-tn">${icon(r.t)} ${esc(r.name)}</span>
          <span class="qm-break">${r.r1}+${r.r2}+${r.r3}${r.adj ? `${r.adj > 0 ? '+' : ''}${r.adj}` : ''}</span>
          <b>${r.total}</b>
          <button data-qm="adj" data-t="${r.t}" data-d="-1">−1</button>
          <button data-qm="adj" data-t="${r.t}" data-d="1">+1</button>
        </div>`).join('')}
      </section>
      <section>
        <h3>Lyd</h3>
        <div class="qm-row">
          <button data-qm="mute">${S().muted ? '🔇 Slå lyd til' : '🔊 Slå lyd fra'}</button>
          <button data-qm="test">🔔 Test</button>
        </div>
        <label class="qm-vol">Volumen <input type="range" min="0" max="1" step="0.05" value="${S().volume}" data-qm="vol"></label>
      </section>
      <section>
        <h3>Data</h3>
        <div class="qm-row">
          <button data-qm="export">⬇ Eksportér</button>
          <label class="qm-file">⬆ Importér<input type="file" accept=".json,application/json" data-qm="import" hidden></label>
          <button data-qm="demo">🧪 Testdata</button>
        </div>
        <button class="danger" data-qm="reset">🗑 Nulstil hele spillet</button>
      </section>
      <section class="qm-keys">
        <h3>Genveje</h3>
        <ul>
          <li><kbd>→</kbd> / <kbd>PgDn</kbd> næste · <kbd>←</kbd> / <kbd>PgUp</kbd> forrige</li>
          <li><kbd>Mellemrum</kbd> afslør / start-stop ur</li>
          <li><kbd>S</kbd> stilling · <kbd>M</kbd> lyd · <kbd>F</kbd> fuldskærm · <kbd>Q</kbd> panel</li>
        </ul>
      </section>`;
  }

  function toggleMute() {
    S().muted = !S().muted;
    Music.unlock();
    Music.setMuted(S().muted);
    save();
    $('#muteBtn').textContent = S().muted ? '🔇' : '🔊';
    renderQm();
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(S(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `kampen-mod-ai-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function importData(file) {
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        State.replace(JSON.parse(rd.result));
        Music.setMuted(S().muted);
        Music.setVolume(S().volume);
        render();
      } catch (err) {
        alert(`Kunne ikke læse filen: ${err.message}`);
      }
    };
    rd.readAsText(file);
  }

  // Tilfældige resultater til prøvekørsel af skærmen (overskriver point!)
  function fillDemo() {
    const d = S();
    const rnd = (a, b) => a + Math.random() * (b - a);
    d.revealed = {};
    C.round1.statements.forEach((q, i) => {
      d.r1[i] = {};
      d.teams.forEach((_, t) => { d.r1[i][t] = { c: Math.random() < 0.65, b: !q.answer && Math.random() < 0.3 }; });
      d.revealed[`r1-${i}`] = true;
    });
    C.round2.tasks.forEach((task, i) => {
      d.r2[i] = {};
      d.teams.forEach((_, t) => { d.r2[i][t] = fmtNum(task.target * rnd(0.85, 1.15), task.decimals); });
      d.revealed[`r2-${i}`] = true;
    });
    C.round3.pairs.forEach((_, i) => {
      d.r3[i] = {};
      d.teams.forEach((_, t) => { d.r3[i][t] = { time: fmtTime(rnd(40, 240)), clicks: String(Math.round(rnd(3, 12))) }; });
    });
    d.revealed.r3summary = true;
    save();
    render();
  }

  // ---------- baggrund: sne og julelys ----------
  function initSnow() {
    const cv = $('#snow');
    const ctx = cv.getContext('2d');
    let w, h, flakes = [];
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / 12000);
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: 0.8 + Math.random() * 2.6, vy: 0.3 + Math.random() * 1.1,
        ph: Math.random() * Math.PI * 2, a: 0.35 + Math.random() * 0.55,
      }));
    };
    resize();
    window.addEventListener('resize', resize);
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      flakes.forEach((f) => {
        f.y += f.vy;
        f.ph += 0.01;
        f.x += Math.sin(f.ph) * 0.4;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${f.a})`;
        ctx.fill();
      });
      requestAnimationFrame(loop);
    };
    loop();
  }

  function initLights() {
    const box = $('#lights');
    const colors = ['#ff5a6a', '#f4c95d', '#34d399', '#60c5fa'];
    const n = Math.max(12, Math.round(window.innerWidth / 60));
    box.innerHTML = Array.from({ length: n }, (_, k) =>
      `<span class="bulb" style="--c:${colors[k % colors.length]}; animation-delay:${(Math.random() * 2).toFixed(2)}s"></span>`).join('');
  }

  // ---------- opsætning ----------
  function bind() {
    document.addEventListener('keydown', (e) => {
      Music.unlock();
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (e.key === 'Escape' || (e.key === 'Enter' && tag === 'INPUT')) e.target.blur();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key) {
        case 'ArrowRight': case 'PageDown': next(); break;
        case 'ArrowLeft': case 'PageUp': prev(); break;
        case ' ': case 'Enter': doAction(); break;
        case 's': case 'S': toggleOverlay(); break;
        case 'q': case 'Q': togglePanel(); break;
        case 'm': case 'M': toggleMute(); break;
        case 'f': case 'F': toggleFullscreen(); break;
        case 'Escape': toggleOverlay(false); togglePanel(false); break;
        default: return;
      }
      e.preventDefault();
    });

    document.addEventListener('pointerdown', () => Music.unlock());
    // Undgå at en fokuseret knap "klikkes" igen med mellemrum
    document.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) setTimeout(() => b.blur(), 0);
    });

    $('#prevBtn').addEventListener('click', prev);
    $('#nextBtn').addEventListener('click', next);
    $('#qmBtn').addEventListener('click', () => togglePanel());
    $('#muteBtn').addEventListener('click', toggleMute);
    $('#overlay').addEventListener('click', () => toggleOverlay(false));

    const qm = $('#qmPanel');
    qm.addEventListener('click', (e) => {
      const b = e.target.closest('[data-qm]');
      if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT') return;
      switch (b.dataset.qm) {
        case 'close': togglePanel(false); break;
        case 'prev': prev(); break;
        case 'next': next(); break;
        case 'action': doAction(); break;
        case 'scores': toggleOverlay(); break;
        case 'unreveal': setRevealed(STEPS[S().step].key, false); render(); break;
        case 'adj': {
          const t = b.dataset.t;
          S().adjust[t] = (Number(S().adjust[t]) || 0) + Number(b.dataset.d);
          save();
          renderStrip();
          renderQm();
          if (STEPS[S().step].type === 'scores') render();
          if (!$('#overlay').hidden) toggleOverlay(true);
          break;
        }
        case 'mute': toggleMute(); break;
        case 'test': Music.unlock(); Music.sfx('fanfareSmall'); break;
        case 'export': exportData(); break;
        case 'demo':
          if (confirm('Fyld spillet med tilfældige testresultater? Alle nuværende point overskrives.')) fillDemo();
          break;
        case 'reset':
          if (confirm('Nulstil alle point og gå tilbage til startskærmen?')) {
            State.reset();
            render();
          }
          break;
        default: break;
      }
    });
    qm.addEventListener('change', (e) => {
      const a = e.target.dataset.qm;
      if (a === 'jump') go(Number(e.target.value));
      if (a === 'import') importData(e.target.files[0]);
    });
    qm.addEventListener('input', (e) => {
      if (e.target.dataset.qm !== 'vol') return;
      S().volume = Number(e.target.value);
      Music.unlock();
      Music.setVolume(S().volume);
      save();
    });
  }

  function init() {
    State.load();
    Music.setMuted(S().muted);
    Music.setVolume(S().volume);
    $('#muteBtn').textContent = S().muted ? '🔇' : '🔊';
    document.title = `${C.title} · Julespillet`;
    initSnow();
    initLights();
    bind();

    // ?demo=1 fylder testdata, ?step=N hopper til et trin (praktisk til test)
    const params = new URLSearchParams(location.search);
    if (params.has('demo')) fillDemo();
    if (params.has('step')) S().step = Number(params.get('step')) || 0;
    if (params.has('qm')) $('#qmPanel').classList.add('open');
    if (params.has('reveal')) S().revealed[STEPS[Math.min(S().step, STEPS.length - 1)].key] = true;
    render();
  }

  init();
})();

export const miniAppCss = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

html, body, #root {
  max-width: 100%;
  overflow-x: clip;
  background-color: #f4f7f5;
}

.tgo {
  --bg: #f4f7f5;
  --surface: #ffffff;
  --surface-2: #f6f8f7;
  --ink: #111827;
  --text: #374151;
  --muted: #6b7280;
  --line: #e5e7eb;
  --brand: #16a34a;
  --brand-d: #15803d;
  --brand-soft: #dcfce7;
  --wait-bg: #fff3dc;
  --wait-fg: #b45309;
  --wait-bd: #f5b041;
  --occ-bg: #ffe6e9;
  --occ-fg: #be123c;
  --occ-bd: #fb7185;
  --bad-fg: #dc2626;
  --shadow-sm: 0 2px 10px rgba(0,0,0,.04);
  --shadow-md: 0 10px 24px -10px rgba(0,0,0,.12);

  position: relative;
  width: 100%;
  max-width: 100vw;
  min-height: 100vh;
  overflow-x: clip;
  background: var(--bg);
  color: var(--ink);
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  padding-bottom: calc(88px + env(safe-area-inset-bottom, 0px));
  -webkit-tap-highlight-color: transparent;
}
.tgo *, .tgo *::before, .tgo *::after { box-sizing: border-box; }
.tgo button { -webkit-tap-highlight-color: transparent; touch-action: manipulation; }

.tgo-receipt-wrap {
  position: fixed; inset: 0; z-index: 80;
  display: grid; place-items: center; padding: 16px;
  background: var(--bg); overflow-y: auto;
}
.tgo-receipt-card {
  width: 100%; max-width: 360px; margin: 0 auto;
  text-align: center; padding: 24px 18px;
}

.tgo-feed {
  width: 100%; max-width: 680px; margin: 0 auto;
  padding: calc(74px + env(safe-area-inset-top, 0px)) 14px 12px;
  display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px;
}
.tgo-feed > * { min-width: 0; width: 100%; }

.tgo-cat-card {
  width: 100%; min-width: 0; overflow: hidden;
  background: #fff; border: 1px solid var(--line); border-radius: 22px;
  padding: 14px 12px; box-shadow: var(--shadow-sm);
}
.tgo-brand-row {
  width: 100%; min-width: 0; display: flex; gap: 12px; overflow-x: auto; padding-bottom: 4px;
  scrollbar-width: none; -ms-overflow-style: none;
}
.tgo-brand-row::-webkit-scrollbar { display: none; }

.tgo-grid {
  width: 100%; min-width: 0; display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px;
}
@media (min-width: 560px) { .tgo-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }

.tgo-pcard {
  min-width: 0; width: 100%; background: #fff; border: 1px solid var(--line); border-radius: 18px;
  overflow: hidden; display: flex; flex-direction: column; box-shadow: var(--shadow-sm);
}
.tgo-pcard.in { border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand), var(--shadow-md); }

.tgo-gate {
  max-width: 520px; margin: 0 auto;
  padding: calc(20px + env(safe-area-inset-top, 0px)) 16px 32px;
  display: grid; gap: 14px;
}
.tgo-gate-hero {
  background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
  color: #fff; border-radius: 24px; padding: 20px 18px;
  display: flex; align-items: center; gap: 14px; text-align: left;
  box-shadow: 0 14px 28px -12px rgba(22,163,74,.45);
}
.tgo-gate-ico {
  width: 50px; height: 50px; border-radius: 16px;
  background: rgba(255,255,255,.22); display: grid; place-items: center; flex-shrink: 0;
}
.tgo-gate-hero h1 { margin: 0; font-size: 19px; font-weight: 800; color: #fff; text-align: left; }
.tgo-gate-hero p { margin: 4px 0 0; font-size: 12.5px; opacity: .94; text-align: left; }

.tgo-card {
  background: var(--surface); border: 1px solid var(--line);
  border-radius: 20px; padding: 15px; box-shadow: var(--shadow-sm);
}
.tgo-ctitle {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 10px; font-size: 14px; font-weight: 800;
}
.tgo-badge {
  font-size: 11px; font-weight: 800; padding: 3px 10px; border-radius: 99px;
  background: var(--brand-soft); color: var(--brand-d);
}

.tgo-legend {
  display: flex; flex-wrap: wrap; gap: 6px 12px;
  margin-bottom: 12px; font-size: 11px; font-weight: 700; color: var(--muted);
}
.tgo-legend span { display: inline-flex; align-items: center; gap: 5px; }
.tgo-legend i { width: 9px; height: 9px; border-radius: 999px; display: inline-block; }

.tgo-tables {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 9px;
}
@media (max-width: 389px) {
  .tgo-tables { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

.tgo-tbl {
  all: unset; box-sizing: border-box; cursor: pointer;
  min-height: 76px; padding: 10px; border-radius: 16px;
  background: #f8faf9; border: 1.5px solid #e5e7eb;
  display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between;
  gap: 6px; text-align: left;
  transition: transform .14s ease, border-color .18s ease, background-color .18s ease;
}
.tgo-tbl:active:not(:disabled) { transform: scale(.96); }
.tgo-tbl-top { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.tgo-tbl-ico {
  width: 26px; height: 26px; border-radius: 9px;
  display: grid; place-items: center; background: #fff; border: 1px solid #e5e7eb;
  color: var(--brand-d); flex-shrink: 0;
}
.tgo-tbl b {
  display: block; width: 100%; font-size: 12.5px; font-weight: 800; line-height: 1.25;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.tgo-tbl small {
  display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 999px;
  font-size: 10px; font-weight: 700; line-height: 1.2; background: #e5e7eb; color: #374151;
}
.tgo-tbl.on:not(:disabled) {
  background: linear-gradient(135deg, #16a34a, #15803d); border-color: #15803d; color: #fff;
  box-shadow: 0 10px 20px -10px rgba(22,163,74,.65);
}
.tgo-tbl.on:not(:disabled) .tgo-tbl-ico { background: rgba(255,255,255,.22); border-color: transparent; color: #fff; }
.tgo-tbl.on:not(:disabled) small { background: rgba(255,255,255,.22); color: #fff; }
.tgo-tbl.owned { background: #ecfdf5; border-color: #16a34a; color: #15803d; }
.tgo-tbl.owned small { background: #bbf7d0; color: #14532d; }
.tgo-tbl.busy { opacity: .92; cursor: not-allowed; }
.tgo-tbl.busy.hold { background: #fffbeb; border-color: #fcd34d; color: #92400e; }
.tgo-tbl.busy.hold small { background: #fef3c7; color: #92400e; }
.tgo-tbl.busy.occupied { background: #fff1f2; border-color: #fda4af; color: #9f1239; }
.tgo-tbl.busy.occupied small { background: #ffe4e6; color: #9f1239; }

.tgo-app-head {
  position: fixed; top: 0; left: 0; right: 0; z-index: 40;
  background: rgba(255,255,255,.96); backdrop-filter: blur(10px);
  border-bottom: 1px solid #eef0ef; padding: calc(10px + env(safe-area-inset-top, 0px)) 14px 10px;
}
.tgo-app-head-in {
  max-width: 680px; margin: 0 auto;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.tgo-profile { display: flex; align-items: center; gap: 10px; min-width: 0; }
.tgo-avatar {
  width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, #16a34a, #22c55e);
  color: #fff; font-weight: 800; font-size: 15px; display: grid; place-items: center;
}
.tgo-uname { font-size: 14px; font-weight: 800; color: var(--ink); line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tgo-uloc {
  all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 3px;
  font-size: 11.5px; color: var(--muted); font-weight: 600; margin-top: 2px;
}
.tgo-head-icons { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.tgo-ico-btn {
  all: unset; cursor: pointer; position: relative;
  width: 38px; height: 38px; border-radius: 50%;
  background: var(--surface-2); border: 1px solid var(--line);
  display: grid; place-items: center; color: var(--ink);
}
.tgo-ico-badge {
  position: absolute; top: -4px; right: -4px; min-width: 18px; height: 18px; padding: 0 5px;
  border-radius: 999px; background: #ef4444; color: #fff; font-size: 10.5px; font-weight: 800;
  display: inline-flex; align-items: center; justify-content: center;
  border: 2px solid #fff; box-shadow: 0 2px 6px rgba(0,0,0,.18); font-variant-numeric: tabular-nums;
}
.tgo-ico-badge.is-cart { background: #16a34a; }

.tgo-search-pill {
  position: relative; display: flex; align-items: center;
  background: #fff; border: 1px solid var(--line); border-radius: 99px;
  height: 46px; padding: 0 14px; box-shadow: var(--shadow-sm);
}
.tgo-search-pill input {
  flex: 1; border: 0; outline: 0; background: transparent;
  font: inherit; font-size: 13.5px; padding: 0 10px; color: var(--ink);
}
.tgo-search-pill input::placeholder { color: #9ca3af; }

.tgo-banner {
  position: relative; overflow: hidden; border-radius: 22px;
  background: linear-gradient(115deg, #dcfce7 0%, #bbf7d0 55%, #86efac 100%);
  padding: 20px 18px; display: flex; align-items: center; justify-content: space-between;
  gap: 12px; box-shadow: var(--shadow-sm);
}
.tgo-banner h2 { margin: 0; font-size: 20px; font-weight: 800; color: #14532d; line-height: 1.2; }
.tgo-banner p { margin: 4px 0 12px; font-size: 12px; color: #166534; font-weight: 600; }
.tgo-banner-btn {
  all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
  background: #16a34a; color: #fff; font-size: 12px; font-weight: 700;
  padding: 8px 16px; border-radius: 99px;
}
.tgo-banner-art {
  width: 86px; height: 86px; border-radius: 20px; flex-shrink: 0;
  background: rgba(255,255,255,.55); display: grid; place-items: center; font-size: 42px;
}

.tgo-cat-row { display: flex; gap: 12px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: none; -ms-overflow-style: none; }
.tgo-cat-row::-webkit-scrollbar { display: none; }
.tgo-cat-item { all: unset; cursor: pointer; min-width: 64px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.tgo-cat-circle {
  width: 50px; height: 50px; border-radius: 50%; overflow: hidden;
  background: var(--surface-2); border: 1.5px solid var(--line);
  display: grid; place-items: center; color: var(--brand-d); font-weight: 800; font-size: 14px;
}
.tgo-cat-item.on .tgo-cat-circle { background: var(--brand); border-color: var(--brand); color: #fff; box-shadow: 0 6px 14px -6px rgba(22,163,74,.6); }
.tgo-cat-item span { font-size: 11px; font-weight: 700; color: var(--text); max-width: 68px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tgo-more-btn {
  all: unset; cursor: pointer; margin-top: 10px; width: 100%; height: 38px;
  border-radius: 12px; background: var(--surface-2); border: 1px solid var(--line);
  display: flex; align-items: center; justify-content: center; gap: 6px;
  font-size: 12px; font-weight: 700; color: var(--ink);
}

.tgo-sec-h { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.tgo-sec-h h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: var(--ink); }
.tgo-sec-h button { all: unset; cursor: pointer; font-size: 12px; font-weight: 700; color: var(--brand-d); }

.tgo-brand-item { all: unset; cursor: pointer; min-width: 62px; display: flex; flex-direction: column; align-items: center; gap: 5px; }
.tgo-brand-circle {
  width: 52px; height: 52px; border-radius: 50%; overflow: hidden;
  background: #fff; border: 1.5px solid var(--line);
  display: grid; place-items: center; font-size: 11px; font-weight: 800; color: var(--ink);
  box-shadow: var(--shadow-sm);
}
.tgo-brand-item.on .tgo-brand-circle { border-color: var(--brand); color: var(--brand-d); background: var(--brand-soft); }
.tgo-brand-item span { font-size: 10.5px; font-weight: 700; color: var(--muted); max-width: 64px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.tgo-pimg { position: relative; height: 120px; width: 100%; overflow: hidden; background: #f8fafc; cursor: pointer; }
.tgo-pimg img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .35s; }
.tgo-pimg.ready img { opacity: 1; }
.tgo-pqty {
  position: absolute; top: 8px; right: 8px; z-index: 2; min-width: 24px; height: 24px; padding: 0 6px;
  border-radius: 99px; background: var(--brand); color: #fff; font-size: 11px; font-weight: 800;
  display: grid; place-items: center; border: 2px solid #fff;
}
.tgo-pstock { position: absolute; left: 8px; top: 8px; z-index: 2; padding: 2px 8px; border-radius: 99px; font-size: 10px; font-weight: 700; background: #2563eb; color: #fff; }
.tgo-pstock.out { background: #dc2626; }
.tgo-pinfo { padding: 10px; display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 8px; }
.tgo-pname { font-size: 12.5px; font-weight: 700; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.tgo-prow { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.tgo-price { font-size: 14.5px; font-weight: 800; color: var(--brand-d); }
.tgo-add { all: unset; cursor: pointer; width: 32px; height: 32px; border-radius: 10px; background: var(--brand); color: #fff; display: grid; place-items: center; }
.tgo-stepper { display: inline-flex; align-items: center; gap: 3px; background: var(--brand-soft); padding: 3px; border-radius: 10px; }
.tgo-stepper button { all: unset; cursor: pointer; width: 24px; height: 24px; border-radius: 7px; background: #fff; color: var(--brand-d); display: grid; place-items: center; }
.tgo-stepper span { min-width: 20px; text-align: center; font-size: 12px; font-weight: 800; }

.tgo-bnav {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 45;
  background: rgba(255,255,255,.97); backdrop-filter: blur(10px);
  border-top: 1px solid var(--line); padding: 15px 12px calc(10px + env(safe-area-inset-bottom, 0px));
  display: flex; justify-content: space-around; align-items: center;
}


.tgo-bnav-btn { all: unset; cursor: pointer; position: relative; display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 10.5px; font-weight: 700; color: var(--muted); min-width: 56px; }
.tgo-bnav-btn.on { color: var(--brand); }
.tgo-bnav-dot { position: absolute; top: -2px; right: 10px; width: 8px; height: 8px; border-radius: 50%; background: #ef4444; }

.tgo-field { position: relative; }
.tgo-field svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--muted); }
.tgo-in {
  width: 100%; height: 44px; padding: 0 12px 0 36px; border-radius: 13px;
  border: 1.5px solid var(--line); background: var(--surface-2); font: inherit; font-size: 13.5px; outline: none;
}
.tgo-in:focus { border-color: var(--brand); background: #fff; }
.tgo-send {
  all: unset; cursor: pointer; height: 50px; border-radius: 15px; width: 100%;
  background: linear-gradient(135deg, #16a34a, #15803d); color: #fff;
  font-weight: 800; font-size: 14px; display: flex; align-items: center; justify-content: center; gap: 8px;
}
.tgo-send.outline { background: var(--brand-soft); color: var(--brand-d); border: 1.5px solid var(--brand); }
.tgo-send.danger { background: var(--occ-bg); color: var(--occ-fg); border: 1.5px solid var(--occ-bd); }
.tgo-send:disabled { opacity: .55; cursor: not-allowed; }

.tgo-toast {
  position: fixed; top: calc(14px + env(safe-area-inset-top, 0px)); left: 14px; right: 14px; z-index: 120;
  max-width: 520px; margin: 0 auto; background: #15803d; color: #fff; padding: 14px 16px;
  border-radius: 18px; box-shadow: 0 16px 32px -10px rgba(21,128,61,.5);
  display: flex; align-items: flex-start; gap: 10px;
}
.tgo.kb-open .tgo-bnav {
  display: none;
}
.tgo.kb-open {
  padding-bottom: 24px;
}
  .tgo-search-sticky {
  position: sticky;
  top: calc(60px + env(safe-area-inset-top, 0px));
  z-index: 30;
  padding: 4px 0 6px;
  margin: -4px 0 -6px;
  background: linear-gradient(
    to bottom,
    var(--bg) 72%,
    rgba(244, 247, 245, 0) 100%
  );
}

.tgo-search-pill {
  position: relative;
  display: flex;
  align-items: center;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 99px;
  height: 46px;
  padding: 0 14px;
  box-shadow: var(--shadow-sm);
}

.tgo-search-pill:focus-within {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.12), var(--shadow-sm);
}
.tgo-ovl { position: fixed; inset: 0; z-index: 60; background: rgba(0,0,0,.5); backdrop-filter: blur(4px); display: flex; align-items: flex-end; justify-content: center; }
.tgo-sheet {
  width: 100%; max-width: 580px; max-height: 88vh; overflow-y: auto;
  background: #fff; border-top-left-radius: 26px; border-top-right-radius: 26px;
  padding: 20px 16px calc(20px + env(safe-area-inset-bottom, 0px)); display: grid; gap: 12px;
}
.tgo-thumb { position: relative; width: 46px; height: 46px; border-radius: 10px; overflow: hidden; background: var(--surface-2); border: 1px solid var(--line); flex-shrink: 0; }
.tgo-thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; }
.tgo-thumb.ready img { opacity: 1; }
.tgo-ord-item { padding: 12px; border-radius: 16px; background: var(--surface-2); border: 1px solid var(--line); display: grid; gap: 8px; }
.tgo-ord-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.tgo-status-pill { padding: 3px 10px; border-radius: 99px; font-size: 10.5px; font-weight: 800; background: var(--wait-bg); color: var(--wait-fg); }
.tgo-rcp-btn { all: unset; cursor: pointer; padding: 7px 12px; border-radius: 10px; background: var(--brand); color: #fff; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 5px; }
.tgo-cancel-btn { all: unset; cursor: pointer; padding: 7px 10px; border-radius: 10px; background: var(--occ-bg); color: var(--occ-fg); border: 1px solid var(--occ-bd); font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 4px; }
.tgo-spin { animation: tgo-rot .8s linear infinite; }
.tgo-cat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.tgo-cat-tile {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 11px;
  border-radius: 14px;
  background: #f8faf9;
  border: 1.5px solid var(--line);
  text-align: left;
  min-width: 0;
  transition: transform 0.14s ease, border-color 0.16s ease, background-color 0.16s ease;
}

.tgo-cat-tile:active {
  transform: scale(0.97);
}

.tgo-cat-tile.on {
  background: linear-gradient(135deg, #16a34a, #15803d);
  border-color: #15803d;
  color: #fff;
  box-shadow: 0 8px 18px -10px rgba(22, 163, 74, 0.55);
}

.tgo-cat-tile-ico {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  overflow: hidden;
  flex-shrink: 0;
  background: #fff;
  border: 1px solid var(--line);
  display: grid;
  place-items: center;
  color: var(--brand-d);
  font-size: 11px;
  font-weight: 800;
}

.tgo-cat-tile.on .tgo-cat-tile-ico {
  background: rgba(255, 255, 255, 0.2);
  border-color: transparent;
  color: #fff;
}

.tgo-cat-tile-txt {
  min-width: 0;
  flex: 1;
}

.tgo-cat-tile-txt b {
  display: block;
  font-size: 12.5px;
  font-weight: 700;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tgo-cat-tile-txt small {
  display: inline-block;
  margin-top: 2px;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  background: #e5e7eb;
  color: #374151;
}

.tgo-cat-tile.on .tgo-cat-tile-txt small {
  background: rgba(255, 255, 255, 0.22);
  color: #fff;
}

.tgo-cart-ovl {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  justify-content: center;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
}

.tgo-cart-page {
  width: 100%;
  max-width: 460px;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f4f7f5;
  overflow: hidden;
  text-align: left;
}

.tgo-cart-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(14px + env(safe-area-inset-top, 0px)) 16px 42px;
  color: #ffffff;
  background: linear-gradient(135deg, #22a04a 0%, #15803d 100%);
}

.tgo-cart-head-btn {
  all: unset;
  cursor: pointer;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.18);
}

.tgo-cart-title {
  text-align: center;
  line-height: 1.2;
}

.tgo-cart-title span {
  display: block;
  font-size: 18px;
  font-weight: 800;
}

.tgo-cart-title small {
  display: block;
  margin-top: 2px;
  font-size: 11.5px;
  font-weight: 600;
  opacity: 0.92;
}

.tgo-cart-body {
  flex: 1;
  min-height: 0;
  margin-top: -24px;
  border-radius: 24px 24px 0 0;
  background: #f4f7f5;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.tgo-cart-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tgo-cart-empty {
  padding: 40px 16px;
  text-align: center;
  color: #6b7280;
  font-size: 14px;
  font-weight: 600;
}

.tgo-cart-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
}

.tgo-cart-imgwrap {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  background: #f3f4f6;
}

.tgo-cart-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.tgo-cart-info {
  flex: 1;
  min-width: 0;
  text-align: left !important;
}

.tgo-cart-name {
  font-size: 14px;
  font-weight: 700;
  color: #111827;
  line-height: 1.3;
  text-align: left !important;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tgo-cart-price {
  margin-top: 3px;
  font-size: 13px;
  font-weight: 600;
  color: #4b5563;
  text-align: left !important;
}

.tgo-cart-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  flex-shrink: 0;
}

.tgo-cart-stepper {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.tgo-cart-stepper button {
  all: unset;
  cursor: pointer;
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: #1f2937;
  color: #ffffff;
  display: grid;
  place-items: center;
}

.tgo-cart-stepper span {
  min-width: 20px;
  text-align: center;
  font-size: 13px;
  font-weight: 800;
  color: #111827;
  font-variant-numeric: tabular-nums;
}

.tgo-cart-line-total {
  font-size: 12.5px;
  font-weight: 700;
  color: #15803d;
  font-variant-numeric: tabular-nums;
}

.tgo-cart-note {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
}

.tgo-cart-note-ico {
  color: #6b7280;
  flex-shrink: 0;
}

.tgo-cart-note input {
  all: unset;
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  color: #111827;
  text-align: left;
}

.tgo-cart-note input::placeholder {
  color: #9ca3af;
}

.tgo-cart-summary {
  padding: 14px 16px calc(16px + env(safe-area-inset-bottom, 0px));
  background: #ffffff;
  border-top: 1px solid #e5e7eb;
  border-radius: 22px 22px 0 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.tgo-cart-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13.5px;
  color: #4b5563;
}

.tgo-cart-row b {
  font-weight: 700;
  color: #111827;
  font-variant-numeric: tabular-nums;
}

.tgo-cart-divider {
  height: 1px;
  background: #e5e7eb;
}

.tgo-cart-row.is-total {
  font-size: 15.5px;
  font-weight: 800;
  color: #111827;
}

.tgo-cart-checkout {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  margin-top: 4px;
  width: 100%;
  height: 48px;
  border-radius: 14px;
  background: linear-gradient(135deg, #22a04a 0%, #16a34a 100%);
  color: #ffffff;
  font-size: 14.5px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 10px 20px -8px rgba(22, 163, 74, 0.55);
}

.tgo-cart-checkout:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
  .tgo-cart-imgwrap {
  width: 56px;
  height: 56px;
  border-radius: 14px; /* ឬ 50% បើចង់មូល */
  overflow: hidden;
  flex-shrink: 0;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  display: grid;
  place-items: center;
}

.tgo-cart-imgwrap > * {
  width: 100% !important;
  height: 100% !important;
}

.tgo-cart-img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important; /* ឬ contain បើរូបមានផ្ទៃស */
  display: block;
}
  .tgo-cart-ovl {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
}

.tgo-cart-page {
  width: 100%;
  max-width: 460px;
  height: 100dvh;
  max-height: 100dvh;
  display: flex;
  flex-direction: column;
  background: #f4f7f5;
  overflow: hidden;
  text-align: left;
}

.tgo-cart-note {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  scroll-margin-bottom: 120px;
}

.tgo-cart-note:focus-within {
  border-color: #16a34a;
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.12);
}
  .tgo-cart-page.is-note-focused .tgo-cart-summary {
  display: none;
}
@keyframes tgo-rot { to { transform: rotate(360deg); } }
`;
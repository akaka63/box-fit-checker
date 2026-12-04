import { $, esc } from './dom';
import { DIM_NAMES, evaluate, type Dims } from './logic';

const BOX_IDS = ['bL', 'bW', 'bH'] as const;
const ITEM_IDS = ['iL', 'iW', 'iH'] as const;
const summary = $('summary');
const rows = $('rows');

/** 入力欄を読み取り、不正な欄に印を付ける。不正な欄の名前を errors に追加する */
function readDims(ids: readonly string[], label: string, errors: string[]): Dims {
  return ids.map((id, k) => {
    const el = $<HTMLInputElement>(id);
    const n = Number(el.value);
    const bad = el.value.trim() === '' || !Number.isFinite(n) || n <= 0;
    el.classList.toggle('invalid', bad);
    if (bad) errors.push(`${label}の${DIM_NAMES[k]}`);
    return n;
  }) as Dims;
}

function update(): void {
  const errors: string[] = [];
  const box = readDims(BOX_IDS, '箱の内寸', errors);
  const item = readDims(ITEM_IDS, '荷物の外寸', errors);
  if (errors.length) {
    summary.innerHTML = `<div class="notice warn">0より大きい数値を入力してください：${esc(errors.join('、'))}</div>`;
    rows.innerHTML = '';
    return;
  }

  const r = evaluate(box, item);
  if (r.best) {
    const b = r.best;
    summary.innerHTML = `<div class="notice ok"><strong>収まります</strong>（${r.fitting.length}通りの向きで収納可能）。<br>
      最もゆとりがある向き：荷物の ${b.perm.map(i => DIM_NAMES[i]).join('×')} を箱の 縦×横×高さ に合わせる
      （余り 縦 ${b.margins[0]} / 横 ${b.margins[1]} / 高さ ${b.margins[2]} cm）</div>`;
  } else {
    summary.innerHTML = `<div class="notice ng"><strong>収まりません</strong>。どの向きでも1方向以上はみ出します。${r.volumeFits ? '（容積は足りていますが、辺の長さが合いません）' : '（荷物の容積が箱の容積を超えています）'}</div>`;
  }
  rows.innerHTML = r.orientations.map(o => `<tr class="${o.fits ? 'fit' : ''}">
    <td>${o.perm.map(i => `${DIM_NAMES[i]}(${item[i]})`).join(' × ')}</td>
    ${o.margins.map(m => `<td class="num ${m < 0 ? 'neg' : ''}">${m > 0 ? '+' : ''}${m} cm</td>`).join('')}
    <td>${o.fits ? '<span class="badge ok">収まる</span>' : '<span class="badge ng">はみ出す</span>'}</td></tr>`).join('');
}

[...BOX_IDS, ...ITEM_IDS].forEach(id => $(id).addEventListener('input', update));
update();

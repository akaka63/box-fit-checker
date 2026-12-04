/** [縦, 横, 高さ]（cm） */
export type Dims = [number, number, number];

export const DIM_NAMES = ['縦', '横', '高さ'] as const;

/** 荷物の辺を箱の 縦・横・高さ に割り当てる6通りの並べ方（荷物側の辺のインデックス） */
const PERMUTATIONS: Dims[] = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

export interface Orientation {
  /** 箱の 縦・横・高さ に合わせる荷物の辺のインデックス */
  perm: Dims;
  /** 箱の各辺に合わせた荷物の寸法 */
  dims: Dims;
  /** 箱の各辺の余り（マイナスははみ出し）。0.1cm 単位に丸める */
  margins: Dims;
  fits: boolean;
}

export interface PackingResult {
  orientations: Orientation[];
  fitting: Orientation[];
  /** 収まる向きのうち、最も狭い余りが一番大きいもの（ゆとりが最大） */
  best: Orientation | null;
  /** 容積だけなら収まるか（収まらない理由の説明用） */
  volumeFits: boolean;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** 荷物1個（直方体）が箱に収まるかを、向きを入れ替えて判定する */
export function evaluate(box: Dims, item: Dims): PackingResult {
  if ([...box, ...item].some(v => !(v > 0) || !Number.isFinite(v))) {
    throw new RangeError('寸法はすべて 0 より大きい有限の数値である必要があります');
  }
  const seen = new Set<string>();
  const orientations = PERMUTATIONS
    .map(perm => {
      const dims = perm.map(i => item[i]) as Dims;
      const margins = dims.map((d, k) => round1(box[k] - d)) as Dims;
      return { perm, dims, margins, fits: margins.every(m => m >= 0) };
    })
    // 荷物に同じ長さの辺があると同じ向きが重複するので除く
    .filter(o => {
      const key = o.dims.join('x');
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  const fitting = orientations.filter(o => o.fits);
  const best = fitting.reduce<Orientation | null>(
    (a, b) => (a === null || Math.min(...b.margins) > Math.min(...a.margins) ? b : a), null);
  const volume = (d: Dims) => d[0] * d[1] * d[2];
  return { orientations, fitting, best, volumeFits: volume(item) <= volume(box) };
}

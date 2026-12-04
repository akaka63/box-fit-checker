import { describe, expect, it } from 'vitest';
import { evaluate } from './logic';

describe('evaluate', () => {
  it('向きを変えれば収まる荷物を検出する', () => {
    const r = evaluate([40, 30, 20], [25, 35, 18]);
    expect(r.fitting).toHaveLength(1);
    expect(r.best?.perm).toEqual([1, 0, 2]); // 荷物の横(35)を箱の縦(40)に
    expect(r.best?.margins).toEqual([5, 5, 2]);
  });

  it('6通りの向きをすべて返す', () => {
    expect(evaluate([10, 20, 30], [1, 2, 3]).orientations).toHaveLength(6);
  });

  it('同じ長さの辺がある荷物は重複する向きを除く', () => {
    expect(evaluate([10, 10, 10], [5, 5, 5]).orientations).toHaveLength(1);
    expect(evaluate([10, 10, 10], [5, 5, 3]).orientations).toHaveLength(3);
  });

  it('ちょうど同じ寸法は収まる（余り 0）', () => {
    const r = evaluate([10, 20, 30], [30, 20, 10]);
    expect(r.best?.margins).toEqual([0, 0, 0]);
  });

  it('容積は足りても辺が長すぎれば収まらない', () => {
    const r = evaluate([10, 10, 10], [11, 1, 1]);
    expect(r.fitting).toHaveLength(0);
    expect(r.best).toBeNull();
    expect(r.volumeFits).toBe(true);
  });

  it('容積が足りない場合を区別する', () => {
    expect(evaluate([10, 10, 10], [20, 20, 20]).volumeFits).toBe(false);
  });

  it('ゆとりが最大の向きを best にする', () => {
    // 荷物 10×20×5 を箱 30×12×25 に：縦=20,横=10,高さ=5 だと最小余り 2。縦=20,横=5,高さ=10 だと最小余り 7
    const r = evaluate([30, 12, 25], [10, 20, 5]);
    expect(Math.min(...r.best!.margins)).toBe(7);
  });

  it('小数の誤差を 0.1cm 単位に丸める', () => {
    expect(evaluate([10.3, 10, 10], [10.1, 1, 1]).best?.margins[0]).toBe(0.2);
  });

  it('0 以下や数値でない寸法は例外', () => {
    expect(() => evaluate([0, 1, 1], [1, 1, 1])).toThrow(RangeError);
    expect(() => evaluate([1, 1, 1], [NaN, 1, 1])).toThrow(RangeError);
  });
});

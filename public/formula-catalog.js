// Self-authored formula catalog. Data only: every recipe is a base leaf plus steps,
// evaluated by the whitelist walk in formula-engine.js. No eval, no network.
import { buildFormulaTree, validateFormulaTree } from './formula-engine.js';

// [id, name, kind, base, steps, note]
// step = [operator, operand, constant?]
const RECIPES = [
  ['f01', 'หน่วยล่าสุดบวก 3', 'bottom2', 'LAST_DIGIT', [['ADD', 'CONSTANT', 3]]],
  ['f02', 'หน่วยล่าสุดลบ 2', 'bottom2', 'LAST_DIGIT', [['SUBTRACT', 'CONSTANT', 2]]],
  ['f03', 'หน่วยล่าสุดคูณ 2', 'bottom2', 'LAST_DIGIT', [['MULTIPLY', 'CONSTANT', 2]]],
  ['f04', '2 หลักท้ายบวก 1', 'bottom2', 'LAST_2_DIGITS', [['ADD', 'CONSTANT', 1]]],
  ['f05', '2 หลักท้ายลบ 10', 'bottom2', 'LAST_2_DIGITS', [['SUBTRACT', 'CONSTANT', 10]]],
  ['f06', '2 หลักท้ายคูณ 3', 'bottom2', 'LAST_2_DIGITS', [['MULTIPLY', 'CONSTANT', 3]]],
  ['f07', '2 หลักท้ายต่อหน่วยล่าสุด', 'bottom2', 'LAST_2_DIGITS', [['CONCAT', 'LAST_DIGIT']]],
  ['f08', 'หน่วยล่าสุดต่อ 2 หลักท้าย', 'bottom2', 'LAST_DIGIT', [['CONCAT', 'LAST_2_DIGITS']]],
  ['f09', 'ผลรวมหลักบวก 2', 'bottom2', 'SUM_DIGITS', [['ADD', 'CONSTANT', 2]]],
  ['f10', 'ผลรวมหลักลบ 1', 'bottom2', 'SUM_DIGITS', [['SUBTRACT', 'CONSTANT', 1]]],
  ['f11', 'ผลรวมหลักคูณ 2', 'bottom2', 'SUM_DIGITS', [['MULTIPLY', 'CONSTANT', 2]]],
  ['f12', 'เศษ 10 บวก 5', 'bottom2', 'MOD_10', [['ADD', 'CONSTANT', 5]]],
  ['f13', 'เศษ 100 บวก 7', 'bottom2', 'MOD_100', [['ADD', 'CONSTANT', 7]]],
  ['f14', 'หลักแรกบวกหน่วยล่าสุด', 'bottom2', 'FIRST_DIGIT', [['ADD', 'LAST_DIGIT']]],
  ['f15', '2 หลักแรกลบ 2 หลักท้าย', 'bottom2', 'FIRST_2_DIGITS', [['SUBTRACT', 'LAST_2_DIGITS']]],
  ['f16', '3 หลักแรกต่อหน่วยล่าสุด', 'bottom2', 'FIRST_3_DIGITS', [['CONCAT', 'LAST_DIGIT']]],
  ['f17', '3 หลักท้ายบวก 2 หลักท้าย', 'bottom2', 'LAST_3_DIGITS', [['ADD', 'LAST_2_DIGITS']]],
  ['f18', '3 หลักท้ายลบ 100', 'bottom2', 'LAST_3_DIGITS', [['SUBTRACT', 'CONSTANT', 100]]],
  ['f19', 'หลักแรกคูณหน่วยล่าสุด', 'bottom2', 'FIRST_DIGIT', [['MULTIPLY', 'LAST_DIGIT']]],
  ['f20', 'ผลรวมหลักต่อเศษ 10', 'bottom2', 'SUM_DIGITS', [['CONCAT', 'MOD_10']]],
  ['f21', 'เศษ 10 ต่อผลรวมหลัก', 'bottom2', 'MOD_10', [['CONCAT', 'SUM_DIGITS']]],
  ['f22', '2 หลักท้ายบวกวันงวด', 'bottom2', 'LAST_2_DIGITS', [['ADD', 'DATE_DAY']]],
  ['f23', '2 หลักท้ายบวกเดือนงวด', 'bottom2', 'LAST_2_DIGITS', [['ADD', 'DATE_MONTH']]],
  ['f24', '2 หลักท้ายบวกปีงวด', 'bottom2', 'LAST_2_DIGITS', [['ADD', 'DATE_YEAR']], 'ตัวเลขใหญ่ ถูกตัดเข้ากลุ่ม 2 หลัก'],

  ['f25', 'วันงวดบวกเดือนงวด', 'bottom2', 'DATE_DAY', [['ADD', 'DATE_MONTH']]],
  ['f26', 'วันงวดคูณเดือนงวด', 'bottom2', 'DATE_DAY', [['MULTIPLY', 'DATE_MONTH']]],
  ['f27', 'ปีงวดบวกวันงวด', 'bottom2', 'DATE_YEAR', [['ADD', 'DATE_DAY']]],
  ['f28', 'ปีงวดลบเดือนงวด', 'bottom2', 'DATE_YEAR', [['SUBTRACT', 'DATE_MONTH']]],
  ['f29', 'วันของงวดบวกหน่วยล่าสุด', 'bottom2', 'DATE_WEEKDAY', [['ADD', 'LAST_DIGIT']]],
  ['f30', 'วันงวดต่อเดือนงวด', 'bottom2', 'DATE_DAY', [['CONCAT', 'DATE_MONTH']]],
  ['f31', 'เดือนงวดต่อวันงวด', 'bottom2', 'DATE_MONTH', [['CONCAT', 'DATE_DAY']]],
  ['f32', 'ปีงวดต่อวันงวด', 'bottom2', 'DATE_YEAR', [['CONCAT', 'DATE_DAY']]],
  ['f33', 'วันงวดบวก 9', 'bottom2', 'DATE_DAY', [['ADD', 'CONSTANT', 9]]],
  ['f34', 'เดือนงวดบวก 5', 'bottom2', 'DATE_MONTH', [['ADD', 'CONSTANT', 5]]],
  ['f35', 'วันของงวดคูณ 3', 'bottom2', 'DATE_WEEKDAY', [['MULTIPLY', 'CONSTANT', 3]]],
  ['f36', 'ปีงวดลบ 2500', 'bottom2', 'DATE_YEAR', [['SUBTRACT', 'CONSTANT', 2500]]],

  ['f37', 'วันเกิดบวกเดือนเกิด', 'bottom2', 'BIRTH_DAY', [['ADD', 'BIRTH_MONTH']]],
  ['f38', 'วันเกิดคูณเดือนเกิด', 'bottom2', 'BIRTH_DAY', [['MULTIPLY', 'BIRTH_MONTH']]],
  ['f39', 'ปีเกิดบวกวันเกิด', 'bottom2', 'BIRTH_YEAR', [['ADD', 'BIRTH_DAY']]],
  ['f40', 'ปีเกิดลบเดือนเกิด', 'bottom2', 'BIRTH_YEAR', [['SUBTRACT', 'BIRTH_MONTH']]],
  ['f41', 'วันเกิดต่อเดือนเกิด', 'bottom2', 'BIRTH_DAY', [['CONCAT', 'BIRTH_MONTH']]],
  ['f42', 'เดือนเกิดต่อวันเกิด', 'bottom2', 'BIRTH_MONTH', [['CONCAT', 'BIRTH_DAY']]],
  ['f43', 'วันเกิดบวกหน่วยล่าสุด', 'bottom2', 'BIRTH_DAY', [['ADD', 'LAST_DIGIT']]],
  ['f44', 'ปีเกิดต่อ 2 หลักท้าย', 'bottom2', 'BIRTH_YEAR', [['CONCAT', 'LAST_2_DIGITS']]],

  ['f45', 'คงที่ 0', 'bottom2', 0, [], 'ไม่พึ่งผลย้อนหลัง ทุกงวดได้เลขเดิม'],
  ['f46', 'คงที่ 7', 'bottom2', 7, [], 'ไม่พึ่งผลย้อนหลัง ทุกงวดได้เลขเดิม'],
  ['f47', 'คงที่ 42', 'bottom2', 42, [], 'ไม่พึ่งผลย้อนหลัง ทุกงวดได้เลขเดิม'],
  ['f48', 'คงที่ 99', 'bottom2', 99, [], 'ไม่พึ่งผลย้อนหลัง ทุกงวดได้เลขเดิม'],
  ['f49', 'คงที่ 123', 'bottom2', 123, [], 'ไม่พึ่งผลย้อนหลัง ทุกงวดได้เลขเดิม'],
  ['f50', 'คงที่ 2026', 'bottom2', 2026, [], 'ไม่พึ่งผลย้อนหลัง ทุกงวดได้เลขเดิม'],

  ['f51', '3 หลักท้ายล่าสุด', 'top3', 'LAST_3_DIGITS', []],
  ['f52', '3 หลักท้ายบวก 1', 'top3', 'LAST_3_DIGITS', [['ADD', 'CONSTANT', 1]]],
  ['f53', '3 หลักท้ายลบ 1', 'top3', 'LAST_3_DIGITS', [['SUBTRACT', 'CONSTANT', 1]]],
  ['f54', '3 หลักแรกล่าสุด', 'top3', 'FIRST_3_DIGITS', []],
  ['f55', 'ผลรวมหลักต่อ 2 หลักท้าย', 'top3', 'SUM_DIGITS', [['CONCAT', 'LAST_2_DIGITS']]],
  ['f56', '2 หลักท้ายต่อหน่วยล่าสุด', 'top3', 'LAST_2_DIGITS', [['CONCAT', 'LAST_DIGIT']]],
  ['f57', 'ปีงวดต่อหน่วยล่าสุด', 'top3', 'DATE_YEAR', [['CONCAT', 'LAST_DIGIT']]],
  ['f58', 'ปีเกิดต่อ 2 หลักท้าย', 'top3', 'BIRTH_YEAR', [['CONCAT', 'LAST_2_DIGITS']]],
  ['f59', '3 หลักท้ายบวกวันงวด', 'top3', 'LAST_3_DIGITS', [['ADD', 'DATE_DAY']]],
  ['f60', 'คงที่ 0 (3 ตัวบน)', 'top3', 0, [], 'ไม่พึ่งผลย้อนหลัง ทุกงวดได้เลขเดิม'],
];

function parseSteps(steps) {
  return steps.map(([operator, operand, constant]) => ({ operator, operand, constant }));
}

export const formulaCatalog = RECIPES.map(([id, name, kind, base, steps, note = '']) => {
  const parsed = parseSteps(steps);
  const baseNode = typeof base === 'number' ? { operator: 'CONSTANT', value: base } : { operator: base };
  const root = buildFormulaTree(baseNode, parsed);
  return {
    id, name, kind, base, steps: parsed, note,
    root,
    description: parsed.length ? `${name} (${root.operator})` : name,
    error: validateFormulaTree(root),
  };
});

export const catalogErrors = formulaCatalog.filter(item => item.error);

export function catalogByKind(kind) {
  return kind === 'all' || !kind ? formulaCatalog : formulaCatalog.filter(item => item.kind === kind);
}

export function findFormula(id) {
  return formulaCatalog.find(item => item.id === id) ?? null;
}

export const catalogStats = {
  total: formulaCatalog.length,
  bottom2: formulaCatalog.filter(item => item.kind === 'bottom2').length,
  top3: formulaCatalog.filter(item => item.kind === 'top3').length,
  static: formulaCatalog.filter(item => typeof item.base === 'number').length,
};

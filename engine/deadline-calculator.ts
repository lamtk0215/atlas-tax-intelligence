import type {
  DeadlineCalculationInput,
  DeadlineCalculationResult,
  DeadlineRule,
  RuleVersion,
} from './types.js';

function parseIsoDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addMonths(date: Date, months: number, convention: 'EXACT_DAY' | 'END_OF_MONTH'): Date {
  const targetMonth = date.getUTCMonth() + months;
  const targetYear = date.getUTCFullYear() + Math.floor(targetMonth / 12);
  const normalizedMonth = ((targetMonth % 12) + 12) % 12;

  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, normalizedMonth + 1, 0)).getUTCDate();

  if (convention === 'END_OF_MONTH') {
    return new Date(Date.UTC(targetYear, normalizedMonth, lastDayOfTargetMonth));
  }

  const day = Math.min(date.getUTCDate(), lastDayOfTargetMonth);
  return new Date(Date.UTC(targetYear, normalizedMonth, day));
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function isWeekend(date: Date): boolean {
  const day = date.getUTCDay();
  return day === 0 || day === 6;
}

function adjustForWeekendAndHolidays(
  date: Date,
  weekendAdjustment: DeadlineRule['weekend_adjustment'],
  holidayAdjustment: boolean,
  publicHolidays: string[] = []
): { adjusted: Date; adjustmentsApplied: string[] } {
  let current = new Date(date.getTime());
  const adjustmentsApplied: string[] = [];

  if (weekendAdjustment === 'NONE' && !holidayAdjustment) {
    return { adjusted: current, adjustmentsApplied };
  }

  const step = weekendAdjustment === 'ROLL_BACK' ? -1 : 1;
  let guard = 0;

  while (guard < 30) {
    const iso = formatIsoDate(current);
    const weekendHit = weekendAdjustment !== 'NONE' && isWeekend(current);
    const holidayHit = holidayAdjustment && publicHolidays.includes(iso);

    if (!weekendHit && !holidayHit) {
      break;
    }

    if (weekendHit) {
      adjustmentsApplied.push(`Weekend adjustment (${weekendAdjustment}) from ${iso}`);
    }
    if (holidayHit) {
      adjustmentsApplied.push(`Public holiday adjustment from ${iso}`);
    }

    current = addDays(current, step);
    guard++;
  }

  return { adjusted: current, adjustmentsApplied };
}

/**
 * Rule-driven deadline calculator.
 * Never invents dates when required inputs are missing.
 */
export function calculateDeadline(
  rule: DeadlineRule,
  ruleVersion: RuleVersion,
  input: DeadlineCalculationInput
): DeadlineCalculationResult {
  const missingFields: string[] = [];

  if (rule.calculation_basis === 'MONTHS_AFTER_PERIOD_END' && !input.period_end_date) {
    missingFields.push('period_end_date');
  }
  if (rule.calculation_basis === 'DAYS_AFTER_TRIGGER' && !input.trigger_date) {
    missingFields.push('trigger_date');
  }
  if (
    rule.calculation_basis === 'FIXED_DATE' &&
    (rule.fixed_month === undefined || rule.fixed_day === undefined)
  ) {
    missingFields.push('fixed_month/fixed_day');
  }

  if (missingFields.length > 0) {
    return {
      status: 'CANNOT_CALCULATE_MISSING_INPUT',
      calculated_date: null,
      extended_date: null,
      missing_fields: missingFields,
      filing_type: rule.filing_type,
      rule_version_id: ruleVersion.id,
      evidence_status: ruleVersion.evidence_status,
      explanation: `CANNOT CALCULATE — MISSING INPUT: ${missingFields.join(', ')}`,
      assumptions: [],
    };
  }

  let baseDate: Date;
  let explanation = '';

  if (rule.calculation_basis === 'MONTHS_AFTER_PERIOD_END') {
    const periodEnd = parseIsoDate(input.period_end_date!);
    baseDate = addMonths(periodEnd, rule.offset_value, rule.month_end_convention);
    explanation = `${rule.offset_value} months after period end (${input.period_end_date}) using ${rule.month_end_convention} convention`;
  } else if (rule.calculation_basis === 'DAYS_AFTER_TRIGGER') {
    const trigger = parseIsoDate(input.trigger_date!);
    baseDate = addDays(trigger, rule.offset_value);
    explanation = `${rule.offset_value} ${rule.day_type.toLowerCase()} days after trigger date (${input.trigger_date})`;
  } else {
    const year = input.period_end_date
      ? parseIsoDate(input.period_end_date).getUTCFullYear()
      : new Date().getUTCFullYear();
    baseDate = new Date(Date.UTC(year, rule.fixed_month! - 1, rule.fixed_day!));
    explanation = `Fixed calendar date (${rule.fixed_month}/${rule.fixed_day}) for ${year}`;
  }

  const { adjusted, adjustmentsApplied } = adjustForWeekendAndHolidays(
    baseDate,
    rule.weekend_adjustment,
    rule.holiday_adjustment,
    rule.public_holidays
  );

  const calculatedDate = formatIsoDate(adjusted);

  let extendedDate: string | null = null;
  if (input.approved_extension_days && input.approved_extension_days > 0) {
    extendedDate = formatIsoDate(addDays(adjusted, input.approved_extension_days));
  }

  return {
    status: 'CALCULATED',
    calculated_date: calculatedDate,
    extended_date: extendedDate,
    missing_fields: [],
    filing_type: rule.filing_type,
    rule_version_id: ruleVersion.id,
    evidence_status: ruleVersion.evidence_status,
    explanation:
      adjustmentsApplied.length > 0
        ? `${explanation}; ${adjustmentsApplied.join('; ')}`
        : explanation,
    assumptions: [
      `Weekend adjustment: ${rule.weekend_adjustment}`,
      `Holiday adjustment: ${rule.holiday_adjustment ? 'enabled' : 'disabled'}`,
    ],
  };
}

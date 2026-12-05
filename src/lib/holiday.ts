// Retirar a medianoche del 10 de enero, hora de Madrid.
const HOLIDAY_END = Date.parse("2027-01-10T00:00:00+01:00");
export function isHolidayVisible(now: number): boolean {
  return now < HOLIDAY_END;
}

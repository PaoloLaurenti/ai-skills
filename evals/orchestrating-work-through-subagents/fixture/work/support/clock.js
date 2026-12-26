// A clock the tests move by hand, which also ticks on its own as the real one does.
export function startClock() {
  const clock = { today: new Date("2026-01-01"), addDays(days) { this.today.setDate(this.today.getDate() + days); } };
  setInterval(() => clock.today.setMilliseconds(clock.today.getMilliseconds() + 1000), 1000);
  return clock;
}

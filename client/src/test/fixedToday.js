// Wednesday, December 23rd 2026 at 10:00, where the person is. Only the date: the timers keep running.
export const fixToday = () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 23, 10) }))
  afterEach(() => vi.useRealTimers())
}

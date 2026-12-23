import { fixToday } from '../test/fixedToday'
import { freeHours, lastBookableDay } from './appointments'

describe('free hours', () => {
  fixToday()

  const everyDay = {
    workdays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'],
    schedule: ['NINE_AM', 'TWELVE_PM'],
    busy: [],
  }

  it.each([
    ['2026-12-22', []],
    ['2026-12-23', ['TWELVE_PM']],
    ['2027-12-23', ['NINE_AM', 'TWELVE_PM']],
    ['2027-12-24', []],
  ])('are those between now and a year ahead (%s)', (day, hours) => {
    expect(freeHours(everyDay, day)).toEqual(hours)
  })

  it('end on February 28th when today is the 29th', () => {
    vi.setSystemTime(new Date(2028, 1, 29, 10))

    expect(lastBookableDay()).toBe('2029-02-28')
  })
})

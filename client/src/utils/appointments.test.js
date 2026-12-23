import { fixToday } from '../test/fixedToday'
import { freeHours, lastBookableDay, nextAppointments } from './appointments'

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

describe('next appointments', () => {
  fixToday()

  const appointment = (appointmentDate) => ({ appointmentDate, appointmentHour: 'NINE_AM', status: 'SCHEDULED' })
  const dates = (appointments) => nextAppointments(appointments).map(({ appointmentDate }) => appointmentDate)

  it('keep the one of today that already started, also when there is no other', () => {
    vi.setSystemTime(new Date(2026, 11, 23, 18))

    expect(dates([appointment('2026-12-23')])).toEqual(['2026-12-23'])
    expect(dates([appointment('2026-12-28'), appointment('2026-12-23')])).toEqual(['2026-12-23', '2026-12-28'])
    expect(dates([])).toEqual([])
  })
})

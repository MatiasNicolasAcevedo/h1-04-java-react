// The API also returns cancelled appointments, with isActive in false
export const activeAppointments = (appointments) =>
  appointments.filter((appointment) => appointment.isActive !== false);

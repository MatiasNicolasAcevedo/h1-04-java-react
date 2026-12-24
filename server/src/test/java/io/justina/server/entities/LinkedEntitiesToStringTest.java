package io.justina.server.entities;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/** Entities that point to each other: printing one must not go around forever. */
class LinkedEntitiesToStringTest {

    @Test
    void toString_ofLinkedEntities_ends() {
        Financier financier = Financier.builder().build();
        User doctorUser = User.builder().firstName("Ana").build();
        Doctor doctor = Doctor.builder().user(doctorUser).financier(financier).build();
        Patient patient = Patient.builder()
                .user(User.builder().firstName("Luis").build()).financier(financier).build();
        Appointment appointment = Appointment.builder().doctor(doctor).patient(patient).build();
        doctorUser.setDoctor(doctor);
        doctor.setAppointments(List.of(appointment));
        patient.setAppointments(List.of(appointment));
        patient.setTreatments(List.of(Treatment.builder().patient(patient).build()));
        financier.setDoctors(List.of(doctor));
        financier.setPatients(List.of(patient));

        assertThat(doctor.toString()).contains("Ana");
        assertThat(doctorUser.toString()).contains("Ana");
        assertThat(patient.toString()).contains("Luis");
        assertThat(appointment.toString()).startsWith("Appointment(");
        assertThat(financier.toString()).startsWith("Financier(");
    }
}

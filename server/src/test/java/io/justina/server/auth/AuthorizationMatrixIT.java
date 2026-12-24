package io.justina.server.auth;

import io.justina.server.IntegrationTest;
import io.justina.server.config.jwt.JwtService;
import io.justina.server.entities.Appointment;
import io.justina.server.entities.Doctor;
import io.justina.server.entities.MedicalPrescription;
import io.justina.server.entities.Medication;
import io.justina.server.entities.Patient;
import io.justina.server.entities.PatientFile;
import io.justina.server.entities.Treatment;
import io.justina.server.entities.User;
import io.justina.server.enumerations.AppointmentStatus;
import io.justina.server.enumerations.AvailableHours;
import io.justina.server.enumerations.FileType;
import io.justina.server.enumerations.StudyType;
import io.justina.server.enumerations.TypeOfAppointment;
import io.justina.server.repositories.DoctorRepository;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.repositories.RoleRepository;
import io.justina.server.repositories.UserRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.AbstractMockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.params.provider.Arguments.arguments;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Who may call each endpoint: docs/specs/authorization.md, one case per endpoint and caller. */
@IntegrationTest
@Transactional
class AuthorizationMatrixIT {

    private static final String API = "/v1/api";
    private static final String NOBODY = "NOBODY";
    private static final LocalDate APPOINTMENT_DATE = LocalDate.of(2026, 1, 5);

    /** The account that makes the request for each role. "own" ids below belong to these; "other" ids, to someone else. */
    private static final Map<String, String> CALLERS = Map.of(
            "ADMIN", "admin1@admin.com", "DOCTOR", "doctor1@doctor.com", "PATIENT", "juan@patient.com");

    private static final String ALL = "ADMIN DOCTOR PATIENT";
    private static final String STAFF = "ADMIN DOCTOR";
    private static final String ADMIN = "ADMIN";
    private static final String DOCTOR = "DOCTOR";

    private static final String APPOINTMENT = """
            {"doctorId": {ownDoctor}, "patientId": %s, "appointmentDate": "{nextFriday}", "appointmentHour": "%s",
             "typeOfAppointment": "OFFICE_VISIT"}
            """;
    private static final String PERSON = """
            "email": "new@example.com", "firstName": "New", "lastName": "Account", "birthDate": "1990-01-01",
            "phone": "1100000000", "documentType": "DNI", "documentNumber": "99999991", "idFinancier": {financier}}
            """;
    private static final String COMPANY = """
            {"name": "New", "cuit": "30999999999", "phone": "1100000000", "email": "new@example.com",
             "contactPerson": "Someone", "street": "Main", "number": "1", "postalCode": "1000"}
            """;
    private static final String PRESCRIPTION = """
            {"doseSize": "una pastilla", "doseFrequency": "diaria", "indications": "con agua", "medicationId": {medication}}
            """;
    private static final String TREATMENT = "{\"treatmentName\": \"Reposo\", \"indications\": \"Descansar\"}";
    private static final String MEDICATION = "{\"medicationName\": \"New\", \"laboratoryId\": {laboratory}}";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private EntityManager entityManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private Clock clock;

    @Autowired
    @Qualifier("requestMappingHandlerMapping")
    private RequestMappingHandlerMapping handlerMapping;

    private final Map<String, Long> ids = new HashMap<>();

    private record Endpoint(String method, String path, String body, String allowed) {
    }

    private static Endpoint endpoint(String method, String path, String body, String allowed) {
        return new Endpoint(method, path, body, allowed);
    }

    private static Endpoint read(String path, String allowed) {
        return endpoint("GET", path, "", allowed);
    }

    private static Stream<Endpoint> endpoints() {
        return Stream.of(
                // users: UserAccessIT covers them in depth
                read("/users/getAllUsers", ADMIN),
                read("/users/getUserById/{otherPatientUser}", ADMIN),

                read("/doctors/getAllDoctors", ALL),
                read("/doctors/getDoctorById/{ownDoctor}", ALL),
                read("/doctors/getDoctorById/{otherDoctor}", ALL),
                endpoint("POST", "/doctors/create",
                        "{\"specialties\": [\"CARDIOLOGY\"], \"workdays\": [\"MONDAY\"], \"licenceNumber\": \"TEST1\"," + PERSON, ADMIN),
                endpoint("PUT", "/doctors/updateDoctor/{ownDoctor}", "{\"workdays\": [\"MONDAY\"]}", STAFF),
                endpoint("PUT", "/doctors/updateDoctor/{otherDoctor}", "{\"workdays\": [\"MONDAY\"]}", ADMIN),
                endpoint("DELETE", "/doctors/deactivateDoctor/{ownDoctor}", "", ADMIN),

                read("/patients/getAllPatients", STAFF),
                read("/patients/getPatientById/{ownPatient}", ALL),
                read("/patients/getPatientById/{otherPatient}", STAFF),
                read("/patients/getPatientFiles/{ownPatient}", ALL),
                read("/patients/getPatientFiles/{otherPatient}", STAFF),
                read("/patients/downloadFile/{ownPatient}/{ownFile}", ALL),
                read("/patients/downloadFile/{otherPatient}/{otherFile}", STAFF),
                endpoint("PUT", "/patients/updateFile/{ownPatient}/{ownFile}",
                        "{\"name\": \"New\", \"date\": \"2026-01-01\", \"type\": \"OTHER\"}", STAFF),
                endpoint("DELETE", "/patients/removeFile/{ownPatient}/{ownFile}", "", STAFF),
                read("/patients/getRemovedFiles/{ownPatient}", STAFF),
                endpoint("PUT", "/patients/restoreFile/{ownPatient}/{removedFile}", "", STAFF),
                endpoint("POST", "/patients/create", "{\"transplanted\": false," + PERSON, ADMIN),
                endpoint("PUT", "/patients/updatePatient/{ownPatient}",
                        "{\"transplanted\": true, \"idFinancier\": {financier}}", ADMIN),
                endpoint("PUT", "/patients/addMedicalHistory/{ownPatient}", "{\"medicalHistoryEntry\": \"New\"}", STAFF),
                endpoint("PUT", "/patients/updateMedicalHistory/{ownPatient}", "{\"medicalHistory\": [\"New\"]}", STAFF),
                endpoint("PUT", "/patients/addPathology/{ownPatient}", "{\"pathology\": \"New\"}", STAFF),
                endpoint("PUT", "/patients/updatePathologies/{ownPatient}", "{\"pathologies\": [\"New\"]}", STAFF),
                endpoint("DELETE", "/patients/deactivatePatient/{ownPatient}", "", ADMIN),

                endpoint("POST", "/appointments/createAppointment", APPOINTMENT.formatted("{ownPatient}", "TEN_AM"), ALL),
                endpoint("POST", "/appointments/createAppointment", APPOINTMENT.formatted("{otherPatient}", "TEN_AM"), STAFF),
                read("/appointments/getAll", ADMIN),
                read("/appointments/getAppointmentById/{ownAppointment}", ALL),
                read("/appointments/getAppointmentById/{otherAppointment}", ADMIN),
                read("/appointments/getByDoctorId/{ownDoctor}", STAFF),
                read("/appointments/getByDoctorId/{otherDoctor}", ADMIN),
                read("/appointments/getByPatientId/{ownPatient}", ALL),
                read("/appointments/getByPatientId/{otherPatient}", STAFF), // A doctor gets only their own: see below
                endpoint("PUT", "/appointments/updateAppointment/{ownAppointment}",
                        APPOINTMENT.formatted("{ownPatient}", "ELEVEN_AM"), STAFF),
                endpoint("PUT", "/appointments/updateAppointment/{otherAppointment}",
                        APPOINTMENT.formatted("{ownPatient}", "ELEVEN_AM"), ADMIN),
                endpoint("PUT", "/appointments/attendAppointment/{ownAppointment}", "", STAFF),
                endpoint("PUT", "/appointments/attendAppointment/{otherAppointment}", "", ADMIN),
                endpoint("DELETE", "/appointments/deactivateAppointment/{ownAppointment}", "", ALL),
                endpoint("DELETE", "/appointments/deactivateAppointment/{otherAppointment}", "", ADMIN),

                read("/treatments/getAllTreatments", STAFF),
                read("/treatments/getTreatmentById/{ownTreatment}", ALL),
                read("/treatments/getTreatmentById/{otherTreatment}", STAFF),
                endpoint("POST", "/treatments/addTreatmentToPatient",
                        "{\"treatmentName\": \"Reposo\", \"indications\": \"Descansar\", \"patientId\": {ownPatient}}", STAFF),
                endpoint("PUT", "/treatments/updateTreatment/{ownTreatment}", TREATMENT, STAFF),
                endpoint("PUT", "/treatments/addMedicalPrescription/{ownTreatment}",
                        "{\"medicalPrescriptionId\": {freePrescription}}", STAFF),
                endpoint("DELETE", "/treatments/deactivateTreatment/{ownTreatment}", "", STAFF),

                read("/medical-prescriptions/getAllMedicalPrescriptions", STAFF),
                read("/medical-prescriptions/getMedicalPrescriptionById/{ownPrescription}", ALL),
                read("/medical-prescriptions/getMedicalPrescriptionById/{otherPrescription}", STAFF),
                read("/medical-prescriptions/getMedicalPrescriptionById/{freePrescription}", STAFF),
                endpoint("POST", "/medical-prescriptions/createMedicalPrescription", PRESCRIPTION, STAFF),
                endpoint("PUT", "/medical-prescriptions/updateMedicalPrescription/{ownPrescription}", PRESCRIPTION, STAFF),
                endpoint("DELETE", "/medical-prescriptions/deactivateMedicalPrescription/{ownPrescription}", "", STAFF),

                read("/medications/getAllMedications", ALL),
                read("/medications/getMedicationById/{medication}", ALL),
                endpoint("POST", "/medications/createMedication", MEDICATION, ADMIN),
                endpoint("PUT", "/medications/updateMedication/{medication}", MEDICATION, ADMIN),
                endpoint("DELETE", "/medications/deactivateMedication/{medication}", "", ADMIN),

                read("/laboratories/getAllLaboratories", ALL),
                read("/laboratories/getLaboratoryById/{laboratory}", ALL),
                endpoint("POST", "/laboratories/createLaboratory", COMPANY, ADMIN),
                endpoint("PUT", "/laboratories/updateLaboratory/{laboratory}", COMPANY, ADMIN),
                endpoint("DELETE", "/laboratories/deactivateLaboratory/{laboratory}", "", ADMIN),

                read("/financiers/getAllFinanciers", ALL),
                read("/financiers/getFinancierById/{financier}", ALL),
                endpoint("POST", "/financiers/createFinancier", COMPANY, ADMIN),
                endpoint("PUT", "/financiers/updateFinancier/{financier}", COMPANY, ADMIN),
                endpoint("DELETE", "/financiers/deactivateFinancier/{financier}", "", ADMIN),

                read("/institutions/getAllInstitutions", ALL),
                read("/institutions/getInstitutionById/{institution}", ALL),
                endpoint("POST", "/institutions/createInstitution", "{\"name\": \"New\"}", ADMIN),
                endpoint("PUT", "/institutions/updateInstitution/{institution}", "{\"name\": \"New\"}", ADMIN),
                endpoint("DELETE", "/institutions/deactivateInstitution/{institution}", "", ADMIN),

                read("/dictation/getStatus", DOCTOR),

                read("/roles/getAllRoles", ADMIN),
                read("/roles/getRoleById/{role}", ADMIN),
                read("/roles/getRoleByName/ADMIN", ADMIN),
                endpoint("POST", "/roles/create", "{\"name\": \"NEW\"}", ADMIN));
    }

    static Stream<Arguments> endpointsByCaller() {
        return endpoints().flatMap(endpoint -> Stream.of("ADMIN", "DOCTOR", "PATIENT", NOBODY).map(caller -> arguments(
                caller, endpoint.method(), endpoint.path(), expectedStatus(endpoint, caller), endpoint.body())));
    }

    private static int expectedStatus(Endpoint endpoint, String caller) {
        if (caller.equals(NOBODY)) {
            return 401;
        }
        if (!List.of(endpoint.allowed().split(" ")).contains(caller)) {
            return 403;
        }
        return endpoint.method().equals("POST") ? 201 : 200;
    }

    /** Besides the seed, whose treatments already belong to patients: only one appointment of the callers and one of others. */
    @BeforeEach
    void createData() {
        entityManager.createQuery("delete from Appointment").executeUpdate();
        Patient ownPatient = patientRepository.findByUser(user(CALLERS.get("PATIENT")));
        Patient otherPatient = patientRepository.findByUser(user("maria@patient.com"));
        Doctor ownDoctor = doctorRepository.findByUser(user(CALLERS.get("DOCTOR")));
        Doctor otherDoctor = doctorRepository.findByUser(user("doctor2@doctor.com"));
        Treatment ownTreatment = treatmentOf(ownPatient);
        Treatment otherTreatment = treatmentOf(otherPatient);
        Medication medication = ownTreatment.getMedicalPrescriptions().get(0).getMedication();
        MedicalPrescription freePrescription = MedicalPrescription.builder()
                .doseSize("una").doseFrequency("diaria").indications("con agua").medication(medication).active(true).build();
        entityManager.persist(freePrescription);

        ids.put("ownFile", createFile(ownPatient));
        ids.put("otherFile", createFile(otherPatient));
        ids.put("removedFile", createFile(ownPatient));
        entityManager.find(PatientFile.class, ids.get("removedFile")).setRemovedAt(Instant.now());
        ids.put("ownPatient", ownPatient.getId());
        ids.put("otherPatient", otherPatient.getId());
        ids.put("otherPatientUser", otherPatient.getUser().getId());
        ids.put("ownDoctor", ownDoctor.getId());
        ids.put("otherDoctor", otherDoctor.getId());
        ids.put("ownAppointment", createAppointment(ownDoctor, ownPatient));
        ids.put("otherAppointment", createAppointment(otherDoctor, otherPatient));
        ids.put("ownTreatment", ownTreatment.getId());
        ids.put("otherTreatment", otherTreatment.getId());
        ids.put("ownPrescription", ownTreatment.getMedicalPrescriptions().get(0).getId());
        ids.put("otherPrescription", otherTreatment.getMedicalPrescriptions().get(0).getId());
        ids.put("freePrescription", freePrescription.getId());
        ids.put("medication", medication.getId());
        ids.put("laboratory", medication.getLaboratory().getId());
        ids.put("financier", ownPatient.getFinancier().getId());
        ids.put("institution", ownPatient.getUser().getInstitution().getId());
        ids.put("role", ownPatient.getUser().getRole().getId());
        entityManager.flush();
        entityManager.clear();
    }

    @ParameterizedTest(name = "{0} {1} {2} -> {3}")
    @MethodSource("endpointsByCaller")
    void endpoint_answersAsTheMatrixSays(String caller, String method, String path, int status, String body) throws Exception {
        call(caller, method, path, body).andExpect(status().is(status));
    }

    @Test
    void uploadingPatientFiles_isOnlyForStaff() throws Exception {
        String path = API + "/patients/uploadFile/" + ids.get("ownPatient");

        for (String caller : List.of("ADMIN", "DOCTOR")) {
            mockMvc.perform(as(caller, studyTo(path))).andExpect(status().isOk());
        }
        mockMvc.perform(as("PATIENT", studyTo(path))).andExpect(status().isForbidden());
        mockMvc.perform(studyTo(path)).andExpect(status().isUnauthorized());
    }

    /** The empty file is rejected before reaching Cloudinary. */
    @Test
    void uploadingImages_isOnlyForAdmins() throws Exception {
        String path = API + "/images/upload";

        mockMvc.perform(as("ADMIN", multipart(path).file("image", new byte[0]))).andExpect(status().isBadRequest());
        mockMvc.perform(as("DOCTOR", multipart(path).file("image", new byte[0]))).andExpect(status().isForbidden());
        mockMvc.perform(as("PATIENT", multipart(path).file("image", new byte[0]))).andExpect(status().isForbidden());
        mockMvc.perform(multipart(path).file("image", new byte[0])).andExpect(status().isUnauthorized());
    }

    /** Without a key, as in the tests, a doctor is told that it is off. */
    @Test
    void dictating_isOnlyForDoctors() throws Exception {
        String path = API + "/dictation/transcribe";

        mockMvc.perform(as("DOCTOR", multipart(path).file("audio", new byte[1]))).andExpect(status().isServiceUnavailable());
        mockMvc.perform(as("ADMIN", multipart(path).file("audio", new byte[1]))).andExpect(status().isForbidden());
        mockMvc.perform(as("PATIENT", multipart(path).file("audio", new byte[1]))).andExpect(status().isForbidden());
        mockMvc.perform(multipart(path).file("audio", new byte[1])).andExpect(status().isUnauthorized());
    }

    @Test
    void appointmentsOfAPatient_areOnlyTheirOwn_forADoctor() throws Exception {
        call("DOCTOR", "GET", "/appointments/getByPatientId/{otherPatient}", "").andExpect(jsonPath("$", hasSize(0)));
        call("DOCTOR", "GET", "/appointments/getByPatientId/{ownPatient}", "").andExpect(jsonPath("$", hasSize(1)));
        call("ADMIN", "GET", "/appointments/getByPatientId/{otherPatient}", "").andExpect(jsonPath("$", hasSize(1)));
    }

    /** Booking needs when the patient is taken by other doctors, but not what for. */
    @ParameterizedTest(name = "{0} {1}")
    @MethodSource("requestsForThePatientRecord")
    void patientRecord_showsADoctorOnlyWhenTheAppointmentsWithOthersAre(String method, String path, String body) throws Exception {
        String appointment = "$.patient.appointments[0]";

        call("DOCTOR", method, path, body)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.patient.appointments", hasSize(1)))
                .andExpect(jsonPath(appointment + ".appointmentDate").value(APPOINTMENT_DATE.toString()))
                .andExpect(jsonPath(appointment + ".appointmentHour").value("NINE_AM"))
                .andExpect(jsonPath(appointment + ".status").value("SCHEDULED"))
                .andExpect(jsonPath(appointment + ".id").isEmpty())
                .andExpect(jsonPath(appointment + ".typeOfAppointment").isEmpty())
                .andExpect(jsonPath(appointment + ".appointmentDescription").isEmpty())
                .andExpect(jsonPath(appointment + ".createdAt").isEmpty())
                .andExpect(jsonPath(appointment + ".updatedAt").isEmpty());
        call("ADMIN", method, path, body)
                .andExpect(jsonPath(appointment + ".typeOfAppointment").value("SURGERY"))
                .andExpect(jsonPath(appointment + ".appointmentDescription").value("Private reason"));
    }

    static Stream<Arguments> requestsForThePatientRecord() {
        return Stream.of(
                arguments("GET", "/patients/getPatientById/{otherPatient}", ""),
                arguments("PUT", "/patients/addMedicalHistory/{otherPatient}", "{\"medicalHistoryEntry\": \"New\"}"),
                arguments("PUT", "/patients/updateMedicalHistory/{otherPatient}", "{\"medicalHistory\": [\"New\"]}"),
                arguments("PUT", "/patients/addPathology/{otherPatient}", "{\"pathology\": \"New\"}"),
                arguments("PUT", "/patients/updatePathologies/{otherPatient}", "{\"pathologies\": [\"New\"]}"));
    }

    @Test
    void patientRecord_showsInFullTheAppointmentsOfTheDoctorWhoAsks_andAllToThePatient() throws Exception {
        Doctor otherDoctor = entityManager.find(Doctor.class, ids.get("otherDoctor"));
        createAppointment(otherDoctor, entityManager.find(Patient.class, ids.get("ownPatient")));
        entityManager.flush();
        entityManager.clear();
        String ownReasons = "$.patient.appointments[?(@.id == " + ids.get("ownAppointment") + ")].appointmentDescription";
        String reasons = "$.patient.appointments[?(@.appointmentDescription == 'Private reason')]";

        call("DOCTOR", "GET", "/patients/getPatientById/{ownPatient}", "")
                .andExpect(jsonPath("$.patient.appointments", hasSize(2)))
                .andExpect(jsonPath(ownReasons, contains("Private reason")))
                .andExpect(jsonPath(reasons, hasSize(1)));
        call("PATIENT", "GET", "/patients/getPatientById/{ownPatient}", "").andExpect(jsonPath(reasons, hasSize(2)));
    }

    @Test
    void patientList_showsADoctorTheReasonsOfTheirOwnAppointmentsOnly() throws Exception {
        String reasons = "$.patients[*].appointments[?(@.appointmentDescription == 'Private reason')]";

        call("DOCTOR", "GET", "/patients/getAllPatients", "")
                .andExpect(jsonPath("$.patients[*].appointments[*]", hasSize(2)))
                .andExpect(jsonPath(reasons, hasSize(1)));
        call("ADMIN", "GET", "/patients/getAllPatients", "").andExpect(jsonPath(reasons, hasSize(2)));
    }

    /** Booking needs the busy hours of every doctor, but not who takes them. */
    @ParameterizedTest
    @MethodSource("callersAndDoctorsOfOthers")
    void doctorOfOthers_showsBusyHoursWithoutPrivateData(String caller, String doctor, String appointmentPatient) throws Exception {
        String response = call(caller, "GET", "/doctors/getDoctorById/" + doctor, "")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.doctor.user.firstName").isNotEmpty())
                .andExpect(jsonPath("$.doctor.specialties").isNotEmpty())
                .andExpect(jsonPath("$.doctor.schedule").isNotEmpty())
                .andExpect(jsonPath("$.doctor.appointments[*].appointmentDate", contains(APPOINTMENT_DATE.toString())))
                .andExpect(jsonPath("$.doctor.appointments[*].appointmentHour", contains("NINE_AM")))
                .andExpect(jsonPath("$.doctor.appointments[*].appointmentId", everyItem(nullValue())))
                .andExpect(jsonPath("$.doctor.appointments[*].patientId", everyItem(nullValue())))
                .andExpect(jsonPath("$.doctor.user.document").isEmpty())
                .andExpect(jsonPath("$.doctor.user.address").isEmpty())
                .andExpect(jsonPath("$.doctor.user.birthDate").isEmpty())
                .andExpect(jsonPath("$.doctor.user.phone").isEmpty())
                .andExpect(jsonPath("$.doctor.user.email").isEmpty())
                .andReturn().getResponse().getContentAsString();

        assertThat(response).doesNotContain(appointmentPatient, "Private reason", "SURGERY");
    }

    static Stream<Arguments> callersAndDoctorsOfOthers() {
        return Stream.of(
                arguments("PATIENT", "{otherDoctor}", "Maria"),
                arguments("PATIENT", "{ownDoctor}", "Juan"),
                arguments("DOCTOR", "{otherDoctor}", "Maria"));
    }

    @Test
    void doctorList_hidesTheAppointmentsOfOthers_exceptForAnAdmin() throws Exception {
        String forPatient = contentOf(call("PATIENT", "GET", "/doctors/getAllDoctors", ""));
        String forDoctor = contentOf(call("DOCTOR", "GET", "/doctors/getAllDoctors", ""));
        String forAdmin = contentOf(call("ADMIN", "GET", "/doctors/getAllDoctors", ""));

        assertThat(forPatient).contains("NINE_AM").doesNotContain("Maria Lopez", "Juan Perez", "Private reason", "@doctor.com");
        assertThat(forDoctor).contains("Juan Perez", "doctor1@doctor.com").doesNotContain("Maria Lopez", "doctor2@doctor.com");
        assertThat(forAdmin).contains("Juan Perez", "Maria Lopez", "Private reason", "doctor2@doctor.com");
    }

    @Test
    void doctor_seesTheirOwnDataInFull() throws Exception {
        call("DOCTOR", "GET", "/doctors/getDoctorById/{ownDoctor}", "")
                .andExpect(jsonPath("$.doctor.user.document.documentNumber").isNotEmpty())
                .andExpect(jsonPath("$.doctor.appointments[0].fullnamePatient").value("Juan Perez"));
    }

    @Test
    void rolesWithoutScreens_haveNoAccess() throws Exception {
        User user = user(CALLERS.get("PATIENT"));
        user.setRole(roleRepository.findByName("LABORATORY").orElseThrow());
        userRepository.saveAndFlush(user);

        call("PATIENT", "GET", "/medications/getAllMedications", "").andExpect(status().isForbidden());
        call("PATIENT", "GET", "/users/getUserById/" + user.getId(), "").andExpect(status().isForbidden());
    }

    /** A new endpoint must say who may call it: add its rule, and its row above. */
    @Test
    void everyEndpoint_declaresWhoMayCallIt() {
        Set<String> publicControllers = Set.of("LoginController", "HealthCheckController");

        List<String> withoutRule = handlerMapping.getHandlerMethods().values().stream()
                .filter(handler -> handler.getBeanType().getPackageName().startsWith("io.justina"))
                .filter(handler -> !publicControllers.contains(handler.getBeanType().getSimpleName()))
                .filter(handler -> !hasRule(handler))
                .map(HandlerMethod::toString)
                .toList();

        assertThat(withoutRule).isEmpty();
    }

    private static boolean hasRule(HandlerMethod handler) {
        return handler.hasMethodAnnotation(PreAuthorize.class) || handler.getBeanType().isAnnotationPresent(PreAuthorize.class);
    }

    private ResultActions call(String caller, String method, String path, String body) throws Exception {
        MockHttpServletRequestBuilder request = request(HttpMethod.valueOf(method), API + withIds(path))
                .contentType(MediaType.APPLICATION_JSON)
                .content(withIds(body));
        return mockMvc.perform(caller.equals(NOBODY) ? request : as(caller, request));
    }

    private <T extends AbstractMockHttpServletRequestBuilder<?>> T as(String caller, T request) {
        request.header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtService.getToken(user(CALLERS.get(caller))));
        return request;
    }

    private String withIds(String text) {
        text = text.replace("{nextFriday}", LocalDate.now(clock).with(TemporalAdjusters.next(DayOfWeek.FRIDAY)).toString());
        for (Map.Entry<String, Long> id : ids.entrySet()) {
            text = text.replace("{" + id.getKey() + "}", id.getValue().toString());
        }
        return text;
    }

    private static String contentOf(ResultActions result) throws Exception {
        return result.andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
    }

    private static AbstractMockHttpServletRequestBuilder<?> studyTo(String path) {
        return multipart(path).file("file", "%PDF-1.7".getBytes())
                .param("name", "New").param("date", "2026-01-01").param("type", "OTHER");
    }

    private Long createFile(Patient patient) {
        PatientFile file = PatientFile.builder().patient(patient).name("New").date(LocalDate.of(2026, 1, 1))
                .type(StudyType.OTHER).fileType(FileType.PDF).content("%PDF-1.7".getBytes()).build();
        entityManager.persist(file);
        return file.getId();
    }

    private Long createAppointment(Doctor doctor, Patient patient) {
        Appointment appointment = Appointment.builder()
                .doctor(doctor).patient(patient).appointmentDate(APPOINTMENT_DATE).appointmentHour(AvailableHours.NINE_AM)
                .typeOfAppointment(TypeOfAppointment.SURGERY).appointmentDescription("Private reason")
                .status(AppointmentStatus.SCHEDULED).build();
        entityManager.persist(appointment);
        return appointment.getId();
    }

    private Treatment treatmentOf(Patient patient) {
        return entityManager.createQuery("SELECT t FROM Treatment t WHERE t.patient = :patient ORDER BY t.id", Treatment.class)
                .setParameter("patient", patient).setMaxResults(1).getSingleResult();
    }

    private User user(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }
}

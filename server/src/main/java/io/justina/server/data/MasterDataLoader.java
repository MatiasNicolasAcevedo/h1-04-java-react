package io.justina.server.data;

import io.justina.server.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Loads the example data the first time, in the order each part needs. All or nothing: a start that fails halfway
 * leaves the database empty, and the next one tries again. With data in the database, it changes nothing.
 */
@Component
public class MasterDataLoader implements CommandLineRunner {

    @Autowired
    private DataLoaderRole dataLoaderRole;

    @Autowired
    private DataLoaderInstitution dataLoaderInstitution;

    @Autowired
    private DataLoaderLaboratory dataLoaderLaboratory;

    @Autowired
    private DataLoaderMedication dataLoaderMedication;

    @Autowired
    private DataLoaderMedicalPrescription dataLoaderMedicalPrescription;

    @Autowired
    private DataLoaderTreatment dataLoaderTreatment;

    @Autowired
    private DataLoaderFinancier dataLoaderFinancier;

    @Autowired
    private DataLoaderAdmin dataLoaderAdmin;

    @Autowired
    private DataLoaderDoctor dataLoaderDoctor;

    @Autowired
    private DataLoaderPatient dataLoaderPatient;

    @Autowired
    private DataLoaderAppointment dataLoaderAppointment;

    @Autowired
    private UserRepository userRepository;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            return;
        }
        dataLoaderRole.run();
        dataLoaderInstitution.run();
        dataLoaderFinancier.run();
        dataLoaderLaboratory.run();
        dataLoaderMedication.run();
        dataLoaderMedicalPrescription.run();
        dataLoaderTreatment.run();
        dataLoaderPatient.run();
        dataLoaderAdmin.run();
        dataLoaderDoctor.run();
        dataLoaderAppointment.run();
    }

}

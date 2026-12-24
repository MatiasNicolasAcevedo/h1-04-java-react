import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Landing from "../Components/Landing/Landing.jsx";
import PrivateRoute from "./PrivateRoute.jsx";
import Spinner from "../helpers/atoms/Spinner.jsx";

// Each page is downloaded when it is opened, so the landing does not carry the whole app
const DoctorLayout = lazy(() => import("../Components/Layout/DoctorLayout.jsx"));
const PatientLayout = lazy(() => import("../Components/Layout/PatientLayout.jsx"));
const Login = lazy(() => import("../Components/Login/Login.jsx"));
const AdminLayout = lazy(() => import("../Components/Layout/AdminLayout.jsx"));
const AdminAppointments = lazy(() => import("../Components/Admin/Appointments.jsx"));
const AdminPatients = lazy(() => import("../Components/Admin/Patients.jsx"));
const AdminDoctors = lazy(() => import("../Components/Admin/Doctors.jsx"));
const CrossTransplant = lazy(() => import("../Components/Admin/CrossTransplant.jsx"));
const AdminSettings = lazy(() => import("../Components/Admin/AdminSettings.jsx"));
const Error404 = lazy(() => import("../Components/Error404/Error404.jsx"));
const HomePatient = lazy(() => import("../Components/Patient/HomePatient/HomePaciente.jsx"));
const Patients = lazy(() => import("../Components/Doctor/Patients/Patients.jsx"));
const Turn = lazy(() => import("../Components/Patient/Turn/Turn.jsx"));
const Treatments = lazy(() => import("../Components/Patient/Treatments/Treatments.jsx"));
const MyMedication = lazy(() => import("../Components/Patient/Treatment/MyMedication"));
const MyStudies = lazy(() => import("../Components/Patient/Treatment/MyStudies"));
const MyTreatments = lazy(() => import("../Components/Patient/Treatment/MyTreatments"));
const Nutrition = lazy(() => import("../Components/Patient/Treatment/Nutrition"));
const PhysicalActivity = lazy(() => import("../Components/Patient/Treatment/PhysicalActivity"));
const NewTurn = lazy(() => import("../Components/Patient/Turn/NewTurn/NewTurn.jsx"));
const TurnCalendar = lazy(() => import("../Components/Patient/Turn/TurnCalendar/TurnCalendar.jsx"));
const ProfileConfiguration = lazy(() => import("../Components/Patient/ProfileConfiguration/ProfileConfiguration.jsx"));
const Consultation = lazy(() => import("../Components/Doctor/Consultation/Consultation.jsx"));
const PreviousConsultation = lazy(() => import("../Components/Doctor/PreviousConsultation/PreviousConsultation.jsx"));
const Calendar = lazy(() => import("../Components/Doctor/Calendar/Calendar.jsx"));
const Recipe = lazy(() => import("../Components/Doctor/Recipe/Recipe.jsx"));
const QueryCompletion = lazy(() => import("../Components/Doctor/QueryCompletion/QueryCompletion.jsx"));
const PatientRecords = lazy(() => import("../Components/Doctor/PatientRecords/PatientRecords.jsx"));
const MedicalHistory = lazy(() => import("../Components/Doctor/PatientRecord/MedicalHistory/MedicalHistory.jsx"));
const TreatmentFollowUp = lazy(() => import("../Components/Doctor/PatientRecord/TreatmentFollowUp/TreatmentFollowUp.jsx"));
const PatientStudy = lazy(() => import("../Components/Doctor/PatientRecord/PatientStudy/PatientStudy.jsx"));
const PatientMedication = lazy(() => import("../Components/Doctor/PatientRecord/PatientMedication/PatientMedication.jsx"));
const DoctorConfiguration = lazy(() => import("../Components/Doctor/DoctorConfiguration/DoctorConfiguration.jsx"));
const PatientList = lazy(() => import("../Components/Doctor/PatientList/PatientList.jsx"));
const Download = lazy(() => import("../Components/Download/Download.jsx"));
const TransplantHome = lazy(() => import("../Components/Doctor/Transplant/TransplantHome.jsx"));
const TransplantProfile = lazy(() => import("../Components/Doctor/Transplant/TransplantProfile.jsx"));
const TransplantMedicalData = lazy(() => import("../Components/Doctor/Transplant/TransplantMedicalData.jsx"));
const TransplantSearch = lazy(() => import("../Components/Doctor/Transplant/TransplantSearch.jsx"));
const RecipeRegister = lazy(() => import("../Components/Doctor/Recipe/RecipeRegister.jsx"));

const Router = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<Spinner />}>
        <Routes>
          {/* Landing */}
          <Route exact path='/' element={<Landing />} />
          {/* Login */}
          <Route exact path='/login' element={<Login />} />
          {/* Download */}
          <Route exact path='/download' element={<Download />} />
          {/* Admin */}
          <Route
            exact
            path='/admin'
            element={
              <PrivateRoute role='ADMIN'>
                <AdminLayout>
                  <AdminAppointments />
                </AdminLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/adminPatients'
            element={
              <PrivateRoute role='ADMIN'>
                <AdminLayout>
                  <AdminPatients />
                </AdminLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/adminDoctors'
            element={
              <PrivateRoute role='ADMIN'>
                <AdminLayout>
                  <AdminDoctors />
                </AdminLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/adminTransplant'
            element={
              <PrivateRoute role='ADMIN'>
                <AdminLayout>
                  <CrossTransplant />
                </AdminLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/adminSettings'
            element={
              <PrivateRoute role='ADMIN'>
                <AdminLayout>
                  <AdminSettings />
                </AdminLayout>
              </PrivateRoute>
            }
          />

          {/* Patient */}
          <Route
            exact
            path='/patient'
            element={
              <PrivateRoute role='PATIENT'>
                <PatientLayout>
                  <HomePatient />
                </PatientLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/turn-calendar'
            element={
              <PrivateRoute role='PATIENT'>
                <PatientLayout>
                  <TurnCalendar />
                </PatientLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/new-turn'
            element={
              <PrivateRoute role='PATIENT'>
                <PatientLayout>
                  <NewTurn />
                </PatientLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/view-turn'
            element={
              <PrivateRoute role='PATIENT'>
                <PatientLayout>
                  <Turn />
                </PatientLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/treatments'
            element={
              <PrivateRoute role='PATIENT'>
                <PatientLayout>
                  <Treatments />
                </PatientLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/treatment-treatment'
            element={
              <PrivateRoute role='PATIENT'>
                <PatientLayout>
                  <MyTreatments />
                </PatientLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/treatment-studies'
            element={
              <PrivateRoute role='PATIENT'>
                <PatientLayout>
                  <MyStudies />
                </PatientLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/treatment-medication'
            element={
              <PrivateRoute role='PATIENT'>
                <PatientLayout>
                  <MyMedication />
                </PatientLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/treatment-physical-activity'
            element={
              <PrivateRoute role='PATIENT'>
                <PatientLayout>
                  <PhysicalActivity />
                </PatientLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/treatment-nutrition'
            element={
              <PrivateRoute role='PATIENT'>
                <PatientLayout>
                  <Nutrition />
                </PatientLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/profile-configuration'
            element={
              <PrivateRoute role='PATIENT'>
                <PatientLayout>
                  <ProfileConfiguration />
                </PatientLayout>
              </PrivateRoute>
            }
          />

          {/* Doctor */}
          <Route
            exact
            path='/doctorPatient'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <Patients />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/doctorConfiguration'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <DoctorConfiguration />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/transplantHome'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <TransplantHome />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/transplantProfile/:id'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <TransplantProfile />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/transplantMedicalData/:id'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <TransplantMedicalData />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/transplantSearch/:id'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <TransplantSearch />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/previous-consultation'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <PreviousConsultation />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/consultation'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <Consultation />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/query-completion'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <QueryCompletion />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/doctorCalendar'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <Calendar />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/doctorRecipe'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <Recipe />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/doctorRecipeRegister'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <RecipeRegister />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/patientLists'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <PatientList />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/patientRecord'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <PatientRecords />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/medicalHistory'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <MedicalHistory />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/treatmentFollowUp'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <TreatmentFollowUp />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/patientStudy'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <PatientStudy />
                </DoctorLayout>
              </PrivateRoute>
            }
          />
          <Route
            exact
            path='/patientMedication'
            element={
              <PrivateRoute role='DOCTOR'>
                <DoctorLayout>
                  <PatientMedication />
                </DoctorLayout>
              </PrivateRoute>
            }
          />

          <Route path='*' element={<Error404 />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default Router;

import { BrowserRouter, Route, Routes } from "react-router-dom";
import DoctorLayout from "../Components/Layout/DoctorLayout.jsx";
import PatientLayout from "../Components/Layout/PatientLayout.jsx";
import Login from "../Components/Login/Login.jsx";
import AdminLayout from "../Components/Layout/AdminLayout.jsx";
import AdminAppointments from "../Components/Admin/Appointments.jsx";
import AdminPatients from "../Components/Admin/Patients.jsx";
import AdminDoctors from "../Components/Admin/Doctors.jsx";
import CrossTransplant from "../Components/Admin/CrossTransplant.jsx";
import AdminSettings from "../Components/Admin/AdminSettings.jsx";
import Error404 from "../Components/Error404/Error404.jsx";
import HomePatient from "../Components/Patient/HomePatient/HomePaciente.jsx";
import Patients from "../Components/Doctor/Patients/Patients.jsx";
import Turn from "../Components/Patient/Turn/Turn.jsx";
import Treatments from "../Components/Patient/Treatments/Treatments.jsx";
import MyHistory from "../Components/Patient/Treatment/MyHistory";
import MyMedication from "../Components/Patient/Treatment/MyMedication";
import MyStudies from "../Components/Patient/Treatment/MyStudies";
import MyTreatments from "../Components/Patient/Treatment/MyTreatments";
import Nutrition from "../Components/Patient/Treatment/Nutrition";
import PhysicalActivity from "../Components/Patient/Treatment/PhysicalActivity";
import NewTurn from "../Components/Patient/Turn/NewTurn/NewTurn.jsx";
import TurnCalendar from "../Components/Patient/Turn/TurnCalendar/TurnCalendar.jsx";
import ProfileConfiguration from "../Components/Patient/ProfileConfiguration/ProfileConfiguration.jsx";
import Consultation from "../Components/Doctor/Consultation/Consultation.jsx";
import PreviousConsultation from "../Components/Doctor/PreviousConsultation/PreviousConsultation.jsx";
import Calendar from "../Components/Doctor/Calendar/Calendar.jsx";
import Recipe from "../Components/Doctor/Recipe/Recipe.jsx";
import QueryCompletion from "../Components/Doctor/QueryCompletion/QueryCompletion.jsx";
import Landing from "../Components/Landing/Landing.jsx";
import PatientRecords from "../Components/Doctor/PatientRecords/PatientRecords.jsx";
import MedicalHistory from "../Components/Doctor/PatientRecord/MedicalHistory/MedicalHistory.jsx";
import TreatmentFollowUp from "../Components/Doctor/PatientRecord/TreatmentFollowUp/TreatmentFollowUp.jsx";
import PatientStudy from "../Components/Doctor/PatientRecord/PatientStudy/PatientStudy.jsx";
import PatientMedication from "../Components/Doctor/PatientRecord/PatientMedication/PatientMedication.jsx";
import PrivateRoute from "./PrivateRoute.jsx";
import DoctorConfiguration from "../Components/Doctor/DoctorConfiguration/DoctorConfiguration.jsx";
import PatientList from "../Components/Doctor/PatientList/PatientList.jsx";
import Download from "../Components/Download/Download.jsx";
import TransplantHome from "../Components/Doctor/Transplant/TransplantHome.jsx";
import TransplantProfile from "../Components/Doctor/Transplant/TransplantProfile.jsx";
import TransplantMedicalData from "../Components/Doctor/Transplant/TransplantMedicalData.jsx";
import TransplantSearch from "../Components/Doctor/Transplant/TransplantSearch.jsx";
import RecipeRegister from "../Components/Doctor/Recipe/RecipeRegister.jsx";

const Router = () => {
  return (
    <BrowserRouter>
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
          path='/treatment-history'
          element={
            <PrivateRoute role='PATIENT'>
              <PatientLayout>
                <MyHistory />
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
    </BrowserRouter>
  );
};

export default Router;

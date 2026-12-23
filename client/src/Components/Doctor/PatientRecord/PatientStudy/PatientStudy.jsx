import { getPatientFiles } from "../../../../services/patientServices";
import { downloadFile, fileType } from "../../../../utils/files";
import PatientRecordPage from "../PatientRecordPage";
import RecordCard from "../RecordCard";

const PatientStudy = () => (
  <PatientRecordPage title='Estudios' load={getPatientFiles}>
    {(files) =>
      files.length > 0 ? (
        <>
          {files.map((file, index) => (
            <RecordCard key={index} title={`Archivo ${index + 1}`}>
              <p>{fileType(file).label}</p>
              <button
                onClick={() => downloadFile(file, `archivo-${index + 1}`)}
                aria-label={`Descargar archivo ${index + 1}`}
                className='text-blueColor font-bold mt-2'
              >
                Descargar
              </button>
            </RecordCard>
          ))}
          <p className='text-sm text-[#5A5555]'>Los archivos se guardan sin nombre, fecha ni tipo de estudio.</p>
        </>
      ) : (
        <p>La ficha de este paciente no tiene estudios cargados.</p>
      )
    }
  </PatientRecordPage>
);

export default PatientStudy;

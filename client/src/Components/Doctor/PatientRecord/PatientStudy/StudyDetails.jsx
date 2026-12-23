import { formatDate } from "../../../../utils/dates";
import { FILE_TYPES } from "../../../../utils/files";
import { studyShape, studyTypes } from "../../../../utils/studies";

const StudyDetails = ({ study: { date, type, fileType } }) => (
  <>
    <p>{studyTypes[type]}</p>
    <p>
      {formatDate(date)} · {FILE_TYPES[fileType].label}
    </p>
  </>
);

StudyDetails.propTypes = {
  study: studyShape.isRequired,
};

export default StudyDetails;

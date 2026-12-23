// src/assets/imageMapping.js
import img1 from "./patients/1.png";
import img2 from "./patients/2.png";
import img3 from "./patients/3.png";
import img4 from "./patients/4.png";
import img5 from "./patients/5.png";
import noPhoto from "./Imgs/userProfileIMG.png";

const imageMapping = {
  2: img1,
  1: img2,
  3: img3,
  4: img4,
  5: img5,
  // Agrega más mapeos según los IDs
};

// Whoever has no photo gets a neutral figure
export const getImageById = (id) => imageMapping[id] || noPhoto;

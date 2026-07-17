/**
 * MamaVR AI — Sample Patient Dataset
 * ----------------------------------
 * Shipped as a plain JS global (not fetched JSON) so it loads from
 * file:// without a server. Loaded via the "Load sample" button on the
 * data-entry form; also useful for demos and manual testing.
 *
 * The three cases are chosen to exercise each risk level and each VR
 * scenario: a healthy pregnancy, a pre-eclampsia warning pattern, and a
 * bleeding case that maps to the postpartum-haemorrhage awareness scene.
 */
window.MamaVR = window.MamaVR || {};

window.MamaVR.SamplePatients = [
  {
    label: "Healthy — routine visit (Low risk)",
    data: {
      name: "Abena K.",
      age: 26,
      gestationalAge: 24,
      systolic: 112,
      diastolic: 72,
      bleeding: "none",
      headache: "none",
      blurredVision: false,
      fetalMovement: "normal",
      swelling: "none",
      fever: false,
      abdominalPain: "none",
      convulsions: false,
      previousComplications: false
    }
  },
  {
    label: "Pre-eclampsia warning (High risk)",
    data: {
      name: "Efua M.",
      age: 37,
      gestationalAge: 33,
      systolic: 152,
      diastolic: 98,
      bleeding: "none",
      headache: "severe",
      blurredVision: true,
      fetalMovement: "normal",
      swelling: "face_hands",
      fever: false,
      abdominalPain: "mild",
      convulsions: false,
      previousComplications: true
    }
  },
  {
    label: "Bleeding danger sign (High risk)",
    data: {
      name: "Adjoa T.",
      age: 29,
      gestationalAge: 36,
      systolic: 104,
      diastolic: 66,
      bleeding: "heavy",
      headache: "none",
      blurredVision: false,
      fetalMovement: "reduced",
      swelling: "none",
      fever: false,
      abdominalPain: "severe",
      convulsions: false,
      previousComplications: false
    }
  },
  {
    label: "Mixed warning signs (Moderate risk)",
    data: {
      name: "Akosua B.",
      age: 17,
      gestationalAge: 30,
      systolic: 126,
      diastolic: 82,
      bleeding: "none",
      headache: "mild",
      blurredVision: false,
      fetalMovement: "normal",
      swelling: "feet",
      fever: true,
      abdominalPain: "none",
      convulsions: false,
      previousComplications: false
    }
  }
];

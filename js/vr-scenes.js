/**
 * MamaVR AI — VR Scene Definitions
 * --------------------------------
 * Data-only module: each scenario describes its environment palette and
 * an ordered list of educational steps (title, on-screen text, and the
 * narration line spoken via the Web Speech API). vr.js turns these
 * definitions into an A-Frame scene, so adding a new scenario means
 * adding an entry here — no scene-building code changes required.
 */
window.MamaVR = window.MamaVR || {};

window.MamaVR.VRScenes = {
  /* ------------------- 1. Healthy pregnancy ------------------- */
  healthy: {
    title: "Healthy Pregnancy Journey",
    sky: "#87ceeb",
    skyBottom: "#dff2fb",
    ground: "#6fbf59",
    accent: "#16a34a",
    ambient: "garden",
    steps: [
      {
        title: "Welcome",
        text: "Welcome to your healthy pregnancy journey. Look around — you are safe here.",
        narration: "Welcome to your healthy pregnancy journey. This experience will guide you through keeping you and your baby well."
      },
      {
        title: "Antenatal visits",
        text: "Attend at least 8 antenatal visits. Each check-up protects you and your baby.",
        narration: "Attend all your antenatal clinic visits. The World Health Organization recommends at least eight contacts during pregnancy."
      },
      {
        title: "Good nutrition",
        text: "Eat a balanced diet: vegetables, fruits, protein, and take your iron and folate tablets daily.",
        narration: "Eat a balanced diet with vegetables, fruit and protein, and take your iron and folic acid tablets every day."
      },
      {
        title: "Feel your baby move",
        text: "From about 20 weeks you will feel your baby move every day. Tell your midwife if movements slow down.",
        narration: "From around twenty weeks, you should feel your baby move every day. If movements slow down or stop, go to the clinic the same day."
      },
      {
        title: "Know the danger signs",
        text: "Bleeding, severe headache, blurred vision, fits, fever or severe pain — go to the clinic immediately.",
        narration: "Remember the danger signs: bleeding, severe headache, blurred vision, fits, fever, or severe belly pain. If any of these happen, go to a health facility immediately.",
        cue: "warning"
      },
      {
        title: "You are ready",
        text: "Keep your clinic dates, sleep under a treated net, and prepare your birth plan. Well done!",
        narration: "Keep your clinic appointments, sleep under an insecticide treated net, and prepare your birth plan with your family. Well done — you have completed this lesson."
      }
    ]
  },

  /* ---------------- 2. Pre-eclampsia warning ------------------ */
  preeclampsia: {
    title: "Pre-eclampsia Warning Signs",
    sky: "#3b2b63",
    skyBottom: "#7a5fae",
    ground: "#4a3f66",
    accent: "#f59e0b",
    ambient: "clinic",
    steps: [
      {
        title: "Why this matters",
        text: "Your assessment showed signs linked to pre-eclampsia — high blood pressure in pregnancy.",
        narration: "Your check-up showed warning signs linked to pre-eclampsia. This is high blood pressure in pregnancy, and it can be treated when found early."
      },
      {
        title: "Severe headache",
        text: "A strong headache that does not go away is a warning sign. Do not ignore it.",
        narration: "A strong headache that does not go away with rest is a warning sign. Do not ignore it.",
        cue: "head"
      },
      {
        title: "Vision changes",
        text: "Blurred vision or flashing lights mean your blood pressure may be dangerously high.",
        narration: "Blurred vision or seeing flashing lights can mean your blood pressure is dangerously high.",
        cue: "eyes"
      },
      {
        title: "Swelling",
        text: "Sudden swelling of your face or hands is different from normal ankle swelling — get checked.",
        narration: "Sudden swelling of your face or hands is different from normal ankle swelling. Get checked the same day.",
        cue: "warning"
      },
      {
        title: "Act fast",
        text: "If these signs appear, go to the nearest health facility IMMEDIATELY. Pre-eclampsia can cause fits.",
        narration: "If these signs appear, go to the nearest health facility immediately. Untreated pre-eclampsia can lead to fits, called eclampsia, which endanger you and your baby.",
        cue: "warning"
      },
      {
        title: "You can stay safe",
        text: "Take prescribed medicines, rest on your side, and never miss a blood-pressure check.",
        narration: "Take any medicines your provider prescribes, rest lying on your side, and never miss a blood pressure check. Found early, pre-eclampsia can be managed safely."
      }
    ]
  },

  /* ------------ 3. Postpartum haemorrhage awareness ------------ */
  pph: {
    title: "Postpartum Haemorrhage Awareness",
    sky: "#4c1d24",
    skyBottom: "#93424e",
    ground: "#5c3a40",
    accent: "#ef4444",
    ambient: "clinic",
    steps: [
      {
        title: "Why this matters",
        text: "Your assessment found bleeding-related danger signs. Heavy bleeding is an emergency at any stage.",
        narration: "Your check-up found bleeding related danger signs. Heavy bleeding during pregnancy or after birth is an emergency at any stage."
      },
      {
        title: "Know what is too much",
        text: "After birth: soaking more than one pad per hour, or passing large clots, is TOO MUCH bleeding.",
        narration: "After giving birth, soaking more than one pad in an hour, or passing large blood clots, is too much bleeding. This is called postpartum haemorrhage.",
        cue: "warning"
      },
      {
        title: "Deliver at a facility",
        text: "Plan to deliver at a health facility with a skilled attendant — treatment can start within minutes.",
        narration: "Plan to deliver at a health facility with a skilled birth attendant, so treatment for bleeding can start within minutes if needed."
      },
      {
        title: "The first 24 hours",
        text: "Most dangerous bleeding happens in the first 24 hours after birth. Stay at the facility and report any gush of blood.",
        narration: "Most dangerous bleeding happens in the first twenty four hours after birth. Stay at the facility during this time and report any gush of blood at once.",
        cue: "warning"
      },
      {
        title: "Emergency plan",
        text: "Agree a transport plan and emergency contact with your family NOW, before labour begins.",
        narration: "Agree a transport plan and an emergency contact with your family now, before labour begins. Knowing who will take you to the facility saves precious time."
      },
      {
        title: "You are prepared",
        text: "Early care saves lives. Share this knowledge with your family and birth companion.",
        narration: "Early care saves lives. Share what you have learned with your family and your birth companion. You have completed this lesson."
      }
    ]
  }
};

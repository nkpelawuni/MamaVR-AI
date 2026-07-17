/**
 * MamaVR AI — Rule-based Antenatal Risk Engine
 * ---------------------------------------------
 * A transparent, explainable engine based on WHO / Ghana Health Service
 * danger-sign logic. There is NO machine learning here on purpose:
 * every alert can be traced back to a named clinical rule, and each
 * triggered rule carries a human-readable explanation.
 *
 * Exposed as a global namespace (window.MamaVR.RiskEngine) so the app
 * works from file:// without a server or module bundler.
 */
window.MamaVR = window.MamaVR || {};

window.MamaVR.RiskEngine = (function () {
  "use strict";

  /** Risk levels, ordered by severity. */
  var LEVELS = { LOW: "Low", MODERATE: "Moderate", HIGH: "High" };

  /**
   * VR scenario categories. Each rule declares which educational
   * scenario it is most relevant to, so the assessment can pick a
   * personalized VR scene.
   */
  var SCENARIOS = {
    HEALTHY: "healthy",
    PREECLAMPSIA: "preeclampsia",
    PPH: "pph"
  };

  /**
   * Clinical rules.
   *
   * Each rule:
   *  - id:          stable identifier
   *  - label:       short name shown in the UI
   *  - explanation: why this matters (shown to the provider)
   *  - weight:      contribution to the risk score (0–10)
   *  - critical:    if true, triggering this rule forces HIGH risk
   *  - scenario:    which VR scenario this sign relates to
   *  - test(d):     predicate over the patient data object
   *
   * Sources: WHO recommendations on antenatal care (2016) danger signs;
   * Ghana Health Service Safe Motherhood protocol danger-sign checklist.
   */
  var RULES = [
    // ------- Critical danger signs (any one of these => High risk) -------
    {
      id: "convulsions",
      label: "Convulsions / fits",
      explanation:
        "Convulsions in pregnancy suggest eclampsia, an obstetric emergency requiring immediate referral.",
      weight: 10,
      critical: true,
      scenario: SCENARIOS.PREECLAMPSIA,
      test: function (d) { return d.convulsions === true; }
    },
    {
      id: "heavy_bleeding",
      label: "Heavy vaginal bleeding",
      explanation:
        "Heavy bleeding may indicate placental abruption, placenta praevia or (after birth) postpartum haemorrhage — the leading cause of maternal death.",
      weight: 10,
      critical: true,
      scenario: SCENARIOS.PPH,
      test: function (d) { return d.bleeding === "heavy"; }
    },
    {
      id: "severe_hypertension",
      label: "Severely raised blood pressure (≥ 160/110)",
      explanation:
        "Systolic ≥ 160 or diastolic ≥ 110 mmHg indicates severe hypertension with high risk of eclampsia and stroke.",
      weight: 9,
      critical: true,
      scenario: SCENARIOS.PREECLAMPSIA,
      test: function (d) {
        return numOk(d.systolic) >= 160 || numOk(d.diastolic) >= 110;
      }
    },
    {
      id: "absent_fetal_movement",
      label: "No fetal movement felt",
      explanation:
        "Absence of fetal movement after quickening may indicate fetal distress or demise; urgent assessment is needed.",
      weight: 9,
      critical: true,
      scenario: SCENARIOS.HEALTHY,
      test: function (d) {
        return d.fetalMovement === "absent" && numOk(d.gestationalAge) >= 24;
      }
    },
    {
      id: "preeclampsia_triad",
      label: "Pre-eclampsia pattern (raised BP + headache/vision changes)",
      explanation:
        "Raised blood pressure combined with severe headache or blurred vision is the classic warning pattern of pre-eclampsia.",
      weight: 9,
      critical: true,
      scenario: SCENARIOS.PREECLAMPSIA,
      test: function (d) {
        var hyper = numOk(d.systolic) >= 140 || numOk(d.diastolic) >= 90;
        return hyper && (d.headache === "severe" || d.blurredVision === true);
      }
    },

    // ------------------- Warning signs (add to score) -------------------
    {
      id: "hypertension",
      label: "Raised blood pressure (≥ 140/90)",
      explanation:
        "Blood pressure of 140/90 mmHg or above needs close monitoring for pregnancy-induced hypertension.",
      weight: 5,
      critical: false,
      scenario: SCENARIOS.PREECLAMPSIA,
      test: function (d) {
        return numOk(d.systolic) >= 140 || numOk(d.diastolic) >= 90;
      }
    },
    {
      id: "severe_headache",
      label: "Severe headache",
      explanation:
        "A severe, persistent headache is a recognised danger sign that may precede pre-eclampsia.",
      weight: 4,
      critical: false,
      scenario: SCENARIOS.PREECLAMPSIA,
      test: function (d) { return d.headache === "severe"; }
    },
    {
      id: "blurred_vision",
      label: "Blurred vision",
      explanation:
        "Visual disturbances (blurring, flashing lights) are associated with severe pre-eclampsia.",
      weight: 4,
      critical: false,
      scenario: SCENARIOS.PREECLAMPSIA,
      test: function (d) { return d.blurredVision === true; }
    },
    {
      id: "face_hand_swelling",
      label: "Swelling of face or hands",
      explanation:
        "Sudden swelling of the face or hands (unlike normal ankle swelling) can signal pre-eclampsia.",
      weight: 4,
      critical: false,
      scenario: SCENARIOS.PREECLAMPSIA,
      test: function (d) { return d.swelling === "face_hands"; }
    },
    {
      id: "spotting",
      label: "Light vaginal bleeding / spotting",
      explanation:
        "Any bleeding in pregnancy should be assessed; late-pregnancy spotting may precede heavier bleeding.",
      weight: 4,
      critical: false,
      scenario: SCENARIOS.PPH,
      test: function (d) { return d.bleeding === "spotting"; }
    },
    {
      id: "reduced_fetal_movement",
      label: "Reduced fetal movement",
      explanation:
        "Noticeably fewer movements than usual after 28 weeks warrants monitoring of fetal wellbeing.",
      weight: 5,
      critical: false,
      scenario: SCENARIOS.HEALTHY,
      test: function (d) {
        return d.fetalMovement === "reduced" && numOk(d.gestationalAge) >= 28;
      }
    },
    {
      id: "fever",
      label: "Fever",
      explanation:
        "Fever may indicate malaria or infection, both of which endanger mother and baby and need treatment.",
      weight: 3,
      critical: false,
      scenario: SCENARIOS.HEALTHY,
      test: function (d) { return d.fever === true; }
    },
    {
      id: "severe_abdominal_pain",
      label: "Severe abdominal pain",
      explanation:
        "Severe or constant abdominal pain can indicate placental abruption or early labour.",
      weight: 5,
      critical: false,
      scenario: SCENARIOS.PPH,
      test: function (d) { return d.abdominalPain === "severe"; }
    },
    {
      id: "maternal_age",
      label: "Maternal age below 18 or 35 and above",
      explanation:
        "Very young and older mothers face higher rates of complications and benefit from closer follow-up.",
      weight: 2,
      critical: false,
      scenario: SCENARIOS.HEALTHY,
      test: function (d) {
        var age = numOk(d.age);
        return age > 0 && (age < 18 || age >= 35);
      }
    },
    {
      id: "post_term",
      label: "Pregnancy at or beyond 41 weeks",
      explanation:
        "Post-term pregnancy increases risk to the baby; delivery planning should be discussed.",
      weight: 3,
      critical: false,
      scenario: SCENARIOS.HEALTHY,
      test: function (d) { return numOk(d.gestationalAge) >= 41; }
    },
    {
      id: "previous_complications",
      label: "Previous pregnancy complications",
      explanation:
        "A history of complications (e.g. pre-eclampsia, haemorrhage, caesarean) raises the chance of recurrence.",
      weight: 2,
      critical: false,
      scenario: SCENARIOS.HEALTHY,
      test: function (d) { return d.previousComplications === true; }
    }
  ];

  /** Score thresholds for the non-critical pathway. */
  var HIGH_THRESHOLD = 9;
  var MODERATE_THRESHOLD = 4;

  /** Recommended actions per risk level (GHS-style referral guidance). */
  var ACTIONS = {
    High:
      "Refer immediately to the nearest hospital or district facility. Do not delay — accompany the client if possible and alert the receiving facility.",
    Moderate:
      "Schedule a follow-up visit within 48–72 hours, counsel the client on danger signs, and consider referral for further investigation.",
    Low:
      "Continue routine antenatal care. Reinforce danger-sign education and confirm the date of the next scheduled visit."
  };

  /** Coerce a value to a number, treating blank/invalid as 0. */
  function numOk(v) {
    var n = parseFloat(v);
    return isNaN(n) ? 0 : n;
  }

  /**
   * Count how many of the expected input fields were actually provided,
   * used to derive an honest confidence value: the engine is less
   * confident when the record is incomplete.
   */
  var EXPECTED_FIELDS = [
    "age", "gestationalAge", "systolic", "diastolic", "bleeding",
    "headache", "blurredVision", "fetalMovement", "swelling",
    "fever", "abdominalPain", "convulsions", "previousComplications"
  ];

  function completeness(data) {
    var filled = 0;
    EXPECTED_FIELDS.forEach(function (f) {
      var v = data[f];
      if (v !== undefined && v !== null && v !== "") filled++;
    });
    return filled / EXPECTED_FIELDS.length;
  }

  /**
   * Run the full assessment.
   *
   * @param {Object} data - patient data (see EXPECTED_FIELDS)
   * @returns {Object} result with:
   *   level        "Low" | "Moderate" | "High"
   *   score        numeric rule score
   *   confidence   0–100, driven by data completeness and rule agreement
   *   action       recommended next step
   *   triggered    [{id,label,explanation,weight,critical,scenario}]
   *   scenario     VR scenario key ("healthy" | "preeclampsia" | "pph")
   */
  function assess(data) {
    var triggered = [];
    var score = 0;
    var anyCritical = false;

    RULES.forEach(function (rule) {
      var hit = false;
      try { hit = !!rule.test(data); } catch (e) { hit = false; }
      if (hit) {
        triggered.push({
          id: rule.id,
          label: rule.label,
          explanation: rule.explanation,
          weight: rule.weight,
          critical: rule.critical,
          scenario: rule.scenario
        });
        score += rule.weight;
        if (rule.critical) anyCritical = true;
      }
    });

    var level = LEVELS.LOW;
    if (anyCritical || score >= HIGH_THRESHOLD) level = LEVELS.HIGH;
    else if (score >= MODERATE_THRESHOLD) level = LEVELS.MODERATE;

    // Confidence: start from how complete the record is, then add a
    // small bonus for each strong signal (agreement between rules).
    var base = 50 + Math.round(completeness(data) * 30); // 50–80
    var agreement = Math.min(triggered.length * 4, 15);   // up to +15
    var confidence = Math.min(base + agreement, 95);      // never claim 100%

    return {
      level: level,
      score: score,
      confidence: confidence,
      action: ACTIONS[level],
      triggered: triggered,
      scenario: pickScenario(level, triggered)
    };
  }

  /**
   * Pick the most relevant VR educational scenario:
   * the scenario category with the highest total triggered weight wins;
   * a low-risk record maps to the healthy-pregnancy scene.
   */
  function pickScenario(level, triggered) {
    if (level === LEVELS.LOW) return SCENARIOS.HEALTHY;

    var totals = {};
    triggered.forEach(function (t) {
      // "healthy"-category warning signs still teach general danger-sign
      // awareness, handled by the healthy scene's danger-sign module.
      totals[t.scenario] = (totals[t.scenario] || 0) + t.weight;
    });

    var best = SCENARIOS.HEALTHY;
    var bestWeight = -1;
    [SCENARIOS.PREECLAMPSIA, SCENARIOS.PPH, SCENARIOS.HEALTHY].forEach(function (s) {
      if ((totals[s] || 0) > bestWeight) {
        bestWeight = totals[s] || 0;
        best = s;
      }
    });
    return best;
  }

  // Public API
  return {
    assess: assess,
    rules: RULES,          // exposed so the UI can render "how it works"
    LEVELS: LEVELS,
    SCENARIOS: SCENARIOS
  };
})();

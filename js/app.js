/**
 * MamaVR AI — Application Controller
 * ----------------------------------
 * Handles screen navigation, the data-entry form, running the risk
 * engine, rendering results, saved records, and launching the VR scene.
 * All state lives in LocalStorage (see storage.js) so the app is fully
 * offline; there is deliberately no backend dependency.
 */
(function () {
  "use strict";

  var Engine = window.MamaVR.RiskEngine;
  var Storage = window.MamaVR.Storage;
  var C = window.MamaVR.Components;

  var lastRecord = null; // most recent assessment shown on the result screen

  // ------------------------- Navigation --------------------------------

  var SCREENS = ["home", "form", "result", "records", "about"];

  function show(screen) {
    SCREENS.forEach(function (s) {
      document.getElementById("screen-" + s).classList.toggle("active", s === screen);
    });
    window.scrollTo(0, 0);
    if (screen === "records") renderRecords();
    if (screen === "about") renderRules();
  }

  // Back buttons declared in the HTML use data-nav.
  document.querySelectorAll("[data-nav]").forEach(function (btn) {
    btn.addEventListener("click", function () { show(btn.dataset.nav); });
  });

  // --------------------------- Home ------------------------------------

  var home = document.getElementById("home-actions");
  home.appendChild(C.bigButton("New Assessment", "📝", function () {
    document.getElementById("patient-form").reset();
    show("form");
  }, "btn-primary"));
  home.appendChild(C.bigButton("Saved Records", "📚", function () { show("records"); }));
  home.appendChild(C.bigButton("How the AI works", "💡", function () { show("about"); }));

  // ------------------------- Data entry ---------------------------------

  var form = document.getElementById("patient-form");

  /** Read the form into the flat data object the engine expects. */
  function collectFormData() {
    var fd = new FormData(form);
    return {
      name: (fd.get("name") || "").toString().trim(),
      age: fd.get("age"),
      gestationalAge: fd.get("gestationalAge"),
      systolic: fd.get("systolic"),
      diastolic: fd.get("diastolic"),
      bleeding: fd.get("bleeding"),
      headache: fd.get("headache"),
      fetalMovement: fd.get("fetalMovement"),
      swelling: fd.get("swelling"),
      abdominalPain: fd.get("abdominalPain"),
      blurredVision: fd.get("blurredVision") === "on",
      fever: fd.get("fever") === "on",
      convulsions: fd.get("convulsions") === "on",
      previousComplications: fd.get("previousComplications") === "on"
    };
  }

  /** Fill the form from a sample-patient data object. */
  function fillForm(d) {
    form.reset();
    form.elements.name.value = d.name || "";
    form.elements.age.value = d.age;
    form.elements.gestationalAge.value = d.gestationalAge;
    form.elements.systolic.value = d.systolic;
    form.elements.diastolic.value = d.diastolic;
    form.elements.bleeding.value = d.bleeding;
    form.elements.headache.value = d.headache;
    form.elements.fetalMovement.value = d.fetalMovement;
    form.elements.swelling.value = d.swelling;
    form.elements.abdominalPain.value = d.abdominalPain;
    form.elements.blurredVision.checked = !!d.blurredVision;
    form.elements.fever.checked = !!d.fever;
    form.elements.convulsions.checked = !!d.convulsions;
    form.elements.previousComplications.checked = !!d.previousComplications;
  }

  // Cycle through the bundled sample patients on each tap.
  var sampleIndex = 0;
  document.getElementById("btn-load-sample").addEventListener("click", function () {
    var samples = window.MamaVR.SamplePatients;
    var s = samples[sampleIndex % samples.length];
    sampleIndex++;
    fillForm(s.data);
    this.querySelector(".btn-label").textContent = "Loaded: " + s.label;
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var data = collectFormData();
    var assessment = Engine.assess(data);
    lastRecord = Storage.saveRecord(data, assessment);
    renderResult(lastRecord);
    show("result");
  });

  // ------------------------- Result screen ------------------------------

  var SCENARIO_NAMES = {
    healthy: "Healthy Pregnancy Journey",
    preeclampsia: "Pre-eclampsia Warning Signs",
    pph: "Postpartum Haemorrhage Awareness"
  };

  function renderResult(record) {
    var a = record.assessment;
    var body = document.getElementById("result-body");
    body.innerHTML = "";

    // Who + when
    var who = C.el("p", "result-who",
      (record.patient.name || "Unnamed client") + " · " +
      record.patient.gestationalAge + " weeks");
    body.appendChild(who);

    // Level + confidence
    var levelWrap = C.el("div", "result-level level-" + a.level.toLowerCase());
    levelWrap.appendChild(C.riskBadge(a.level));
    levelWrap.appendChild(C.confidenceMeter(a.confidence));
    body.appendChild(levelWrap);

    // Recommended action
    var actionCard = C.el("div", "action-card");
    actionCard.appendChild(C.el("h3", "", "Recommended action"));
    actionCard.appendChild(C.el("p", "", a.action));
    body.appendChild(actionCard);

    // Why — the explainability section
    var why = C.el("div", "why-section");
    why.appendChild(C.el("h3", "", a.triggered.length
      ? "Why this alert was generated (" + a.triggered.length + " sign" + (a.triggered.length > 1 ? "s" : "") + ", score " + a.score + ")"
      : "No danger signs detected"));
    if (a.triggered.length) {
      a.triggered.forEach(function (rule) { why.appendChild(C.ruleCard(rule)); });
    } else {
      why.appendChild(C.el("p", "rule-explanation",
        "None of the WHO / GHS danger-sign rules were triggered by this record. Continue routine antenatal care."));
    }
    body.appendChild(why);

    // VR launch — personalized to the identified risk
    var vrCard = C.el("div", "vr-card");
    vrCard.appendChild(C.el("h3", "", "🥽 VR Education"));
    vrCard.appendChild(C.el("p", "",
      "Recommended scene: " + SCENARIO_NAMES[a.scenario] +
      ". Place the phone in a Google Cardboard viewer after the scene loads."));
    vrCard.appendChild(C.bigButton("Start VR Experience", "🥽", function () {
      launchVR(record);
    }, "btn-primary"));
    body.appendChild(vrCard);

    // Done
    body.appendChild(C.bigButton("Back to Home", "🏠", function () { show("home"); }, "btn-ghost"));
  }

  /** Hand context to vr.html via LocalStorage + query param, then open it. */
  function launchVR(record) {
    Storage.setVRContext({
      scenario: record.assessment.scenario,
      level: record.assessment.level,
      patientName: record.patient.name || "",
      recordId: record.id
    });
    window.location.href = "vr.html?scenario=" + encodeURIComponent(record.assessment.scenario);
  }

  // ------------------------- Records screen -----------------------------

  function renderRecords() {
    var list = document.getElementById("records-list");
    list.innerHTML = "";
    var records = Storage.getRecords();
    if (!records.length) {
      list.appendChild(C.el("p", "empty-note", "No saved assessments yet. Run a new assessment to get started."));
      return;
    }
    records.forEach(function (record) {
      list.appendChild(C.recordRow(record,
        function open(r) { lastRecord = r; renderResult(r); show("result"); },
        function remove(r) {
          Storage.deleteRecord(r.id);
          renderRecords();
        }));
    });
  }

  document.getElementById("btn-clear-records").addEventListener("click", function () {
    if (confirm("Delete ALL saved assessments? This cannot be undone.")) {
      Storage.clearAll();
      renderRecords();
    }
  });

  // ------------------------- About screen -------------------------------

  var rulesRendered = false;
  function renderRules() {
    if (rulesRendered) return;
    rulesRendered = true;
    var list = document.getElementById("rules-list");
    Engine.rules.forEach(function (rule) {
      list.appendChild(C.ruleCard(rule));
    });
  }

  // If the VR page sent us back with ?return=summary, reopen the record.
  (function handleReturnFromVR() {
    var params = new URLSearchParams(window.location.search);
    if (params.get("return") === "summary") {
      var ctx = Storage.getVRContext();
      var record = ctx && Storage.getRecord(ctx.recordId);
      if (record) {
        lastRecord = record;
        renderResult(record);
        show("result");
      }
      // Clean the URL so a refresh lands on home (may be blocked on
      // some file:// setups — safe to ignore).
      try { history.replaceState(null, "", window.location.pathname); } catch (e) {}
    }
  })();
})();

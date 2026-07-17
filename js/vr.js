/**
 * MamaVR AI — VR Scene Builder
 * ----------------------------
 * Turns a scenario definition from vr-scenes.js into a live A-Frame
 * scene: a 360° gradient sky, a simple stylised environment, a floating
 * lesson panel, and gaze-activated (Cardboard-friendly) Next / Repeat /
 * Exit buttons. Narration uses the Web Speech API when available and
 * always mirrors the same text on the panel, so audio is optional.
 */
(function () {
  "use strict";

  var Storage = window.MamaVR.Storage;
  var SCENES = window.MamaVR.VRScenes;

  // ---------- Resolve which scenario to show ----------
  var params = new URLSearchParams(window.location.search);
  var ctx = Storage.getVRContext() || {};
  var scenarioKey = params.get("scenario") || ctx.scenario || "healthy";
  var scenario = SCENES[scenarioKey] || SCENES.healthy;
  var stepIndex = 0;

  var sceneEl = document.querySelector("a-scene");
  var world = document.getElementById("world");

  // =====================================================================
  // Environment
  // =====================================================================

  // A-Frame's default text font lives on a CDN; we vendor it so text
  // renders with no internet connection (see vendor/fonts/).
  var FONT = "vendor/fonts/Roboto-msdf.json";

  function make(tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    // Same Roboto MSDF font A-Frame uses by default, served locally.
    if (tag === "a-text") el.setAttribute("font", FONT);
    return el;
  }

  function buildEnvironment() {
    // 360° gradient sky: large flat-shaded sphere + tinted lower band.
    // Backdrop geometry surrounds the camera, so it must not write to the
    // depth buffer (depthWrite: false) or it can occlude nearby objects.
    world.appendChild(make("a-sky", { color: scenario.sky }));
    world.appendChild(make("a-entity", {
      geometry: "primitive: cylinder; radius: 60; height: 24; openEnded: true",
      material: "color: " + scenario.skyBottom + "; side: back; shader: flat; opacity: 0.85; depthWrite: false",
      position: "0 6 0"
    }));

    // Ground disc (backdrop — same depthWrite rule as above).
    world.appendChild(make("a-circle", {
      color: scenario.ground, radius: 60, rotation: "-90 0 0", position: "0 0 0",
      material: "shader: flat; depthWrite: false"
    }));

    // Lighting.
    world.appendChild(make("a-entity", { light: "type: ambient; intensity: 0.9" }));
    world.appendChild(make("a-entity", {
      light: "type: directional; intensity: 0.5", position: "1 4 2"
    }));

    if (scenario.ambient === "garden") buildGarden();
    else buildClinic();
  }

  /** Low-poly trees + sun ring for the healthy scene. */
  function buildGarden() {
    for (var i = 0; i < 8; i++) {
      var angle = (i / 8) * Math.PI * 2;
      var x = Math.cos(angle) * 14, z = Math.sin(angle) * 14;
      var tree = make("a-entity", { position: x + " 0 " + z });
      tree.appendChild(make("a-cylinder", { color: "#8b5a2b", radius: 0.25, height: 2, position: "0 1 0" }));
      tree.appendChild(make("a-sphere", { color: "#2f9e44", radius: 1.4, position: "0 2.8 0" }));
      world.appendChild(tree);
    }
    world.appendChild(make("a-torus", {
      color: "#ffd43b", radius: 1.6, "radius-tubular": 0.06,
      position: "8 10 -18", rotation: "0 0 0",
      animation: "property: rotation; to: 0 0 360; loop: true; dur: 20000; easing: linear"
    }));
  }

  /** Simple clinic room feel: pillars + cross sign for the warning scenes. */
  function buildClinic() {
    var positions = [[-8, -10], [8, -10], [-8, 10], [8, 10]];
    positions.forEach(function (p) {
      world.appendChild(make("a-box", {
        color: "#e9ecef", width: 1, depth: 1, height: 5,
        position: p[0] + " 2.5 " + p[1]
      }));
    });
    // Health-facility cross floating opposite the panel.
    var cross = make("a-entity", { position: "0 4 10", rotation: "0 180 0" });
    cross.appendChild(make("a-box", { color: "#ffffff", width: 2.4, height: 0.8, depth: 0.2 }));
    cross.appendChild(make("a-box", { color: "#ffffff", width: 0.8, height: 2.4, depth: 0.2 }));
    world.appendChild(cross);
  }

  /**
   * Visual cue shown next to the panel for steps that carry one:
   * a pulsing sphere (generic warning), a head or an eye marker.
   */
  var cueEl = null;
  function showCue(kind) {
    if (cueEl) { cueEl.parentNode.removeChild(cueEl); cueEl = null; }
    if (!kind) return;
    cueEl = make("a-entity", { position: "2.6 1.9 -4" });
    var color = scenario.accent;
    if (kind === "eyes") {
      cueEl.appendChild(make("a-sphere", { color: "#ffffff", radius: 0.35, position: "-0.25 0 0" }));
      cueEl.appendChild(make("a-sphere", { color: "#ffffff", radius: 0.35, position: "0.45 0 0" }));
      cueEl.appendChild(make("a-sphere", { color: "#1f2430", radius: 0.15, position: "-0.25 0 0.28" }));
      cueEl.appendChild(make("a-sphere", { color: "#1f2430", radius: 0.15, position: "0.45 0 0.28" }));
    } else if (kind === "head") {
      cueEl.appendChild(make("a-sphere", { color: "#f4c095", radius: 0.45 }));
      cueEl.appendChild(make("a-torus", {
        color: color, radius: 0.62, "radius-tubular": 0.04,
        animation: "property: scale; from: 1 1 1; to: 1.25 1.25 1.25; dir: alternate; loop: true; dur: 700"
      }));
    } else { // generic pulsing warning orb
      cueEl.appendChild(make("a-sphere", {
        color: color, radius: 0.4,
        animation: "property: scale; from: 1 1 1; to: 1.5 1.5 1.5; dir: alternate; loop: true; dur: 600"
      }));
    }
    world.appendChild(cueEl);
  }

  // =====================================================================
  // Lesson panel + gaze buttons
  // =====================================================================

  var panelTitle, panelText, panelProgress, nextLabel;

  function buildPanel() {
    var panel = make("a-entity", { position: "0 1.9 -4" });

    panel.appendChild(make("a-plane", {
      width: 3.6, height: 2.2, color: "#141824", opacity: 0.92,
      material: "shader: flat", "side": "double"
    }));

    var header = make("a-text", {
      value: scenario.title, align: "center", color: scenario.accent,
      width: 3.2, position: "0 0.85 0.01", "wrap-count": 30
    });
    panel.appendChild(header);

    panelTitle = make("a-text", {
      value: "", align: "center", color: "#ffffff",
      width: 3.4, position: "0 0.52 0.01", "wrap-count": 26
    });
    panel.appendChild(panelTitle);

    panelText = make("a-text", {
      value: "", align: "center", color: "#e6e9f2",
      width: 3.0, position: "0 -0.05 0.01", "wrap-count": 34
    });
    panel.appendChild(panelText);

    panelProgress = make("a-text", {
      value: "", align: "center", color: "#9aa3b5",
      width: 2.4, position: "0 -0.9 0.01"
    });
    panel.appendChild(panelProgress);

    world.appendChild(panel);

    // Gaze buttons row, below the panel. The cursor (in vr.html) uses
    // fuse mode so Cardboard users activate them by looking for 1.2s.
    world.appendChild(gazeButton("btn-repeat", "Repeat", "-1.35 0.55 -3.6", "#3b4252", onRepeat));
    nextLabel = gazeButton("btn-next", "Next >", "0 0.55 -3.6", scenario.accent, onNext);
    world.appendChild(nextLabel);
    world.appendChild(gazeButton("btn-exit", "Exit", "1.35 0.55 -3.6", "#6b7280", onExit));
  }

  /** A clickable (gaze-fusable) rounded button plane with a label. */
  function gazeButton(id, label, position, color, handler) {
    var btn = make("a-entity", { id: id, position: position, class: "clickable" });
    var bg = make("a-plane", {
      width: 1.15, height: 0.45, color: color, material: "shader: flat", class: "clickable"
    });
    btn.appendChild(bg);
    btn.appendChild(make("a-text", {
      value: label, align: "center", color: "#ffffff", width: 2.2, position: "0 0 0.01"
    }));
    // Hover feedback for the gaze cursor.
    bg.addEventListener("mouseenter", function () { btn.setAttribute("scale", "1.12 1.12 1"); });
    bg.addEventListener("mouseleave", function () { btn.setAttribute("scale", "1 1 1"); });
    bg.addEventListener("click", handler);
    return btn;
  }

  // =====================================================================
  // Narration (Web Speech API — optional, text always mirrors it)
  // =====================================================================

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.rate = 0.95;
      u.lang = "en-GB";
      window.speechSynthesis.speak(u);
    } catch (e) { /* narration is best-effort */ }
  }

  // =====================================================================
  // Step flow
  // =====================================================================

  function renderStep() {
    var step = scenario.steps[stepIndex];
    panelTitle.setAttribute("value", step.title);
    panelText.setAttribute("value", step.text);
    panelProgress.setAttribute("value", "Step " + (stepIndex + 1) + " of " + scenario.steps.length);
    var last = stepIndex === scenario.steps.length - 1;
    nextLabel.querySelector("a-text").setAttribute("value", last ? "Finish" : "Next >");
    showCue(step.cue || null);
    speak(step.narration);
  }

  function onNext() {
    if (stepIndex < scenario.steps.length - 1) {
      stepIndex++;
      renderStep();
    } else {
      onExit();
    }
  }

  function onRepeat() {
    speak(scenario.steps[stepIndex].narration);
  }

  function onExit() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    // Return to the summary screen of the record we came from.
    window.location.href = "index.html?return=summary";
  }

  // =====================================================================
  // Boot
  // =====================================================================

  function start() {
    buildEnvironment();
    buildPanel();

    // Personal greeting if we know the client's name.
    if (ctx.patientName) {
      world.appendChild(make("a-text", {
        value: "For: " + ctx.patientName, align: "center", color: "#ffffff",
        width: 3, position: "0 3.3 -4"
      }));
    }
    renderStep();

    // 2D fallback hint (outside the canvas) handled in vr.html.
    var hint = document.getElementById("vr-hint");
    if (hint) {
      hint.textContent = "Drag to look around • Tap the VR goggles icon for Cardboard mode";
      setTimeout(function () { hint.classList.add("fade"); }, 6000);
    }
  }

  if (sceneEl.hasLoaded) start();
  else sceneEl.addEventListener("loaded", start);
})();

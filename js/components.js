/**
 * MamaVR AI — Reusable UI Components
 * ----------------------------------
 * Small, dependency-free render helpers that return DOM nodes. Keeping
 * these separate from app.js means screens stay declarative and the
 * pieces (badges, cards, list rows) can be reused anywhere.
 */
window.MamaVR = window.MamaVR || {};

window.MamaVR.Components = (function () {
  "use strict";

  /** Create an element with a class and optional text. */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  /** Colored pill showing the risk level. */
  function riskBadge(level) {
    var cls = { Low: "badge-low", Moderate: "badge-moderate", High: "badge-high" }[level] || "badge-low";
    return el("span", "badge " + cls, level + " Risk");
  }

  /** Horizontal confidence meter (0–100). */
  function confidenceMeter(value) {
    var wrap = el("div", "meter-wrap");
    wrap.appendChild(el("div", "meter-label", "Confidence: " + value + "%"));
    var track = el("div", "meter-track");
    var fill = el("div", "meter-fill");
    fill.style.width = value + "%";
    track.appendChild(fill);
    wrap.appendChild(track);
    return wrap;
  }

  /**
   * Explanation card for one triggered rule — this is the "explainable
   * AI" surface: name of the sign, why it matters, and its weight.
   */
  function ruleCard(rule) {
    var card = el("div", "rule-card" + (rule.critical ? " rule-critical" : ""));
    var head = el("div", "rule-head");
    head.appendChild(el("span", "rule-icon", rule.critical ? "⛔" : "⚠️"));
    head.appendChild(el("strong", "", rule.label));
    head.appendChild(el("span", "rule-weight", "+" + rule.weight));
    card.appendChild(head);
    card.appendChild(el("p", "rule-explanation", rule.explanation));
    return card;
  }

  /** Big touch-friendly action button. */
  function bigButton(label, icon, onClick, extraClass) {
    var btn = el("button", "btn-big " + (extraClass || ""));
    btn.type = "button";
    if (icon) btn.appendChild(el("span", "btn-icon", icon));
    btn.appendChild(el("span", "btn-label", label));
    btn.addEventListener("click", onClick);
    return btn;
  }

  /** One saved-record row for the records list. */
  function recordRow(record, onOpen, onDelete) {
    var row = el("div", "record-row");
    var info = el("div", "record-info");
    var name = record.patient.name || "Unnamed client";
    info.appendChild(el("strong", "", name));
    var when = new Date(record.createdAt);
    info.appendChild(el("div", "record-meta",
      when.toLocaleDateString() + " " + when.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })));
    row.appendChild(info);
    row.appendChild(riskBadge(record.assessment.level));

    var openBtn = el("button", "btn-small", "View");
    openBtn.type = "button";
    openBtn.addEventListener("click", function () { onOpen(record); });
    row.appendChild(openBtn);

    var delBtn = el("button", "btn-small btn-danger", "✕");
    delBtn.type = "button";
    delBtn.setAttribute("aria-label", "Delete record");
    delBtn.addEventListener("click", function () { onDelete(record); });
    row.appendChild(delBtn);
    return row;
  }

  return {
    el: el,
    riskBadge: riskBadge,
    confidenceMeter: confidenceMeter,
    ruleCard: ruleCard,
    bigButton: bigButton,
    recordRow: recordRow
  };
})();

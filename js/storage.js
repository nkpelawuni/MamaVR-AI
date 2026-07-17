/**
 * MamaVR AI — Offline Storage
 * ---------------------------
 * Thin wrapper around LocalStorage for saving patient assessments so the
 * app works fully offline. The API is intentionally shaped like an async
 * datastore (even though LocalStorage is sync) so a real backend or
 * IndexedDB layer can replace it later without touching the UI code.
 */
window.MamaVR = window.MamaVR || {};

window.MamaVR.Storage = (function () {
  "use strict";

  var KEY = "mamavr.records.v1";

  function readAll() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function writeAll(records) {
    localStorage.setItem(KEY, JSON.stringify(records));
  }

  /** Save a completed assessment; returns the stored record. */
  function saveRecord(patientData, assessment) {
    var records = readAll();
    var record = {
      id: "rec_" + Date.now() + "_" + Math.floor(Math.random() * 1e4),
      createdAt: new Date().toISOString(),
      patient: patientData,
      assessment: assessment
    };
    records.unshift(record); // newest first
    writeAll(records);
    return record;
  }

  /** All saved records, newest first. */
  function getRecords() {
    return readAll();
  }

  /** Single record by id, or null. */
  function getRecord(id) {
    var records = readAll();
    for (var i = 0; i < records.length; i++) {
      if (records[i].id === id) return records[i];
    }
    return null;
  }

  /** Remove one record. */
  function deleteRecord(id) {
    writeAll(readAll().filter(function (r) { return r.id !== id; }));
  }

  /** Wipe everything (used by the "clear records" action). */
  function clearAll() {
    localStorage.removeItem(KEY);
  }

  /**
   * Stash the context the VR page needs (scenario + patient name) so
   * vr.html can personalize itself even when opened directly.
   */
  function setVRContext(ctx) {
    localStorage.setItem("mamavr.vrContext", JSON.stringify(ctx));
  }

  function getVRContext() {
    try {
      return JSON.parse(localStorage.getItem("mamavr.vrContext")) || null;
    } catch (e) {
      return null;
    }
  }

  return {
    saveRecord: saveRecord,
    getRecords: getRecords,
    getRecord: getRecord,
    deleteRecord: deleteRecord,
    clearAll: clearAll,
    setVRContext: setVRContext,
    getVRContext: getVRContext
  };
})();

(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MotionStore = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const STORE_KEY = 'sc-motion-cases-v1';
  const EMPTY_STRING_FIELDS = [
    'plaintiff', 'defendant', 'caseNumber', 'movingParty', 'opposingParty',
    'counselName', 'counselBarNumber', 'counselAddress', 'counselEmail', 'counselPhone',
    'opposingCounselName', 'opposingCounselEmail', 'judgeName', 'judgeLawClerkEmail',
    'orderReceivedDate', 'orderTitle', 'grounds59e',
    'discoveryVehicle', 'discoveryServedDate', 'discoveryResponseDueDate',
    'conferenceDate', 'conferenceResult', 'requestedRelief',
    'pleadingToAmend', 'amendmentDescription', 'priorAmendmentsCount',
    'rosterType', 'trialRosterPublishedDate', 'continuanceBasis', 'hearingDate',
    'documentsAtIssue', 'identifiersToRedact', 'sealingVsRedaction',
    'oppositionServedDate', 'certificateOfServiceDate', 'serviceMethod', 'servedPersons',
  ];
  const NULL_BOOL_FIELDS = [
    'oralConferenceHeld', 'notSeekingDayOfHearingResolution', 'copyToJudgeEmailed',
    'alsoRule52b', 'consultedOpposing', 'copyToCajAndCoordinator',
  ];

  const SAVE_ERROR = 'Your browser blocked saving (storage full or private mode). Download or copy the motion instead.';

  function emptyFields() {
    const fields = {};
    for (const key of EMPTY_STRING_FIELDS) fields[key] = '';
    for (const key of NULL_BOOL_FIELDS) fields[key] = null;
    return fields;
  }

  function createMotionStore(options) {
    const storage = options.storage;
    const now = options.now || function () { return new Date().toISOString(); };
    const id = options.id || function () { return crypto.randomUUID(); };

    function blankState() {
      return { version: 1, activeCaseId: null, cases: [] };
    }

    function readState() {
      try {
        const raw = storage.getItem(STORE_KEY);
        if (!raw) return blankState();
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.cases)) return blankState();
        return parsed;
      } catch (e) {
        return blankState();
      }
    }

    function writeState(state) {
      try {
        storage.setItem(STORE_KEY, JSON.stringify(state));
      } catch (e) {
        throw new Error(SAVE_ERROR);
      }
    }

    function listCases() {
      return readState().cases;
    }

    function getCase(caseId) {
      return listCases().find(function (item) { return item.id === caseId; }) || null;
    }

    function getActiveCase() {
      const state = readState();
      return getCase(state.activeCaseId);
    }

    function setActiveCase(caseId) {
      const state = readState();
      if (!state.cases.some(function (item) { return item.id === caseId; })) {
        throw new Error('Unknown case.');
      }
      state.activeCaseId = caseId;
      writeState(state);
      return getCase(caseId);
    }

    function pickKnown(patch) {
      const next = {};
      const allowed = EMPTY_STRING_FIELDS.concat(NULL_BOOL_FIELDS);
      const source = patch || {};
      for (const key of allowed) {
        if (Object.prototype.hasOwnProperty.call(source, key)) next[key] = source[key];
      }
      return next;
    }

    function createCase(fields) {
      const state = readState();
      const record = {
        id: id(),
        created: now(),
        updated: now(),
        fields: Object.assign(emptyFields(), pickKnown(fields)),
        motions: [],
      };
      state.cases = [record].concat(state.cases);
      state.activeCaseId = record.id;
      writeState(state);
      return record;
    }

    function updateCaseFields(caseId, patch) {
      const state = readState();
      const record = state.cases.find(function (item) { return item.id === caseId; });
      if (!record) throw new Error('Unknown case.');
      record.fields = Object.assign({}, record.fields, pickKnown(patch));
      record.updated = now();
      writeState(state);
      return record;
    }

    function createMotion(caseId, spec) {
      const state = readState();
      const record = state.cases.find(function (item) { return item.id === caseId; });
      if (!record) throw new Error('Unknown case.');
      const motion = {
        id: id(),
        typeId: spec.typeId,
        title: spec.title || '',
        reliefSentence: spec.reliefSentence || '',
        status: spec.status || 'draft',
        created: now(),
        updated: now(),
        answers: spec.answers || {},
        intendedFileDate: spec.intendedFileDate || '',
        exportedAt: null,
      };
      record.motions = [motion].concat(record.motions);
      record.updated = now();
      writeState(state);
      return motion;
    }

    function updateMotion(caseId, motionId, patch) {
      const state = readState();
      const record = state.cases.find(function (item) { return item.id === caseId; });
      if (!record) throw new Error('Unknown case.');
      const motion = record.motions.find(function (item) { return item.id === motionId; });
      if (!motion) throw new Error('Unknown motion.');
      const allowed = ['title', 'reliefSentence', 'status', 'answers', 'intendedFileDate', 'exportedAt'];
      for (const key of allowed) {
        if (Object.prototype.hasOwnProperty.call(patch, key)) motion[key] = patch[key];
      }
      motion.updated = now();
      record.updated = now();
      writeState(state);
      return motion;
    }

    function getMotion(caseId, motionId) {
      const record = getCase(caseId);
      if (!record) return null;
      return record.motions.find(function (item) { return item.id === motionId; }) || null;
    }

    function listMotions(caseId) {
      const record = getCase(caseId);
      return record ? record.motions : [];
    }

    return {
      readState, listCases, getCase, getActiveCase, setActiveCase,
      createCase, updateCaseFields, createMotion, updateMotion, getMotion, listMotions,
    };
  }

  return { STORE_KEY, createMotionStore };
}));
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MotionUi = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function create(options) {
    const store = options.store;
    const catalog = options.catalog;
    const libs = options.libs;
    let state = {
      view: 'cases',
      activeCaseId: null,
      activeMotionId: null,
      question: null,
      evaluated: [],
      deadlines: [],
      preview: null,
      intendedFileDate: '',
      error: '',
      notice: '',
    };

    function getState() {
      return state;
    }

    function checklistFor(typeId) {
      return libs.Checklists.expandType(catalog, typeId);
    }

    function showQuestionOrPreview(caseRecord, motion, checklist) {
      const evaluated = libs.Gap.evaluate(checklist.items, caseRecord.fields, motion.answers);
      const next = libs.Gap.nextMissing(evaluated);
      const deadlines = libs.Deadlines.compute(checklist.deadlines, {
        intendedFileDate: motion.intendedFileDate,
      });
      if (next) {
        state = {
          view: 'question',
          activeCaseId: caseRecord.id,
          activeMotionId: motion.id,
          question: {
            id: next.id,
            label: next.item.label,
            kind: next.item.kind,
            required: next.item.required !== false,
          },
          evaluated: evaluated,
          deadlines: deadlines,
          preview: null,
          intendedFileDate: motion.intendedFileDate || '',
          error: '',
          notice: '',
        };
        return;
      }
      const preview = libs.Template.build(checklist, caseRecord, motion, libs.Caption);
      state = {
        view: 'preview',
        activeCaseId: caseRecord.id,
        activeMotionId: motion.id,
        question: null,
        evaluated: evaluated,
        deadlines: deadlines,
        preview: preview,
        intendedFileDate: motion.intendedFileDate || '',
        error: '',
        notice: '',
      };
    }

    function dispatch(event) {
      state = Object.assign({}, state, { error: '' });
      switch (event.type) {
        case 'CREATE_CASE': {
          const record = store.createCase(event.fields || {});
          state = Object.assign({}, state, {
            view: 'cases',
            activeCaseId: record.id,
            activeMotionId: null,
            question: null,
            evaluated: [],
            deadlines: [],
            preview: null,
            intendedFileDate: '',
            notice: 'Case saved in this browser.',
          });
          return;
        }
        case 'SELECT_CASE': {
          store.setActiveCase(event.caseId);
          state = Object.assign({}, state, {
            view: 'cases',
            activeCaseId: event.caseId,
            activeMotionId: null,
            question: null,
            evaluated: [],
            deadlines: [],
            preview: null,
            intendedFileDate: '',
            notice: '',
          });
          return;
        }
        case 'START_MOTION': {
          const active = store.getActiveCase();
          if (!active) {
            state = Object.assign({}, state, { error: 'Save a case first.' });
            return;
          }
          let checklist;
          try {
            checklist = checklistFor(event.typeId);
          } catch (err) {
            state = Object.assign({}, state, {
              view: 'cases',
              error: err.message,
              activeMotionId: null,
              question: null,
              evaluated: [],
              deadlines: [],
              preview: null,
              intendedFileDate: '',
            });
            return;
          }
          const motion = store.createMotion(active.id, {
            typeId: event.typeId,
            title: checklist.titleTemplate,
            reliefSentence: event.reliefSentence || '',
            answers: {},
            status: 'draft',
          });
          const evaluated = libs.Gap.evaluate(checklist.items, active.fields, motion.answers);
          store.updateMotion(active.id, motion.id, { status: libs.Gap.motionStatus(evaluated) });
          showQuestionOrPreview(store.getCase(active.id), store.getMotion(active.id, motion.id), checklist);
          return;
        }
        case 'SELECT_MOTION': {
          const active = store.getActiveCase();
          const motion = store.getMotion(active.id, event.motionId);
          const checklist = checklistFor(motion.typeId);
          showQuestionOrPreview(active, motion, checklist);
          return;
        }
        case 'ANSWER': {
          const active = store.getCase(state.activeCaseId);
          const motion = store.getMotion(state.activeCaseId, state.activeMotionId);
          const checklist = checklistFor(motion.typeId);
          const item = checklist.items.find(function (row) { return row.id === state.question.id; });
          const result = libs.RecordAnswer.applyAnswer(store, {
            caseId: active.id,
            motionId: motion.id,
            checklist: checklist,
            item: item,
            value: event.value,
            Gap: libs.Gap,
          });
          showQuestionOrPreview(result.caseRecord, result.motion, checklist);
          return;
        }
        case 'SET_INTENDED_FILE_DATE': {
          if (!state.activeCaseId || !state.activeMotionId) {
            state = Object.assign({}, state, { error: 'Start a motion first.' });
            return;
          }
          const motion = store.updateMotion(state.activeCaseId, state.activeMotionId, {
            intendedFileDate: event.date || '',
          });
          const active = store.getCase(state.activeCaseId);
          const checklist = checklistFor(motion.typeId);
          showQuestionOrPreview(active, motion, checklist);
          return;
        }
        case 'MARK_EXPORTED': {
          store.updateMotion(state.activeCaseId, state.activeMotionId, {
            status: 'exported',
            exportedAt: new Date().toISOString(),
          });
          state = Object.assign({}, state, { notice: 'PDF saved on this device.' });
          return;
        }
        default: {
          const exhaustive = event.type;
          throw new Error('Unknown UI event: ' + exhaustive);
        }
      }
    }

    return { getState, dispatch };
  }

  return { create };
}));

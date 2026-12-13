(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MotionRecordAnswer = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function applyAnswer(store, spec) {
    const Gap = spec.Gap;
    const patch = {};
    patch[spec.item.caseField] = spec.value;
    const caseRecord = store.updateCaseFields(spec.caseId, patch);
    const current = store.getMotion(spec.caseId, spec.motionId);
    const answers = Object.assign({}, current.answers);
    answers[spec.item.id] = { value: spec.value };
    const evaluated = Gap.evaluate(spec.checklist.items, caseRecord.fields, answers);
    const status = Gap.motionStatus(evaluated);
    const motion = store.updateMotion(spec.caseId, spec.motionId, { answers: answers, status: status });
    return {
      caseRecord: store.getCase(spec.caseId),
      motion: motion,
      evaluated: evaluated,
      next: Gap.nextMissing(evaluated),
    };
  }

  return { applyAnswer };
}));
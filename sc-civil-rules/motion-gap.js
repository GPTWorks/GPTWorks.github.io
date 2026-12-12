(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MotionGap = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function isFilled(value) {
    if (value === true || value === false) return true;
    if (typeof value === 'string') return value.trim().length > 0;
    return false;
  }

  function reuseFromCase(item) {
    return item.section === 'caption' || item.section === 'counsel';
  }

  function oralConferenceHeldValue(answers) {
    const fromPrompt = answers && answers.oralConferenceHeld;
    if (fromPrompt && isFilled(fromPrompt.value)) return fromPrompt.value;
    return null;
  }

  function evaluate(items, fields, answers) {
    fields = fields || {};
    answers = answers || {};
    const held = oralConferenceHeldValue(answers);
    return items.map(function (item) {
      if ((item.id === 'conferenceDate' || item.id === 'conferenceResult') && held === false) {
        return { id: item.id, status: 'present', value: null, source: null, item: item };
      }
      const fromPrompt = answers[item.id];
      if (fromPrompt && isFilled(fromPrompt.value)) {
        return { id: item.id, status: 'present', value: fromPrompt.value, source: 'prompt', item: item };
      }
      if (reuseFromCase(item)) {
        const fromCase = fields[item.caseField];
        if (isFilled(fromCase)) {
          return { id: item.id, status: 'present', value: fromCase, source: 'case', item: item };
        }
      }
      return { id: item.id, status: 'missing', value: null, source: null, item: item };
    });
  }

  function nextMissing(evaluated) {
    return evaluated.find(function (row) {
      return row.status === 'missing' && row.item.required !== false;
    }) || null;
  }

  function motionStatus(evaluated) {
    for (let i = 0; i < evaluated.length; i++) {
      const row = evaluated[i];
      if (row.item.required && row.status === 'missing') return 'draft';
      if (row.item.readyWhen && row.value !== row.item.readyWhen.equals) return 'draft';
    }
    return 'ready';
  }

  return { isFilled, evaluate, nextMissing, motionStatus };
}));
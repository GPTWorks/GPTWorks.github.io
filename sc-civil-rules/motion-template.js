(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MotionTemplate = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fillTemplate(str, vars) {
    if (!str) return '';
    return str.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, function (_, key) {
      const value = vars[key];
      return value == null ? '' : String(value);
    }).trim();
  }

  function varsFrom(caseRecord, motion, checklist) {
    const fields = (caseRecord && caseRecord.fields) || {};
    const answers = (motion && motion.answers) || {};
    const vars = {};
    (checklist.items || []).forEach(function (item) {
      const fromPrompt = answers[item.id];
      if (fromPrompt && fromPrompt.value !== undefined) {
        vars[item.caseField] = fromPrompt.value;
        vars[item.id] = fromPrompt.value;
        return;
      }
      if (item.section === 'caption' || item.section === 'counsel') {
        vars[item.caseField] = fields[item.caseField];
      }
    });
    return vars;
  }

  function isFilled(value) {
    if (value === true || value === false) return true;
    if (typeof value === 'string') return value.trim().length > 0;
    return false;
  }

  function paragraphFor(item, vars) {
    if ((item.id === 'conferenceDate' || item.id === 'conferenceResult') && vars.oralConferenceHeld !== true) {
      return '';
    }
    if (item.required === false) {
      const value = vars[item.id] != null ? vars[item.id] : vars[item.caseField];
      if (!isFilled(value)) return '';
    }
    const local = Object.assign({}, vars);
    Object.keys(local).forEach(function (key) {
      if (typeof local[key] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(local[key])) {
        local[key] = formatDate(local[key]);
      }
    });
    if (item.kind === 'yesno') {
      if (local[item.caseField] === true) return fillTemplate(item.paragraphWhenTrue, local);
      if (local[item.caseField] === false) return fillTemplate(item.paragraphWhenFalse, local);
      return '';
    }
    return fillTemplate(item.paragraphTemplate, local);
  }

  function formatDate(ymd) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || '');
    if (!m) return ymd || '';
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return months[Number(m[2]) - 1] + ' ' + Number(m[3]) + ', ' + m[1];
  }

  function build(checklist, caseRecord, motion, captionApi) {
    const vars = varsFrom(caseRecord, motion, checklist);
    const paragraphs = [];
    let n = 1;
    checklist.items.forEach(function (item) {
      if (item.section === 'certificate') return;
      const text = paragraphFor(item, vars);
      if (!text) return;
      paragraphs.push({ number: n++, text: text });
    });
    const served = vars.servedPersons || '';
    const method = vars.serviceMethod || '';
    const onDate = formatDate(vars.certificateOfServiceDate);
    const certificate = [
      'CERTIFICATE OF SERVICE',
      '',
      'I certify that on ' + onDate + ' I served this motion on ' + served + ' by ' + method + '.',
    ].join('\n');
    const signatureBlock = [
      'Respectfully submitted,',
      '',
      vars.counselName || '',
      'S.C. Bar No. ' + (vars.counselBarNumber || ''),
      vars.counselAddress || '',
      vars.counselEmail || '',
      vars.counselPhone || '',
      'Attorney for ' + (vars.movingParty || ''),
    ].filter(function (line, index, arr) { return line || arr[index - 1]; }).join('\n');
    return {
      captionLines: captionApi.captionLines(),
      rightCourtLines: [captionApi.courtLine(), captionApi.circuitLine()],
      partiesBlock: {
        plaintiff: vars.plaintiff || '',
        defendant: vars.defendant || '',
      },
      caseNumber: vars.caseNumber || '',
      title: motion.title || checklist.titleTemplate,
      intro: (motion.reliefSentence || '').trim(),
      paragraphs: paragraphs,
      certificate: certificate,
      signatureBlock: signatureBlock,
    };
  }

  return { fillTemplate, build };
}));
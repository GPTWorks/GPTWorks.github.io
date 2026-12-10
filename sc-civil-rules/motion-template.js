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

  function varsFrom(caseRecord, motion) {
    const vars = Object.assign({}, caseRecord.fields);
    const answers = motion.answers || {};
    Object.keys(answers).forEach(function (id) {
      if (answers[id] && answers[id].value !== undefined) vars[id] = answers[id].value;
    });
    return vars;
  }

  function paragraphFor(item, vars) {
    if (item.kind === 'yesno') {
      if (vars[item.caseField] === true) return fillTemplate(item.paragraphWhenTrue, vars);
      if (vars[item.caseField] === false) return fillTemplate(item.paragraphWhenFalse, vars);
      return '';
    }
    return fillTemplate(item.paragraphTemplate, vars);
  }

  function formatDate(ymd) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || '');
    if (!m) return ymd || '';
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return months[Number(m[2]) - 1] + ' ' + Number(m[3]) + ', ' + m[1];
  }

  function build(checklist, caseRecord, motion, captionApi) {
    const vars = varsFrom(caseRecord, motion);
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
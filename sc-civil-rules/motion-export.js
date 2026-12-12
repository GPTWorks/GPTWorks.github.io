(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MotionExport = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function slugTitle(title) {
    return String(title || 'motion').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'motion';
  }

  function filename(doc, ext) {
    const number = String(doc.caseNumber || 'undocketed').replace(/[^A-Za-z0-9-]+/g, '-');
    return number + '-' + slugTitle(doc.title) + '.' + ext;
  }

  function bodyLines(doc) {
    const lines = [];
    lines.push(doc.captionLines[0]);
    lines.push(doc.captionLines[1]);
    lines.push(doc.rightCourtLines[0]);
    lines.push(doc.rightCourtLines[1]);
    lines.push('');
    lines.push(doc.partiesBlock.plaintiff + ',');
    lines.push('          Plaintiff,');
    lines.push('');
    lines.push('v.');
    lines.push('');
    lines.push(doc.partiesBlock.defendant + ',');
    lines.push('          Defendant.');
    lines.push('');
    lines.push('C.A. No. ' + doc.caseNumber);
    lines.push('');
    lines.push(doc.title);
    lines.push('');
    if (doc.intro) {
      lines.push(doc.intro);
      lines.push('');
    }
    doc.paragraphs.forEach(function (p) {
      lines.push(p.number + '. ' + p.text);
      lines.push('');
    });
    lines.push(doc.certificate);
    lines.push('');
    lines.push(doc.signatureBlock);
    return lines;
  }

  function toPlainText(doc) {
    return bodyLines(doc).join('\n');
  }

  function toMarkdown(doc) {
    const lines = [];
    lines.push('**' + doc.captionLines[0] + '**');
    lines.push('**' + doc.captionLines[1] + '**');
    lines.push('*' + doc.rightCourtLines[0] + '*');
    lines.push('*' + doc.rightCourtLines[1] + '*');
    lines.push('');
    lines.push(doc.partiesBlock.plaintiff + ',  ');
    lines.push('Plaintiff,');
    lines.push('');
    lines.push('v.');
    lines.push('');
    lines.push(doc.partiesBlock.defendant + ',  ');
    lines.push('Defendant.');
    lines.push('');
    lines.push('C.A. No. ' + doc.caseNumber);
    lines.push('');
    lines.push('## ' + doc.title);
    lines.push('');
    if (doc.intro) {
      lines.push(doc.intro);
      lines.push('');
    }
    doc.paragraphs.forEach(function (p) {
      lines.push(p.number + '. ' + p.text);
      lines.push('');
    });
    lines.push('## Certificate of service');
    lines.push('');
    lines.push(doc.certificate);
    lines.push('');
    lines.push(doc.signatureBlock);
    return lines.join('\n');
  }

  function toPrintable(doc) {
    return { filename: filename(doc, 'pdf'), lines: bodyLines(doc) };
  }

  return { filename, toPlainText, toMarkdown, toPrintable };
}));
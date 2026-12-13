(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MotionPdf = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function download(printable, jspdfCtor) {
    const JsPDF = jspdfCtor;
    const doc = new JsPDF({ unit: 'in', format: 'letter' });
    const left = 1;
    const width = 6.5;
    const top = 1;
    const bottom = 10;
    const lineHeight = 0.2;
    let y = top;
    doc.setFont('times', 'normal');
    doc.setFontSize(12);
    (printable.lines || []).forEach(function (line) {
      const wrapped = doc.splitTextToSize(line === '' ? ' ' : line, width);
      wrapped.forEach(function (piece) {
        if (y > bottom) {
          doc.addPage();
          y = top;
        }
        doc.text(piece, left, y);
        y += lineHeight;
      });
    });
    doc.save(printable.filename);
  }

  return { download };
}));
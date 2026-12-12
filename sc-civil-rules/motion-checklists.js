(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MotionChecklists = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const TYPE_IDS = Object.freeze([
    'rule-59e-52b', 'compel', 'leave-to-amend', 'continuance', 'protective-redaction',
  ]);
  const KINDS = { short: true, yesno: true, date: true };
  const SECTIONS = { caption: true, counsel: true, body: true, certificate: true };

  function fail(message) {
    throw new Error(message);
  }

  function validateItem(item, path) {
    if (!item || typeof item.id !== 'string' || !item.id) fail(path + ' needs id');
    if (typeof item.label !== 'string' || !item.label) fail(path + ' needs label');
    if (!KINDS[item.kind]) fail(path + ' has unknown kind');
    if (typeof item.caseField !== 'string' || !item.caseField) fail(path + ' needs caseField');
    if (typeof item.required !== 'boolean') fail(path + ' needs required boolean');
    if (!SECTIONS[item.section]) fail(path + ' has unknown section');
  }

  function validate(catalog) {
    if (!catalog || catalog.version !== 1) fail('Checklist catalog version must be 1.');
    if (!catalog.venue || catalog.venue.county !== 'Greenville') fail('Venue must be Greenville.');
    if (!catalog.sharedItemGroups) fail('sharedItemGroups required');
    for (const name of ['caption', 'counsel', 'certificateOfService']) {
      const group = catalog.sharedItemGroups[name];
      if (!Array.isArray(group) || !group.length) fail('Missing group ' + name);
      group.forEach(function (item, index) { validateItem(item, name + '[' + index + ']'); });
    }
    if (!Array.isArray(catalog.motionTypes) || catalog.motionTypes.length !== 5) {
      fail('Exactly five motion types are required.');
    }
    const seen = {};
    catalog.motionTypes.forEach(function (type) {
      if (TYPE_IDS.indexOf(type.id) === -1) fail('Unknown motion type id ' + type.id);
      if (seen[type.id]) fail('Duplicate motion type ' + type.id);
      seen[type.id] = true;
      if (typeof type.label !== 'string' || !type.titleTemplate) fail(type.id + ' needs label and titleTemplate');
      if (!Array.isArray(type.rules) || !type.rules.length) fail(type.id + ' needs rules citations');
      if (!Array.isArray(type.itemGroupRefs)) fail(type.id + ' needs itemGroupRefs');
      if (!Array.isArray(type.items)) fail(type.id + ' needs items');
      type.items.forEach(function (item, index) { validateItem(item, type.id + '.items[' + index + ']'); });
      if (!Array.isArray(type.deadlines) || type.deadlines.length !== 3) fail(type.id + ' needs file, serve, and reply deadlines');
    });
    TYPE_IDS.forEach(function (id) {
      if (!seen[id]) fail('Missing motion type ' + id);
    });
    return catalog;
  }

  function expandType(catalog, typeId) {
    validate(catalog);
    const type = catalog.motionTypes.find(function (item) { return item.id === typeId; });
    if (!type) throw new Error('Unknown motion type.');
    const items = [];
    type.itemGroupRefs.forEach(function (ref) {
      const group = catalog.sharedItemGroups[ref];
      if (!group) throw new Error('Unknown item group ' + ref);
      group.forEach(function (item) { items.push(item); });
    });
    type.items.forEach(function (item) { items.push(item); });
    return {
      id: type.id,
      label: type.label,
      titleTemplate: type.titleTemplate,
      rules: type.rules.slice(),
      deadlines: type.deadlines.slice(),
      items: items,
    };
  }

  function parseCatalog(json) {
    return validate(typeof json === 'string' ? JSON.parse(json) : json);
  }

  return { TYPE_IDS, validate, expandType, parseCatalog };
}));

/* ==========================================================================
   Offline Multi-Document State Store (localStorage + JSON Export/Import)
   ========================================================================== */
(function (global) {
  'use strict';

  var CVApp = (global.CVApp = global.CVApp || {});
  var docs = CVApp.documents;
  var STORAGE_KEY = 'onepage_cv_creator_v1';

  var LEGACY_TEMPLATE_MAP = {
    'ivy-ats': 'academic-serif',
    'novo-modern': 'left-rail',
    'zety-crisp': 'crisp-band',
    'canva-editorial': 'framed-minimal',
    'canva-split': 'split-header'
  };

  function uid(prefix) {
    return (prefix || 'id') + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function resolveTemplateId(templateId, docType) {
    if (!templateId) {
      return docs.get(docType).defaultTemplate;
    }
    return LEGACY_TEMPLATE_MAP[templateId] || templateId;
  }

  function normalizeDocumentData(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var docType = src.docType || (src.letter ? 'cover-letter' : 'cv');
    var def = docs.get(docType);
    return def.normalizeData(src, uid, resolveTemplateId);
  }

  function normalizeCustomTemplate(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var docType = raw.docType === 'cover-letter' ? 'cover-letter' : 'cv';
    var validLayouts = ['single', 'left-sidebar', 'right-sidebar', 'two-col-split'];
    var validHeaders = ['left', 'centered', 'split', 'banner', 'banner-contact-bar', 'tinted', 'framed', 'accent-bar'];
    var validSections = ['underline', 'accent-underline', 'left-bar', 'square', 'pill', 'centered-rule', 'clean'];
    var validEntries = ['standard', 'rail', 'timeline'];
    var validSkills = ['list', 'grid', 'pills', 'pills-solid'];
    var layout = validLayouts.indexOf(raw.layout) !== -1 ? raw.layout : 'single';
    var defaultSectionCols = {
      summary: 'left',
      experience: 'left',
      education: 'left',
      projects: 'right',
      skills: 'right',
      certifications: 'right',
      languages: 'right'
    };
    return {
      id: String(raw.id || uid('ctpl')),
      name: String(raw.name || 'Custom Template').slice(0, 60),
      docType: docType,
      isCustom: true,
      layoutType: layout !== 'single' ? 'two-col' : 'single',
      badge: 'Custom',
      tag: 'User Blueprint',
      description: String(raw.description || 'User-created custom layout template.').slice(0, 140),
      layout: layout,
      sidebarWidth: Math.max(24, Math.min(60, Number(raw.sidebarWidth) || (layout === 'two-col-split' ? 50 : 33))),
      sidebarTheme: ['soft', 'solid', 'dark', 'bordered', 'clean'].indexOf(raw.sidebarTheme) !== -1 ? raw.sidebarTheme : 'soft',
      headerStyle: validHeaders.indexOf(raw.headerStyle) !== -1 ? raw.headerStyle : 'left',
      sectionStyle: validSections.indexOf(raw.sectionStyle) !== -1 ? raw.sectionStyle : 'underline',
      entryStyle: validEntries.indexOf(raw.entryStyle) !== -1 ? raw.entryStyle : 'standard',
      skillsStyle: validSkills.indexOf(raw.skillsStyle) !== -1 ? raw.skillsStyle : 'list',
      photoAlign: raw.photoAlign === 'right' ? 'right' : 'left',
      summaryInHeader: Boolean(raw.summaryInHeader),
      bannerColor: raw.bannerColor || '',
      sectionColumns: Object.assign({}, defaultSectionCols, raw.sectionColumns && typeof raw.sectionColumns === 'object' ? raw.sectionColumns : {}),
      defaultAccent: raw.defaultAccent || '#1e40af',
      defaultFont: raw.defaultFont || 'sans',
      customCss: typeof raw.customCss === 'string' ? raw.customCss.slice(0, 8000) : '',
      createdAt: raw.createdAt || Date.now()
    };
  }

  function createInitialStore() {
    var defaultId = uid('prof');
    var cvDef = docs.get('cv');
    return {
      version: 2,
      activeProfileId: defaultId,
      skipPrintGuide: false,
      customTemplates: [],
      profiles: [
        {
          id: defaultId,
          name: cvDef.sampleProfileName,
          updatedAt: Date.now(),
          data: cvDef.createSampleData(uid)
        }
      ]
    };
  }

  function loadStore() {
    try {
      var raw = global.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialStore();
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.profiles) || !parsed.profiles.length) {
        return createInitialStore();
      }
      parsed.version = 2;
      parsed.profiles = parsed.profiles.map(function (p) {
        return {
          id: p.id || uid('prof'),
          name: String(p.name || 'Untitled Document'),
          updatedAt: p.updatedAt || Date.now(),
          data: normalizeDocumentData(p.data)
        };
      });
      var hasActive = parsed.profiles.some(function (p) {
        return p.id === parsed.activeProfileId;
      });
      if (!hasActive) {
        parsed.activeProfileId = parsed.profiles[0].id;
      }
      parsed.skipPrintGuide = Boolean(parsed.skipPrintGuide);
      parsed.customTemplates = Array.isArray(parsed.customTemplates)
        ? parsed.customTemplates.map(normalizeCustomTemplate).filter(Boolean)
        : [];
      return parsed;
    } catch (err) {
      return createInitialStore();
    }
  }

  var state = loadStore();
  var listeners = [];

  function saveStore() {
    try {
      global.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Could not save state to sessionStorage:', err);
    }
  }

  function notify(reason) {
    saveStore();
    listeners.forEach(function (fn) {
      try {
        fn(state, reason || 'update');
      } catch (err) {
        console.error(err);
      }
    });
  }

  function getActiveProfile() {
    return (
      state.profiles.find(function (p) {
        return p.id === state.activeProfileId;
      }) || state.profiles[0]
    );
  }

  function getActiveData() {
    return getActiveProfile().data;
  }

  function updateActiveData(mutatorFn, reason) {
    var profile = getActiveProfile();
    mutatorFn(profile.data, profile);
    profile.updatedAt = Date.now();
    notify(reason || 'data');
  }

  function resetActiveStyle() {
    updateActiveData(function (data) {
      data.style = clone(docs.DEFAULT_STYLE);
    }, 'design');
  }

  function setActiveProfile(profileId) {
    if (
      state.profiles.some(function (p) {
        return p.id === profileId;
      })
    ) {
      state.activeProfileId = profileId;
      notify('profile-switch');
    }
  }

  function createProfile(name, duplicateCurrent, options) {
    var opts = options || {};
    var current = getActiveProfile();
    var docType = opts.docType || (duplicateCurrent ? current.data.docType : 'cv');
    var def = docs.get(docType);

    var data;
    if (duplicateCurrent) {
      data = normalizeDocumentData(clone(current.data));
    } else {
      data = opts.sample ? def.createSampleData(uid) : def.createBlankData(uid);
      if (opts.copyBasicsFromId) {
        var source = state.profiles.find(function (p) {
          return p.id === opts.copyBasicsFromId;
        });
        if (source && source.data && source.data.basics) {
          data.basics = clone(source.data.basics);
          if (data.letter && source.data.basics.fullName) {
            data.letter.signatureName = source.data.basics.fullName;
          }
          data.accentColor = source.data.accentColor || data.accentColor;
          data.fontPairing = source.data.fontPairing || data.fontPairing;
        }
      }
    }

    var fallbackName = duplicateCurrent
      ? current.name + ' (Copy)'
      : opts.sample
        ? def.sampleProfileName
        : def.defaultProfileName;

    var profile = {
      id: uid('prof'),
      name: (name && name.trim()) || fallbackName,
      updatedAt: Date.now(),
      data: data
    };
    state.profiles.push(profile);
    state.activeProfileId = profile.id;
    notify('profile-create');
    return profile;
  }

  function syncBasicsFromProfile(sourceProfileId) {
    var source = state.profiles.find(function (p) {
      return p.id === sourceProfileId;
    });
    if (!source || !source.data || !source.data.basics) return false;
    updateActiveData(function (data) {
      data.basics = clone(source.data.basics);
      if (data.letter && source.data.basics.fullName) {
        data.letter.signatureName = source.data.basics.fullName;
      }
    }, 'sync-basics');
    return true;
  }

  function renameProfile(profileId, newName) {
    var trimmed = (newName || '').trim();
    if (!trimmed) return;
    var p = state.profiles.find(function (item) {
      return item.id === profileId;
    });
    if (p) {
      p.name = trimmed;
      p.updatedAt = Date.now();
      notify('profile-rename');
    }
  }

  function deleteProfile(profileId) {
    if (state.profiles.length <= 1) return false;
    state.profiles = state.profiles.filter(function (p) {
      return p.id !== profileId;
    });
    if (state.activeProfileId === profileId) {
      state.activeProfileId = state.profiles[0].id;
    }
    notify('profile-delete');
    return true;
  }

  function loadSampleIntoActive() {
    var profile = getActiveProfile();
    var docType = profile.data.docType || 'cv';
    var def = docs.get(docType);
    var currentDesign = {
      template: profile.data.template,
      paperSize: profile.data.paperSize,
      autoFit: profile.data.autoFit,
      accentColor: profile.data.accentColor,
      fontPairing: profile.data.fontPairing,
      style: clone(profile.data.style || docs.DEFAULT_STYLE)
    };
    var sample = def.createSampleData(uid);
    Object.assign(sample, currentDesign);
    profile.data = sample;
    profile.updatedAt = Date.now();
    notify('load-sample');
  }

  // ========================================================================
  // Custom Templates CRUD
  // ========================================================================
  function getCustomTemplates(docType) {
    return state.customTemplates.filter(function (t) {
      return !docType || t.docType === docType;
    });
  }

  function getCustomTemplateById(id) {
    return state.customTemplates.find(function (t) {
      return t.id === id;
    }) || null;
  }

  function saveCustomTemplate(tplInput, selectAfterSave) {
    var normalized = normalizeCustomTemplate(tplInput);
    if (!normalized) return null;
    var idx = state.customTemplates.findIndex(function (t) {
      return t.id === normalized.id;
    });
    if (idx !== -1) {
      state.customTemplates[idx] = normalized;
    } else {
      state.customTemplates.push(normalized);
    }

    if (selectAfterSave) {
      var active = getActiveProfile();
      if (active.data.docType === normalized.docType) {
        active.data.template = normalized.id;
        if (normalized.defaultAccent) active.data.accentColor = normalized.defaultAccent;
        if (normalized.defaultFont) active.data.fontPairing = normalized.defaultFont;
        active.updatedAt = Date.now();
      }
    }
    notify('custom-templates');
    return normalized;
  }

  function deleteCustomTemplate(id) {
    var existed = state.customTemplates.some(function (t) {
      return t.id === id;
    });
    if (!existed) return false;
    state.customTemplates = state.customTemplates.filter(function (t) {
      return t.id !== id;
    });
    // Fallback any profile referencing this deleted custom template
    state.profiles.forEach(function (p) {
      if (p.data.template === id) {
        p.data.template = docs.get(p.data.docType).defaultTemplate;
      }
    });
    notify('custom-templates');
    return true;
  }

  function exportJsonPayload() {
    var active = clone(getActiveProfile());
    var attachedCustom = getCustomTemplateById(active.data.template);
    return {
      app: 'OnePageDocumentStudio',
      version: 2,
      exportedAt: new Date().toISOString(),
      activeProfile: active,
      customTemplate: attachedCustom ? clone(attachedCustom) : undefined,
      customTemplates: clone(state.customTemplates)
    };
  }

  function importJsonPayload(jsonObj) {
    if (!jsonObj || typeof jsonObj !== 'object') {
      throw new Error('Invalid JSON file.');
    }

    if (Array.isArray(jsonObj.customTemplates)) {
      jsonObj.customTemplates.forEach(function (ct) {
        var norm = normalizeCustomTemplate(ct);
        if (norm && !getCustomTemplateById(norm.id)) {
          state.customTemplates.push(norm);
        }
      });
    } else if (jsonObj.customTemplate) {
      var singleCt = normalizeCustomTemplate(jsonObj.customTemplate);
      if (singleCt && !getCustomTemplateById(singleCt.id)) {
        state.customTemplates.push(singleCt);
      }
    }

    if (jsonObj.activeProfile && jsonObj.activeProfile.data) {
      var importedProfile = {
        id: uid('prof'),
        name: String(jsonObj.activeProfile.name || 'Imported Document'),
        updatedAt: Date.now(),
        data: normalizeDocumentData(jsonObj.activeProfile.data)
      };
      state.profiles.push(importedProfile);
      state.activeProfileId = importedProfile.id;
      notify('import');
      return importedProfile;
    }

    if (jsonObj.basics || jsonObj.experience || jsonObj.education || jsonObj.letter) {
      var suffix = jsonObj.letter ? ' Cover Letter' : ' CV';
      var rawProfile = {
        id: uid('prof'),
        name: jsonObj.basics && jsonObj.basics.fullName ? jsonObj.basics.fullName + suffix : 'Imported Document',
        updatedAt: Date.now(),
        data: normalizeDocumentData(jsonObj)
      };
      state.profiles.push(rawProfile);
      state.activeProfileId = rawProfile.id;
      notify('import');
      return rawProfile;
    }

    throw new Error('JSON does not contain valid CV or Cover Letter fields.');
  }

  function setSkipPrintGuide(skip) {
    state.skipPrintGuide = Boolean(skip);
    saveStore();
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      listeners = listeners.filter(function (l) {
        return l !== fn;
      });
    };
  }

  CVApp.store = {
    uid: uid,
    clone: clone,
    resolveTemplateId: resolveTemplateId,
    getState: function () {
      return state;
    },
    getActiveProfile: getActiveProfile,
    getActiveData: getActiveData,
    updateActiveData: updateActiveData,
    resetActiveStyle: resetActiveStyle,
    setActiveProfile: setActiveProfile,
    createProfile: createProfile,
    syncBasicsFromProfile: syncBasicsFromProfile,
    renameProfile: renameProfile,
    deleteProfile: deleteProfile,
    loadSampleIntoActive: loadSampleIntoActive,
    getCustomTemplates: getCustomTemplates,
    getCustomTemplateById: getCustomTemplateById,
    saveCustomTemplate: saveCustomTemplate,
    deleteCustomTemplate: deleteCustomTemplate,
    exportJsonPayload: exportJsonPayload,
    importJsonPayload: importJsonPayload,
    setSkipPrintGuide: setSkipPrintGuide,
    subscribe: subscribe
  };
})(window);

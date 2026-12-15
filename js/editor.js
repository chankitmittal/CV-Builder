/* ==========================================================================
   Multi-Document Structured Form Editor & Rich Customization Panel
   ========================================================================== */
(function (global) {
  'use strict';

  var CVApp = (global.CVApp = global.CVApp || {});
  var md = CVApp.markdown;
  var store = CVApp.store;

  var collapsedSections = {
    certifications: true,
    languages: true
  };

  var COLOR_PRESETS = [
    { name: 'Royal Blue', hex: '#1e40af' },
    { name: 'Teal Slate', hex: '#0f766e' },
    { name: 'Charcoal', hex: '#1e293b' },
    { name: 'Burgundy', hex: '#9f1239' },
    { name: 'Forest', hex: '#166534' },
    { name: 'Indigo', hex: '#4338ca' },
    { name: 'Amber Bronze', hex: '#b45309' },
    { name: 'Plum', hex: '#7e22ce' }
  ];

  var FONT_OPTIONS = [
    { id: 'sans', label: 'Modern Sans (System Sans)' },
    { id: 'editorial', label: 'Editorial (Serif Headings + Sans Body)' },
    { id: 'serif', label: 'Classic Serif (Georgia / Times)' },
    { id: 'mono', label: 'Tech Mono Headings + Sans Body' },
    { id: 'humanist', label: 'Humanist Sans (Trebuchet / Segoe)' },
    { id: 'classic-book', label: 'Classic Book (Palatino + Sans)' }
  ];

  function compressImageToDataUrl(file, callback) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var maxSide = 256;
        var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        var w = Math.max(1, Math.round(img.width * scale));
        var h = Math.max(1, Math.round(img.height * scale));
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        callback(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderFormatToolbar(targetId) {
    return (
      '<div class="fmt-bar" data-fmt-for="' + md.escapeHtml(targetId) + '">' +
      '<button type="button" class="fmt-btn" data-fmt-op="bold" title="Bold (**text**)"><strong>B</strong></button>' +
      '<button type="button" class="fmt-btn" data-fmt-op="italic" title="Italic (*text*)"><em>I</em></button>' +
      '<button type="button" class="fmt-btn" data-fmt-op="code" title="Inline Code (`text`)"><code>&lt;/&gt;</code></button>' +
      '</div>'
    );
  }

  function renderBasicsCard(data) {
    var b = data.basics;
    var isCollapsed = Boolean(collapsedSections.basics);
    var photoHtml = b.photo
      ? '<img class="photo-thumb" src="' + md.escapeHtml(b.photo) + '" alt="Profile photo preview" />'
      : '<div class="photo-thumb photo-thumb-placeholder">Photo</div>';

    return (
      '<article class="section-card' +
      (isCollapsed ? ' is-collapsed' : '') +
      '" data-section-id="basics">' +
      '<div class="section-card-header">' +
      '<button type="button" class="section-toggle-btn" data-toggle-collapse="basics">' +
      '<span class="chevron">&#9662;</span>' +
      '<span>Header &amp; Contact Details</span>' +
      '</button>' +
      '</div>' +
      '<div class="section-card-body">' +
      '<div class="photo-row">' +
      photoHtml +
      '<div class="photo-actions">' +
      '<div class="photo-btn-row">' +
      '<label class="btn btn-secondary btn-xs" style="cursor:pointer;">Upload Photo<input type="file" id="inputPhotoUpload" accept="image/*" hidden /></label>' +
      (b.photo
        ? '<button type="button" class="btn btn-danger-ghost btn-xs" id="btnRemovePhoto">Remove</button>'
        : '') +
      '</div>' +
      '<label class="checkbox-row">' +
      '<input type="checkbox" data-bind="basics.showPhoto"' +
      (b.showPhoto ? ' checked' : '') +
      (b.photo ? '' : ' disabled') +
      ' />' +
      '<span>Show photo on document</span>' +
      '</label>' +
      '</div>' +
      '</div>' +
      '<div class="form-grid">' +
      '<div class="form-field"><label class="form-label">Full Name</label><input class="input" type="text" data-bind="basics.fullName" value="' +
      md.escapeHtml(b.fullName) +
      '" /></div>' +
      '<div class="form-field"><label class="form-label">Headline / Role</label><input class="input" type="text" data-bind="basics.headline" value="' +
      md.escapeHtml(b.headline) +
      '" /></div>' +
      '<div class="form-field"><label class="form-label">Email</label><input class="input" type="email" data-bind="basics.email" value="' +
      md.escapeHtml(b.email) +
      '" /></div>' +
      '<div class="form-field"><label class="form-label">Phone</label><input class="input" type="text" data-bind="basics.phone" value="' +
      md.escapeHtml(b.phone) +
      '" /></div>' +
      '<div class="form-field"><label class="form-label">Location</label><input class="input" type="text" data-bind="basics.location" value="' +
      md.escapeHtml(b.location) +
      '" /></div>' +
      '<div class="form-field"><label class="form-label">Website / Portfolio</label><input class="input" type="text" data-bind="basics.website" value="' +
      md.escapeHtml(b.website) +
      '" /></div>' +
      '<div class="form-field full"><label class="form-label">LinkedIn / GitHub</label><input class="input" type="text" data-bind="basics.linkedin" value="' +
      md.escapeHtml(b.linkedin) +
      '" /></div>' +
      '</div>' +
      '</div>' +
      '</article>'
    );
  }

  function renderSectionEntriesHtml(meta, data) {
    var id = meta.id;

    if (id === 'summary') {
      return (
        '<div class="form-field">' +
        '<div class="form-label"><span>Summary Text</span>' + renderFormatToolbar('summary') + '</div>' +
        '<textarea class="textarea" data-fmt-target="summary" data-bind="summary" rows="4">' +
        md.escapeHtml(data.summary) +
        '</textarea>' +
        '</div>'
      );
    }

    if (id === 'experience') {
      return (
        data.experience
          .map(function (item, idx) {
            var fmtKey = 'exp-' + idx;
            return (
              '<div class="entry-box">' +
              '<div class="entry-box-header">' +
              '<span class="entry-box-title">' +
              md.escapeHtml(item.role || item.company || 'Experience #' + (idx + 1)) +
              '</span>' +
              '<div class="section-actions">' +
              '<button type="button" class="icon-btn" data-entry-dup="experience:' + idx + '" title="Duplicate entry">&#10697;</button>' +
              '<button type="button" class="icon-btn" data-entry-move="experience:' + idx + ':-1" title="Move up"' + (idx === 0 ? ' disabled' : '') + '>&#9650;</button>' +
              '<button type="button" class="icon-btn" data-entry-move="experience:' + idx + ':1" title="Move down"' + (idx === data.experience.length - 1 ? ' disabled' : '') + '>&#9660;</button>' +
              '<button type="button" class="icon-btn" data-entry-remove="experience:' + idx + '" title="Delete entry">&#10005;</button>' +
              '</div>' +
              '</div>' +
              '<div class="form-grid">' +
              '<div class="form-field"><label class="form-label">Role / Title</label><input class="input" type="text" data-bind="experience.' + idx + '.role" value="' + md.escapeHtml(item.role) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Company</label><input class="input" type="text" data-bind="experience.' + idx + '.company" value="' + md.escapeHtml(item.company) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Location</label><input class="input" type="text" data-bind="experience.' + idx + '.location" value="' + md.escapeHtml(item.location) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Dates</label><input class="input" type="text" data-bind="experience.' + idx + '.dateRange" value="' + md.escapeHtml(item.dateRange) + '" /></div>' +
              '<div class="form-field full"><div class="form-label"><span>Bullet Points (one per line)</span>' + renderFormatToolbar(fmtKey) + '</div>' +
              '<textarea class="textarea" data-fmt-target="' + fmtKey + '" data-bind="experience.' + idx + '.bullets" rows="4">' + md.escapeHtml(item.bullets) + '</textarea></div>' +
              '</div>' +
              '</div>'
            );
          })
          .join('') +
        '<button type="button" class="btn btn-secondary btn-sm" data-entry-add="experience">+ Add Experience</button>'
      );
    }

    if (id === 'projects') {
      return (
        data.projects
          .map(function (item, idx) {
            var fmtKey = 'proj-' + idx;
            return (
              '<div class="entry-box">' +
              '<div class="entry-box-header">' +
              '<span class="entry-box-title">' +
              md.escapeHtml(item.name || 'Project #' + (idx + 1)) +
              '</span>' +
              '<div class="section-actions">' +
              '<button type="button" class="icon-btn" data-entry-dup="projects:' + idx + '" title="Duplicate entry">&#10697;</button>' +
              '<button type="button" class="icon-btn" data-entry-move="projects:' + idx + ':-1"' + (idx === 0 ? ' disabled' : '') + '>&#9650;</button>' +
              '<button type="button" class="icon-btn" data-entry-move="projects:' + idx + ':1"' + (idx === data.projects.length - 1 ? ' disabled' : '') + '>&#9660;</button>' +
              '<button type="button" class="icon-btn" data-entry-remove="projects:' + idx + '">&#10005;</button>' +
              '</div>' +
              '</div>' +
              '<div class="form-grid">' +
              '<div class="form-field"><label class="form-label">Project Name</label><input class="input" type="text" data-bind="projects.' + idx + '.name" value="' + md.escapeHtml(item.name) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Role / Stack</label><input class="input" type="text" data-bind="projects.' + idx + '.role" value="' + md.escapeHtml(item.role) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Date</label><input class="input" type="text" data-bind="projects.' + idx + '.dateRange" value="' + md.escapeHtml(item.dateRange) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Link</label><input class="input" type="text" data-bind="projects.' + idx + '.link" value="' + md.escapeHtml(item.link) + '" /></div>' +
              '<div class="form-field full"><div class="form-label"><span>Bullet Points (one per line)</span>' + renderFormatToolbar(fmtKey) + '</div>' +
              '<textarea class="textarea" data-fmt-target="' + fmtKey + '" data-bind="projects.' + idx + '.bullets" rows="3">' + md.escapeHtml(item.bullets) + '</textarea></div>' +
              '</div>' +
              '</div>'
            );
          })
          .join('') +
        '<button type="button" class="btn btn-secondary btn-sm" data-entry-add="projects">+ Add Project</button>'
      );
    }

    if (id === 'education') {
      return (
        data.education
          .map(function (item, idx) {
            return (
              '<div class="entry-box">' +
              '<div class="entry-box-header">' +
              '<span class="entry-box-title">' +
              md.escapeHtml(item.degree || item.institution || 'Education #' + (idx + 1)) +
              '</span>' +
              '<div class="section-actions">' +
              '<button type="button" class="icon-btn" data-entry-dup="education:' + idx + '" title="Duplicate entry">&#10697;</button>' +
              '<button type="button" class="icon-btn" data-entry-move="education:' + idx + ':-1"' + (idx === 0 ? ' disabled' : '') + '>&#9650;</button>' +
              '<button type="button" class="icon-btn" data-entry-move="education:' + idx + ':1"' + (idx === data.education.length - 1 ? ' disabled' : '') + '>&#9660;</button>' +
              '<button type="button" class="icon-btn" data-entry-remove="education:' + idx + '">&#10005;</button>' +
              '</div>' +
              '</div>' +
              '<div class="form-grid">' +
              '<div class="form-field full"><label class="form-label">Degree / Program</label><input class="input" type="text" data-bind="education.' + idx + '.degree" value="' + md.escapeHtml(item.degree) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Institution</label><input class="input" type="text" data-bind="education.' + idx + '.institution" value="' + md.escapeHtml(item.institution) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Location</label><input class="input" type="text" data-bind="education.' + idx + '.location" value="' + md.escapeHtml(item.location) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Dates</label><input class="input" type="text" data-bind="education.' + idx + '.dateRange" value="' + md.escapeHtml(item.dateRange) + '" /></div>' +
              '<div class="form-field"><label class="form-label">GPA / Highlights</label><input class="input" type="text" data-bind="education.' + idx + '.details" value="' + md.escapeHtml(item.details) + '" /></div>' +
              '</div>' +
              '</div>'
            );
          })
          .join('') +
        '<button type="button" class="btn btn-secondary btn-sm" data-entry-add="education">+ Add Education</button>'
      );
    }

    if (id === 'skills') {
      return (
        data.skills
          .map(function (item, idx) {
            return (
              '<div class="entry-box">' +
              '<div class="entry-box-header">' +
              '<span class="entry-box-title">' +
              md.escapeHtml(item.category || 'Skill Group #' + (idx + 1)) +
              '</span>' +
              '<button type="button" class="icon-btn" data-entry-remove="skills:' + idx + '">&#10005;</button>' +
              '</div>' +
              '<div class="form-grid">' +
              '<div class="form-field"><label class="form-label">Category</label><input class="input" type="text" data-bind="skills.' + idx + '.category" value="' + md.escapeHtml(item.category) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Skills (comma-separated)</label><input class="input" type="text" data-bind="skills.' + idx + '.items" value="' + md.escapeHtml(item.items) + '" /></div>' +
              '</div>' +
              '</div>'
            );
          })
          .join('') +
        '<button type="button" class="btn btn-secondary btn-sm" data-entry-add="skills">+ Add Skill Group</button>'
      );
    }

    if (id === 'certifications') {
      return (
        data.certifications
          .map(function (item, idx) {
            return (
              '<div class="entry-box">' +
              '<div class="entry-box-header">' +
              '<span class="entry-box-title">' +
              md.escapeHtml(item.name || 'Certification #' + (idx + 1)) +
              '</span>' +
              '<button type="button" class="icon-btn" data-entry-remove="certifications:' + idx + '">&#10005;</button>' +
              '</div>' +
              '<div class="form-grid">' +
              '<div class="form-field full"><label class="form-label">Certification Name</label><input class="input" type="text" data-bind="certifications.' + idx + '.name" value="' + md.escapeHtml(item.name) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Issuer</label><input class="input" type="text" data-bind="certifications.' + idx + '.issuer" value="' + md.escapeHtml(item.issuer) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Year</label><input class="input" type="text" data-bind="certifications.' + idx + '.date" value="' + md.escapeHtml(item.date) + '" /></div>' +
              '</div>' +
              '</div>'
            );
          })
          .join('') +
        '<button type="button" class="btn btn-secondary btn-sm" data-entry-add="certifications">+ Add Certification</button>'
      );
    }

    if (id === 'languages') {
      return (
        data.languages
          .map(function (item, idx) {
            return (
              '<div class="entry-box">' +
              '<div class="entry-box-header">' +
              '<span class="entry-box-title">' +
              md.escapeHtml(item.name || 'Language #' + (idx + 1)) +
              '</span>' +
              '<button type="button" class="icon-btn" data-entry-remove="languages:' + idx + '">&#10005;</button>' +
              '</div>' +
              '<div class="form-grid">' +
              '<div class="form-field"><label class="form-label">Language</label><input class="input" type="text" data-bind="languages.' + idx + '.name" value="' + md.escapeHtml(item.name) + '" /></div>' +
              '<div class="form-field"><label class="form-label">Proficiency</label><input class="input" type="text" data-bind="languages.' + idx + '.proficiency" value="' + md.escapeHtml(item.proficiency) + '" /></div>' +
              '</div>' +
              '</div>'
            );
          })
          .join('') +
        '<button type="button" class="btn btn-secondary btn-sm" data-entry-add="languages">+ Add Language</button>'
      );
    }

    var customItems = (data.customSections && data.customSections[id]) || [];
    return (
      customItems
        .map(function (item, idx) {
          var fmtKey = 'custom-' + id + '-' + idx;
          return (
            '<div class="entry-box">' +
            '<div class="entry-box-header">' +
            '<span class="entry-box-title">' +
            md.escapeHtml(item.title || 'Item #' + (idx + 1)) +
            '</span>' +
            '<div class="section-actions">' +
            '<button type="button" class="icon-btn" data-entry-dup="custom:' + id + ':' + idx + '" title="Duplicate entry">&#10697;</button>' +
            '<button type="button" class="icon-btn" data-entry-remove="custom:' + id + ':' + idx + '">&#10005;</button>' +
            '</div>' +
            '</div>' +
            '<div class="form-grid">' +
            '<div class="form-field"><label class="form-label">Title</label><input class="input" type="text" data-bind="customSections.' + id + '.' + idx + '.title" value="' + md.escapeHtml(item.title) + '" /></div>' +
            '<div class="form-field"><label class="form-label">Date / Metric</label><input class="input" type="text" data-bind="customSections.' + id + '.' + idx + '.dateRange" value="' + md.escapeHtml(item.dateRange) + '" /></div>' +
            '<div class="form-field full"><label class="form-label">Subtitle / Organization</label><input class="input" type="text" data-bind="customSections.' + id + '.' + idx + '.subtitle" value="' + md.escapeHtml(item.subtitle) + '" /></div>' +
            '<div class="form-field full"><div class="form-label"><span>Bullet Points (one per line)</span>' + renderFormatToolbar(fmtKey) + '</div>' +
            '<textarea class="textarea" data-fmt-target="' + fmtKey + '" data-bind="customSections.' + id + '.' + idx + '.bullets" rows="2">' + md.escapeHtml(item.bullets) + '</textarea></div>' +
            '</div>' +
            '</div>'
          );
        })
        .join('') +
      '<button type="button" class="btn btn-secondary btn-sm" data-entry-add="custom:' + id + '">+ Add Item</button>'
    );
  }

  function getEffectiveSectionColumn(meta, data) {
    if (meta.column === 'left' || meta.column === 'right') return meta.column;
    var tplMeta = CVApp.templates.getMeta(data.template);
    var sidebarIds = { skills: true, languages: true, certifications: true };
    if (tplMeta.id === 'right-sidebar' || tplMeta.layout === 'right-sidebar') {
      return sidebarIds[meta.id] ? 'right' : 'left';
    }
    if (tplMeta.layout === 'two-col-split') {
      var sc = tplMeta.sectionColumns || {};
      if (sc[meta.id]) return sc[meta.id];
      return meta.id === 'summary' || meta.id === 'experience' || meta.id === 'education' ? 'left' : 'right';
    }
    return sidebarIds[meta.id] ? 'left' : 'right';
  }

  function renderSectionCard(meta, idx, total, data, isTwoCol) {
    var isCollapsed = Boolean(collapsedSections[meta.id]);
    var colLabel = isTwoCol ? (getEffectiveSectionColumn(meta, data) === 'left' ? 'L' : 'R') : '';
    return (
      '<article class="section-card' +
      (isCollapsed ? ' is-collapsed' : '') +
      (meta.visible ? '' : ' is-hidden-section') +
      '" data-section-id="' +
      md.escapeHtml(meta.id) +
      '">' +
      '<div class="section-card-header">' +
      '<button type="button" class="section-toggle-btn" data-toggle-collapse="' +
      md.escapeHtml(meta.id) +
      '">' +
      '<span class="chevron">&#9662;</span>' +
      '<span>' +
      md.escapeHtml(meta.title) +
      (meta.visible ? '' : ' (Hidden)') +
      '</span>' +
      '</button>' +
      '<div class="section-actions">' +
      (isTwoCol
        ? '<button type="button" class="icon-btn is-active" data-section-col-toggle="' + md.escapeHtml(meta.id) + '" title="Switch column (Left / Right)">' + colLabel + '</button>'
        : '') +
      '<button type="button" class="icon-btn' + (meta.visible ? ' is-active' : '') + '" data-section-toggle-vis="' + md.escapeHtml(meta.id) + '" title="' + (meta.visible ? 'Hide section' : 'Show section') + '">' +
      (meta.visible ? 'Shown' : 'Hidden') +
      '</button>' +
      '<button type="button" class="icon-btn" data-section-move="' + idx + ':-1" title="Move section up"' + (idx === 0 ? ' disabled' : '') + '>&#9650;</button>' +
      '<button type="button" class="icon-btn" data-section-move="' + idx + ':1" title="Move section down"' + (idx === total - 1 ? ' disabled' : '') + '>&#9660;</button>' +
      (meta.isCustom
        ? '<button type="button" class="icon-btn" data-section-delete="' + md.escapeHtml(meta.id) + '" title="Delete custom section">&#10005;</button>'
        : '') +
      '</div>' +
      '</div>' +
      '<div class="section-card-body">' +
      '<div class="form-field">' +
      '<label class="form-label">Section Heading</label>' +
      '<input class="input" type="text" data-section-title="' + md.escapeHtml(meta.id) + '" value="' + md.escapeHtml(meta.title) + '" />' +
      '</div>' +
      '<div class="form-grid">' +
      '<div class="form-field"><label class="form-label">Font Size</label><div class="segmented-control seg-full">' +
      ['sm', 'md', 'lg'].map(function (sz) {
        var cur = meta.fontScale || 'md';
        var lbl = sz === 'sm' ? 'Small' : sz === 'lg' ? 'Large' : 'Normal';
        return '<button type="button" class="seg-btn' + (cur === sz ? ' active' : '') + '" data-sec-style="' + md.escapeHtml(meta.id) + ':fontScale:' + sz + '">' + lbl + '</button>';
      }).join('') +
      '</div></div>' +
      '<div class="form-field"><label class="form-label">Spacing</label><div class="segmented-control seg-full">' +
      ['tight', 'normal', 'airy'].map(function (sp) {
        var cur = meta.spacing || 'normal';
        var lbl = sp === 'tight' ? 'Tight' : sp === 'airy' ? 'Airy' : 'Normal';
        return '<button type="button" class="seg-btn' + (cur === sp ? ' active' : '') + '" data-sec-style="' + md.escapeHtml(meta.id) + ':spacing:' + sp + '">' + lbl + '</button>';
      }).join('') +
      '</div></div>' +
      '</div>' +
      renderSectionEntriesHtml(meta, data) +
      '</div>' +
      '</article>'
    );
  }

  function renderCoverLetterEditorCards(data) {
    var l = data.letter || {};
    var opts = data.letterOptions || {};
    var cvProfiles = store.getState().profiles.filter(function (p) {
      return p.data && p.data.docType === 'cv';
    });

    var syncBarHtml = cvProfiles.length
      ? '<div class="sync-contact-bar">' +
        '<span class="format-hint">Reuse details from CV:</span>' +
        '<div style="display:flex;gap:6px;align-items:center;">' +
        '<select id="selectSyncCvSource" class="select" style="width:auto;max-width:170px;padding:4px 8px;font-size:12px;">' +
        cvProfiles
          .map(function (p) {
            return '<option value="' + md.escapeHtml(p.id) + '">' + md.escapeHtml(p.name) + '</option>';
          })
          .join('') +
        '</select>' +
        '<button type="button" id="btnSyncContactFromCv" class="btn btn-secondary btn-xs">Sync Contact</button>' +
        '</div>' +
        '</div>'
      : '';

    var metaCard =
      '<article class="section-card' + (collapsedSections['letter-meta'] ? ' is-collapsed' : '') + '" data-section-id="letter-meta">' +
      '<div class="section-card-header">' +
      '<button type="button" class="section-toggle-btn" data-toggle-collapse="letter-meta"><span class="chevron">&#9662;</span><span>Date, Recipient &amp; Subject</span></button>' +
      '</div>' +
      '<div class="section-card-body">' +
      '<div class="form-grid">' +
      '<div class="form-field"><label class="form-label">Date</label><input class="input" type="text" data-bind="letter.date" value="' + md.escapeHtml(l.date) + '" /></div>' +
      '<div class="form-field"><label class="form-label">Recipient Name</label><input class="input" type="text" data-bind="letter.recipientName" value="' + md.escapeHtml(l.recipientName) + '" /></div>' +
      '<div class="form-field"><label class="form-label">Recipient Title / Team</label><input class="input" type="text" data-bind="letter.recipientTitle" value="' + md.escapeHtml(l.recipientTitle) + '" /></div>' +
      '<div class="form-field"><label class="form-label">Company Name</label><input class="input" type="text" data-bind="letter.companyName" value="' + md.escapeHtml(l.companyName) + '" /></div>' +
      '<div class="form-field full"><label class="form-label">Company Location / Address</label><input class="input" type="text" data-bind="letter.companyAddress" value="' + md.escapeHtml(l.companyAddress) + '" /></div>' +
      '<div class="form-field full"><label class="form-label">Subject Line</label><input class="input" type="text" data-bind="letter.subject" value="' + md.escapeHtml(l.subject) + '" /></div>' +
      '</div>' +
      '<div class="checkbox-inline-group">' +
      '<label class="checkbox-row"><input type="checkbox" data-bind="letterOptions.showHeadline"' + (opts.showHeadline !== false ? ' checked' : '') + ' /><span>Show headline</span></label>' +
      '<label class="checkbox-row"><input type="checkbox" data-bind="letterOptions.showRecipient"' + (opts.showRecipient !== false ? ' checked' : '') + ' /><span>Show recipient block</span></label>' +
      '<label class="checkbox-row"><input type="checkbox" data-bind="letterOptions.showSubject"' + (opts.showSubject !== false ? ' checked' : '') + ' /><span>Show subject</span></label>' +
      '</div>' +
      '</div>' +
      '</article>';

    var bodyCard =
      '<article class="section-card' + (collapsedSections['letter-body'] ? ' is-collapsed' : '') + '" data-section-id="letter-body">' +
      '<div class="section-card-header">' +
      '<button type="button" class="section-toggle-btn" data-toggle-collapse="letter-body"><span class="chevron">&#9662;</span><span>Greeting &amp; Letter Body</span></button>' +
      '</div>' +
      '<div class="section-card-body">' +
      '<div class="form-field"><label class="form-label">Salutation</label><input class="input" type="text" data-bind="letter.salutation" value="' + md.escapeHtml(l.salutation) + '" /></div>' +
      '<div class="form-field"><div class="form-label"><span>Body Paragraphs (blank line between paragraphs)</span>' + renderFormatToolbar('letter-body') + '</div>' +
      '<textarea class="textarea" data-fmt-target="letter-body" data-bind="letter.body" rows="11">' + md.escapeHtml(l.body) + '</textarea></div>' +
      '</div>' +
      '</article>';

    var closingCard =
      '<article class="section-card' + (collapsedSections['letter-closing'] ? ' is-collapsed' : '') + '" data-section-id="letter-closing">' +
      '<div class="section-card-header">' +
      '<button type="button" class="section-toggle-btn" data-toggle-collapse="letter-closing"><span class="chevron">&#9662;</span><span>Closing &amp; Signature</span></button>' +
      '</div>' +
      '<div class="section-card-body">' +
      '<div class="form-grid">' +
      '<div class="form-field"><label class="form-label">Closing Phrase</label><input class="input" type="text" data-bind="letter.closing" value="' + md.escapeHtml(l.closing) + '" /></div>' +
      '<div class="form-field"><label class="form-label">Signature Name</label><input class="input" type="text" data-bind="letter.signatureName" value="' + md.escapeHtml(l.signatureName) + '" /></div>' +
      '</div>' +
      '<label class="checkbox-row"><input type="checkbox" data-bind="letterOptions.showSignature"' + (opts.showSignature !== false ? ' checked' : '') + ' /><span>Show signature block</span></label>' +
      '</div>' +
      '</article>';

    return syncBarHtml + renderBasicsCard(data) + metaCard + bodyCard + closingCard;
  }

  function renderContentPanel() {
    var container = document.getElementById('editorContentPanel');
    var data = store.getActiveData();

    if (data.docType === 'cover-letter') {
      container.innerHTML = renderCoverLetterEditorCards(data);
      return;
    }

    var utilityBar =
      '<div class="editor-utility-row">' +
      '<span class="format-hint">Drag-free order &amp; toggle sections</span>' +
      '<div style="display:flex;gap:6px;">' +
      '<button type="button" class="btn btn-ghost btn-xs" id="btnExpandAllSections">Expand All</button>' +
      '<button type="button" class="btn btn-ghost btn-xs" id="btnCollapseAllSections">Collapse All</button>' +
      '</div>' +
      '</div>';

    var isTwoCol = CVApp.templates.getMeta(data.template).layoutType === 'two-col';

    var sectionsHtml = data.sectionsMeta
      .map(function (meta, idx) {
        return renderSectionCard(meta, idx, data.sectionsMeta.length, data, isTwoCol);
      })
      .join('');

    var addCustomHtml =
      '<div class="add-section-bar">' +
      '<input type="text" id="newCustomSectionInput" class="input" placeholder="Custom section (e.g. Volunteering, Awards)" maxlength="45" />' +
      (isTwoCol
        ? '<select id="newCustomSectionCol" class="select" style="width:auto;" title="Choose which column to add this section to">' +
          '<option value="left">Left Side</option>' +
          '<option value="right" selected>Right Side</option>' +
          '</select>'
        : '') +
      '<button type="button" id="btnAddCustomSection" class="btn btn-secondary btn-sm">+ Add Section</button>' +
      '</div>';

    container.innerHTML = utilityBar + renderBasicsCard(data) + sectionsHtml + addCustomHtml;
  }

  function renderDesignPanel() {
    var container = document.getElementById('editorDesignPanel');
    var data = store.getActiveData();
    var style = data.style || CVApp.documents.DEFAULT_STYLE;
    var activeTpl = CVApp.templates.getMeta(data.template);

    var swatchesHtml = COLOR_PRESETS.map(function (c) {
      var active = data.accentColor.toLowerCase() === c.hex.toLowerCase();
      return (
        '<button type="button" class="swatch-btn' +
        (active ? ' active' : '') +
        '" style="background:' +
        c.hex +
        ';" data-accent-preset="' +
        c.hex +
        '" title="' +
        c.name +
        '"></button>'
      );
    }).join('');

    var fontOptionsHtml = FONT_OPTIONS.map(function (f) {
      return (
        '<option value="' +
        f.id +
        '"' +
        (data.fontPairing === f.id ? ' selected' : '') +
        '>' +
        md.escapeHtml(f.label) +
        '</option>'
      );
    }).join('');

    function segButtons(key, options, currentVal) {
      return (
        '<div class="segmented-control seg-full">' +
        options
          .map(function (opt) {
            return (
              '<button type="button" class="seg-btn' +
              (currentVal === opt.id ? ' active' : '') +
              '" data-style-key="' +
              key +
              '" data-style-val="' +
              opt.id +
              '">' +
              md.escapeHtml(opt.label) +
              '</button>'
            );
          })
          .join('') +
        '</div>'
      );
    }

    container.innerHTML =
      '<div class="design-group">' +
      '<h3>Active Template</h3>' +
      '<div class="active-template-card">' +
      '<div class="active-template-thumb">' + CVApp.templates.renderThumbnail(activeTpl) + '</div>' +
      '<div class="active-template-info">' +
      '<strong>' + md.escapeHtml(activeTpl.name) + '</strong>' +
      '<span class="tpl-badge ' + (activeTpl.layoutType === 'two-col' ? 'tpl-badge-col' : 'tpl-badge-ats') + '">' +
      md.escapeHtml(activeTpl.badge || 'Template') +
      '</span>' +
      '<p>' + md.escapeHtml(activeTpl.description || '') + '</p>' +
      '<div class="active-template-actions">' +
      '<button type="button" class="btn btn-primary btn-xs" id="btnDesignBrowseTemplates">Browse Templates</button>' +
      (activeTpl.isCustom
        ? '<button type="button" class="btn btn-secondary btn-xs" id="btnDesignEditCustom" data-edit-custom="' + md.escapeHtml(activeTpl.id) + '">Edit Custom</button>'
        : '<button type="button" class="btn btn-secondary btn-xs" id="btnDesignNewCustom">+ Custom / Screenshot</button>') +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '<div class="design-group">' +
      '<h3>Colors &amp; Typography</h3>' +
      '<div class="swatch-row">' +
      swatchesHtml +
      '<label class="color-picker-wrap">Custom <input type="color" id="inputCustomAccent" class="color-picker-input" value="' +
      md.escapeHtml(md.normalizeHex(data.accentColor)) +
      '" /></label>' +
      '</div>' +
      '<div class="form-field"><label class="form-label">Font Pairing (Offline System Fonts)</label>' +
      '<select id="selectFontPairing" class="select">' + fontOptionsHtml + '</select></div>' +
      '<div class="form-grid">' +
      '<div class="form-field"><label class="form-label"><span>Text Size</span><span id="lblFontScale">' + Math.round(style.fontScale * 100) + '%</span></label>' +
      '<input type="range" id="rangeFontScale" min="85" max="115" step="5" value="' + Math.round(style.fontScale * 100) + '" /></div>' +
      '<div class="form-field"><label class="form-label">Heading Case</label>' +
      segButtons('headingCase', [{ id: 'uppercase', label: 'UPPER' }, { id: 'title', label: 'Title' }], style.headingCase) +
      '</div>' +
      '</div>' +
      '</div>' +

      '<div class="design-group">' +
      '<h3>Spacing &amp; Margins</h3>' +
      '<div class="form-field"><label class="form-label">Page Margins</label>' +
      segButtons('pageMargin', [{ id: 'narrow', label: 'Narrow' }, { id: 'normal', label: 'Balanced' }, { id: 'wide', label: 'Wide' }], style.pageMargin) +
      '</div>' +
      '<div class="form-field"><label class="form-label">Line Height</label>' +
      segButtons('lineHeight', [{ id: 'compact', label: 'Compact' }, { id: 'normal', label: 'Balanced' }, { id: 'relaxed', label: 'Relaxed' }], style.lineHeight) +
      '</div>' +
      '<div class="form-field"><label class="form-label">Section Spacing</label>' +
      segButtons('sectionGap', [{ id: 'tight', label: 'Tight' }, { id: 'normal', label: 'Balanced' }, { id: 'airy', label: 'Airy' }], style.sectionGap) +
      '</div>' +
      '</div>' +

      '<div class="design-group">' +
      '<h3>Details &amp; Formatting</h3>' +
      (data.docType !== 'cover-letter'
        ? '<div class="form-field"><label class="form-label">Bullet Style</label>' +
          segButtons('bulletStyle', [{ id: 'disc', label: '• Disc' }, { id: 'dash', label: '– Dash' }, { id: 'square', label: '▪ Square' }, { id: 'arrow', label: '› Arrow' }], style.bulletStyle) +
          '</div>'
        : '') +
      '<div class="form-field"><label class="form-label">Contact Separator</label>' +
      segButtons('contactStyle', [{ id: 'plain', label: 'Space' }, { id: 'dot', label: 'Dot •' }, { id: 'pipe', label: 'Pipe |' }, { id: 'pill', label: 'Pills' }], style.contactStyle) +
      '</div>' +
      '<div class="form-grid">' +
      '<div class="form-field"><label class="form-label">Photo Shape</label>' +
      segButtons('photoShape', [{ id: 'circle', label: 'Circle' }, { id: 'rounded', label: 'Rounded' }, { id: 'square', label: 'Square' }], style.photoShape) +
      '</div>' +
      '<div class="form-field"><label class="form-label">Photo Size</label>' +
      segButtons('photoSize', [{ id: 'sm', label: 'S' }, { id: 'md', label: 'M' }, { id: 'lg', label: 'L' }], style.photoSize) +
      '</div>' +
      '</div>' +
      '<label class="checkbox-row"><input type="checkbox" id="chkClickableLinks"' + (style.clickableLinks !== false ? ' checked' : '') + ' />' +
      '<span>Make emails &amp; URLs clickable links in PDF</span></label>' +
      '<div style="display:flex;justify-content:flex-end;margin-top:4px;">' +
      '<button type="button" class="btn btn-ghost btn-xs" id="btnResetStyle">Reset Style to Default</button>' +
      '</div>' +
      '</div>';
  }

  function setNestedValue(obj, path, value) {
    var parts = path.split('.');
    var cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      var key = parts[i];
      if (cur[key] === undefined) return;
      cur = cur[key];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function bindEditorEvents() {
    var contentPanel = document.getElementById('editorContentPanel');
    var designPanel = document.getElementById('editorDesignPanel');

    contentPanel.addEventListener('input', function (e) {
      var target = e.target;
      if (target.dataset.bind) {
        var val = target.type === 'checkbox' ? target.checked : target.value;
        store.updateActiveData(function (data) {
          setNestedValue(data, target.dataset.bind, val);
        }, 'typing');
        return;
      }

      if (target.dataset.sectionTitle) {
        var sid = target.dataset.sectionTitle;
        store.updateActiveData(function (data) {
          var meta = data.sectionsMeta.find(function (m) {
            return m.id === sid;
          });
          if (meta) meta.title = target.value;
        }, 'typing');
        var card = target.closest('.section-card');
        if (card) {
          var titleSpan = card.querySelector('.section-toggle-btn span:last-child');
          if (titleSpan) titleSpan.textContent = target.value || 'Section';
        }
      }
    });

    contentPanel.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'newCustomSectionInput') {
        e.preventDefault();
        var addBtn = document.getElementById('btnAddCustomSection');
        if (addBtn) addBtn.click();
      }
    });

    contentPanel.addEventListener('change', function (e) {
      var target = e.target;
      if (target.id === 'inputPhotoUpload' && target.files && target.files[0]) {
        compressImageToDataUrl(target.files[0], function (dataUrl) {
          store.updateActiveData(function (data) {
            data.basics.photo = dataUrl;
            data.basics.showPhoto = true;
          }, 'photo');
        });
      }
    });

    contentPanel.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;

      // Formatting toolbar buttons
      if (btn.dataset.fmtOp) {
        var bar = btn.closest('[data-fmt-for]');
        var targetKey = bar && bar.dataset.fmtFor;
        var textarea = targetKey ? contentPanel.querySelector('textarea[data-fmt-target="' + targetKey + '"]') : null;
        if (textarea) {
          var op = btn.dataset.fmtOp;
          if (op === 'bold') md.wrapTextareaSelection(textarea, '**', '**', 'bold text');
          else if (op === 'italic') md.wrapTextareaSelection(textarea, '*', '*', 'italic text');
          else if (op === 'code') md.wrapTextareaSelection(textarea, '`', '`', 'code');
        }
        return;
      }

      if (btn.id === 'btnSyncContactFromCv') {
        var sel = document.getElementById('selectSyncCvSource');
        if (sel && sel.value && store.syncBasicsFromProfile(sel.value)) {
          if (CVApp.ui && CVApp.ui.showToast) CVApp.ui.showToast('Synced contact details from CV.');
        }
        return;
      }

      if (btn.id === 'btnExpandAllSections' || btn.id === 'btnCollapseAllSections') {
        var shouldCollapse = btn.id === 'btnCollapseAllSections';
        var data = store.getActiveData();
        collapsedSections.basics = shouldCollapse;
        (data.sectionsMeta || []).forEach(function (m) {
          collapsedSections[m.id] = shouldCollapse;
        });
        renderContentPanel();
        return;
      }

      if (btn.id === 'btnRemovePhoto') {
        store.updateActiveData(function (data) {
          data.basics.photo = '';
          data.basics.showPhoto = false;
        }, 'photo');
        return;
      }

      if (btn.dataset.toggleCollapse) {
        var cid = btn.dataset.toggleCollapse;
        collapsedSections[cid] = !collapsedSections[cid];
        var card = btn.closest('.section-card');
        if (card) card.classList.toggle('is-collapsed', collapsedSections[cid]);
        return;
      }

      if (btn.dataset.secStyle) {
        var sParts = btn.dataset.secStyle.split(':');
        store.updateActiveData(function (data) {
          var meta = data.sectionsMeta.find(function (m) {
            return m.id === sParts[0];
          });
          if (meta) meta[sParts[1]] = sParts[2];
        }, 'structure');
        return;
      }

      if (btn.dataset.sectionColToggle) {
        var colSid = btn.dataset.sectionColToggle;
        store.updateActiveData(function (data) {
          var meta = data.sectionsMeta.find(function (m) {
            return m.id === colSid;
          });
          if (meta) {
            var cur = getEffectiveSectionColumn(meta, data);
            meta.column = cur === 'left' ? 'right' : 'left';
          }
        }, 'structure');
        return;
      }

      if (btn.dataset.sectionToggleVis) {
        var vid = btn.dataset.sectionToggleVis;
        store.updateActiveData(function (data) {
          var meta = data.sectionsMeta.find(function (m) {
            return m.id === vid;
          });
          if (meta) meta.visible = !meta.visible;
        }, 'structure');
        return;
      }

      if (btn.dataset.sectionMove) {
        var parts = btn.dataset.sectionMove.split(':');
        var idx = parseInt(parts[0], 10);
        var dir = parseInt(parts[1], 10);
        store.updateActiveData(function (data) {
          var targetIdx = idx + dir;
          if (targetIdx < 0 || targetIdx >= data.sectionsMeta.length) return;
          var tmp = data.sectionsMeta[idx];
          data.sectionsMeta[idx] = data.sectionsMeta[targetIdx];
          data.sectionsMeta[targetIdx] = tmp;
        }, 'structure');
        return;
      }

      if (btn.dataset.sectionDelete) {
        var delId = btn.dataset.sectionDelete;
        store.updateActiveData(function (data) {
          data.sectionsMeta = data.sectionsMeta.filter(function (m) {
            return m.id !== delId;
          });
          if (data.customSections) delete data.customSections[delId];
        }, 'structure');
        return;
      }

      if (btn.dataset.entryAdd) {
        var addKey = btn.dataset.entryAdd;
        store.updateActiveData(function (data) {
          if (addKey === 'experience') {
            data.experience.push({ id: store.uid('exp'), role: '', company: '', location: '', dateRange: '', bullets: '' });
          } else if (addKey === 'projects') {
            data.projects.push({ id: store.uid('proj'), name: '', role: '', dateRange: '', link: '', bullets: '' });
          } else if (addKey === 'education') {
            data.education.push({ id: store.uid('edu'), degree: '', institution: '', location: '', dateRange: '', details: '' });
          } else if (addKey === 'skills') {
            data.skills.push({ id: store.uid('sk'), category: '', items: '' });
          } else if (addKey === 'certifications') {
            data.certifications.push({ id: store.uid('cert'), name: '', issuer: '', date: '' });
          } else if (addKey === 'languages') {
            data.languages.push({ id: store.uid('lang'), name: '', proficiency: '' });
          } else if (addKey.indexOf('custom:') === 0) {
            var cId = addKey.split(':')[1];
            data.customSections[cId] = data.customSections[cId] || [];
            data.customSections[cId].push({ id: store.uid('citem'), title: '', subtitle: '', dateRange: '', bullets: '' });
          }
        }, 'structure');
        return;
      }

      if (btn.dataset.entryDup) {
        var dParts = btn.dataset.entryDup.split(':');
        store.updateActiveData(function (data) {
          if (dParts[0] === 'custom') {
            var arr = data.customSections[dParts[1]];
            var dIdx = parseInt(dParts[2], 10);
            if (arr && arr[dIdx]) {
              var copy = store.clone(arr[dIdx]);
              copy.id = store.uid('citem');
              arr.splice(dIdx + 1, 0, copy);
            }
          } else if (Array.isArray(data[dParts[0]])) {
            var list = data[dParts[0]];
            var idxDup = parseInt(dParts[1], 10);
            if (list[idxDup]) {
              var cloned = store.clone(list[idxDup]);
              cloned.id = store.uid(dParts[0].slice(0, 3));
              list.splice(idxDup + 1, 0, cloned);
            }
          }
        }, 'structure');
        return;
      }

      if (btn.dataset.entryRemove) {
        var rParts = btn.dataset.entryRemove.split(':');
        store.updateActiveData(function (data) {
          if (rParts[0] === 'custom') {
            var arr = data.customSections[rParts[1]];
            if (arr) arr.splice(parseInt(rParts[2], 10), 1);
          } else if (Array.isArray(data[rParts[0]])) {
            data[rParts[0]].splice(parseInt(rParts[1], 10), 1);
          }
        }, 'structure');
        return;
      }

      if (btn.dataset.entryMove) {
        var mParts = btn.dataset.entryMove.split(':');
        var listKey = mParts[0];
        var eIdx = parseInt(mParts[1], 10);
        var eDir = parseInt(mParts[2], 10);
        store.updateActiveData(function (data) {
          var list = data[listKey];
          var tIdx = eIdx + eDir;
          if (!list || tIdx < 0 || tIdx >= list.length) return;
          var tmp = list[eIdx];
          list[eIdx] = list[tIdx];
          list[tIdx] = tmp;
        }, 'structure');
        return;
      }

      if (btn.id === 'btnAddCustomSection') {
        var input = document.getElementById('newCustomSectionInput');
        var colSel = document.getElementById('newCustomSectionCol');
        var title = (input && input.value.trim()) || 'Additional Information';
        var newId = store.uid('custom');
        collapsedSections[newId] = false;
        store.updateActiveData(function (data) {
          var newMeta = { id: newId, title: title, visible: true, isCustom: true };
          if (colSel && (colSel.value === 'left' || colSel.value === 'right')) {
            newMeta.column = colSel.value;
          }
          data.sectionsMeta.push(newMeta);
          data.customSections[newId] = [{ id: store.uid('citem'), title: '', subtitle: '', dateRange: '', bullets: '' }];
        }, 'structure');
      }
    });

    // Design panel handlers
    designPanel.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;

      if (btn.id === 'btnDesignBrowseTemplates') {
        var openBtn = document.getElementById('btnOpenTemplates');
        if (openBtn) openBtn.click();
        return;
      }

      if (btn.id === 'btnDesignNewCustom') {
        CVApp.templateStudio.open({ cloneFromId: store.getActiveData().template });
        return;
      }

      if (btn.id === 'btnDesignEditCustom' && btn.dataset.editCustom) {
        CVApp.templateStudio.open({ editTemplateId: btn.dataset.editCustom });
        return;
      }

      if (btn.id === 'btnResetStyle') {
        store.resetActiveStyle();
        if (CVApp.ui && CVApp.ui.showToast) CVApp.ui.showToast('Reset style to default.');
        return;
      }

      if (btn.dataset.accentPreset) {
        var hex = btn.dataset.accentPreset;
        store.updateActiveData(function (data) {
          data.accentColor = hex;
        }, 'design');
        return;
      }

      if (btn.dataset.styleKey && btn.dataset.styleVal) {
        var sKey = btn.dataset.styleKey;
        var sVal = btn.dataset.styleVal;
        store.updateActiveData(function (data) {
          data.style = data.style || store.clone(CVApp.documents.DEFAULT_STYLE);
          data.style[sKey] = sVal;
        }, 'design');
      }
    });

    designPanel.addEventListener('input', function (e) {
      if (e.target.id === 'inputCustomAccent') {
        store.updateActiveData(function (data) {
          data.accentColor = e.target.value;
        }, 'design-live');
      } else if (e.target.id === 'rangeFontScale') {
        var pct = parseInt(e.target.value, 10) || 100;
        var lbl = document.getElementById('lblFontScale');
        if (lbl) lbl.textContent = pct + '%';
        store.updateActiveData(function (data) {
          data.style = data.style || store.clone(CVApp.documents.DEFAULT_STYLE);
          data.style.fontScale = pct / 100;
        }, 'design-live');
      }
    });

    designPanel.addEventListener('change', function (e) {
      if (e.target.id === 'selectFontPairing') {
        store.updateActiveData(function (data) {
          data.fontPairing = e.target.value;
        }, 'design');
      } else if (e.target.id === 'chkClickableLinks') {
        store.updateActiveData(function (data) {
          data.style = data.style || store.clone(CVApp.documents.DEFAULT_STYLE);
          data.style.clickableLinks = e.target.checked;
        }, 'design');
      }
    });
  }

  function jumpToSection(sectionId) {
    var contentTabBtn = document.querySelector('.editor-tab[data-tab="content"]');
    if (contentTabBtn) contentTabBtn.click();

    collapsedSections[sectionId] = false;
    var card = document.querySelector('#editorContentPanel .section-card[data-section-id="' + sectionId + '"]');
    if (!card) return;

    card.classList.remove('is-collapsed');
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    card.classList.add('is-flash');
    setTimeout(function () {
      card.classList.remove('is-flash');
    }, 1100);

    var firstInput = card.querySelector('input, textarea');
    if (firstInput) {
      firstInput.focus({ preventScroll: true });
    }
  }

  function render(reason) {
    if (reason === 'typing' || reason === 'design-live') return;
    renderContentPanel();
    renderDesignPanel();
  }

  function init() {
    renderContentPanel();
    renderDesignPanel();
    bindEditorEvents();
  }

  CVApp.editor = {
    init: init,
    render: render,
    jumpToSection: jumpToSection
  };
})(window);

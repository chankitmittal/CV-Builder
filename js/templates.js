/* ==========================================================================
   18 CV Templates, 6 Cover Letter Templates, Custom Blueprint Renderer & Thumbs
   ========================================================================== */
(function (global) {
  'use strict';

  var CVApp = (global.CVApp = global.CVApp || {});
  var md = CVApp.markdown;

  var TEMPLATES = [
    // ======================== CV / RESUME TEMPLATES (18) ========================
    {
      id: 'classic-ats',
      docType: 'cv',
      name: 'Classic ATS',
      badge: '100% ATS-Safe',
      layoutType: 'single',
      tag: 'Standard',
      description: 'Single-column, recruiter-tested layout optimized for ATS parsing and clean readability.',
      thumbType: 'single'
    },
    {
      id: 'academic-serif',
      docType: 'cv',
      name: 'Academic Classic',
      badge: '100% ATS-Safe',
      layoutType: 'single',
      tag: 'Academic',
      description: 'Traditional scholarly and corporate layout with centered masthead and crisp full-width rules.',
      thumbType: 'academic'
    },
    {
      id: 'left-rail',
      docType: 'cv',
      name: 'Left-Rail Timeline',
      badge: 'ATS-Friendly',
      layoutType: 'single',
      tag: 'Date Rail',
      description: 'Dedicated left-rail date column, accented summary strip, and clean skill pill badges.',
      thumbType: 'rail'
    },
    {
      id: 'crisp-band',
      docType: 'cv',
      name: 'Crisp Header Band',
      badge: '100% ATS-Safe',
      layoutType: 'single',
      tag: 'Header Band',
      description: 'Tinted header band with top accent stripe, square section markers, and 2-column skills matrix.',
      thumbType: 'band'
    },
    {
      id: 'framed-minimal',
      docType: 'cv',
      name: 'Framed Minimalist',
      badge: '100% ATS-Safe',
      layoutType: 'single',
      tag: 'Minimalist',
      description: 'Airy minimalist masthead with framed typography, generous whitespace, and skill pills.',
      thumbType: 'framed'
    },
    {
      id: 'split-header',
      docType: 'cv',
      name: 'Modern Split Header',
      badge: 'ATS-Friendly',
      layoutType: 'single',
      tag: 'Split Header',
      description: 'Asymmetric split masthead (name left, contact right) over a linear single-column ATS body.',
      thumbType: 'split'
    },
    {
      id: 'executive-minimal',
      docType: 'cv',
      name: 'Executive Minimal',
      badge: '100% ATS-Safe',
      layoutType: 'single',
      tag: 'Executive',
      description: 'Centered masthead and refined hairline dividers suited for senior and leadership roles.',
      thumbType: 'centered'
    },
    {
      id: 'tech-compact',
      docType: 'cv',
      name: 'Tech Compact',
      badge: 'ATS-Friendly',
      layoutType: 'single',
      tag: 'Engineering',
      description: 'High-density engineering layout with accent callout header and 2-column skills grid.',
      thumbType: 'compact'
    },
    {
      id: 'creative-accent',
      docType: 'cv',
      name: 'Creative Accent',
      badge: 'ATS-Friendly',
      layoutType: 'single',
      tag: 'Timeline',
      description: 'Bold colored header banner with clean timeline markers on experience and projects.',
      thumbType: 'banner'
    },
    {
      id: 'swiss-grid',
      docType: 'cv',
      name: 'Swiss Grid',
      badge: '100% ATS-Safe',
      layoutType: 'single',
      tag: 'Grid',
      description: 'Modernist typographic hierarchy with left section labels and structured content columns.',
      thumbType: 'swiss'
    },
    {
      id: 'nordic-clean',
      docType: 'cv',
      name: 'Nordic Clean',
      badge: '100% ATS-Safe',
      layoutType: 'single',
      tag: 'Airy',
      description: 'Clean top accent bar, calm spacing, and subtle dotted dividers for effortless scanning.',
      thumbType: 'nordic'
    },
    {
      id: 'monogram-slate',
      docType: 'cv',
      name: 'Monogram Slate',
      badge: 'ATS-Friendly',
      layoutType: 'single',
      tag: 'Monogram',
      description: 'Sharp initials monogram emblem paired with clean slate rules and crisp pill tags.',
      thumbType: 'monogram'
    },
    {
      id: 'compact-matrix',
      docType: 'cv',
      name: 'Compact Matrix',
      badge: '100% ATS-Safe',
      layoutType: 'single',
      tag: 'High-Density',
      description: 'Maximum information density with streamlined header and multi-column skills matrix.',
      thumbType: 'matrix'
    },
    {
      id: 'modern-two-col',
      docType: 'cv',
      name: 'Modern Left Sidebar',
      badge: 'Two-Column',
      layoutType: 'two-col',
      tag: 'Left Sidebar',
      description: 'Tinted left sidebar for contact, skills, and languages paired with a spacious main column.',
      thumbType: 'two-col'
    },
    {
      id: 'right-sidebar',
      docType: 'cv',
      name: 'Modern Right Sidebar',
      badge: 'Two-Column',
      layoutType: 'two-col',
      tag: 'Right Sidebar',
      description: 'Main experience column first for clean reading flow, with skills and details in a right sidebar.',
      thumbType: 'right-col'
    },
    {
      id: 'dark-sidebar',
      docType: 'cv',
      name: 'Midnight Sidebar',
      badge: 'Two-Column',
      layoutType: 'two-col',
      tag: 'Contrast',
      description: 'High-contrast deep slate left sidebar with crisp light text and bright main canvas.',
      thumbType: 'dark-col'
    },
    {
      id: 'dual-band',
      docType: 'cv',
      name: 'Dual-Band Split',
      badge: 'Two-Column',
      layoutType: 'two-col',
      tag: 'Banner + Cols',
      description: 'Full-width colored masthead banner over an organized two-column body layout.',
      thumbType: 'dual-band'
    },
    {
      id: 'editorial-sidebar',
      docType: 'cv',
      name: 'Editorial Sidebar',
      badge: 'Two-Column',
      layoutType: 'two-col',
      tag: 'Editorial',
      description: 'Refined vertical accent border with crisp sidebar rules and classic editorial proportions.',
      thumbType: 'editorial-col'
    },

    // ======================== COVER LETTER TEMPLATES (6) ========================
    {
      id: 'cl-classic-formal',
      docType: 'cover-letter',
      name: 'Classic Formal',
      badge: '100% ATS-Safe',
      layoutType: 'single',
      tag: 'Standard',
      description: 'Clean formal letter header matching Classic ATS with crisp alignment and generous spacing.',
      thumbType: 'cl-classic'
    },
    {
      id: 'cl-split-header',
      docType: 'cover-letter',
      name: 'Split Masthead Letter',
      badge: 'ATS-Friendly',
      layoutType: 'single',
      tag: 'Split Header',
      description: 'Asymmetric sender masthead matching Modern Split Header for cohesive applications.',
      thumbType: 'cl-split'
    },
    {
      id: 'cl-executive-banner',
      docType: 'cover-letter',
      name: 'Executive Banner Letter',
      badge: 'Modern',
      layoutType: 'single',
      tag: 'Banner',
      description: 'Bold colored header banner paired with clean formal correspondence typography.',
      thumbType: 'cl-banner'
    },
    {
      id: 'cl-modern-sidebar',
      docType: 'cover-letter',
      name: 'Sidebar Contact Letter',
      badge: 'Two-Column',
      layoutType: 'two-col',
      tag: 'Sidebar',
      description: 'Tinted left sidebar holding sender details and recipient metadata beside the letter body.',
      thumbType: 'cl-sidebar'
    },
    {
      id: 'cl-framed-minimal',
      docType: 'cover-letter',
      name: 'Framed Editorial Letter',
      badge: '100% ATS-Safe',
      layoutType: 'single',
      tag: 'Minimalist',
      description: 'Framed typographic header matching Framed Minimalist with refined editorial margins.',
      thumbType: 'cl-framed'
    },
    {
      id: 'cl-crisp-band',
      docType: 'cover-letter',
      name: 'Crisp Band Letter',
      badge: '100% ATS-Safe',
      layoutType: 'single',
      tag: 'Header Band',
      description: 'Top accent stripe and tinted header band matching Crisp Header Band CV.',
      thumbType: 'cl-band'
    }
  ];

  function getInitials(name) {
    var parts = String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return 'CV';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderPhoto(basics) {
    if (!basics.showPhoto || !basics.photo) return '';
    return '<img class="cv-photo" src="' + md.escapeHtml(basics.photo) + '" alt="' + md.escapeHtml(basics.fullName || 'Profile photo') + '" />';
  }

  function renderContactItems(basics, style) {
    var clickable = !style || style.clickableLinks !== false;
    var fields = [
      basics.email,
      basics.phone,
      basics.location,
      basics.website,
      basics.linkedin
    ].filter(function (v) {
      return v && String(v).trim();
    });

    if (!fields.length) return '';
    return (
      '<div class="cv-contact-list">' +
      fields
        .map(function (val) {
          return '<span class="cv-contact-item">' + md.renderContactValue(val, clickable) + '</span>';
        })
        .join('') +
      '</div>'
    );
  }

  function renderBullets(text, style) {
    var clickable = !style || style.clickableLinks !== false;
    var lines = md.parseBulletLines(text);
    if (!lines.length) return '';
    return (
      '<ul class="cv-bullets">' +
      lines
        .map(function (line) {
          return '<li>' + md.renderInlineMarkdownWithLinks(line, clickable) + '</li>';
        })
        .join('') +
      '</ul>'
    );
  }

  function renderEntryItem(fields, opts) {
    var entryExtraClass = opts.timeline ? ' cv-timeline-entry' : '';
    var titleHtml = md.escapeHtml(fields.title || '');
    var dateHtml = md.escapeHtml(fields.dateRange || '');
    var subHtml = fields.sub ? '<div class="cv-entry-sub"><span>' + fields.sub + '</span></div>' : '';
    var bodyHtml = fields.bodyHtml || '';

    if (opts.railLayout) {
      return (
        '<div class="cv-entry cv-entry-rail">' +
        '<div class="cv-rail-date">' +
        (dateHtml ? '<span class="cv-entry-date">' + dateHtml + '</span>' : '') +
        '</div>' +
        '<div class="cv-rail-body">' +
        '<div class="cv-entry-title">' + titleHtml + '</div>' +
        subHtml +
        bodyHtml +
        '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="cv-entry' + entryExtraClass + '">' +
      '<div class="cv-entry-head">' +
      '<span class="cv-entry-title">' + titleHtml + '</span>' +
      '<span class="cv-entry-date">' + dateHtml + '</span>' +
      '</div>' +
      subHtml +
      bodyHtml +
      '</div>'
    );
  }

  function renderSectionBody(sectionId, data, options) {
    var opts = options || {};
    var style = data.style || {};
    var clickable = style.clickableLinks !== false;

    if (sectionId === 'summary') {
      if (!data.summary || !data.summary.trim()) return '';
      return '<p class="cv-summary">' + md.renderInlineMarkdownWithLinks(data.summary.trim(), clickable) + '</p>';
    }

    if (sectionId === 'experience') {
      if (!data.experience.length) return '';
      return data.experience
        .map(function (item) {
          var subParts = [item.company, item.location].filter(Boolean).map(md.escapeHtml).join(' • ');
          return renderEntryItem(
            {
              title: item.role || 'Role',
              dateRange: item.dateRange || '',
              sub: subParts,
              bodyHtml: renderBullets(item.bullets, style)
            },
            opts
          );
        })
        .join('');
    }

    if (sectionId === 'projects') {
      if (!data.projects.length) return '';
      return data.projects
        .map(function (item) {
          var subArr = [];
          if (item.role) subArr.push(md.escapeHtml(item.role));
          if (item.link) subArr.push(md.renderContactValue(item.link, clickable));
          return renderEntryItem(
            {
              title: item.name || 'Project',
              dateRange: item.dateRange || '',
              sub: subArr.join(' • '),
              bodyHtml: renderBullets(item.bullets, style)
            },
            opts
          );
        })
        .join('');
    }

    if (sectionId === 'education') {
      if (!data.education.length) return '';
      return data.education
        .map(function (item) {
          var subParts = [item.institution, item.location].filter(Boolean).map(md.escapeHtml).join(' • ');
          var detailsHtml =
            item.details && item.details.trim()
              ? '<div class="cv-summary" style="margin-top:2px;">' + md.renderInlineMarkdownWithLinks(item.details.trim(), clickable) + '</div>'
              : '';
          return renderEntryItem(
            {
              title: item.degree || 'Degree',
              dateRange: item.dateRange || '',
              sub: subParts,
              bodyHtml: detailsHtml
            },
            opts
          );
        })
        .join('');
    }

    if (sectionId === 'skills') {
      if (!data.skills.length) return '';
      if (opts.skillPills || opts.skillPillsSolid) {
        var pillClass = opts.skillPillsSolid ? 'cv-skill-pill cv-skill-pill-solid' : 'cv-skill-pill';
        return data.skills
          .map(function (grp) {
            var tokens = String(grp.items || '')
              .split(',')
              .map(function (t) {
                return t.trim();
              })
              .filter(Boolean);
            return (
              '<div class="cv-entry">' +
              (grp.category ? '<div class="cv-entry-title" style="font-size:8.8pt;">' + md.escapeHtml(grp.category) + '</div>' : '') +
              '<div class="cv-skill-pill-wrap">' +
              tokens
                .map(function (tok) {
                  return '<span class="' + pillClass + '">' + md.escapeHtml(tok) + '</span>';
                })
                .join('') +
              '</div>' +
              '</div>'
            );
          })
          .join('');
      }

      var containerClass = opts.skillGrid3 ? 'cv-skill-grid cv-skill-grid-3' : opts.skillGrid ? 'cv-skill-grid' : 'cv-skill-groups';
      return (
        '<div class="' +
        containerClass +
        '">' +
        data.skills
          .map(function (grp) {
            return (
              '<div class="cv-skill-row">' +
              (grp.category ? '<strong>' + md.escapeHtml(grp.category) + ':</strong> ' : '') +
              md.escapeHtml(grp.items || '') +
              '</div>'
            );
          })
          .join('') +
        '</div>'
      );
    }

    if (sectionId === 'certifications') {
      if (!data.certifications.length) return '';
      return (
        '<div class="cv-kv-list">' +
        data.certifications
          .map(function (c) {
            var left = [c.name, c.issuer].filter(Boolean).map(md.escapeHtml).join(' — ');
            return (
              '<div class="cv-kv-row">' +
              '<span><strong>' + left + '</strong></span>' +
              '<span class="cv-entry-date">' + md.escapeHtml(c.date || '') + '</span>' +
              '</div>'
            );
          })
          .join('') +
        '</div>'
      );
    }

    if (sectionId === 'languages') {
      if (!data.languages.length) return '';
      return (
        '<div class="cv-kv-list">' +
        data.languages
          .map(function (l) {
            return (
              '<div class="cv-kv-row">' +
              '<span><strong>' + md.escapeHtml(l.name || '') + '</strong></span>' +
              '<span class="cv-entry-date">' + md.escapeHtml(l.proficiency || '') + '</span>' +
              '</div>'
            );
          })
          .join('') +
        '</div>'
      );
    }

    var customEntries = (data.customSections && data.customSections[sectionId]) || [];
    if (!customEntries.length) return '';
    return customEntries
      .map(function (item) {
        return renderEntryItem(
          {
            title: item.title || 'Item',
            dateRange: item.dateRange || '',
            sub: item.subtitle ? md.escapeHtml(item.subtitle) : '',
            bodyHtml: renderBullets(item.bullets, style)
          },
          opts
        );
      })
      .join('');
  }

  function renderSectionBlock(meta, data, options) {
    if (!meta.visible) return '';
    var bodyHtml = renderSectionBody(meta.id, data, options);
    if (!bodyHtml) return '';
    var opts = options || {};
    var secAttrs =
      'data-jump-section="' +
      md.escapeHtml(meta.id) +
      '"' +
      (meta.fontScale === 'sm' || meta.fontScale === 'lg' ? ' data-sec-size="' + meta.fontScale + '"' : '') +
      (meta.spacing === 'tight' || meta.spacing === 'airy' ? ' data-sec-gap="' + meta.spacing + '"' : '');
    if (opts.swissGrid) {
      return (
        '<section class="cv-section cv-swiss-section" ' +
        secAttrs +
        '>' +
        '<h2 class="cv-section-title">' +
        md.escapeHtml(meta.title) +
        '</h2>' +
        '<div class="cv-swiss-body">' +
        bodyHtml +
        '</div>' +
        '</section>'
      );
    }
    return (
      '<section class="cv-section" ' +
      secAttrs +
      '>' +
      '<h2 class="cv-section-title">' +
      md.escapeHtml(meta.title) +
      '</h2>' +
      bodyHtml +
      '</section>'
    );
  }

  function renderStandardSingleColumn(templateClass, data, options) {
    var b = data.basics;
    var opts = options || {};
    var sectionsHtml = data.sectionsMeta
      .map(function (meta) {
        return renderSectionBlock(meta, data, opts);
      })
      .join('');

    var monogramHtml = opts.monogram
      ? '<div class="cv-monogram" aria-hidden="true">' + md.escapeHtml(getInitials(b.fullName)) + '</div>'
      : '';

    return (
      '<div class="' +
      templateClass +
      '">' +
      '<header class="cv-header" data-jump-section="basics">' +
      (b.showPhoto && b.photo ? renderPhoto(b) : monogramHtml) +
      '<div class="cv-header-main">' +
      '<h1 class="cv-name">' +
      md.escapeHtml(b.fullName || 'Your Name') +
      '</h1>' +
      (b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '') +
      renderContactItems(b, data.style) +
      '</div>' +
      '</header>' +
      sectionsHtml +
      '</div>'
    );
  }

  function renderTwoColLayout(templateClass, data, opts) {
    var b = data.basics;
    var cfg = opts || {};
    var sidebarIds = { skills: true, languages: true, certifications: true };

    function isSidebarSection(m) {
      if (m.column === 'left') return !cfg.rightSidebar;
      if (m.column === 'right') return Boolean(cfg.rightSidebar);
      return Boolean(sidebarIds[m.id]);
    }

    var sidebarHtml = data.sectionsMeta
      .filter(isSidebarSection)
      .map(function (m) {
        return renderSectionBlock(m, data, { skillPills: cfg.skillPills !== false });
      })
      .join('');

    var mainHtml = data.sectionsMeta
      .filter(function (m) {
        return !isSidebarSection(m);
      })
      .map(function (m) {
        return renderSectionBlock(m, data, { timeline: Boolean(cfg.timeline) });
      })
      .join('');

    if (cfg.headerInMain) {
      var headerMainHtml =
        '<header class="cv-header-main-top" data-jump-section="basics">' +
        renderPhoto(b) +
        '<div>' +
        '<h1 class="cv-name">' + md.escapeHtml(b.fullName || 'Your Name') + '</h1>' +
        (b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '') +
        '</div>' +
        '</header>';
      var contactBlock =
        '<div class="cv-section" data-jump-section="basics">' +
        '<h2 class="cv-section-title">Contact</h2>' +
        renderContactItems(b, data.style) +
        '</div>';

      if (cfg.rightSidebar) {
        return (
          '<div class="' + templateClass + '">' +
          '<div class="cv-main">' + headerMainHtml + mainHtml + '</div>' +
          '<aside class="cv-sidebar">' + contactBlock + sidebarHtml + '</aside>' +
          '</div>'
        );
      }
    }

    var sideHeader =
      '<header class="cv-header-side" data-jump-section="basics">' +
      renderPhoto(b) +
      '<div>' +
      '<h1 class="cv-name">' + md.escapeHtml(b.fullName || 'Your Name') + '</h1>' +
      (b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '') +
      '</div>' +
      renderContactItems(b, data.style) +
      '</header>';

    if (cfg.rightSidebar) {
      return (
        '<div class="' + templateClass + '">' +
        '<div class="cv-main">' + mainHtml + '</div>' +
        '<aside class="cv-sidebar">' + sideHeader + sidebarHtml + '</aside>' +
        '</div>'
      );
    }

    return (
      '<div class="' + templateClass + '">' +
      '<aside class="cv-sidebar">' + sideHeader + sidebarHtml + '</aside>' +
      '<div class="cv-main">' + mainHtml + '</div>' +
      '</div>'
    );
  }

  function renderDualBandLayout(data) {
    var b = data.basics;
    var sidebarIds = { skills: true, languages: true, certifications: true };

    function isSidebarSection(m) {
      if (m.column === 'left') return true;
      if (m.column === 'right') return false;
      return Boolean(sidebarIds[m.id]);
    }

    var sidebarHtml = data.sectionsMeta
      .filter(isSidebarSection)
      .map(function (m) {
        return renderSectionBlock(m, data, { skillPills: true });
      })
      .join('');

    var mainHtml = data.sectionsMeta
      .filter(function (m) {
        return !isSidebarSection(m);
      })
      .map(function (m) {
        return renderSectionBlock(m, data, {});
      })
      .join('');

    return (
      '<div class="tpl-dual-band">' +
      '<header class="cv-banner" data-jump-section="basics">' +
      renderPhoto(b) +
      '<div style="flex:1;">' +
      '<h1 class="cv-name">' + md.escapeHtml(b.fullName || 'Your Name') + '</h1>' +
      (b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '') +
      renderContactItems(b, data.style) +
      '</div>' +
      '</header>' +
      '<div class="cv-dual-cols">' +
      '<aside class="cv-sidebar">' + sidebarHtml + '</aside>' +
      '<div class="cv-main">' + mainHtml + '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function renderSplitHeaderLayout(templateClass, data, options) {
    var b = data.basics;
    var sectionsHtml = data.sectionsMeta
      .map(function (meta) {
        return renderSectionBlock(meta, data, options);
      })
      .join('');

    return (
      '<div class="' +
      templateClass +
      '">' +
      '<header class="cv-header" data-jump-section="basics">' +
      '<div class="cv-header-left">' +
      renderPhoto(b) +
      '<div>' +
      '<h1 class="cv-name">' +
      md.escapeHtml(b.fullName || 'Your Name') +
      '</h1>' +
      (b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '') +
      '</div>' +
      '</div>' +
      renderContactItems(b, data.style) +
      '</header>' +
      sectionsHtml +
      '</div>'
    );
  }

  function renderCreativeAccent(data) {
    var b = data.basics;
    var sectionsHtml = data.sectionsMeta
      .map(function (meta) {
        return renderSectionBlock(meta, data, { timeline: true });
      })
      .join('');

    return (
      '<div class="tpl-creative-accent">' +
      '<header class="cv-banner" data-jump-section="basics">' +
      renderPhoto(b) +
      '<div style="flex:1;">' +
      '<h1 class="cv-name">' +
      md.escapeHtml(b.fullName || 'Your Name') +
      '</h1>' +
      (b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '') +
      renderContactItems(b, data.style) +
      '</div>' +
      '</header>' +
      '<div class="cv-body">' +
      sectionsHtml +
      '</div>' +
      '</div>'
    );
  }

  // ========================================================================
  // Cover Letter Renderers
  // ========================================================================
  function renderCoverLetterBodyHtml(data) {
    var l = data.letter || {};
    var opts = data.letterOptions || {};
    var style = data.style || {};
    var clickable = style.clickableLinks !== false;

    var recipientLines = [
      l.recipientName,
      l.recipientTitle,
      l.companyName,
      l.companyAddress
    ]
      .filter(function (v) {
        return v && String(v).trim();
      })
      .map(function (v) {
        return '<div>' + md.escapeHtml(v.trim()) + '</div>';
      })
      .join('');

    var paragraphs = String(l.body || '')
      .split(/\n\s*\n/)
      .map(function (p) {
        return p.trim();
      })
      .filter(Boolean);

    var bodyHtml = paragraphs
      .map(function (p) {
        var withBreaks = md.renderInlineMarkdownWithLinks(p, clickable).replace(/\r?\n/g, '<br />');
        return '<p class="cl-paragraph">' + withBreaks + '</p>';
      })
      .join('');

    return (
      (l.date ? '<div class="cl-date" data-jump-section="letter-meta">' + md.escapeHtml(l.date) + '</div>' : '') +
      (opts.showRecipient !== false && recipientLines
        ? '<div class="cl-recipient" data-jump-section="letter-meta">' + recipientLines + '</div>'
        : '') +
      (opts.showSubject !== false && l.subject
        ? '<div class="cl-subject" data-jump-section="letter-meta"><strong>Re:</strong> ' + md.escapeHtml(l.subject) + '</div>'
        : '') +
      (l.salutation ? '<div class="cl-salutation" data-jump-section="letter-body">' + md.escapeHtml(l.salutation) + '</div>' : '') +
      '<div class="cl-body" data-jump-section="letter-body">' +
      bodyHtml +
      '</div>' +
      (opts.showSignature !== false
        ? '<div class="cl-signature" data-jump-section="letter-closing">' +
          (l.closing ? '<div class="cl-closing">' + md.escapeHtml(l.closing) + '</div>' : '') +
          (l.signatureName ? '<div class="cl-sign-name">' + md.escapeHtml(l.signatureName) + '</div>' : '') +
          '</div>'
        : '')
    );
  }

  function renderCoverLetterHeader(b, data, variant) {
    var opts = data.letterOptions || {};
    var headlineHtml = opts.showHeadline !== false && b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '';

    if (variant === 'split') {
      return (
        '<header class="cv-header" data-jump-section="basics">' +
        '<div class="cv-header-left">' +
        renderPhoto(b) +
        '<div>' +
        '<h1 class="cv-name">' + md.escapeHtml(b.fullName || 'Your Name') + '</h1>' +
        headlineHtml +
        '</div>' +
        '</div>' +
        renderContactItems(b, data.style) +
        '</header>'
      );
    }

    if (variant === 'banner') {
      return (
        '<header class="cv-banner" data-jump-section="basics">' +
        renderPhoto(b) +
        '<div style="flex:1;">' +
        '<h1 class="cv-name">' + md.escapeHtml(b.fullName || 'Your Name') + '</h1>' +
        headlineHtml +
        renderContactItems(b, data.style) +
        '</div>' +
        '</header>'
      );
    }

    return (
      '<header class="cv-header" data-jump-section="basics">' +
      renderPhoto(b) +
      '<div class="cv-header-main">' +
      '<h1 class="cv-name">' + md.escapeHtml(b.fullName || 'Your Name') + '</h1>' +
      headlineHtml +
      renderContactItems(b, data.style) +
      '</div>' +
      '</header>'
    );
  }

  function renderCoverLetterTemplate(templateId, data) {
    var b = data.basics;
    var opts = data.letterOptions || {};
    var letterHtml = renderCoverLetterBodyHtml(data);

    if (templateId === 'cl-split-header') {
      return (
        '<div class="tpl-split-header tpl-cover-letter">' +
        renderCoverLetterHeader(b, data, 'split') +
        '<div class="cl-content">' + letterHtml + '</div>' +
        '</div>'
      );
    }

    if (templateId === 'cl-executive-banner') {
      return (
        '<div class="tpl-creative-accent tpl-cover-letter">' +
        renderCoverLetterHeader(b, data, 'banner') +
        '<div class="cv-body cl-content">' + letterHtml + '</div>' +
        '</div>'
      );
    }

    if (templateId === 'cl-modern-sidebar') {
      var l = data.letter || {};
      var headlineHtml = opts.showHeadline !== false && b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '';
      return (
        '<div class="tpl-modern-two-col tpl-cover-letter">' +
        '<aside class="cv-sidebar">' +
        '<header class="cv-header-side" data-jump-section="basics">' +
        renderPhoto(b) +
        '<div>' +
        '<h1 class="cv-name">' + md.escapeHtml(b.fullName || 'Your Name') + '</h1>' +
        headlineHtml +
        '</div>' +
        renderContactItems(b, data.style) +
        '</header>' +
        (l.date
          ? '<div class="cv-section" data-jump-section="letter-meta"><h2 class="cv-section-title">Date</h2><p class="cv-summary">' +
            md.escapeHtml(l.date) +
            '</p></div>'
          : '') +
        (opts.showRecipient !== false && (l.companyName || l.recipientName)
          ? '<div class="cv-section" data-jump-section="letter-meta"><h2 class="cv-section-title">Recipient</h2><div class="cv-summary">' +
            [l.recipientName, l.recipientTitle, l.companyName, l.companyAddress]
              .filter(Boolean)
              .map(function (x) {
                return '<div>' + md.escapeHtml(x) + '</div>';
              })
              .join('') +
            '</div></div>'
          : '') +
        '</aside>' +
        '<div class="cv-main cl-content">' +
        (opts.showSubject !== false && l.subject
          ? '<div class="cl-subject" data-jump-section="letter-meta"><strong>Re:</strong> ' + md.escapeHtml(l.subject) + '</div>'
          : '') +
        (l.salutation ? '<div class="cl-salutation" data-jump-section="letter-body">' + md.escapeHtml(l.salutation) + '</div>' : '') +
        '<div class="cl-body" data-jump-section="letter-body">' +
        String(l.body || '')
          .split(/\n\s*\n/)
          .map(function (p) { return p.trim(); })
          .filter(Boolean)
          .map(function (p) {
            return '<p class="cl-paragraph">' + md.renderInlineMarkdownWithLinks(p, !data.style || data.style.clickableLinks !== false).replace(/\r?\n/g, '<br />') + '</p>';
          })
          .join('') +
        '</div>' +
        (opts.showSignature !== false
          ? '<div class="cl-signature" data-jump-section="letter-closing">' +
            (l.closing ? '<div class="cl-closing">' + md.escapeHtml(l.closing) + '</div>' : '') +
            (l.signatureName ? '<div class="cl-sign-name">' + md.escapeHtml(l.signatureName) + '</div>' : '') +
            '</div>'
          : '') +
        '</div>' +
        '</div>'
      );
    }

    if (templateId === 'cl-framed-minimal') {
      return (
        '<div class="tpl-framed-minimal tpl-cover-letter">' +
        renderCoverLetterHeader(b, data, 'standard') +
        '<div class="cl-content">' + letterHtml + '</div>' +
        '</div>'
      );
    }

    if (templateId === 'cl-crisp-band') {
      return (
        '<div class="tpl-crisp-band tpl-cover-letter">' +
        renderCoverLetterHeader(b, data, 'standard') +
        '<div class="cl-content cl-content-padded">' + letterHtml + '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="tpl-classic-ats tpl-cover-letter">' +
      renderCoverLetterHeader(b, data, 'standard') +
      '<div class="cl-content">' + letterHtml + '</div>' +
      '</div>'
    );
  }

  // ========================================================================
  // Custom Blueprint Template Renderer (Supports both CV and Cover Letter)
  // ========================================================================
  function renderBlueprintTopHeader(b, data, tpl) {
    var headerStyle = tpl.headerStyle || 'left';
    var photoAlign = tpl.photoAlign === 'right' ? 'right' : 'left';
    var summaryHtml =
      tpl.summaryInHeader && data.summary && data.summary.trim()
        ? '<p class="cv-header-summary">' + md.renderInlineMarkdownWithLinks(data.summary.trim(), !data.style || data.style.clickableLinks !== false) + '</p>'
        : '';

    if (headerStyle === 'split') {
      return (
        '<header class="cv-header" data-jump-section="basics">' +
        '<div class="cv-header-left">' +
        (photoAlign === 'left' ? renderPhoto(b) : '') +
        '<div><h1 class="cv-name">' + md.escapeHtml(b.fullName || 'Your Name') + '</h1>' +
        (b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '') +
        '</div>' +
        (photoAlign === 'right' ? renderPhoto(b) : '') +
        '</div>' +
        renderContactItems(b, data.style) +
        '</header>'
      );
    }

    if (headerStyle === 'banner-contact-bar') {
      return (
        '<div class="bp-banner-wrap" data-jump-section="basics">' +
        '<header class="cv-header bp-photo-' + photoAlign + '">' +
        (photoAlign === 'left' ? renderPhoto(b) : '') +
        '<div class="cv-header-main"><h1 class="cv-name">' + md.escapeHtml(b.fullName || 'Your Name') + '</h1>' +
        (b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '') +
        summaryHtml +
        '</div>' +
        (photoAlign === 'right' ? renderPhoto(b) : '') +
        '</header>' +
        '<div class="bp-contact-bar">' +
        renderContactItems(b, data.style) +
        '</div>' +
        '</div>'
      );
    }

    return (
      '<header class="cv-header bp-photo-' + photoAlign + '" data-jump-section="basics">' +
      (photoAlign === 'left' ? renderPhoto(b) : '') +
      '<div class="cv-header-main"><h1 class="cv-name">' + md.escapeHtml(b.fullName || 'Your Name') + '</h1>' +
      (b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '') +
      summaryHtml +
      renderContactItems(b, data.style) +
      '</div>' +
      (photoAlign === 'right' ? renderPhoto(b) : '') +
      '</header>'
    );
  }

  function renderCustomBlueprint(tpl, data) {
    var b = data.basics;
    var layout = tpl.layout || 'single';
    var headerStyle = tpl.headerStyle || 'left';
    var sectionStyle = tpl.sectionStyle || 'underline';
    var sidebarTheme = tpl.sidebarTheme || 'soft';
    var entryStyle = tpl.entryStyle || 'standard';
    var skillsStyle = tpl.skillsStyle || 'list';
    var defaultW = layout === 'two-col-split' ? 50 : 33;
    var sidebarW = Math.max(24, Math.min(60, Number(tpl.sidebarWidth) || defaultW));
    var bannerHex = tpl.bannerColor ? md.normalizeHex(tpl.bannerColor) : '';

    var classes = [
      'tpl-blueprint',
      'bp-layout-' + layout,
      'bp-header-' + headerStyle,
      'bp-sec-' + sectionStyle,
      'bp-side-' + sidebarTheme
    ].join(' ');

    var inlineStyle = '--cv-sidebar-width: ' + sidebarW + '%;';
    if (bannerHex) {
      inlineStyle += '--cv-banner-bg: ' + bannerHex + ';--cv-banner-contrast: ' + md.getContrastTextColor(bannerHex) + ';';
    }

    if (data.docType === 'cover-letter') {
      var letterHtml = renderCoverLetterBodyHtml(data);
      if (layout === 'single' || layout === 'two-col-split') {
        return (
          '<div class="' + classes + ' tpl-cover-letter" style="' + inlineStyle + '">' +
          renderBlueprintTopHeader(b, data, tpl) +
          '<div class="bp-body cl-content">' + letterHtml + '</div>' +
          '</div>'
        );
      }

      var sideHeaderCl =
        '<header class="cv-header-side" data-jump-section="basics">' +
        renderPhoto(b) +
        '<div><h1 class="cv-name">' + md.escapeHtml(b.fullName || 'Your Name') + '</h1>' +
        (b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '') +
        '</div>' +
        renderContactItems(b, data.style) +
        '</header>';

      return (
        '<div class="' + classes + ' tpl-cover-letter" style="' + inlineStyle + '">' +
        (layout === 'right-sidebar'
          ? '<div class="cv-main cl-content">' + letterHtml + '</div><aside class="cv-sidebar">' + sideHeaderCl + '</aside>'
          : '<aside class="cv-sidebar">' + sideHeaderCl + '</aside><div class="cv-main cl-content">' + letterHtml + '</div>') +
        '</div>'
      );
    }

    var opts = {
      railLayout: entryStyle === 'rail',
      timeline: entryStyle === 'timeline',
      skillPills: skillsStyle === 'pills',
      skillPillsSolid: skillsStyle === 'pills-solid',
      skillGrid: skillsStyle === 'grid'
    };

    var visibleMetas = data.sectionsMeta.filter(function (m) {
      if (tpl.summaryInHeader && m.id === 'summary') return false;
      return true;
    });

    if (layout === 'single') {
      var allSections = visibleMetas
        .map(function (m) {
          return renderSectionBlock(m, data, opts);
        })
        .join('');

      return (
        '<div class="' + classes + '" style="' + inlineStyle + '">' +
        renderBlueprintTopHeader(b, data, tpl) +
        '<div class="bp-body">' + allSections + '</div>' +
        '</div>'
      );
    }

    // Two-column or Sidebar placement using sectionColumns map
    var sectionCols = tpl.sectionColumns || {};
    var defaultSidebarIds = { skills: true, languages: true, certifications: true };

    function isSectionInLeft(m) {
      if (m.column === 'left') return true;
      if (m.column === 'right') return false;
      if (sectionCols[m.id] === 'left') return true;
      if (sectionCols[m.id] === 'right') return false;
      if (layout === 'left-sidebar') return Boolean(defaultSidebarIds[m.id]);
      if (layout === 'right-sidebar') return !defaultSidebarIds[m.id];
      // two-col-split default: experience + education on left, rest on right
      return m.id === 'summary' || m.id === 'experience' || m.id === 'education';
    }

    var leftSections = visibleMetas
      .filter(isSectionInLeft)
      .map(function (m) {
        return renderSectionBlock(m, data, opts);
      })
      .join('');

    var rightSections = visibleMetas
      .filter(function (m) {
        return !isSectionInLeft(m);
      })
      .map(function (m) {
        return renderSectionBlock(m, data, opts);
      })
      .join('');

    var hasTopHeader =
      layout === 'two-col-split' ||
      headerStyle === 'banner' ||
      headerStyle === 'banner-contact-bar' ||
      headerStyle === 'tinted';

    if (hasTopHeader) {
      var leftClass = layout === 'left-sidebar' ? 'cv-sidebar' : 'cv-main';
      var rightClass = layout === 'right-sidebar' ? 'cv-sidebar' : layout === 'two-col-split' ? 'cv-main bp-split-right' : 'cv-main';
      return (
        '<div class="' + classes + ' bp-has-top-header" style="' + inlineStyle + '">' +
        renderBlueprintTopHeader(b, data, tpl) +
        '<div class="bp-cols">' +
        '<div class="' + leftClass + '">' + leftSections + '</div>' +
        '<div class="' + rightClass + '">' + rightSections + '</div>' +
        '</div>' +
        '</div>'
      );
    }

    var sideHeaderCv =
      '<header class="cv-header-side" data-jump-section="basics">' +
      renderPhoto(b) +
      '<div><h1 class="cv-name">' + md.escapeHtml(b.fullName || 'Your Name') + '</h1>' +
      (b.headline ? '<div class="cv-headline">' + md.escapeHtml(b.headline) + '</div>' : '') +
      '</div>' +
      renderContactItems(b, data.style) +
      '</header>';

    if (layout === 'right-sidebar') {
      return (
        '<div class="' + classes + '" style="' + inlineStyle + '">' +
        '<div class="cv-main">' + leftSections + '</div>' +
        '<aside class="cv-sidebar">' + sideHeaderCv + rightSections + '</aside>' +
        '</div>'
      );
    }

    return (
      '<div class="' + classes + '" style="' + inlineStyle + '">' +
      '<aside class="cv-sidebar">' + sideHeaderCv + leftSections + '</aside>' +
      '<div class="cv-main">' + rightSections + '</div>' +
      '</div>'
    );
  }

  function renderTemplate(templateId, data, explicitTemplateObj) {
    if (explicitTemplateObj && (explicitTemplateObj.isCustom || explicitTemplateObj.layout)) {
      return renderCustomBlueprint(explicitTemplateObj, data);
    }

    var customTpl = CVApp.store && CVApp.store.getCustomTemplateById ? CVApp.store.getCustomTemplateById(templateId) : null;
    if (customTpl) {
      return renderCustomBlueprint(customTpl, data);
    }

    if (data.docType === 'cover-letter') {
      return renderCoverLetterTemplate(templateId, data);
    }

    var resolvedId = CVApp.store && CVApp.store.resolveTemplateId ? CVApp.store.resolveTemplateId(templateId, data.docType) : templateId;

    switch (resolvedId) {
      case 'academic-serif':
        return renderStandardSingleColumn('tpl-academic-serif', data, {});
      case 'left-rail':
        return renderStandardSingleColumn('tpl-left-rail', data, { railLayout: true, skillPills: true });
      case 'crisp-band':
        return renderStandardSingleColumn('tpl-crisp-band', data, { skillGrid: true });
      case 'framed-minimal':
        return renderStandardSingleColumn('tpl-framed-minimal', data, { skillPills: true });
      case 'split-header':
        return renderSplitHeaderLayout('tpl-split-header', data, { skillGrid: true });
      case 'executive-minimal':
        return renderStandardSingleColumn('tpl-executive-minimal', data, {});
      case 'tech-compact':
        return renderSplitHeaderLayout('tpl-tech-compact', data, { skillGrid: true });
      case 'creative-accent':
        return renderCreativeAccent(data);
      case 'swiss-grid':
        return renderStandardSingleColumn('tpl-swiss-grid', data, { swissGrid: true, skillGrid: true });
      case 'nordic-clean':
        return renderStandardSingleColumn('tpl-nordic-clean', data, { skillPills: true });
      case 'monogram-slate':
        return renderStandardSingleColumn('tpl-monogram-slate', data, { monogram: true, skillPills: true });
      case 'compact-matrix':
        return renderStandardSingleColumn('tpl-compact-matrix', data, { skillGrid3: true });
      case 'modern-two-col':
        return renderTwoColLayout('tpl-modern-two-col', data, { skillPills: true });
      case 'right-sidebar':
        return renderTwoColLayout('tpl-right-sidebar', data, { rightSidebar: true, headerInMain: true, skillPills: true });
      case 'dark-sidebar':
        return renderTwoColLayout('tpl-dark-sidebar', data, { skillPills: true });
      case 'dual-band':
        return renderDualBandLayout(data);
      case 'editorial-sidebar':
        return renderTwoColLayout('tpl-editorial-sidebar', data, { skillPills: true });
      case 'classic-ats':
      default:
        return renderStandardSingleColumn('tpl-classic-ats', data, {});
    }
  }

  function renderThumbnail(tpl) {
    if (tpl && tpl.isCustom) {
      var isSide = tpl.layout === 'left-sidebar' || tpl.layout === 'right-sidebar';
      var isRight = tpl.layout === 'right-sidebar';
      var isDark = tpl.sidebarTheme === 'dark' || tpl.sidebarTheme === 'solid';
      var hasBanner = tpl.headerStyle === 'banner' || tpl.headerStyle === 'tinted';
      if (isSide) {
        var sideBlock =
          '<div class="thumb-side" style="' +
          (isDark ? 'background:#1e293b;' : '') +
          '"><div class="thumb-bar" style="' +
          (isDark ? 'background:#ffffff;' : '') +
          '"></div><div class="thumb-line"></div><div class="thumb-line short"></div><div class="thumb-line"></div></div>';
        var mainBlock =
          '<div class="thumb-main"><div class="thumb-line"></div><div class="thumb-line short"></div><div class="thumb-line"></div><div class="thumb-line"></div></div>';
        return (
          '<div class="template-thumb">' +
          (hasBanner ? '<div class="thumb-bar" style="height:18px;background:var(--ui-primary);margin-bottom:4px;"></div>' : '') +
          '<div class="thumb-cols" style="' + (isRight ? 'grid-template-columns:1fr 36%;' : '') + '">' +
          (isRight ? mainBlock + sideBlock : sideBlock + mainBlock) +
          '</div></div>'
        );
      }
      return (
        '<div class="template-thumb">' +
        (hasBanner
          ? '<div class="thumb-bar" style="height:22px;background:var(--ui-primary);"></div>'
          : '<div class="thumb-bar" style="width:60%;' + (tpl.headerStyle === 'centered' ? 'margin:0 auto;' : '') + '"></div>') +
        '<div class="thumb-line short"></div>' +
        '<div class="thumb-line" style="margin-top:4px;"></div>' +
        '<div class="thumb-line"></div>' +
        '<div class="thumb-line short"></div>' +
        '</div>'
      );
    }

    var t = (tpl && tpl.thumbType) || 'single';
    if (t === 'two-col' || t === 'editorial-col' || t === 'cl-sidebar') {
      return (
        '<div class="template-thumb">' +
        '<div class="thumb-cols">' +
        '<div class="thumb-side"><div class="thumb-bar"></div><div class="thumb-line"></div><div class="thumb-line short"></div><div class="thumb-line"></div></div>' +
        '<div class="thumb-main"><div class="thumb-line"></div><div class="thumb-line short"></div><div class="thumb-line"></div><div class="thumb-line"></div><div class="thumb-line short"></div></div>' +
        '</div>' +
        '</div>'
      );
    }
    if (t === 'right-col') {
      return (
        '<div class="template-thumb">' +
        '<div class="thumb-cols" style="grid-template-columns:1fr 36%;">' +
        '<div class="thumb-main"><div class="thumb-bar" style="width:72%;"></div><div class="thumb-line"></div><div class="thumb-line short"></div><div class="thumb-line"></div><div class="thumb-line"></div></div>' +
        '<div class="thumb-side"><div class="thumb-line"></div><div class="thumb-line short"></div><div class="thumb-pills"><span></span><span></span></div></div>' +
        '</div>' +
        '</div>'
      );
    }
    if (t === 'dark-col') {
      return (
        '<div class="template-thumb" style="padding:0;overflow:hidden;">' +
        '<div class="thumb-cols" style="height:100%;gap:0;">' +
        '<div class="thumb-side" style="background:#0f172a;border-radius:0;padding:8px;"><div class="thumb-bar" style="background:#ffffff;"></div><div class="thumb-line" style="background:#475569;"></div><div class="thumb-line short" style="background:#475569;"></div></div>' +
        '<div class="thumb-main" style="padding:8px;"><div class="thumb-line"></div><div class="thumb-line short"></div><div class="thumb-line"></div><div class="thumb-line"></div></div>' +
        '</div>' +
        '</div>'
      );
    }
    if (t === 'dual-band') {
      return (
        '<div class="template-thumb" style="padding:0;overflow:hidden;">' +
        '<div style="background:var(--ui-primary);padding:7px 10px;"><div class="thumb-bar" style="width:55%;height:8px;background:#fff;"></div></div>' +
        '<div class="thumb-cols" style="padding:7px 10px;gap:8px;">' +
        '<div class="thumb-side"><div class="thumb-line"></div><div class="thumb-line short"></div></div>' +
        '<div class="thumb-main"><div class="thumb-line"></div><div class="thumb-line"></div><div class="thumb-line short"></div></div>' +
        '</div>' +
        '</div>'
      );
    }
    if (t === 'banner' || t === 'cl-banner') {
      return (
        '<div class="template-thumb">' +
        '<div class="thumb-bar" style="height:26px;background:var(--ui-primary);"></div>' +
        '<div class="thumb-line"></div><div class="thumb-line short"></div>' +
        '<div class="thumb-line"></div><div class="thumb-line"></div>' +
        '</div>'
      );
    }
    if (t === 'centered') {
      return (
        '<div class="template-thumb" style="align-items:center;">' +
        '<div class="thumb-bar" style="width:55%;"></div>' +
        '<div class="thumb-line" style="width:75%;"></div>' +
        '<div class="thumb-line" style="width:100%;margin-top:6px;"></div>' +
        '<div class="thumb-line" style="width:100%;"></div>' +
        '<div class="thumb-line" style="width:85%;"></div>' +
        '</div>'
      );
    }
    if (t === 'academic') {
      return (
        '<div class="template-thumb" style="align-items:center;gap:5px;">' +
        '<div class="thumb-bar" style="width:50%;height:10px;"></div>' +
        '<div class="thumb-line" style="width:80%;height:3px;background:#64748b;"></div>' +
        '<div class="thumb-rule"></div>' +
        '<div class="thumb-line" style="width:100%;"></div>' +
        '<div class="thumb-line" style="width:92%;"></div>' +
        '<div class="thumb-rule"></div>' +
        '<div class="thumb-line" style="width:100%;"></div>' +
        '<div class="thumb-line" style="width:78%;"></div>' +
        '</div>'
      );
    }
    if (t === 'rail') {
      return (
        '<div class="template-thumb">' +
        '<div class="thumb-accent-left"><div class="thumb-bar" style="width:65%;height:10px;"></div><div class="thumb-line short"></div></div>' +
        '<div class="thumb-rail-row"><div class="thumb-rail-date"></div><div class="thumb-rail-main"><div class="thumb-line"></div><div class="thumb-line short"></div></div></div>' +
        '<div class="thumb-rail-row"><div class="thumb-rail-date"></div><div class="thumb-rail-main"><div class="thumb-line"></div><div class="thumb-line short"></div></div></div>' +
        '<div class="thumb-pills"><span></span><span></span><span></span></div>' +
        '</div>'
      );
    }
    if (t === 'band' || t === 'cl-band') {
      return (
        '<div class="template-thumb" style="padding:0;overflow:hidden;">' +
        '<div class="thumb-band-head"><div class="thumb-bar" style="width:58%;height:10px;"></div><div class="thumb-line short"></div></div>' +
        '<div style="padding:7px 10px;display:flex;flex-direction:column;gap:5px;">' +
        '<div class="thumb-sq-row"><span class="thumb-sq"></span><div class="thumb-line" style="flex:1;"></div></div>' +
        '<div class="thumb-line"></div>' +
        '<div class="thumb-sq-row"><span class="thumb-sq"></span><div class="thumb-line" style="flex:1;"></div></div>' +
        '<div class="thumb-grid-2"><div class="thumb-line"></div><div class="thumb-line"></div></div>' +
        '</div>' +
        '</div>'
      );
    }
    if (t === 'framed' || t === 'cl-framed') {
      return (
        '<div class="template-thumb" style="gap:6px;">' +
        '<div class="thumb-framed-head"><div class="thumb-bar" style="width:60%;height:8px;"></div><div class="thumb-line" style="width:76%;"></div></div>' +
        '<div class="thumb-line" style="margin-top:2px;"></div>' +
        '<div class="thumb-line short"></div>' +
        '<div class="thumb-pills"><span></span><span></span><span></span><span></span></div>' +
        '</div>'
      );
    }
    if (t === 'split' || t === 'compact' || t === 'cl-split') {
      return (
        '<div class="template-thumb">' +
        '<div class="thumb-split-head">' +
        '<div style="flex:1;display:flex;flex-direction:column;gap:4px;"><div class="thumb-bar" style="width:80%;height:10px;"></div><div class="thumb-line short"></div></div>' +
        '<div class="thumb-split-right"><div class="thumb-line"></div><div class="thumb-line"></div></div>' +
        '</div>' +
        '<div class="thumb-line"></div>' +
        '<div class="thumb-line short"></div>' +
        '<div class="thumb-grid-2"><div class="thumb-line"></div><div class="thumb-line"></div></div>' +
        '</div>'
      );
    }
    if (t === 'swiss') {
      return (
        '<div class="template-thumb">' +
        '<div style="border-top:4px solid #0f172a;padding-top:5px;"><div class="thumb-bar" style="width:55%;"></div></div>' +
        '<div class="thumb-rail-row"><div class="thumb-line" style="background:var(--ui-primary);"></div><div class="thumb-main"><div class="thumb-line"></div><div class="thumb-line short"></div></div></div>' +
        '<div class="thumb-rail-row"><div class="thumb-line" style="background:var(--ui-primary);"></div><div class="thumb-main"><div class="thumb-line"></div><div class="thumb-line short"></div></div></div>' +
        '</div>'
      );
    }
    if (t === 'nordic') {
      return (
        '<div class="template-thumb" style="padding:0;overflow:hidden;">' +
        '<div style="height:6px;background:var(--ui-primary);"></div>' +
        '<div style="padding:8px 10px;display:flex;flex-direction:column;gap:6px;">' +
        '<div class="thumb-bar" style="width:58%;height:10px;"></div>' +
        '<div class="thumb-line short"></div>' +
        '<div style="border-top:1px dotted #cbd5e1;margin-top:2px;"></div>' +
        '<div class="thumb-line"></div><div class="thumb-line short"></div>' +
        '</div></div>'
      );
    }
    if (t === 'monogram') {
      return (
        '<div class="template-thumb">' +
        '<div style="display:flex;align-items:center;gap:7px;">' +
        '<div style="width:22px;height:22px;border-radius:4px;background:var(--ui-primary);flex-shrink:0;"></div>' +
        '<div style="flex:1;display:flex;flex-direction:column;gap:4px;"><div class="thumb-bar" style="width:70%;height:9px;"></div><div class="thumb-line short"></div></div>' +
        '</div>' +
        '<div class="thumb-line" style="margin-top:4px;"></div><div class="thumb-line"></div><div class="thumb-line short"></div>' +
        '</div>'
      );
    }
    if (t === 'matrix') {
      return (
        '<div class="template-thumb" style="gap:4px;">' +
        '<div class="thumb-bar" style="width:50%;height:9px;"></div>' +
        '<div class="thumb-line" style="height:4px;"></div>' +
        '<div class="thumb-grid-2" style="grid-template-columns:1fr 1fr 1fr;gap:4px;"><div class="thumb-line"></div><div class="thumb-line"></div><div class="thumb-line"></div></div>' +
        '<div class="thumb-line"></div><div class="thumb-line"></div><div class="thumb-line short"></div>' +
        '</div>'
      );
    }
    if (t === 'cl-classic') {
      return (
        '<div class="template-thumb" style="gap:5px;">' +
        '<div class="thumb-bar" style="width:55%;height:10px;"></div>' +
        '<div class="thumb-line short"></div>' +
        '<div class="thumb-rule"></div>' +
        '<div class="thumb-line" style="width:30%;margin-top:3px;"></div>' +
        '<div class="thumb-line"></div><div class="thumb-line"></div><div class="thumb-line short"></div>' +
        '<div class="thumb-line" style="width:28%;margin-top:4px;"></div>' +
        '</div>'
      );
    }
    return (
      '<div class="template-thumb">' +
      '<div class="thumb-bar" style="width:65%;"></div>' +
      '<div class="thumb-line short"></div>' +
      '<div class="thumb-line" style="margin-top:4px;"></div>' +
      '<div class="thumb-line"></div>' +
      '<div class="thumb-line short"></div>' +
      '<div class="thumb-line"></div>' +
      '</div>'
    );
  }

  function getAllTemplates(docType) {
    var builtIn = TEMPLATES.filter(function (t) {
      return !docType || t.docType === docType;
    });
    var custom =
      CVApp.store && CVApp.store.getCustomTemplates
        ? CVApp.store.getCustomTemplates(docType)
        : [];
    return builtIn.concat(custom);
  }

  function getTemplateMeta(templateId) {
    var custom =
      CVApp.store && CVApp.store.getCustomTemplateById
        ? CVApp.store.getCustomTemplateById(templateId)
        : null;
    if (custom) return custom;

    var resolved = CVApp.store && CVApp.store.resolveTemplateId ? CVApp.store.resolveTemplateId(templateId) : templateId;
    return (
      TEMPLATES.find(function (t) {
        return t.id === resolved;
      }) || TEMPLATES[0]
    );
  }

  CVApp.templates = {
    list: TEMPLATES,
    getAll: getAllTemplates,
    getMeta: getTemplateMeta,
    render: renderTemplate,
    renderThumbnail: renderThumbnail
  };
})(window);

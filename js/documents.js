/* ==========================================================================
   Extensible Document Type Registry (CV / Resume, Cover Letter, and future types)
   ========================================================================== */
(function (global) {
  'use strict';

  var CVApp = (global.CVApp = global.CVApp || {});

  var registry = {};
  var order = [];

  var DEFAULT_CV_SECTION_DEFS = [
    { id: 'summary', defaultTitle: 'Professional Summary' },
    { id: 'experience', defaultTitle: 'Work Experience' },
    { id: 'projects', defaultTitle: 'Key Projects' },
    { id: 'education', defaultTitle: 'Education' },
    { id: 'skills', defaultTitle: 'Technical Skills' },
    { id: 'certifications', defaultTitle: 'Certifications' },
    { id: 'languages', defaultTitle: 'Languages' }
  ];

  var DEFAULT_STYLE = {
    fontScale: 1,
    lineHeight: 'normal', // 'compact' | 'normal' | 'relaxed'
    pageMargin: 'normal', // 'narrow' | 'normal' | 'wide'
    sectionGap: 'normal', // 'tight' | 'normal' | 'airy'
    headingCase: 'uppercase', // 'uppercase' | 'title'
    bulletStyle: 'disc', // 'disc' | 'dash' | 'square' | 'arrow'
    contactStyle: 'plain', // 'plain' | 'dot' | 'pipe' | 'pill'
    photoShape: 'circle', // 'circle' | 'rounded' | 'square'
    photoSize: 'md', // 'sm' | 'md' | 'lg'
    clickableLinks: true
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeStyle(rawStyle) {
    var src = rawStyle && typeof rawStyle === 'object' ? rawStyle : {};
    var scale = Number(src.fontScale);
    if (!Number.isFinite(scale) || scale < 0.8 || scale > 1.2) scale = 1;
    return {
      fontScale: Number(scale.toFixed(2)),
      lineHeight: ['compact', 'normal', 'relaxed'].indexOf(src.lineHeight) !== -1 ? src.lineHeight : 'normal',
      pageMargin: ['narrow', 'normal', 'wide'].indexOf(src.pageMargin) !== -1 ? src.pageMargin : 'normal',
      sectionGap: ['tight', 'normal', 'airy'].indexOf(src.sectionGap) !== -1 ? src.sectionGap : 'normal',
      headingCase: src.headingCase === 'title' ? 'title' : 'uppercase',
      bulletStyle: ['disc', 'dash', 'square', 'arrow'].indexOf(src.bulletStyle) !== -1 ? src.bulletStyle : 'disc',
      contactStyle: ['plain', 'dot', 'pipe', 'pill'].indexOf(src.contactStyle) !== -1 ? src.contactStyle : 'plain',
      photoShape: ['circle', 'rounded', 'square'].indexOf(src.photoShape) !== -1 ? src.photoShape : 'circle',
      photoSize: ['sm', 'md', 'lg'].indexOf(src.photoSize) !== -1 ? src.photoSize : 'md',
      clickableLinks: src.clickableLinks !== false
    };
  }

  function createDefaultSectionsMeta() {
    return DEFAULT_CV_SECTION_DEFS.map(function (def) {
      return {
        id: def.id,
        title: def.defaultTitle,
        visible: true,
        isCustom: false
      };
    });
  }

  function createSampleBasics() {
    return {
      fullName: 'Joe Doe',
      headline: 'Senior Full-Stack Software Engineer',
      email: 'joe.doe@example.com',
      phone: '+1 (555) 123-4567',
      location: 'Austin, TX',
      website: 'github.com/joedoe',
      linkedin: 'linkedin.com/in/joedoe',
      photo: '',
      showPhoto: false
    };
  }

  function createBlankBasics() {
    return {
      fullName: 'Your Full Name',
      headline: 'Target Role or Professional Title',
      email: 'email@example.com',
      phone: '+1 (555) 000-0000',
      location: 'City, Country',
      website: '',
      linkedin: '',
      photo: '',
      showPhoto: false
    };
  }

  function register(def) {
    if (!def || !def.id) throw new Error('Document type definition requires an id.');
    if (!registry[def.id]) order.push(def.id);
    registry[def.id] = def;
  }

  function get(docType) {
    return registry[docType] || registry.cv;
  }

  function list() {
    return order.map(function (id) {
      return registry[id];
    });
  }

  // ========================================================================
  // Document Type 1: Resume / CV
  // ========================================================================
  register({
    id: 'cv',
    label: 'Resume / CV',
    shortLabel: 'CV',
    defaultTemplate: 'classic-ats',
    filenameSuffix: 'CV',
    defaultProfileName: 'New Resume / CV',
    sampleProfileName: 'Sample — Senior Engineer CV',
    createSampleData: function (uid) {
      return {
        docType: 'cv',
        template: 'classic-ats',
        paperSize: 'A4',
        autoFit: false,
        accentColor: '#1e40af',
        fontPairing: 'sans',
        style: clone(DEFAULT_STYLE),
        basics: createSampleBasics(),
        summary:
          'Full-stack engineer with **6+ years** of experience architecting low-latency web platforms, design systems, and developer tooling. Proven record of cutting page load times by **45%**, leading cross-functional squads, and shipping reliable software used by 2M+ monthly active users.',
        experience: [
          {
            id: uid('exp'),
            role: 'Senior Software Engineer',
            company: 'CloudScale Systems',
            location: 'Bengaluru',
            dateRange: '2023 – Present',
            bullets:
              'Architected a micro-frontend workflow builder in **TypeScript** and **React**, reducing release cycle time by **38%**.\nOptimized PostgreSQL query plans and Redis caching, lowering p95 API latency from **420ms to 115ms**.\nMentored 5 engineers via structured design reviews, automated testing standards, and CI/CD pipelines.'
          },
          {
            id: uid('exp'),
            role: 'Software Engineer II',
            company: 'FinPulse Technologies',
            location: 'Pune',
            dateRange: '2020 – 2023',
            bullets:
              'Built real-time reconciliation dashboards processing **1.4M daily transactions** with zero data-loss incidents.\nLed migration from legacy REST endpoints to typed **GraphQL** APIs, cutting client payload sizes by **52%**.\nImplemented WCAG 2.1 AA accessibility compliance across 30+ reusable UI components.'
          }
        ],
        projects: [
          {
            id: uid('proj'),
            name: 'SnapInvoice Offline',
            role: 'Creator & Maintainer',
            dateRange: '2024',
            link: 'github.com/joedoe/snapinvoice',
            bullets:
              'Zero-backend browser invoice & PDF generator built with vanilla JS and print CSS (**1.8k GitHub stars**).\nSupports multi-currency tax calculation, local backup/restore, and instant offline execution.'
          }
        ],
        education: [
          {
            id: uid('edu'),
            degree: 'B.Tech in Computer Science & Engineering',
            institution: 'National Institute of Technology, Surathkal',
            location: 'Karnataka',
            dateRange: '2016 – 2020',
            details: 'CGPA: 8.9 / 10 — Coursework: Distributed Systems, Algorithms, Database Internals'
          }
        ],
        skills: [
          {
            id: uid('sk'),
            category: 'Languages',
            items: 'TypeScript, JavaScript (ES6+), Python, SQL, HTML5, CSS3'
          },
          {
            id: uid('sk'),
            category: 'Frameworks & Cloud',
            items: 'React, Node.js, Next.js, PostgreSQL, Redis, Docker, AWS'
          },
          {
            id: uid('sk'),
            category: 'Engineering',
            items: 'System Design, Web Performance, Accessibility, CI/CD, Playwright'
          }
        ],
        certifications: [
          {
            id: uid('cert'),
            name: 'AWS Certified Solutions Architect – Associate',
            issuer: 'Amazon Web Services',
            date: '2024'
          },
          {
            id: uid('cert'),
            name: 'Google Mobile Web Specialist',
            issuer: 'Google Developers',
            date: '2022'
          }
        ],
        languages: [
          { id: uid('lang'), name: 'English', proficiency: 'Native / Bilingual' },
          { id: uid('lang'), name: 'Hindi', proficiency: 'Full Professional' }
        ],
        customSections: {},
        sectionsMeta: createDefaultSectionsMeta()
      };
    },
    createBlankData: function (uid) {
      return {
        docType: 'cv',
        template: 'classic-ats',
        paperSize: 'A4',
        autoFit: false,
        accentColor: '#1e40af',
        fontPairing: 'sans',
        style: clone(DEFAULT_STYLE),
        basics: createBlankBasics(),
        summary: '',
        experience: [
          {
            id: uid('exp'),
            role: 'Job Title',
            company: 'Company Name',
            location: 'City',
            dateRange: '2022 – Present',
            bullets: 'Describe a measurable achievement using **bold** for key metrics.'
          }
        ],
        projects: [],
        education: [
          {
            id: uid('edu'),
            degree: 'Degree / Major',
            institution: 'University Name',
            location: 'City',
            dateRange: '2018 – 2022',
            details: ''
          }
        ],
        skills: [
          {
            id: uid('sk'),
            category: 'Core Skills',
            items: 'Skill 1, Skill 2, Skill 3'
          }
        ],
        certifications: [],
        languages: [],
        customSections: {},
        sectionsMeta: createDefaultSectionsMeta()
      };
    },
    normalizeData: function (raw, uid, resolveTemplateId) {
      var base = this.createBlankData(uid);
      var src = raw && typeof raw === 'object' ? raw : {};
      var tplId = resolveTemplateId ? resolveTemplateId(src.template || base.template, 'cv') : (src.template || base.template);
      var merged = {
        docType: 'cv',
        template: tplId,
        paperSize: src.paperSize === 'LETTER' ? 'LETTER' : 'A4',
        autoFit: Boolean(src.autoFit),
        accentColor: src.accentColor || '#1e40af',
        fontPairing: src.fontPairing || 'sans',
        style: normalizeStyle(src.style),
        basics: Object.assign({}, base.basics, src.basics || {}),
        summary: typeof src.summary === 'string' ? src.summary : '',
        experience: Array.isArray(src.experience) ? src.experience : [],
        projects: Array.isArray(src.projects) ? src.projects : [],
        education: Array.isArray(src.education) ? src.education : [],
        skills: Array.isArray(src.skills) ? src.skills : [],
        certifications: Array.isArray(src.certifications) ? src.certifications : [],
        languages: Array.isArray(src.languages) ? src.languages : [],
        customSections: src.customSections && typeof src.customSections === 'object' ? src.customSections : {},
        sectionsMeta: Array.isArray(src.sectionsMeta) && src.sectionsMeta.length
          ? src.sectionsMeta.map(function (s) {
              var item = {
                id: String(s.id),
                title: String(s.title || s.id),
                visible: s.visible !== false,
                isCustom: Boolean(s.isCustom)
              };
              if (s.column === 'left' || s.column === 'right') item.column = s.column;
              if (s.fontScale === 'sm' || s.fontScale === 'lg') item.fontScale = s.fontScale;
              if (s.spacing === 'tight' || s.spacing === 'airy') item.spacing = s.spacing;
              return item;
            })
          : createDefaultSectionsMeta()
      };

      DEFAULT_CV_SECTION_DEFS.forEach(function (def) {
        var exists = merged.sectionsMeta.some(function (m) {
          return m.id === def.id;
        });
        if (!exists) {
          merged.sectionsMeta.push({
            id: def.id,
            title: def.defaultTitle,
            visible: true,
            isCustom: false
          });
        }
      });

      return merged;
    }
  });

  // ========================================================================
  // Document Type 2: Cover Letter
  // ========================================================================
  register({
    id: 'cover-letter',
    label: 'Cover Letter',
    shortLabel: 'Letter',
    defaultTemplate: 'cl-classic-formal',
    filenameSuffix: 'Cover_Letter',
    defaultProfileName: 'New Cover Letter',
    sampleProfileName: 'Sample — Cover Letter',
    createSampleData: function () {
      return {
        docType: 'cover-letter',
        template: 'cl-classic-formal',
        paperSize: 'A4',
        autoFit: false,
        accentColor: '#1e40af',
        fontPairing: 'sans',
        style: clone(DEFAULT_STYLE),
        basics: createSampleBasics(),
        letter: {
          date: 'December 15, 2026',
          recipientName: 'Hiring Manager',
          recipientTitle: 'Engineering Leadership Team',
          companyName: 'CloudScale Systems',
          companyAddress: 'Bengaluru, India',
          subject: 'Application for Staff Full-Stack Software Engineer',
          salutation: 'Dear Hiring Manager,',
          body:
            'I am writing to express my strong interest in the **Staff Full-Stack Software Engineer** role. Over the past **6+ years**, I have focused on architecting low-latency web platforms, scalable design systems, and reliable developer tooling serving over 2 million monthly active users.\n\nAt CloudScale Systems, I architected a micro-frontend workflow builder in **TypeScript** and **React** that shortened release cycles by **38%**, while optimizing PostgreSQL query plans and Redis caching to cut p95 API latency from **420ms to 115ms**. Previously, at FinPulse Technologies, I led the migration to typed **GraphQL** APIs—reducing client payload sizes by **52%**—and delivered WCAG 2.1 AA accessibility across 30+ shared UI components.\n\nI thrive in collaborative, high-ownership teams that value clean engineering, measurable user impact, and thoughtful mentorship. Thank you for considering my application, and I welcome the opportunity to discuss how my experience can contribute to your upcoming product milestones.',
          closing: 'Sincerely,',
          signatureName: 'Joe Doe'
        },
        letterOptions: {
          showHeadline: true,
          showRecipient: true,
          showSubject: true,
          showSignature: true
        }
      };
    },
    createBlankData: function () {
      return {
        docType: 'cover-letter',
        template: 'cl-classic-formal',
        paperSize: 'A4',
        autoFit: false,
        accentColor: '#1e40af',
        fontPairing: 'sans',
        style: clone(DEFAULT_STYLE),
        basics: createBlankBasics(),
        letter: {
          date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
          recipientName: 'Hiring Manager',
          recipientTitle: 'Talent Acquisition',
          companyName: 'Company Name',
          companyAddress: 'City, Country',
          subject: 'Application for [Target Role]',
          salutation: 'Dear Hiring Manager,',
          body:
            'Opening paragraph: Introduce yourself, the role you are applying for, and a concise highlight of your **core value proposition**.\n\nMiddle paragraph: Connect **1–2 measurable achievements** from your background directly to the team’s goals and technical challenges.\n\nClosing paragraph: Reiterate enthusiasm for the organization, thank the reader for their time, and include a clear call to action.',
          closing: 'Sincerely,',
          signatureName: 'Your Full Name'
        },
        letterOptions: {
          showHeadline: true,
          showRecipient: true,
          showSubject: true,
          showSignature: true
        }
      };
    },
    normalizeData: function (raw, _uid, resolveTemplateId) {
      var base = this.createBlankData();
      var src = raw && typeof raw === 'object' ? raw : {};
      var tplId = resolveTemplateId ? resolveTemplateId(src.template || base.template, 'cover-letter') : (src.template || base.template);
      return {
        docType: 'cover-letter',
        template: tplId,
        paperSize: src.paperSize === 'LETTER' ? 'LETTER' : 'A4',
        autoFit: Boolean(src.autoFit),
        accentColor: src.accentColor || '#1e40af',
        fontPairing: src.fontPairing || 'sans',
        style: normalizeStyle(src.style),
        basics: Object.assign({}, base.basics, src.basics || {}),
        letter: Object.assign({}, base.letter, src.letter || {}),
        letterOptions: Object.assign({}, base.letterOptions, src.letterOptions || {})
      };
    }
  });

  CVApp.documents = {
    DEFAULT_STYLE: DEFAULT_STYLE,
    DEFAULT_CV_SECTION_DEFS: DEFAULT_CV_SECTION_DEFS,
    normalizeStyle: normalizeStyle,
    register: register,
    get: get,
    list: list
  };
})(window);

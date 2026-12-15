/* ==========================================================================
   Live WYSIWYG Preview, Customization CSS Vars, Zoom, 1-Page Overflow & Auto-Fit
   ========================================================================== */
(function (global) {
  'use strict';

  var CVApp = (global.CVApp = global.CVApp || {});
  var md = CVApp.markdown;
  var store = CVApp.store;

  var zoomMode = 'fit';
  var currentZoom = 1;

  var MARGIN_MAP = { narrow: '0.78', normal: '1', wide: '1.22' };
  var LINE_HEIGHT_MAP = { compact: '1.28', normal: '1.4', relaxed: '1.56' };
  var SECTION_GAP_MAP = { tight: '7px', normal: '11px', airy: '15px' };

  function updateDynamicPageRule(paperSize) {
    var styleEl = document.getElementById('dynamicPageStyle');
    if (!styleEl) return;
    var cssPaper = paperSize === 'LETTER' ? 'letter portrait' : 'A4 portrait';
    styleEl.textContent = '@page { size: ' + cssPaper + '; margin: 0; }';
  }

  function updateCustomTemplateCss(templateMeta) {
    var styleEl = document.getElementById('customTemplateStyle');
    if (!styleEl) return;
    if (templateMeta && templateMeta.isCustom && templateMeta.customCss) {
      styleEl.textContent = templateMeta.customCss;
    } else {
      styleEl.textContent = '';
    }
  }

  function applyZoom() {
    var stage = document.getElementById('previewStage');
    var zoomBox = document.getElementById('previewZoomBox');
    var cvPage = document.getElementById('cvPage');
    var zoomLabel = document.getElementById('zoomLabel');
    if (!stage || !zoomBox || !cvPage) return;

    var pageW = cvPage.offsetWidth;
    var pageH = cvPage.offsetHeight;
    if (!pageW || !pageH) return;

    if (zoomMode === 'fit') {
      var availW = Math.max(260, stage.clientWidth - 48);
      currentZoom = Math.min(1.05, availW / pageW);
      zoomLabel.textContent = 'Fit (' + Math.round(currentZoom * 100) + '%)';
    } else {
      currentZoom = zoomMode;
      zoomLabel.textContent = Math.round(currentZoom * 100) + '%';
    }

    cvPage.style.transform = 'scale(' + currentZoom + ')';
    cvPage.style.transformOrigin = 'top left';
    zoomBox.style.width = Math.round(pageW * currentZoom) + 'px';
    zoomBox.style.height = Math.round(pageH * currentZoom) + 'px';
  }

  function evaluateOverflowAndAutoFit(data) {
    var cvPage = document.getElementById('cvPage');
    var scaleInner = document.getElementById('cvScaleInner');
    var limitLine = document.getElementById('pageLimitLine');
    var meter = document.getElementById('overflowMeter');
    var meterText = document.getElementById('overflowMeterText');
    var banner = document.getElementById('overflowBanner');
    var bannerPaperName = document.getElementById('bannerPaperName');

    if (!cvPage || !scaleInner) return;

    cvPage.style.setProperty('--cv-fit-scale', '1');
    var pageH = cvPage.clientHeight;
    var naturalH = scaleInner.scrollHeight;
    var ratio = pageH > 0 ? naturalH / pageH : 1;
    var pct = Math.round(ratio * 100);

    var finalScale = 1;
    var stillOver = naturalH > pageH + 2;

    if (data.autoFit && stillOver) {
      finalScale = Math.max(0.76, Math.min(1, (pageH - 2) / naturalH));
      cvPage.style.setProperty('--cv-fit-scale', finalScale.toFixed(4));
      var scaledH = Math.ceil(scaleInner.scrollHeight * finalScale);
      stillOver = scaledH > pageH + 2;
    }

    meter.classList.remove('is-ok', 'is-near', 'is-over');
    if (stillOver) {
      meter.classList.add('is-over');
      meterText.textContent = pct + '% (Over 1 page)';
      limitLine.classList.remove('hidden');
      banner.classList.remove('hidden');
      bannerPaperName.textContent = data.paperSize === 'LETTER' ? 'US Letter' : 'A4';
    } else if (data.autoFit && finalScale < 0.99) {
      meter.classList.add('is-ok');
      meterText.textContent = 'Auto-fit (' + Math.round(finalScale * 100) + '%)';
      limitLine.classList.add('hidden');
      banner.classList.add('hidden');
    } else if (pct >= 93) {
      meter.classList.add('is-near');
      meterText.textContent = pct + '% of 1 page';
      limitLine.classList.add('hidden');
      banner.classList.add('hidden');
    } else {
      meter.classList.add('is-ok');
      meterText.textContent = pct + '% of 1 page';
      limitLine.classList.add('hidden');
      banner.classList.add('hidden');
    }
  }

  function render() {
    var data = store.getActiveData();
    var cvPage = document.getElementById('cvPage');
    var scaleInner = document.getElementById('cvScaleInner');
    if (!cvPage || !scaleInner) return;

    var style = data.style || CVApp.documents.DEFAULT_STYLE;
    var accent = md.normalizeHex(data.accentColor);
    var tplMeta = CVApp.templates.getMeta(data.template);

    cvPage.dataset.template = data.template;
    cvPage.dataset.paper = data.paperSize;
    cvPage.dataset.font = data.fontPairing;
    cvPage.dataset.bullets = style.bulletStyle || 'disc';
    cvPage.dataset.contactStyle = style.contactStyle || 'plain';
    cvPage.dataset.photoShape = style.photoShape || 'circle';
    cvPage.dataset.photoSize = style.photoSize || 'md';

    cvPage.style.setProperty('--cv-accent', accent);
    cvPage.style.setProperty('--cv-accent-contrast', md.getContrastTextColor(accent));
    cvPage.style.setProperty('--cv-accent-soft', md.hexToRgba(accent, 0.08));
    cvPage.style.setProperty('--cv-font-scale', String(style.fontScale || 1));
    cvPage.style.setProperty('--cv-line-height', LINE_HEIGHT_MAP[style.lineHeight] || '1.4');
    cvPage.style.setProperty('--cv-margin-scale', MARGIN_MAP[style.pageMargin] || '1');
    cvPage.style.setProperty('--cv-section-gap', SECTION_GAP_MAP[style.sectionGap] || '11px');
    cvPage.style.setProperty('--cv-heading-transform', style.headingCase === 'title' ? 'none' : 'uppercase');

    updateDynamicPageRule(data.paperSize);
    updateCustomTemplateCss(tplMeta);
    scaleInner.innerHTML = CVApp.templates.render(data.template, data);

    evaluateOverflowAndAutoFit(data);
    applyZoom();
  }

  function bindEvents() {
    var scaleInner = document.getElementById('cvScaleInner');
    scaleInner.addEventListener('click', function (e) {
      // Allow clicking links cleanly when holding Ctrl/Cmd or direct link click? Keep click-to-jump unless it's an <a> inside preview?
      // Better: prevent accidental browser navigation when clicking inside live preview; jump to editor section instead!
      if (e.target.closest('a.cv-link')) {
        e.preventDefault();
      }
      var target = e.target.closest('[data-jump-section]');
      if (!target) return;
      CVApp.editor.jumpToSection(target.dataset.jumpSection);
    });

    document.getElementById('btnZoomIn').addEventListener('click', function () {
      zoomMode = Math.min(1.5, Number((currentZoom + 0.1).toFixed(2)));
      applyZoom();
    });

    document.getElementById('btnZoomOut').addEventListener('click', function () {
      zoomMode = Math.max(0.45, Number((currentZoom - 0.1).toFixed(2)));
      applyZoom();
    });

    document.getElementById('btnZoomFit').addEventListener('click', function () {
      zoomMode = 'fit';
      applyZoom();
    });

    global.addEventListener('resize', applyZoom);
  }

  function init() {
    bindEvents();
    render();
  }

  CVApp.preview = {
    init: init,
    render: render,
    applyZoom: applyZoom
  };
})(window);

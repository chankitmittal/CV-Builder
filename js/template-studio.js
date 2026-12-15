/* ==========================================================================
   Offline Custom Template Studio (Screenshot Layout/Color Analyzer + Tracer)
   ========================================================================== */
(function (global) {
  'use strict';

  var CVApp = (global.CVApp = global.CVApp || {});
  var md = CVApp.markdown;
  var store = CVApp.store;

  var DEFAULT_SECTION_COLS = {
    summary: 'left',
    experience: 'left',
    education: 'left',
    projects: 'right',
    skills: 'right',
    certifications: 'right',
    languages: 'right'
  };

  var SECTION_LABELS = [
    { id: 'summary', label: 'Summary' },
    { id: 'experience', label: 'Experience' },
    { id: 'education', label: 'Education' },
    { id: 'projects', label: 'Projects' },
    { id: 'skills', label: 'Skills' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'languages', label: 'Languages' }
  ];

  var studioState = {
    isOpen: false,
    blueprint: null,
    refImageUrl: '',
    detected: null,
    compareMode: 'side-by-side',
    overlayOpacity: 0.38,
    eyedropperActive: false
  };

  function createDefaultBlueprint(docType, sourceTemplateId) {
    var baseTpl = sourceTemplateId ? CVApp.templates.getMeta(sourceTemplateId) : null;
    var isTwoCol = baseTpl && baseTpl.layoutType === 'two-col';
    return {
      id: store.uid('ctpl'),
      name: baseTpl ? baseTpl.name + ' Custom' : 'My Custom Template',
      docType: docType || 'cv',
      isCustom: true,
      layout: isTwoCol ? (baseTpl.id === 'right-sidebar' ? 'right-sidebar' : 'left-sidebar') : 'single',
      sidebarWidth: 33,
      sidebarTheme: baseTpl && baseTpl.id === 'dark-sidebar' ? 'dark' : 'soft',
      headerStyle: baseTpl && (baseTpl.id === 'creative-accent' || baseTpl.id === 'dual-band') ? 'banner' : 'left',
      sectionStyle: 'accent-underline',
      entryStyle: baseTpl && baseTpl.id === 'left-rail' ? 'rail' : baseTpl && baseTpl.id === 'creative-accent' ? 'timeline' : 'standard',
      skillsStyle: 'pills',
      photoAlign: 'left',
      summaryInHeader: false,
      bannerColor: '',
      sectionColumns: Object.assign({}, DEFAULT_SECTION_COLS),
      defaultAccent: store.getActiveData().accentColor || '#1e40af',
      defaultFont: store.getActiveData().fontPairing || 'sans',
      description: 'Custom template built in Template Studio.',
      customCss: ''
    };
  }

  function colorDist(c1, c2) {
    var dr = c1.r - c2.r;
    var dg = c1.g - c2.g;
    var db = c1.b - c2.b;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  }

  function analyzeImageElement(img) {
    var maxW = 320;
    var scale = Math.min(1, maxW / Math.max(1, img.width));
    var w = Math.max(60, Math.round(img.width * scale));
    var h = Math.max(60, Math.round(img.height * scale));

    var canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);

    var pixels = ctx.getImageData(0, 0, w, h).data;
    var buckets = {};

    function pixelAt(x, y) {
      var idx = (y * w + x) * 4;
      var r = pixels[idx];
      var g = pixels[idx + 1];
      var b = pixels[idx + 2];
      return {
        r: r,
        g: g,
        b: b,
        lum: 0.299 * r + 0.587 * g + 0.114 * b,
        sat: Math.max(r, g, b) - Math.min(r, g, b)
      };
    }

    function sampleRegion(x0f, y0f, x1f, y1f) {
      var x0 = Math.floor(w * x0f);
      var y0 = Math.floor(h * y0f);
      var x1 = Math.min(w, Math.ceil(w * x1f));
      var y1 = Math.min(h, Math.ceil(h * y1f));
      var lumSum = 0;
      var satCount = 0;
      var rSum = 0;
      var gSum = 0;
      var bSum = 0;
      var total = 0;
      for (var y = y0; y < y1; y += 2) {
        for (var x = x0; x < x1; x += 2) {
          var p = pixelAt(x, y);
          lumSum += p.lum;
          rSum += p.r;
          gSum += p.g;
          bSum += p.b;
          total++;
          if (p.sat > 24) satCount++;
        }
      }
      return {
        avgLum: total ? lumSum / total : 255,
        satRatio: total ? satCount / total : 0,
        avgHex: total ? md.rgbToHex(rSum / total, gSum / total, bSum / total) : '#1e293b'
      };
    }

    // 1. Extract accent/brand color candidates
    for (var y = 0; y < h; y += 2) {
      for (var x = 0; x < w; x += 2) {
        var px = pixelAt(x, y);
        if (px.lum > 236 || px.lum < 22 || px.sat < 18) continue;
        var qr = Math.min(255, Math.round(px.r / 24) * 24);
        var qg = Math.min(255, Math.round(px.g / 24) * 24);
        var qb = Math.min(255, Math.round(px.b / 24) * 24);
        var key = qr + ',' + qg + ',' + qb;
        if (!buckets[key]) buckets[key] = { rSum: 0, gSum: 0, bSum: 0, count: 0, score: 0 };
        buckets[key].rSum += px.r;
        buckets[key].gSum += px.g;
        buckets[key].bSum += px.b;
        buckets[key].count += 1;
        buckets[key].score += 1 + px.sat / 70;
      }
    }

    var sortedColors = Object.keys(buckets)
      .map(function (k) {
        var bkt = buckets[k];
        return {
          r: Math.round(bkt.rSum / bkt.count),
          g: Math.round(bkt.gSum / bkt.count),
          b: Math.round(bkt.bSum / bkt.count),
          score: bkt.score
        };
      })
      .sort(function (a, b) {
        return b.score - a.score;
      });

    var palette = [];
    sortedColors.forEach(function (c) {
      if (palette.length >= 6) return;
      var tooClose = palette.some(function (existing) {
        return colorDist(existing, c) < 42;
      });
      if (!tooClose) palette.push(c);
    });

    var hexPalette = palette.map(function (c) {
      return md.rgbToHex(c.r, c.g, c.b);
    });
    if (!hexPalette.length) {
      hexPalette = ['#1e293b', '#1e40af', '#0f766e'];
    }

    // 2. Scan top rows to detect header banner & contact strip
    var bannerEndRow = 0;
    var hasDarkBanner = false;
    var bannerSamples = [];
    for (var ry = 2; ry < Math.floor(h * 0.34); ry += 2) {
      var rowLum = 0;
      var rowCnt = 0;
      for (var rx = Math.floor(w * 0.08); rx < Math.floor(w * 0.92); rx += 3) {
        rowLum += pixelAt(rx, ry).lum;
        rowCnt++;
      }
      var avgR = rowCnt ? rowLum / rowCnt : 255;
      if (avgR < 170) {
        hasDarkBanner = true;
        bannerEndRow = ry;
        bannerSamples.push(ry);
      } else if (hasDarkBanner && ry > bannerEndRow + 4) {
        break;
      }
    }

    var bannerEndFrac = bannerEndRow ? Math.min(0.32, bannerEndRow / h) : 0.16;
    var suggestedHeaderStyle = 'left';
    var suggestedBannerColor = '';
    var suggestedSummaryInHeader = false;
    var suggestedPhotoAlign = 'left';

    if (hasDarkBanner && bannerSamples.length >= 3) {
      // Sample banner background color from center-top
      var bannerCenter = sampleRegion(0.35, 0.02, 0.65, Math.max(0.06, bannerEndFrac * 0.7));
      suggestedBannerColor = bannerCenter.avgHex;
      if (bannerEndFrac > 0.12) suggestedSummaryInHeader = true;

      // Check for secondary contact bar right below banner
      var strip = sampleRegion(0.1, bannerEndFrac + 0.01, 0.9, Math.min(0.4, bannerEndFrac + 0.06));
      suggestedHeaderStyle = strip.avgLum < 244 ? 'banner-contact-bar' : 'banner';

      // Check photo side (left vs right corner of banner)
      var leftCorner = sampleRegion(0.02, 0.02, 0.2, Math.max(0.08, bannerEndFrac));
      var rightCorner = sampleRegion(0.8, 0.02, 0.98, Math.max(0.08, bannerEndFrac));
      if (Math.abs(rightCorner.avgLum - bannerCenter.avgLum) > Math.abs(leftCorner.avgLum - bannerCenter.avgLum) + 12) {
        suggestedPhotoAlign = 'right';
      }
    } else {
      var topBand = sampleRegion(0.05, 0.02, 0.95, 0.16);
      if (topBand.avgLum < 240 && topBand.satRatio > 0.1) {
        suggestedHeaderStyle = 'tinted';
      }
    }

    // 3. Detect 2-column layout via BOTH background-tint difference AND vertical whitespace gutter!
    var bodyTopFrac = Math.max(0.24, bannerEndFrac + 0.08);
    var leftCol = sampleRegion(0.03, bodyTopFrac, 0.3, 0.88);
    var midCol = sampleRegion(0.42, bodyTopFrac, 0.58, 0.88);
    var rightCol = sampleRegion(0.7, bodyTopFrac, 0.97, 0.88);

    var suggestedLayout = 'single';
    var suggestedSidebarTheme = 'clean';
    var suggestedSidebarWidth = 50;

    if (leftCol.avgLum < 120 && midCol.avgLum > 195) {
      suggestedLayout = 'left-sidebar';
      suggestedSidebarTheme = 'dark';
      suggestedSidebarWidth = 33;
    } else if (rightCol.avgLum < 120 && midCol.avgLum > 195) {
      suggestedLayout = 'right-sidebar';
      suggestedSidebarTheme = 'dark';
      suggestedSidebarWidth = 33;
    } else if (leftCol.avgLum < 222 && Math.abs(leftCol.avgLum - midCol.avgLum) > 14) {
      suggestedLayout = 'left-sidebar';
      suggestedSidebarTheme = 'soft';
      suggestedSidebarWidth = 33;
    } else if (rightCol.avgLum < 222 && Math.abs(rightCol.avgLum - midCol.avgLum) > 14) {
      suggestedLayout = 'right-sidebar';
      suggestedSidebarTheme = 'soft';
      suggestedSidebarWidth = 33;
    } else {
      // Vertical Whitespace Gutter Scan (for white-background 2-column layouts!)
      var bodyY0 = Math.floor(h * bodyTopFrac);
      var bodyY1 = Math.floor(h * 0.9);
      var inkProfile = [];
      for (var gx = 0; gx < w; gx++) {
        var ink = 0;
        var rows = 0;
        for (var gy = bodyY0; gy < bodyY1; gy += 2) {
          if (pixelAt(gx, gy).lum < 218) ink++;
          rows++;
        }
        inkProfile.push(rows ? ink / rows : 0);
      }

      // Find best low-ink gutter between 24% and 76% of width
      var bestGutter = null;
      var minWindowWidth = Math.max(4, Math.round(w * 0.02));
      for (var sx = Math.floor(w * 0.24); sx < Math.floor(w * 0.76); sx++) {
        if (inkProfile[sx] < 0.04) {
          var ex = sx;
          while (ex < Math.floor(w * 0.78) && inkProfile[ex] < 0.04) ex++;
          var gw = ex - sx;
          if (gw >= minWindowWidth) {
            var centerX = (sx + ex) / 2;
            // Confirm substantial ink on both left and right of this gutter
            var leftInkAvg = 0;
            var rightInkAvg = 0;
            for (var lx = Math.floor(w * 0.06); lx < sx; lx++) leftInkAvg += inkProfile[lx];
            for (var rrx = ex; rrx < Math.floor(w * 0.94); rrx++) rightInkAvg += inkProfile[rrx];
            leftInkAvg /= Math.max(1, sx - Math.floor(w * 0.06));
            rightInkAvg /= Math.max(1, Math.floor(w * 0.94) - ex);

            if (leftInkAvg > 0.05 && rightInkAvg > 0.05) {
              if (!bestGutter || gw > bestGutter.gw) {
                bestGutter = { gw: gw, pct: Math.round((centerX / w) * 100) };
              }
            }
          }
          sx = ex;
        }
      }

      if (bestGutter) {
        if (bestGutter.pct >= 41 && bestGutter.pct <= 59) {
          suggestedLayout = 'two-col-split';
          suggestedSidebarWidth = bestGutter.pct;
          suggestedSidebarTheme = 'clean';
        } else if (bestGutter.pct < 41) {
          suggestedLayout = 'left-sidebar';
          suggestedSidebarWidth = Math.max(26, bestGutter.pct);
          suggestedSidebarTheme = 'clean';
        } else {
          suggestedLayout = 'right-sidebar';
          suggestedSidebarWidth = Math.max(26, 100 - bestGutter.pct);
          suggestedSidebarTheme = 'clean';
        }
      }
    }

    // Pick best non-banner accent color for headings if available
    var headingAccent = hexPalette.find(function (hex) {
      if (!suggestedBannerColor) return true;
      return colorDist(md.hexToRgb(hex), md.hexToRgb(suggestedBannerColor)) > 48;
    }) || hexPalette[0];

    var hints = [];
    hints.push(
      suggestedLayout === 'single'
        ? 'Single-Column'
        : suggestedLayout === 'two-col-split'
          ? '2-Column Split (' + suggestedSidebarWidth + '/' + (100 - suggestedSidebarWidth) + ')'
          : (suggestedLayout === 'left-sidebar' ? 'Left Sidebar' : 'Right Sidebar') + ' (~' + suggestedSidebarWidth + '%)'
    );
    if (suggestedHeaderStyle === 'banner-contact-bar') hints.push('Banner + Contact Bar');
    else if (suggestedHeaderStyle === 'banner') hints.push('Colored Banner');
    else if (suggestedHeaderStyle === 'tinted') hints.push('Tinted Band');
    hints.push('Accent ' + headingAccent);

    return {
      colors: hexPalette,
      suggestedLayout: suggestedLayout,
      suggestedSidebarWidth: suggestedSidebarWidth,
      suggestedSidebarTheme: suggestedSidebarTheme,
      suggestedHeaderStyle: suggestedHeaderStyle,
      suggestedBannerColor: suggestedBannerColor,
      suggestedPhotoAlign: suggestedPhotoAlign,
      suggestedSummaryInHeader: suggestedSummaryInHeader,
      headingAccent: headingAccent,
      summary: hints.join(' • ')
    };
  }

  function applyDetectedHints(onlyIfFresh) {
    if (!studioState.detected || !studioState.blueprint) return;
    var d = studioState.detected;
    var bp = studioState.blueprint;
    bp.layout = d.suggestedLayout;
    bp.sidebarWidth = d.suggestedSidebarWidth;
    bp.sidebarTheme = d.suggestedSidebarTheme;
    bp.headerStyle = d.suggestedHeaderStyle;
    bp.bannerColor = d.suggestedBannerColor || '';
    bp.photoAlign = d.suggestedPhotoAlign || 'left';
    bp.summaryInHeader = Boolean(d.suggestedSummaryInHeader);
    bp.defaultAccent = d.headingAccent || (d.colors && d.colors[0]) || bp.defaultAccent;
    if (d.suggestedLayout === 'two-col-split') {
      bp.sectionStyle = 'accent-underline';
      bp.skillsStyle = 'pills';
    }
    if (!onlyIfFresh) {
      renderStudio();
    }
  }

  function loadReferenceImageFile(file) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        studioState.refImageUrl = ev.target.result;
        studioState.detected = analyzeImageElement(img);
        applyDetectedHints(true);
        renderStudio();
        if (CVApp.ui && CVApp.ui.showToast) {
          CVApp.ui.showToast('Detected: ' + studioState.detected.summary);
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function drawReferenceCanvas() {
    var canvas = document.getElementById('studioRefCanvas');
    var compareBody = document.querySelector('#templateStudioModal .studio-compare-body');
    if (!canvas || !studioState.refImageUrl) return;
    var img = new Image();
    img.onload = function () {
      var maxH = compareBody ? Math.max(260, compareBody.clientHeight - 54) : 440;
      var maxW = 310;
      var scale = Math.min(1, maxW / img.width, maxH / img.height);
      canvas.width = Math.max(120, Math.round(img.width * scale));
      canvas.height = Math.max(160, Math.round(img.height * scale));
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = studioState.refImageUrl;
  }

  function updateStudioLivePreview() {
    var stage = document.getElementById('studioPreviewStage');
    var compareBody = document.querySelector('#templateStudioModal .studio-compare-body');
    var styleEl = document.getElementById('studioCustomCssStyle');
    if (!stage || !studioState.blueprint) return;

    var bp = studioState.blueprint;
    var baseData = store.clone(store.getActiveData());
    if (baseData.docType !== bp.docType) {
      var docDef = CVApp.documents.get(bp.docType);
      baseData = docDef.createSampleData(store.uid);
    }
    baseData.template = bp.id;
    baseData.accentColor = bp.defaultAccent;
    baseData.fontPairing = bp.defaultFont;

    if (styleEl) {
      styleEl.textContent = bp.customCss ? bp.customCss : '';
    }

    var accent = md.normalizeHex(bp.defaultAccent);
    var html = CVApp.templates.render(bp.id, baseData, bp);

    var overlayHtml =
      studioState.compareMode === 'overlay' && studioState.refImageUrl
        ? '<img class="studio-overlay-img" src="' +
          md.escapeHtml(studioState.refImageUrl) +
          '" style="opacity:' +
          studioState.overlayOpacity +
          ';" alt="Reference overlay" />'
        : '';

    stage.innerHTML =
      '<div class="studio-preview-scaler">' +
      '<div class="cv-page studio-cv-page" data-template="' +
      md.escapeHtml(bp.id) +
      '" data-paper="' +
      md.escapeHtml(baseData.paperSize) +
      '" data-font="' +
      md.escapeHtml(bp.defaultFont) +
      '" data-bullets="' +
      md.escapeHtml((baseData.style && baseData.style.bulletStyle) || 'disc') +
      '" data-contact-style="' +
      md.escapeHtml((baseData.style && baseData.style.contactStyle) || 'plain') +
      '" data-photo-shape="' +
      md.escapeHtml((baseData.style && baseData.style.photoShape) || 'circle') +
      '" data-photo-size="' +
      md.escapeHtml((baseData.style && baseData.style.photoSize) || 'md') +
      '" style="--cv-accent:' +
      accent +
      ';--cv-accent-contrast:' +
      md.getContrastTextColor(accent) +
      ';--cv-accent-soft:' +
      md.hexToRgba(accent, 0.08) +
      ';">' +
      '<div class="cv-scale-inner">' +
      html +
      '</div>' +
      overlayHtml +
      '</div>' +
      '</div>';

    var page = stage.querySelector('.studio-cv-page');
    var scaler = stage.querySelector('.studio-preview-scaler');
    if (page && scaler) {
      var availW = Math.max(200, stage.clientWidth - 16);
      var availH = compareBody ? Math.max(260, compareBody.clientHeight - 28) : 480;
      var scale = Math.min(0.66, availW / page.offsetWidth, availH / page.offsetHeight);
      page.style.transform = 'scale(' + scale + ')';
      page.style.transformOrigin = 'top left';
      scaler.style.width = Math.round(page.offsetWidth * scale) + 'px';
      scaler.style.height = Math.round(page.offsetHeight * scale) + 'px';
    }
  }

  function renderStudioControls() {
    var controlsEl = document.getElementById('studioControlsPane');
    if (!controlsEl || !studioState.blueprint) return;
    var bp = studioState.blueprint;
    var isTwoCol = bp.layout !== 'single';
    var sectionCols = bp.sectionColumns || DEFAULT_SECTION_COLS;

    var detectedSwatchesHtml = '';
    if (studioState.detected && studioState.detected.colors.length) {
      detectedSwatchesHtml =
        '<div class="studio-detected-box">' +
        '<div class="studio-detected-head">' +
        '<span>Detected: ' + md.escapeHtml(studioState.detected.summary) + '</span>' +
        '<button type="button" class="btn btn-secondary btn-xs" id="btnStudioApplyDetected">Re-apply</button>' +
        '</div>' +
        '<div class="swatch-row" style="margin-top:6px;">' +
        studioState.detected.colors
          .map(function (hex) {
            var active = bp.defaultAccent.toLowerCase() === hex.toLowerCase();
            return (
              '<button type="button" class="swatch-btn' +
              (active ? ' active' : '') +
              '" style="background:' +
              hex +
              ';width:24px;height:24px;" data-studio-swatch="' +
              hex +
              '" title="Use detected color ' +
              hex +
              '"></button>'
            );
          })
          .join('') +
        (studioState.refImageUrl
          ? '<button type="button" class="btn btn-xs ' +
            (studioState.eyedropperActive ? 'btn-primary' : 'btn-secondary') +
            '" id="btnStudioEyedropper">' +
            (studioState.eyedropperActive ? 'Click Screenshot...' : 'Pick from Image') +
            '</button>'
          : '') +
        '</div>' +
        '</div>';
    }

    var sectionPlacementHtml =
      isTwoCol && bp.docType === 'cv'
        ? '<div class="form-field full"><label class="form-label">Section Column Placement (Left vs Right)</label>' +
          '<div class="studio-col-map">' +
          SECTION_LABELS.map(function (sec) {
            var col = sectionCols[sec.id] || 'left';
            return (
              '<div class="studio-col-row">' +
              '<span>' + md.escapeHtml(sec.label) + '</span>' +
              '<div class="segmented-control">' +
              '<button type="button" class="seg-btn' + (col === 'left' ? ' active' : '') + '" data-sec-col="' + sec.id + ':left">L</button>' +
              '<button type="button" class="seg-btn' + (col === 'right' ? ' active' : '') + '" data-sec-col="' + sec.id + ':right">R</button>' +
              '</div>' +
              '</div>'
            );
          }).join('') +
          '</div></div>'
        : '';

    controlsEl.innerHTML =
      '<div class="studio-upload-box" id="studioDropZone">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
      '<div><strong>Reference Screenshot / Image</strong><div class="format-hint">Upload, drag &amp; drop, or Ctrl+V paste a resume screenshot</div></div>' +
      '<div style="display:flex;gap:6px;">' +
      '<label class="btn btn-secondary btn-xs" style="cursor:pointer;">Upload Image<input type="file" id="inputStudioRefImg" accept="image/*" hidden /></label>' +
      (studioState.refImageUrl
        ? '<button type="button" class="btn btn-danger-ghost btn-xs" id="btnStudioClearImg">Clear</button>'
        : '') +
      '</div>' +
      '</div>' +
      detectedSwatchesHtml +
      '</div>' +
      '<div class="form-grid">' +
      '<div class="form-field"><label class="form-label">Template Name</label><input class="input" type="text" id="studioName" value="' + md.escapeHtml(bp.name) + '" maxlength="50" /></div>' +
      '<div class="form-field"><label class="form-label">Document Type</label><select class="select" id="studioDocType">' +
      '<option value="cv"' + (bp.docType === 'cv' ? ' selected' : '') + '>Resume / CV</option>' +
      '<option value="cover-letter"' + (bp.docType === 'cover-letter' ? ' selected' : '') + '>Cover Letter</option>' +
      '</select></div>' +
      '<div class="form-field"><label class="form-label">Column Layout</label><select class="select" id="studioLayout">' +
      '<option value="single"' + (bp.layout === 'single' ? ' selected' : '') + '>Single Column</option>' +
      '<option value="two-col-split"' + (bp.layout === 'two-col-split' ? ' selected' : '') + '>Two-Column Split (50/50)</option>' +
      '<option value="left-sidebar"' + (bp.layout === 'left-sidebar' ? ' selected' : '') + '>Left Sidebar</option>' +
      '<option value="right-sidebar"' + (bp.layout === 'right-sidebar' ? ' selected' : '') + '>Right Sidebar</option>' +
      '</select></div>' +
      '<div class="form-field"><label class="form-label">Header Style</label><select class="select" id="studioHeader">' +
      '<option value="left"' + (bp.headerStyle === 'left' ? ' selected' : '') + '>Standard Left</option>' +
      '<option value="centered"' + (bp.headerStyle === 'centered' ? ' selected' : '') + '>Centered</option>' +
      '<option value="split"' + (bp.headerStyle === 'split' ? ' selected' : '') + '>Split Left / Right</option>' +
      '<option value="banner"' + (bp.headerStyle === 'banner' ? ' selected' : '') + '>Colored Banner</option>' +
      '<option value="banner-contact-bar"' + (bp.headerStyle === 'banner-contact-bar' ? ' selected' : '') + '>Banner + Contact Bar</option>' +
      '<option value="tinted"' + (bp.headerStyle === 'tinted' ? ' selected' : '') + '>Tinted Header Band</option>' +
      '<option value="framed"' + (bp.headerStyle === 'framed' ? ' selected' : '') + '>Framed Box</option>' +
      '<option value="accent-bar"' + (bp.headerStyle === 'accent-bar' ? ' selected' : '') + '>Left Accent Bar</option>' +
      '</select></div>' +
      (isTwoCol
        ? '<div class="form-field"><label class="form-label">Left Width (' + bp.sidebarWidth + '%)</label><input type="range" id="studioSidebarWidth" min="25" max="60" value="' + bp.sidebarWidth + '" /></div>' +
          '<div class="form-field"><label class="form-label">Sidebar Background</label><select class="select" id="studioSidebarTheme">' +
          '<option value="clean"' + (bp.sidebarTheme === 'clean' ? ' selected' : '') + '>Clean White</option>' +
          '<option value="soft"' + (bp.sidebarTheme === 'soft' ? ' selected' : '') + '>Soft Tint</option>' +
          '<option value="bordered"' + (bp.sidebarTheme === 'bordered' ? ' selected' : '') + '>White + Border</option>' +
          '<option value="dark"' + (bp.sidebarTheme === 'dark' ? ' selected' : '') + '>Dark Slate</option>' +
          '<option value="solid"' + (bp.sidebarTheme === 'solid' ? ' selected' : '') + '>Solid Accent</option>' +
          '</select></div>'
        : '') +
      '<div class="form-field"><label class="form-label">Section Heading Style</label><select class="select" id="studioSectionStyle">' +
      '<option value="underline"' + (bp.sectionStyle === 'underline' ? ' selected' : '') + '>Full Underline</option>' +
      '<option value="accent-underline"' + (bp.sectionStyle === 'accent-underline' ? ' selected' : '') + '>Accent Underline</option>' +
      '<option value="left-bar"' + (bp.sectionStyle === 'left-bar' ? ' selected' : '') + '>Left Accent Bar</option>' +
      '<option value="square"' + (bp.sectionStyle === 'square' ? ' selected' : '') + '>Square Marker</option>' +
      '<option value="pill"' + (bp.sectionStyle === 'pill' ? ' selected' : '') + '>Tinted Tag</option>' +
      '<option value="centered-rule"' + (bp.sectionStyle === 'centered-rule' ? ' selected' : '') + '>Trailing Hairline</option>' +
      '<option value="clean"' + (bp.sectionStyle === 'clean' ? ' selected' : '') + '>Clean Uppercase</option>' +
      '</select></div>' +
      '<div class="form-field"><label class="form-label">Entry Layout</label><select class="select" id="studioEntryStyle">' +
      '<option value="standard"' + (bp.entryStyle === 'standard' ? ' selected' : '') + '>Standard</option>' +
      '<option value="rail"' + (bp.entryStyle === 'rail' ? ' selected' : '') + '>Left Date Rail</option>' +
      '<option value="timeline"' + (bp.entryStyle === 'timeline' ? ' selected' : '') + '>Timeline Dots</option>' +
      '</select></div>' +
      '<div class="form-field"><label class="form-label">Skills Display</label><select class="select" id="studioSkillsStyle">' +
      '<option value="pills"' + (bp.skillsStyle === 'pills' ? ' selected' : '') + '>Outlined Pills</option>' +
      '<option value="pills-solid"' + (bp.skillsStyle === 'pills-solid' ? ' selected' : '') + '>Solid Badge Pills</option>' +
      '<option value="grid"' + (bp.skillsStyle === 'grid' ? ' selected' : '') + '>2-Column Grid</option>' +
      '<option value="list"' + (bp.skillsStyle === 'list' ? ' selected' : '') + '>Compact List</option>' +
      '</select></div>' +
      '<div class="form-field"><label class="form-label">Photo Alignment</label><select class="select" id="studioPhotoAlign">' +
      '<option value="left"' + (bp.photoAlign !== 'right' ? ' selected' : '') + '>Left</option>' +
      '<option value="right"' + (bp.photoAlign === 'right' ? ' selected' : '') + '>Right</option>' +
      '</select></div>' +
      '<div class="form-field"><label class="form-label">Heading Accent</label><div style="display:flex;align-items:center;gap:8px;">' +
      '<input type="color" id="studioAccent" class="color-picker-input" value="' + md.escapeHtml(md.normalizeHex(bp.defaultAccent)) + '" />' +
      '<span class="format-hint">' + md.escapeHtml(md.normalizeHex(bp.defaultAccent)) + '</span>' +
      '</div></div>' +
      '<div class="form-field"><label class="form-label">Banner Color (Optional)</label><div style="display:flex;align-items:center;gap:6px;">' +
      '<input type="color" id="studioBannerColor" class="color-picker-input" value="' + md.escapeHtml(md.normalizeHex(bp.bannerColor || bp.defaultAccent)) + '" />' +
      (bp.bannerColor ? '<button type="button" class="btn btn-ghost btn-xs" id="btnClearBannerColor">Auto</button>' : '<span class="format-hint">Same as accent</span>') +
      '</div></div>' +
      '<div class="form-field full"><label class="checkbox-row"><input type="checkbox" id="chkStudioSummaryInHeader"' + (bp.summaryInHeader ? ' checked' : '') + ' />' +
      '<span>Show Summary inside top header banner</span></label></div>' +
      sectionPlacementHtml +
      '<div class="form-field full"><label class="form-label"><span>Custom CSS Overrides (Optional)</span><span class="format-hint">Targets .studio-cv-page or .cv-page</span></label>' +
      '<textarea class="textarea" id="studioCustomCss" rows="2" placeholder=".cv-name { letter-spacing: 0.04em; }">' + md.escapeHtml(bp.customCss || '') + '</textarea></div>' +
      '</div>';
  }

  function renderStudioCompareBar() {
    var bar = document.getElementById('studioCompareBar');
    var refPane = document.getElementById('studioRefPane');
    if (!bar || !refPane) return;

    var hasImg = Boolean(studioState.refImageUrl);
    refPane.classList.toggle('hidden', !hasImg || studioState.compareMode === 'overlay');

    bar.innerHTML =
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '<strong style="font-size:12.5px;">Live Template Preview</strong>' +
      (hasImg
        ? '<div class="segmented-control">' +
          '<button type="button" class="seg-btn' + (studioState.compareMode === 'side-by-side' ? ' active' : '') + '" data-studio-mode="side-by-side">Side-by-Side</button>' +
          '<button type="button" class="seg-btn' + (studioState.compareMode === 'overlay' ? ' active' : '') + '" data-studio-mode="overlay">Overlay Tracer</button>' +
          '</div>' +
          (studioState.compareMode === 'overlay'
            ? '<label class="format-hint" style="display:flex;align-items:center;gap:6px;">Opacity <input type="range" id="studioOverlayOpacity" min="0" max="85" value="' + Math.round(studioState.overlayOpacity * 100) + '" style="width:90px;" /></label>'
            : '')
        : '<span class="format-hint">Upload a screenshot on the left to trace or match colors &amp; layout.</span>') +
      '</div>';

    if (hasImg && studioState.compareMode === 'side-by-side') {
      drawReferenceCanvas();
    }
  }

  function renderStudio() {
    renderStudioControls();
    renderStudioCompareBar();
    setTimeout(updateStudioLivePreview, 0);
  }

  function open(options) {
    var opts = options || {};
    var activeData = store.getActiveData();

    if (opts.editTemplateId) {
      var existing = store.getCustomTemplateById(opts.editTemplateId);
      if (existing) {
        studioState.blueprint = store.clone(existing);
      }
    }
    if (!studioState.blueprint || !opts.editTemplateId) {
      studioState.blueprint = createDefaultBlueprint(opts.docType || activeData.docType, opts.cloneFromId);
    }

    studioState.isOpen = true;
    studioState.eyedropperActive = false;
    var modal = document.getElementById('templateStudioModal');
    if (modal) modal.classList.remove('hidden');
    renderStudio();
  }

  function close() {
    studioState.isOpen = false;
    studioState.eyedropperActive = false;
    var modal = document.getElementById('templateStudioModal');
    if (modal) modal.classList.add('hidden');
  }

  function bindEvents() {
    var modal = document.getElementById('templateStudioModal');
    if (!modal) return;

    var controlsPane = document.getElementById('studioControlsPane');
    controlsPane.addEventListener('change', function (e) {
      var target = e.target;
      var bp = studioState.blueprint;
      if (!bp) return;

      if (target.id === 'inputStudioRefImg' && target.files && target.files[0]) {
        loadReferenceImageFile(target.files[0]);
        return;
      }
      if (target.id === 'studioDocType') {
        bp.docType = target.value;
        renderStudio();
        return;
      }
      if (target.id === 'studioLayout') {
        bp.layout = target.value;
        if (bp.layout === 'two-col-split' && bp.sidebarWidth < 40) bp.sidebarWidth = 50;
        if (bp.layout !== 'two-col-split' && bp.sidebarWidth > 42) bp.sidebarWidth = 33;
        renderStudio();
        return;
      }
      if (target.id === 'studioHeader') {
        bp.headerStyle = target.value;
        updateStudioLivePreview();
        return;
      }
      if (target.id === 'studioSidebarTheme') {
        bp.sidebarTheme = target.value;
        updateStudioLivePreview();
        return;
      }
      if (target.id === 'studioSectionStyle') {
        bp.sectionStyle = target.value;
        updateStudioLivePreview();
        return;
      }
      if (target.id === 'studioEntryStyle') {
        bp.entryStyle = target.value;
        updateStudioLivePreview();
        return;
      }
      if (target.id === 'studioSkillsStyle') {
        bp.skillsStyle = target.value;
        updateStudioLivePreview();
        return;
      }
      if (target.id === 'studioPhotoAlign') {
        bp.photoAlign = target.value;
        updateStudioLivePreview();
        return;
      }
      if (target.id === 'chkStudioSummaryInHeader') {
        bp.summaryInHeader = target.checked;
        updateStudioLivePreview();
      }
    });

    controlsPane.addEventListener('input', function (e) {
      var target = e.target;
      var bp = studioState.blueprint;
      if (!bp) return;

      if (target.id === 'studioName') {
        bp.name = target.value;
      } else if (target.id === 'studioSidebarWidth') {
        bp.sidebarWidth = parseInt(target.value, 10) || 33;
        var lbl = target.previousElementSibling;
        if (lbl) lbl.textContent = 'Left Width (' + bp.sidebarWidth + '%)';
        updateStudioLivePreview();
      } else if (target.id === 'studioAccent') {
        bp.defaultAccent = target.value;
        var hint = target.nextElementSibling;
        if (hint) hint.textContent = target.value;
        updateStudioLivePreview();
      } else if (target.id === 'studioBannerColor') {
        bp.bannerColor = target.value;
        updateStudioLivePreview();
      } else if (target.id === 'studioCustomCss') {
        bp.customCss = target.value;
        updateStudioLivePreview();
      }
    });

    controlsPane.addEventListener('click', function (e) {
      var secColBtn = e.target.closest('[data-sec-col]');
      if (secColBtn) {
        var parts = secColBtn.dataset.secCol.split(':');
        studioState.blueprint.sectionColumns = studioState.blueprint.sectionColumns || Object.assign({}, DEFAULT_SECTION_COLS);
        studioState.blueprint.sectionColumns[parts[0]] = parts[1];
        renderStudioControls();
        updateStudioLivePreview();
        return;
      }

      var swatch = e.target.closest('[data-studio-swatch]');
      if (swatch) {
        studioState.blueprint.defaultAccent = swatch.dataset.studioSwatch;
        renderStudioControls();
        updateStudioLivePreview();
        return;
      }
      var btn = e.target.closest('button');
      if (!btn) return;
      if (btn.id === 'btnClearBannerColor') {
        studioState.blueprint.bannerColor = '';
        renderStudioControls();
        updateStudioLivePreview();
        return;
      }
      if (btn.id === 'btnStudioApplyDetected') {
        applyDetectedHints(false);
        return;
      }
      if (btn.id === 'btnStudioEyedropper') {
        studioState.eyedropperActive = !studioState.eyedropperActive;
        studioState.compareMode = 'side-by-side';
        renderStudio();
        return;
      }
      if (btn.id === 'btnStudioClearImg') {
        studioState.refImageUrl = '';
        studioState.detected = null;
        studioState.eyedropperActive = false;
        renderStudio();
      }
    });

    controlsPane.addEventListener('dragover', function (e) {
      e.preventDefault();
    });
    controlsPane.addEventListener('drop', function (e) {
      e.preventDefault();
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        loadReferenceImageFile(e.dataTransfer.files[0]);
      }
    });

    var compareBar = document.getElementById('studioCompareBar');
    compareBar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-studio-mode]');
      if (!btn) return;
      studioState.compareMode = btn.dataset.studioMode;
      renderStudioCompareBar();
      setTimeout(updateStudioLivePreview, 0);
    });
    compareBar.addEventListener('input', function (e) {
      if (e.target.id === 'studioOverlayOpacity') {
        studioState.overlayOpacity = Number(e.target.value) / 100;
        var img = document.querySelector('#studioPreviewStage .studio-overlay-img');
        if (img) img.style.opacity = String(studioState.overlayOpacity);
      }
    });

    var refCanvas = document.getElementById('studioRefCanvas');
    if (refCanvas) {
      refCanvas.addEventListener('click', function (e) {
        if (!studioState.refImageUrl) return;
        var rect = refCanvas.getBoundingClientRect();
        var x = Math.max(0, Math.min(refCanvas.width - 1, Math.round(((e.clientX - rect.left) / rect.width) * refCanvas.width)));
        var y = Math.max(0, Math.min(refCanvas.height - 1, Math.round(((e.clientY - rect.top) / rect.height) * refCanvas.height)));
        var px = refCanvas.getContext('2d').getImageData(x, y, 1, 1).data;
        var hex = md.rgbToHex(px[0], px[1], px[2]);
        studioState.blueprint.defaultAccent = hex;
        studioState.eyedropperActive = false;
        renderStudioControls();
        updateStudioLivePreview();
        if (CVApp.ui && CVApp.ui.showToast) {
          CVApp.ui.showToast('Picked color ' + hex + ' from screenshot');
        }
      });
    }

    document.getElementById('btnStudioSaveTemplate').addEventListener('click', function () {
      if (!studioState.blueprint) return;
      if (!studioState.blueprint.name || !studioState.blueprint.name.trim()) {
        studioState.blueprint.name = 'My Custom Template';
      }
      var saved = store.saveCustomTemplate(studioState.blueprint, true);
      close();
      if (CVApp.ui && CVApp.ui.showToast) {
        CVApp.ui.showToast('Saved and applied "' + saved.name + '"');
      }
    });

    global.addEventListener('paste', function (e) {
      if (!studioState.isOpen || !e.clipboardData || !e.clipboardData.items) return;
      for (var i = 0; i < e.clipboardData.items.length; i++) {
        var item = e.clipboardData.items[i];
        if (item.type && item.type.indexOf('image/') === 0) {
          var file = item.getAsFile();
          if (file) {
            loadReferenceImageFile(file);
            break;
          }
        }
      }
    });
  }

  function init() {
    bindEvents();
  }

  CVApp.templateStudio = {
    init: init,
    open: open,
    close: close,
    analyzeImageElement: analyzeImageElement
  };
})(window);

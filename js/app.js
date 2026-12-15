/* ==========================================================================
   Main Application Controller (Toolbar, Data Menu, Modals, Documents & PDF)
   ========================================================================== */
(function (global) {
  'use strict';

  var CVApp = (global.CVApp = global.CVApp || {});
  var store = CVApp.store;
  var md = CVApp.markdown;

  var toastTimer = null;
  var activeTemplateFilter = 'all';

  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.add('hidden');
    }, 3000);
  }

  CVApp.ui = { showToast: showToast };

  function syncDocumentTitle() {
    var data = store.getActiveData();
    var docDef = CVApp.documents.get(data.docType);
    var fallback = data.docType === 'cover-letter' ? 'Cover_Letter' : 'Resume';
    var cleanName = (data.basics.fullName || fallback).trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '_');
    document.title = (cleanName || 'My') + '_' + (docDef.filenameSuffix || 'Document');
  }

  function syncToolbar() {
    var st = store.getState();
    var data = store.getActiveData();

    var profileSelect = document.getElementById('profileSelect');
    profileSelect.innerHTML = st.profiles
      .map(function (p) {
        var docDef = CVApp.documents.get(p.data && p.data.docType);
        return (
          '<option value="' +
          md.escapeHtml(p.id) +
          '"' +
          (p.id === st.activeProfileId ? ' selected' : '') +
          '>[' +
          md.escapeHtml(docDef.shortLabel) +
          '] ' +
          md.escapeHtml(p.name) +
          '</option>'
        );
      })
      .join('');

    var tplMeta = CVApp.templates.getMeta(data.template);
    document.getElementById('activeTemplateLabel').textContent = tplMeta.name;

    document.getElementById('btnPaperA4').classList.toggle('active', data.paperSize === 'A4');
    document.getElementById('btnPaperLetter').classList.toggle('active', data.paperSize === 'LETTER');
    document.getElementById('chkAutoFit').checked = Boolean(data.autoFit);

    syncDocumentTitle();
  }

  function renderTemplateGalleryModal() {
    var grid = document.getElementById('templateGalleryGrid');
    var data = store.getActiveData();
    var docDef = CVApp.documents.get(data.docType);
    var titleEl = document.getElementById('templateModalTitle');
    if (titleEl) {
      titleEl.textContent = 'Choose a ' + docDef.label + ' Template';
    }

    document.querySelectorAll('#templateFilterBar [data-tpl-filter]').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.tplFilter === activeTemplateFilter);
    });

    var allForDoc = CVApp.templates.getAll(data.docType);
    var filtered = allForDoc.filter(function (tpl) {
      if (activeTemplateFilter === 'all') return true;
      if (activeTemplateFilter === 'custom') return Boolean(tpl.isCustom);
      return tpl.layoutType === activeTemplateFilter;
    });

    if (!filtered.length) {
      grid.innerHTML =
        '<div class="empty-gallery-state">' +
        '<p>No custom templates created yet for ' + md.escapeHtml(docDef.label) + '.</p>' +
        '<button type="button" class="btn btn-primary btn-sm" id="btnEmptyCreateCustom">+ Create from Screenshot or Scratch</button>' +
        '</div>';
      return;
    }

    grid.innerHTML = filtered
      .map(function (tpl) {
        var active = data.template === tpl.id;
        var isSingle = tpl.layoutType === 'single';
        return (
          '<div class="template-card' +
          (active ? ' active' : '') +
          '" role="button" tabindex="0" data-modal-template="' +
          md.escapeHtml(tpl.id) +
          '">' +
          CVApp.templates.renderThumbnail(tpl) +
          '<div class="template-badges">' +
          '<span class="tpl-badge ' +
          (tpl.isCustom ? 'tpl-badge-custom' : isSingle ? 'tpl-badge-ats' : 'tpl-badge-col') +
          '">' +
          md.escapeHtml(tpl.badge || 'ATS-Friendly') +
          '</span>' +
          (tpl.tag ? '<span class="tpl-badge tpl-badge-ref">' + md.escapeHtml(tpl.tag) + '</span>' : '') +
          '</div>' +
          '<div class="template-card-meta">' +
          '<strong>' +
          md.escapeHtml(tpl.name) +
          (active ? ' (Selected)' : '') +
          '</strong>' +
          '<p>' +
          md.escapeHtml(tpl.description || '') +
          '</p>' +
          '</div>' +
          (tpl.isCustom
            ? '<div class="template-card-actions">' +
              '<button type="button" class="btn btn-secondary btn-xs" data-custom-edit="' + md.escapeHtml(tpl.id) + '">Edit</button>' +
              '<button type="button" class="btn btn-danger-ghost btn-xs" data-custom-delete="' + md.escapeHtml(tpl.id) + '">Delete</button>' +
              '</div>'
            : '') +
          '</div>'
        );
      })
      .join('');
  }

  function renderProfilesModal() {
    var st = store.getState();
    var listEl = document.getElementById('profilesList');
    var docTypeSel = document.getElementById('newDocTypeSelect');
    var copyWrap = document.getElementById('copyBasicsRow');
    var copySelect = document.getElementById('copyBasicsSourceSelect');

    if (docTypeSel && copyWrap && copySelect) {
      var cvProfiles = st.profiles.filter(function (p) {
        return p.data && p.data.docType === 'cv';
      });
      var isLetter = docTypeSel.value === 'cover-letter';
      copyWrap.classList.toggle('hidden', !isLetter || !cvProfiles.length);
      copySelect.innerHTML = cvProfiles
        .map(function (p) {
          return '<option value="' + md.escapeHtml(p.id) + '">' + md.escapeHtml(p.name) + '</option>';
        })
        .join('');
    }

    listEl.innerHTML = st.profiles
      .map(function (p) {
        var isActive = p.id === st.activeProfileId;
        var docDef = CVApp.documents.get(p.data.docType);
        var tplName = CVApp.templates.getMeta(p.data.template).name;
        return (
          '<li class="profile-item' +
          (isActive ? ' active' : '') +
          '">' +
          '<div class="profile-item-info">' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
          '<span class="doc-type-pill doc-type-' + md.escapeHtml(docDef.id) + '">' + md.escapeHtml(docDef.shortLabel) + '</span>' +
          '<strong>' + md.escapeHtml(p.name) + '</strong>' +
          '</div>' +
          '<span>' +
          md.escapeHtml(tplName) +
          ' &bull; ' +
          md.escapeHtml(p.data.paperSize) +
          '</span>' +
          '</div>' +
          '<div class="profile-item-actions">' +
          (isActive
            ? '<span style="font-size:12px;font-weight:600;color:var(--ui-primary);padding:0 6px;">Active</span>'
            : '<button type="button" class="btn btn-secondary btn-xs" data-prof-switch="' + md.escapeHtml(p.id) + '">Open</button>') +
          '<button type="button" class="btn btn-ghost btn-xs" data-prof-rename="' + md.escapeHtml(p.id) + '">Rename</button>' +
          (st.profiles.length > 1
            ? '<button type="button" class="btn btn-danger-ghost btn-xs" data-prof-delete="' + md.escapeHtml(p.id) + '">Delete</button>'
            : '') +
          '</div>' +
          '</li>'
        );
      })
      .join('');
  }

  function openModal(id) {
    var el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    if (id === 'templateStudioModal' && CVApp.templateStudio) {
      CVApp.templateStudio.close();
      return;
    }
    var el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  function closeDataMenu() {
    var menu = document.getElementById('dataMenuDropdown');
    if (menu) menu.classList.add('hidden');
  }

  function triggerPrintFlow() {
    syncDocumentTitle();
    var st = store.getState();
    if (st.skipPrintGuide) {
      global.print();
      return;
    }
    var data = store.getActiveData();
    document.getElementById('printGuidePaper').textContent = data.paperSize === 'LETTER' ? 'US Letter' : 'A4';
    document.getElementById('chkSkipPrintGuide').checked = false;
    openModal('printGuideModal');
  }

  function exportActiveProfileJson() {
    var payload = store.exportJsonPayload();
    var data = store.getActiveData();
    var docDef = CVApp.documents.get(data.docType);
    var baseName = (data.basics.fullName || 'document').trim().toLowerCase().replace(/[^\w-]+/g, '_') || 'document';
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = baseName + '_' + docDef.filenameSuffix.toLowerCase() + '_backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Exported JSON backup.');
  }

  function bindEvents() {
    // Editor Left Tabs
    document.querySelectorAll('.editor-tab').forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        var tab = tabBtn.dataset.tab;
        document.querySelectorAll('.editor-tab').forEach(function (b) {
          var active = b.dataset.tab === tab;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        document.getElementById('editorContentPanel').classList.toggle('hidden', tab !== 'content');
        document.getElementById('editorDesignPanel').classList.toggle('hidden', tab !== 'design');
      });
    });

    // Toolbar controls
    document.getElementById('profileSelect').addEventListener('change', function (e) {
      store.setActiveProfile(e.target.value);
    });

    document.getElementById('btnOpenTemplates').addEventListener('click', function () {
      activeTemplateFilter = 'all';
      renderTemplateGalleryModal();
      openModal('templateModal');
    });

    document.getElementById('btnManageProfiles').addEventListener('click', function () {
      renderProfilesModal();
      openModal('profilesModal');
    });

    document.getElementById('btnPaperA4').addEventListener('click', function () {
      store.updateActiveData(function (d) {
        d.paperSize = 'A4';
      }, 'paper');
    });

    document.getElementById('btnPaperLetter').addEventListener('click', function () {
      store.updateActiveData(function (d) {
        d.paperSize = 'LETTER';
      }, 'paper');
    });

    document.getElementById('chkAutoFit').addEventListener('change', function (e) {
      store.updateActiveData(function (d) {
        d.autoFit = e.target.checked;
      }, 'autofit');
    });

    document.getElementById('btnQuickAutoFit').addEventListener('click', function () {
      store.updateActiveData(function (d) {
        d.autoFit = true;
      }, 'autofit');
      showToast('Auto-fit enabled to keep document on 1 page.');
    });

    // Data Dropdown Menu
    document.getElementById('btnDataMenu').addEventListener('click', function (e) {
      e.stopPropagation();
      var menu = document.getElementById('dataMenuDropdown');
      menu.classList.toggle('hidden');
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.data-menu-wrap')) {
        closeDataMenu();
      }
    });

    document.getElementById('btnLoadSample').addEventListener('click', function () {
      closeDataMenu();
      if (global.confirm('Replace the current document content with sample data?')) {
        store.loadSampleIntoActive();
        showToast('Loaded sample data.');
      }
    });

    document.getElementById('btnExportJson').addEventListener('click', function () {
      closeDataMenu();
      exportActiveProfileJson();
    });

    document.getElementById('btnImportJson').addEventListener('click', function () {
      closeDataMenu();
      document.getElementById('fileImportJson').click();
    });

    document.getElementById('fileImportJson').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var parsed = JSON.parse(ev.target.result);
          var profile = store.importJsonPayload(parsed);
          showToast('Imported "' + profile.name + '"');
        } catch (err) {
          global.alert('Import failed: ' + err.message);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btnPrintPdf').addEventListener('click', triggerPrintFlow);

    document.getElementById('btnProceedPrint').addEventListener('click', function () {
      var skip = document.getElementById('chkSkipPrintGuide').checked;
      if (skip) store.setSkipPrintGuide(true);
      closeModal('printGuideModal');
      setTimeout(function () {
        global.print();
      }, 60);
    });

    // Template modal filter, selection & custom studio launch
    document.getElementById('templateFilterBar').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-tpl-filter]');
      if (!btn) return;
      activeTemplateFilter = btn.dataset.tplFilter;
      renderTemplateGalleryModal();
    });

    document.getElementById('btnOpenCustomStudioFromGallery').addEventListener('click', function () {
      closeModal('templateModal');
      CVApp.templateStudio.open({ cloneFromId: store.getActiveData().template });
    });

    document.getElementById('templateGalleryGrid').addEventListener('click', function (e) {
      if (e.target.id === 'btnEmptyCreateCustom') {
        closeModal('templateModal');
        CVApp.templateStudio.open({ docType: store.getActiveData().docType });
        return;
      }

      var editBtn = e.target.closest('[data-custom-edit]');
      if (editBtn) {
        e.stopPropagation();
        closeModal('templateModal');
        CVApp.templateStudio.open({ editTemplateId: editBtn.dataset.customEdit });
        return;
      }

      var delBtn = e.target.closest('[data-custom-delete]');
      if (delBtn) {
        e.stopPropagation();
        if (global.confirm('Delete this custom template?')) {
          store.deleteCustomTemplate(delBtn.dataset.customDelete);
          renderTemplateGalleryModal();
          showToast('Deleted custom template.');
        }
        return;
      }

      var card = e.target.closest('[data-modal-template]');
      if (!card) return;
      var tplId = card.dataset.modalTemplate;
      store.updateActiveData(function (d) {
        d.template = tplId;
      }, 'design');
      closeModal('templateModal');
      showToast('Switched to ' + CVApp.templates.getMeta(tplId).name);
    });

    // Profiles / Documents modal actions
    document.getElementById('newDocTypeSelect').addEventListener('change', function () {
      renderProfilesModal();
    });

    function handleCreateDocument() {
      var input = document.getElementById('newProfileNameInput');
      var docType = document.getElementById('newDocTypeSelect').value;
      var starterEl = document.querySelector('input[name="newDocStarter"]:checked');
      var useSample = !starterEl || starterEl.value === 'sample';
      var copyChk = document.getElementById('chkCopyBasicsFromCv');
      var copySrc = document.getElementById('copyBasicsSourceSelect');
      var copyId = docType === 'cover-letter' && copyChk && copyChk.checked && copySrc ? copySrc.value : '';

      var created = store.createProfile(input.value, false, {
        docType: docType,
        sample: useSample,
        copyBasicsFromId: copyId
      });
      input.value = '';
      renderProfilesModal();
      showToast('Added "' + created.name + '"');
    }

    document.getElementById('btnCreateDocument').addEventListener('click', handleCreateDocument);

    document.getElementById('newProfileNameInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleCreateDocument();
      }
    });

    document.getElementById('btnDuplicateCurrentProfile').addEventListener('click', function () {
      var input = document.getElementById('newProfileNameInput');
      var created = store.createProfile(input.value, true);
      input.value = '';
      renderProfilesModal();
      showToast('Duplicated as "' + created.name + '"');
    });

    document.getElementById('profilesList').addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.profSwitch) {
        store.setActiveProfile(btn.dataset.profSwitch);
        renderProfilesModal();
      } else if (btn.dataset.profRename) {
        var pid = btn.dataset.profRename;
        var prof = store.getState().profiles.find(function (p) {
          return p.id === pid;
        });
        var nextName = global.prompt('Rename document:', prof ? prof.name : '');
        if (nextName && nextName.trim()) {
          store.renameProfile(pid, nextName);
          renderProfilesModal();
        }
      } else if (btn.dataset.profDelete) {
        if (global.confirm('Delete this document?')) {
          store.deleteProfile(btn.dataset.profDelete);
          renderProfilesModal();
        }
      }
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(btn.dataset.closeModal);
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    global.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeDataMenu();
        ['templateModal', 'profilesModal', 'printGuideModal', 'templateStudioModal'].forEach(closeModal);
      }
    });
  }

  function bootstrap() {
    CVApp.editor.init();
    CVApp.preview.init();
    CVApp.templateStudio.init();
    syncToolbar();
    bindEvents();

    store.subscribe(function (_state, reason) {
      syncToolbar();
      CVApp.editor.render(reason);
      CVApp.preview.render();
    });
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})(window);

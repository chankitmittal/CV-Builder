/* ==========================================================================
   Safe HTML Escaping, Inline Markdown, Safe Linkification & Color Utilities
   ========================================================================== */
(function (global) {
  'use strict';

  var CVApp = (global.CVApp = global.CVApp || {});

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Renders lightweight inline markdown safely: **bold**, *italic*, `code`.
   */
  function renderInlineMarkdown(text) {
    var safe = escapeHtml(text || '');
    safe = safe.replace(/`([^`]+)`/g, '<code class="cv-inline-code">$1</code>');
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
    return safe;
  }

  /**
   * Renders inline markdown and optionally turns bare https:// URLs into safe links.
   */
  function renderInlineMarkdownWithLinks(text, clickableLinks) {
    var html = renderInlineMarkdown(text);
    if (!clickableLinks) return html;
    // Linkify only explicit http(s) URLs that are not inside existing tag attributes
    return html.replace(/(^|[\s(>])(https?:\/\/[^\s<)]+)/gi, function (_m, lead, url) {
      return lead + '<a class="cv-link" href="' + url + '" target="_blank" rel="noopener noreferrer">' + url + '</a>';
    });
  }

  /**
   * Formats a contact item (email, URL, handle, or plain text) with optional clickable link.
   */
  function renderContactValue(val, clickableLinks) {
    var trimmed = String(val || '').trim();
    var safe = escapeHtml(trimmed);
    if (!clickableLinks || !trimmed) return safe;

    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return '<a class="cv-link" href="mailto:' + safe + '">' + safe + '</a>';
    }

    if (/^https?:\/\//i.test(trimmed)) {
      return '<a class="cv-link" href="' + safe + '" target="_blank" rel="noopener noreferrer">' + safe + '</a>';
    }

    if (/^(?:www\.|github\.com\/|linkedin\.com\/|[a-z0-9-]+\.(?:com|org|net|io|dev|me|co|in)\/)/i.test(trimmed)) {
      return '<a class="cv-link" href="https://' + safe + '" target="_blank" rel="noopener noreferrer">' + safe + '</a>';
    }

    return safe;
  }

  /**
   * Splits multi-line textarea into clean bullet items, stripping optional leading bullet characters.
   */
  function parseBulletLines(text) {
    if (!text) return [];
    return String(text)
      .split(/\r?\n/)
      .map(function (line) {
        return line.replace(/^\s*(?:[-*\u2022]+)\s+/, '').trim();
      })
      .filter(Boolean);
  }

  /**
   * Wraps the active selection in a textarea with markdown markers and dispatches an input event.
   */
  function wrapTextareaSelection(textarea, prefix, suffix, placeholder) {
    if (!textarea) return;
    var start = textarea.selectionStart || 0;
    var end = textarea.selectionEnd || 0;
    var value = textarea.value || '';
    var selected = value.slice(start, end) || placeholder || 'text';
    var nextVal = value.slice(0, start) + prefix + selected + suffix + value.slice(end);
    textarea.value = nextVal;
    textarea.focus();
    var selStart = start + prefix.length;
    textarea.setSelectionRange(selStart, selStart + selected.length);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function normalizeHex(hex) {
    var clean = String(hex || '').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
      clean = clean
        .split('')
        .map(function (c) {
          return c + c;
        })
        .join('');
    }
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
      return '#1e40af';
    }
    return '#' + clean.toLowerCase();
  }

  function hexToRgb(hex) {
    var norm = normalizeHex(hex).slice(1);
    return {
      r: parseInt(norm.slice(0, 2), 16),
      g: parseInt(norm.slice(2, 4), 16),
      b: parseInt(norm.slice(4, 6), 16)
    };
  }

  function rgbToHex(r, g, b) {
    function toHex(n) {
      var clamped = Math.max(0, Math.min(255, Math.round(n)));
      var h = clamped.toString(16);
      return h.length === 1 ? '0' + h : h;
    }
    return '#' + toHex(r) + toHex(g) + toHex(b);
  }

  function hexToRgba(hex, alpha) {
    var rgb = hexToRgb(hex);
    return 'rgba(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ', ' + alpha + ')';
  }

  function getContrastTextColor(hex) {
    var rgb = hexToRgb(hex);
    var luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    return luminance > 0.62 ? '#0f172a' : '#ffffff';
  }

  CVApp.markdown = {
    escapeHtml: escapeHtml,
    renderInlineMarkdown: renderInlineMarkdown,
    renderInlineMarkdownWithLinks: renderInlineMarkdownWithLinks,
    renderContactValue: renderContactValue,
    parseBulletLines: parseBulletLines,
    wrapTextareaSelection: wrapTextareaSelection,
    normalizeHex: normalizeHex,
    hexToRgb: hexToRgb,
    rgbToHex: rgbToHex,
    hexToRgba: hexToRgba,
    getContrastTextColor: getContrastTextColor
  };
})(window);

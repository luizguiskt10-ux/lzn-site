/* LZN Films — mini runtime: liga os templates {{ }} / sc-if / sc-for às páginas */
(function () {
  'use strict';
  var HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
  var ONE = /^\s*\{\{\s*([^}]*?)\s*\}\}\s*$/;

  function lookup(path, scope) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return parseFloat(path);
    if (/^(['"]).*\1$/.test(path)) return path.slice(1, -1);
    var parts = path.split('.');
    var v;
    for (var s = scope; s; s = s.__parent) {
      if (Object.prototype.hasOwnProperty.call(s.vars, parts[0])) { v = s.vars[parts[0]]; break; }
    }
    for (var i = 1; i < parts.length && v != null; i++) v = v[parts[i]];
    return v;
  }
  function interp(str, scope) {
    return str.replace(HOLE, function (_, p) { var v = lookup(p, scope); return v == null ? '' : String(v); });
  }

  function evName(attr) {
    var n = attr.slice(2).toLowerCase();
    if (n === 'change' || n === 'doubleclick') return n === 'change' ? 'input' : 'dblclick';
    return n;
  }

  /* Compila um nó em uma lista de bindings */
  function compile(root, bindings) {
    var walker = [];
    (function walk(node) {
      var kids = Array.prototype.slice.call(node.childNodes);
      for (var i = 0; i < kids.length; i++) {
        var n = kids[i];
        if (n.nodeType === 3) {
          if (HOLE.test(n.nodeValue)) {
            HOLE.lastIndex = 0;
            (function (tn, tpl) { bindings.push(function (sc) { var t = interp(tpl, sc); if (tn.nodeValue !== t) tn.nodeValue = t; }); })(n, n.nodeValue);
          }
          HOLE.lastIndex = 0;
        } else if (n.nodeType === 1) {
          var tag = n.tagName.toLowerCase();
          if (tag === 'sc-if') { bindings.push(makeIf(n)); continue; }
          if (tag === 'sc-for') { bindings.push(makeFor(n)); continue; }
          bindAttrs(n, bindings);
          if (tag !== 'style' && tag !== 'script') walk(n);
        }
      }
    })(root);
    return bindings;
  }

  function bindAttrs(el, bindings) {
    var attrs = Array.prototype.slice.call(el.attributes);
    attrs.forEach(function (a) {
      var name = a.name, val = a.value;
      if (name.indexOf('hint-') === 0) { el.removeAttribute(name); return; }
      if (val.indexOf('{{') < 0) return;
      var one = val.match(ONE);
      if (/^on[a-z]/i.test(name) && one) {
        el.removeAttribute(name);
        var cur = null, path = one[1];
        bindings.push(function (sc) { cur = lookup(path, sc); });
        el.addEventListener(evName(name), function (e) { if (typeof cur === 'function') cur(e); });
        return;
      }
      el.removeAttribute(name);
      if (name === 'dc-src') name = 'src'; else if (name === 'dc-poster') name = 'poster';
      if (name === 'value' || name === 'checked') {
        bindings.push(function (sc) {
          var v = one ? lookup(one[1], sc) : interp(val, sc);
          if (name === 'checked') el.checked = !!v;
          else { v = v == null ? '' : String(v); if (el.value !== v) el.value = v; }
        });
        return;
      }
      bindings.push(function (sc) {
        var v = one ? lookup(one[1], sc) : interp(val, sc);
        if (v === false || v == null) { el.removeAttribute(name); return; }
        v = String(v);
        if (el.getAttribute(name) !== v) el.setAttribute(name, v);
      });
    });
  }

  function makeIf(node) {
    var cond = (node.getAttribute('value') || '').match(ONE);
    var tpl = document.createDocumentFragment();
    while (node.firstChild) tpl.appendChild(node.firstChild);
    var anchor = document.createComment('if');
    node.parentNode.replaceChild(anchor, node);
    var live = null;
    return function (sc) {
      var on = cond ? !!lookup(cond[1], sc) : false;
      if (on && !live) {
        var frag = tpl.cloneNode(true);
        var b = compile(frag, []);
        live = { nodes: Array.prototype.slice.call(frag.childNodes), b: b };
        anchor.parentNode.insertBefore(frag, anchor.nextSibling);
      } else if (!on && live) {
        live.nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
        live = null;
      }
      if (live) live.b.forEach(function (f) { f(sc); });
    };
  }

  function makeFor(node) {
    var lm = (node.getAttribute('list') || '').match(ONE);
    var as = node.getAttribute('as') || 'item';
    var tpl = document.createDocumentFragment();
    while (node.firstChild) tpl.appendChild(node.firstChild);
    var anchor = document.createComment('for');
    node.parentNode.replaceChild(anchor, node);
    var items = [];
    return function (sc) {
      var list = lm ? lookup(lm[1], sc) : [];
      if (!Array.isArray(list)) list = [];
      while (items.length > list.length) {
        var it = items.pop();
        it.nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      }
      for (var i = 0; i < list.length; i++) {
        if (!items[i]) {
          var frag = tpl.cloneNode(true);
          var b = compile(frag, []);
          var nodes = Array.prototype.slice.call(frag.childNodes);
          var last = i ? items[i - 1].nodes[items[i - 1].nodes.length - 1] : anchor;
          last.parentNode.insertBefore(frag, last.nextSibling);
          items[i] = { nodes: nodes, b: b };
        }
        var vars = { $index: i }; vars[as] = list[i];
        var child = { vars: vars, __parent: sc };
        items[i].b.forEach(function (f) { f(child); });
      }
    };
  }

  function DCLogic(props) { this.props = props || {}; this.state = this.state || {}; }
  DCLogic.prototype.setState = function (p, cb) {
    var next = typeof p === 'function' ? p(this.state, this.props) : p;
    this.state = Object.assign({}, this.state, next);
    this.__schedule && this.__schedule();
    if (cb) Promise.resolve().then(cb);
  };
  DCLogic.prototype.forceUpdate = function () { this.__schedule && this.__schedule(); };
  DCLogic.prototype.renderVals = function () { return {}; };
  window.DCLogic = DCLogic;

  function boot() {
    var root = document.getElementById('dc-root');
    var src = document.getElementById('dc-logic');
    var props = {};
    try { var dp = JSON.parse(src.getAttribute('data-props') || '{}'); Object.keys(dp).forEach(function (k) { if (k[0] !== '$' && dp[k] && 'default' in dp[k] && dp[k].default !== '') props[k] = dp[k].default; }); } catch (e) {}
    var Comp;
    try { Comp = new Function('DCLogic', src.textContent + '\n;return Component;')(DCLogic); } catch (e) { console.error(e); Comp = DCLogic; }
    var inst = new Comp(props);
    if (!inst.state) inst.state = {};
    var bindings = compile(root, []);
    var queued = false;
    function render() {
      queued = false;
      var vals = inst.renderVals() || {};
      var scope = { vars: vals, __parent: null };
      bindings.forEach(function (f) { f(scope); });
    }
    inst.__schedule = function () { if (!queued) { queued = true; Promise.resolve().then(render); } };
    render();
    root.style.visibility = '';
    if (inst.componentDidMount) inst.componentDidMount();
    window.addEventListener('pagehide', function () { if (inst.componentWillUnmount) inst.componentWillUnmount(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

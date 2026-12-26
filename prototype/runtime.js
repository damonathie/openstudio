// Petit moteur d'affichage : remplit le modèle de index.html avec les données
// renvoyées par renderVals(), puis ne met à jour que ce qui a changé.
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(patch) { Object.assign(this.state, patch); this._draw && this._draw(); }
  renderVals() { return {}; }
}
function mount(Component, template, root, props) {
  const app = new Component(props);
  const look = (path, scope) => path.trim().split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
  const HOLE = /\{\{([^}]+)\}\}/g;
  const value = (text, scope) => {
    const whole = text.match(/^\s*\{\{([^}]+)\}\}\s*$/);
    return whole ? look(whole[1], scope) : text.replace(HOLE, (_, p) => look(p, scope) ?? '');
  };
  const build = (nodes, scope, out) => {
    for (const n of nodes) {
      if (n.nodeType === 3) {
        if (n.data.trim()) out.push({ text: n.data.replace(HOLE, (_, p) => look(p, scope) ?? '') });
        else out.push({ text: ' ' });
      } else if (n.nodeType === 1) {
        const tag = n.localName;
        if (tag === 'sc-if') { if (value(n.getAttribute('value'), scope)) build(n.childNodes, scope, out); }
        else if (tag === 'sc-for') {
          (value(n.getAttribute('list'), scope) || []).forEach((item, i) =>
            build(n.childNodes, { ...scope, [n.getAttribute('as')]: item, $index: i }, out));
        } else if (tag !== 'helmet') {
          const attrs = {};
          for (const a of n.attributes) attrs[a.name] = value(a.value, scope);
          const kids = []; build(n.childNodes, scope, kids);
          out.push({ tag, ns: n.namespaceURI, attrs, kids, src: n });
        }
      }
    }
    return out;
  };
  const patch = (parent, list) => {
    list.forEach((v, i) => {
      let el = parent.childNodes[i];
      if (v.text !== undefined) {
        if (!el || el.nodeType !== 3) { const t = document.createTextNode(v.text); el ? parent.replaceChild(t, el) : parent.append(t); }
        else if (el.data !== v.text) el.data = v.text;
        return;
      }
      if (!el || el._src !== v.src) {
        const fresh = document.createElementNS(v.ns, v.tag); fresh._src = v.src; fresh._a = {};
        el ? parent.replaceChild(fresh, el) : parent.append(fresh); el = fresh;
      }
      for (const [k, val] of Object.entries(v.attrs)) {
        if (k.startsWith('on')) { el[k === 'onchange' && v.tag === 'textarea' ? 'oninput' : k] = val; continue; }
        if (k === 'value') { if (el.value !== val) el.value = val; continue; }
        if (el._a[k] === val) continue;
        el._a[k] = val;
        if (k === 'disabled') el.disabled = !!val; else el.setAttribute(k, val);
      }
      patch(el, v.kids);
    });
    while (parent.childNodes.length > list.length) parent.lastChild.remove();
  };
  app._draw = () => patch(root, build(template.content.childNodes, app.renderVals(), []));
  app._draw();
  return app;
}

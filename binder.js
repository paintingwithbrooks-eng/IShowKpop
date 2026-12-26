// 55 × 85 mm at 20 pixels/mm. Load after the two card art scripts.
const Binder = (() => {
  'use strict';
  const pending = new WeakMap();
  const loading = new Map();
  let faces;
  function fontsReady() {
    if (!faces) {
      const fonts = ['400 32px "Archivo Black"', '700 32px "Caveat"', '400 32px "DM Sans"', '700 32px "DM Sans"', '900 32px "DM Sans"'];
      faces = document.fonts
        ? Promise.allSettled(fonts.map(font => document.fonts.load(font)))
        : Promise.resolve();
    }
    return faces;
  }

  // Only share concurrent image requests. Let the browser evict decoded photos.
  function image(src) {
    if (!loading.has(src)) {
      const request = new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('The photocard image could not be loaded.'));
        img.src = src;
      }).finally(() => loading.delete(src));
      loading.set(src, request);
    }
    return loading.get(src);
  }
  async function photo(path, thumb, high) {
    const first = high ? path : thumb;
    const next = high ? thumb : path;
    if (first) {
      try { return await image(first); }
      catch (error) { if (!next || next === first) throw error; }
    }
    if (next) return image(next);
    throw new Error('Missing photocard image.');
  }
  async function render(canvas, m, side = 'front', high = false) {
    const token = {};
    pending.set(canvas, token);
    const front = side !== 'back';
    const pair = front && m.partner && m.partner !== m.img;
    const w = high ? 1100 : 440, h = high ? 1700 : 680;
    let main, partner;
    try {
      [main, partner] = await Promise.all([
        front ? photo(m.img, m.thumb, high) : null,
        pair ? photo(m.partner, m.partnerThumb, high).catch(() => null) : null,
        fontsReady()
      ]);
    } catch (error) {
      if (pending.get(canvas) !== token) return canvas;
      throw error;
    }
    if (pending.get(canvas) !== token) return canvas;
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    if (!c) throw new Error('Canvas rendering is unavailable.');
    c.save();
    try {
      c.scale(w / 1100, h / 1700);
      if (front) drawFront(c, m, m.theme, main, partner);
      else drawBack(c, m, m.theme);
    } finally {
      c.restore();
      pending.delete(canvas);
    }
    return canvas;
  }

  async function png(canvas) {
    const encoded = await new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG export failed.')), 'image/png');
    });
    // The PNG pHYs chunk includes the length, 20,000 px/m in both directions,
    // unit byte and CRC. Replace the browser's density without re-encoding pixels.
    const density = new Uint8Array([0,0,0,9,112,72,89,115,0,0,78,32,0,0,78,32,1,22,125,153,222]);
    const view = new DataView(await encoded.arrayBuffer());
    const parts = [encoded.slice(0,33), density];
    let pos = 33, start = 33;
    while (pos + 12 <= view.byteLength) {
      const type = view.getUint32(pos+4);
      if (type === 0x49444154) break; // IDAT
      const end = pos + 12 + view.getUint32(pos);
      if (type === 0x70485973) { // pHYs
        parts.push(encoded.slice(start,pos));
        start = end;
      }
      pos = end;
    }
    parts.push(encoded.slice(start));
    return new Blob(parts, {type:'image/png'});
  }

  async function download(m, side = 'front') {
    const canvas = await render(document.createElement('canvas'), m, side, true);
    const file = await png(canvas);
    const slug = String(m.id || m.artist || 'card').replace(/[^a-z0-9_-]+/gi,'-').slice(0,85);
    const anchor = document.createElement('a');
    anchor.download = 'IShowKpop-' + slug + (side === 'back' ? '-back.png' : '-front.png');
    const href = URL.createObjectURL(file);
    anchor.href = href;
    anchor.hidden = true;
    document.body.appendChild(anchor);
    try { anchor.click(); }
    finally {
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(href), 60000);
    }
  }

  async function printCards(items) {
    const cards = Array.from(items || []).slice(0,9);
    if (!cards.length) return 0;
    const frame = document.createElement('iframe');
    frame.title = 'IShowKpop • Photocard print sheet';
    frame.setAttribute('aria-hidden','true');
    frame.tabIndex = -1;
    frame.style.cssText = 'position:fixed;left:-250mm;top:0;width:210mm;height:297mm;border:0;pointer-events:none';
    document.body.appendChild(frame);
    let timer;
    const dispose = () => { clearTimeout(timer); frame.remove(); };
    try {
      const doc = frame.contentDocument, win = frame.contentWindow;
      if (!doc || !win || !win.print) throw new Error('Printing is unavailable here.');
      doc.title = 'IShowKpop • Photocards';
      const css = doc.createElement('style');
      css.textContent = [
        '@page{size:A4 portrait;margin:10mm}',
        'html,body{margin:0;padding:0;background:white}',
        'body{display:grid;grid-template-columns:repeat(3,55mm);grid-auto-rows:85mm;gap:2mm;',
        'justify-content:center;print-color-adjust:exact;-webkit-print-color-adjust:exact}',
        'canvas{display:block;width:55mm;height:85mm;outline:.1mm solid #aaa;break-inside:avoid}'
      ].join('');
      doc.head.appendChild(css);
      // Render in the parent so the same loaded fonts are used in previews and print.
      for (const m of cards) {
        const sheetCard = await render(document.createElement('canvas'),m,'front',true);
        doc.body.appendChild(sheetCard);
      }
      doc.body.getBoundingClientRect();
      win.addEventListener('afterprint', () => setTimeout(dispose,500), {once:true});
      timer = setTimeout(dispose, 300000);
      win.focus();
      win.print();
      return cards.length;
    } catch (error) {
      dispose();
      throw error;
    }
  }
  return {render, download, printCards};
})();

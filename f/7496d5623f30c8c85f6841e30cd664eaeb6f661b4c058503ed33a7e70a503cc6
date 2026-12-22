/* W2 Apps — klein Excel-schrijvertje (.xlsx), zonder iets van buiten.
   Een .xlsx is een zip met XML. We maken een zip zonder compressie (opslaan) met per tabblad een blad.
   Cellen: getal, tekst of Date (wordt een echte Excel-datum). Eerste rij = kopjes (vet, vastgezet, met filter).

   XLSXW.maak([{naam, rijen:[[...], ...]}]) → Uint8Array */
(function (root) {
  'use strict';
  const enc = new TextEncoder();
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

  function zip(files) {
    const parts = [], central = [];
    let off = 0;
    const le = (n, b) => { const a = new Uint8Array(b); for (let i = 0; i < b; i++) a[i] = (n >>> (8 * i)) & 255; return a; };
    const cat = arrs => { const len = arrs.reduce((s, a) => s + a.length, 0), out = new Uint8Array(len); let p = 0; arrs.forEach(a => { out.set(a, p); p += a.length; }); return out; };
    files.forEach(f => {
      const name = enc.encode(f.name), body = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(body);
      const head = cat([le(0x04034b50, 4), le(20, 2), le(0x0800, 2), le(0, 2), le(0, 2), le(0x21, 2), le(crc, 4), le(body.length, 4), le(body.length, 4), le(name.length, 2), le(0, 2), name]);
      parts.push(head, body);
      central.push(cat([le(0x02014b50, 4), le(20, 2), le(20, 2), le(0x0800, 2), le(0, 2), le(0, 2), le(0x21, 2), le(crc, 4), le(body.length, 4), le(body.length, 4), le(name.length, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(off, 4), name]));
      off += head.length + body.length;
    });
    const cd = cat(central);
    return cat(parts.concat([cd, cat([le(0x06054b50, 4), le(0, 2), le(0, 2), le(files.length, 2), le(files.length, 2), le(cd.length, 4), le(off, 4), le(0, 2)])]));
  }

  /** Stuurtekens horen niet in een Excel-bestand (tab, regeleinde en return mogen wel). */
  const magInExcel = ch => { const c = ch.charCodeAt(0); return !(c <= 8 || c === 11 || c === 12 || (c >= 14 && c <= 31)); };
  const x = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).split('').filter(magInExcel).join('');
  function kolom(i) { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  // Excel-datum: dagen sinds 30-12-1899, in lokale tijd (zoals je hem op de telefoon zag).
  const serial = d => (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()) - Date.UTC(1899, 11, 30)) / 864e5;

  function blad(rijen) {
    const breed = [];
    const rows = rijen.map((rij, r) => '<row r="' + (r + 1) + '">' + rij.map((v, c) => {
      const ref = kolom(c) + (r + 1);
      let len = 0, cel;
      if (v == null || v === '') return '';
      if (v instanceof Date) { cel = '<c r="' + ref + '" s="2"><v>' + serial(v) + '</v></c>'; len = 16; }
      else if (typeof v === 'number' && isFinite(v)) { cel = '<c r="' + ref + '"' + (r === 0 ? ' s="1"' : '') + '><v>' + v + '</v></c>'; len = String(v).length; }
      else { const s = String(v); cel = '<c r="' + ref + '" t="inlineStr"' + (r === 0 ? ' s="1"' : '') + '><is><t xml:space="preserve">' + x(s) + '</t></is></c>'; len = Math.min(50, s.length); }
      breed[c] = Math.max(breed[c] || 8, len + 2);
      return cel;
    }).join('') + '</row>').join('');
    const cols = breed.length ? '<cols>' + breed.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (w || 8) + '" customWidth="1"/>').join('') + '</cols>' : '';
    const n = Math.max(1, ...rijen.map(r => r.length));
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
      cols + '<sheetData>' + rows + '</sheetData>' + (rijen.length > 1 ? '<autoFilter ref="A1:' + kolom(n - 1) + rijen.length + '"/>' : '') + '</worksheet>';
  }

  function maak(bladen) {
    const namen = [];
    bladen.forEach((b, i) => { let nm = String(b.naam || 'Blad' + (i + 1)).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31); while (namen.includes(nm)) nm = nm.slice(0, 28) + ' ' + (i + 1); namen.push(nm); });
    const files = [
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        bladen.map((_, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
        namen.map((nm, i) => '<sheet name="' + x(nm) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets>' +
        '<definedNames>' + namen.map((nm, i) => bladen[i].rijen.length > 1 ? '<definedName name="_xlnm._FilterDatabase" localSheetId="' + i + '" hidden="1">\'' + x(nm).replace(/'/g, "''") + '\'!$A$1:$' + kolom(Math.max(1, ...bladen[i].rijen.map(r => r.length)) - 1) + '$' + bladen[i].rijen.length + '</definedName>' : '').join('') + '</definedNames></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        bladen.map((_, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') +
        '<Relationship Id="rId' + (bladen.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd-mm-yyyy hh:mm"/></numFmts>' +
        '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
        '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFE3D6"/><bgColor indexed="64"/></patternFill></fill></fills>' +
        '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' }
    ];
    bladen.forEach((b, i) => files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: blad(b.rijen) }));
    return zip(files);
  }

  const api = { maak, _kolom: kolom, _crc32: crc32 };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.XLSXW = api;
})(typeof window !== 'undefined' ? window : this);

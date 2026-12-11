/* ===== 14. 대시보드 → 엑셀 =====
   효율 · 일자별 상세 효율 · 미디어믹스를 각각 시트로 만든다.
   셀 병합 · 배경색 · 숫자 서식은 살리고, 차트는 그림으로 붙인다. */

/* ---------- 여러 시트 · 병합 · 그림을 담는 통합 작성기 ---------- */
/* 스타일 번호
   0 기본 / 1 제목 / 2 안내 / 3 소제목
   4 헤더(짙은) / 5 그룹헤더 / 6 행헤더 / 7 소계행 / 8 합계행
   10 숫자 / 11 통화 / 12 퍼센트 / 13 텍스트(가운데) / 14 텍스트(왼쪽)
   20 합계 숫자 / 21 합계 통화 / 22 합계 퍼센트
   30 소계 숫자 / 31 소계 통화 / 32 소계 퍼센트                       */
const XL_STYLES=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="4">
<numFmt numFmtId="164" formatCode="#,##0"/>
<numFmt numFmtId="165" formatCode="&quot;₩&quot;#,##0"/>
<numFmt numFmtId="166" formatCode="0.0%"/>
<numFmt numFmtId="167" formatCode="0.00%"/>
</numFmts>
<fonts count="10">
<font><sz val="10.5"/><color rgb="FF1E2A38"/><name val="맑은 고딕"/></font>
<font><b/><sz val="15"/><color rgb="FF1E2A38"/><name val="맑은 고딕"/></font>
<font><sz val="9.5"/><color rgb="FF5A6878"/><name val="맑은 고딕"/></font>
<font><b/><sz val="12"/><color rgb="FF3C4957"/><name val="맑은 고딕"/></font>
<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="맑은 고딕"/></font>
<font><b/><sz val="10.5"/><color rgb="FF354758"/><name val="맑은 고딕"/></font>
<font><b/><sz val="10.5"/><color rgb="FF1E2A38"/><name val="맑은 고딕"/></font>
<font><sz val="10.5"/><color rgb="FF5A6878"/><name val="맑은 고딕"/></font>
<font><sz val="10.5"/><color rgb="FFB8665F"/><name val="맑은 고딕"/></font>
<font><b/><sz val="10.5"/><color rgb="FF1E2A38"/><name val="맑은 고딕"/></font>
</fonts>
<fills count="12">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF3C4957"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF4B5966"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF28313B"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFE7ECF2"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFFBFCFE"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFF2F4F7"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFE2E7EE"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFCCD6E2"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFDDE4EC"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFF1F4F8"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>
<border><left style="thin"><color rgb="FFD8DEE6"/></left><right style="thin"><color rgb="FFD8DEE6"/></right><top style="thin"><color rgb="FFD8DEE6"/></top><bottom style="thin"><color rgb="FFD8DEE6"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="53">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="4" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="4" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="6" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="5" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="4" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
<xf numFmtId="167" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="167" fontId="4" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="167" fontId="5" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="0" fontId="8" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="164" fontId="8" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="164" fontId="4" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="165" fontId="4" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="166" fontId="4" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="165" fontId="8" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="166" fontId="8" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="167" fontId="8" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="0" fontId="6" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1" wrapText="1"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
<xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
<xf numFmtId="164" fontId="5" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="165" fontId="5" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="166" fontId="5" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="0" fontId="7" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="7" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="9" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="164" fontId="9" fillId="9" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="165" fontId="9" fillId="9" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="166" fontId="9" fillId="9" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="167" fontId="9" fillId="9" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="0" fontId="5" fillId="10" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="164" fontId="5" fillId="10" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="165" fontId="5" fillId="10" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="166" fontId="5" fillId="10" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="167" fontId="5" fillId="10" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="0" fontId="5" fillId="11" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="164" fontId="5" fillId="11" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="165" fontId="5" fillId="11" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="166" fontId="5" fillId="11" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="167" fontId="5" fillId="11" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="0" fontId="7" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="7" fillId="10" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="7" fillId="11" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
</cellXfs></styleSheet>`;
const EMU=9525;   /* 1px = 9525 EMU */
/* sheets: [{name, rows, widths, merges:[{r1,c1,r2,c2}], images:[{png:Uint8Array,w,h,row,col}]}] */
function buildWorkbook(sheets){
  const files=[],media=[];
  let imgN=0;
  const sheetXml=sheets.map((sh,si)=>{
    const rowsXml=sh.rows.map((r,ri)=>{
      const cells=(r||[]).map((c,ci)=>{
        if(c==null)return '';
        const ref=colName(ci)+(ri+1);
        const st=c.s?` s="${c.s}"`:'';
        /* 값이 비어도 스타일(테두리·배경)이 있으면 셀을 그린다 — 표의 선이 끊기지 않도록 */
        if(c.v===''||c.v==null)return c.s?`<c r="${ref}"${st}/>`:'';
        return c.n
          ? `<c r="${ref}"${st}><v>${Number(c.v)}</v></c>`
          : `<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${xe(c.v)}</t></is></c>`;}).join('');
      /* 빈 행도 행 레코드를 남겨야 그림 위치(행 기준)가 밀리지 않는다 */
      return `<row r="${ri+1}"${r&&r.__h?` ht="${r.__h}" customHeight="1"`:''}>${cells}</row>`;}).join('');
    const cols=(sh.widths&&sh.widths.length)
      ? `<cols>${sh.widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols>`:'';
    const merges=(sh.merges&&sh.merges.length)
      ? `<mergeCells count="${sh.merges.length}">${sh.merges.map(m=>
          `<mergeCell ref="${colName(m.c1)}${m.r1+1}:${colName(m.c2)}${m.r2+1}"/>`).join('')}</mergeCells>`:'';
    let drawing='';
    if(sh.images&&sh.images.length){
      const dn=si+1;
      drawing=`<drawing r:id="rIdD"/>`;
      const anchors=sh.images.map((im,k)=>{
        media.push({idx:++imgN,png:im.png});
        /* oneCellAnchor + ext — 셀 크기와 무관하게 원본 비율 그대로 놓인다
           (twoCellAnchor 로 같은 셀에 오프셋을 주면 엑셀에서 그림이 눌린다) */
        const cx=Math.round(im.w*EMU),cy=Math.round(im.h*EMU);
        return `<xdr:oneCellAnchor>`
          +`<xdr:from><xdr:col>${im.col||0}</xdr:col><xdr:colOff>0</xdr:colOff>`
          +`<xdr:row>${im.row}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>`
          +`<xdr:ext cx="${cx}" cy="${cy}"/>`
          +`<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${imgN}" name="chart${imgN}"/><xdr:cNvPicPr/></xdr:nvPicPr>`
          +`<xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId${k+1}"/>`
          +`<a:stretch><a:fillRect/></a:stretch></xdr:blipFill>`
          +`<xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic>`
          +`<xdr:clientData/></xdr:oneCellAnchor>`;});
      files.push({name:`xl/drawings/drawing${dn}.xml`,data:enc(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">${anchors.join('')}</xdr:wsDr>`)});
      files.push({name:`xl/drawings/_rels/drawing${dn}.xml.rels`,data:enc(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
        +sh.images.map((im,k)=>`<Relationship Id="rId${k+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image${imgN-sh.images.length+k+1}.png"/>`).join('')
        +`</Relationships>`)});
      files.push({name:`xl/worksheets/_rels/sheet${si+1}.xml.rels`,data:enc(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdD" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing${dn}.xml"/></Relationships>`)});
    }
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView workbookViewId="0" showGridLines="0"${si===0?' tabSelected="1"':''}/></sheetViews>${cols}<sheetData>${rowsXml}</sheetData>${merges}${drawing}</worksheet>`;
  });
  media.forEach(m=>files.push({name:`xl/media/image${m.idx}.png`,data:m.png}));
  sheetXml.forEach((x,i)=>files.push({name:`xl/worksheets/sheet${i+1}.xml`,data:enc(x)}));
  files.push({name:'xl/styles.xml',data:enc(XL_STYLES)});
  files.push({name:'xl/workbook.xml',data:enc(
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>`
    +sheets.map((sh,i)=>`<sheet name="${xe(sh.name).slice(0,31)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')
    +`</sheets></workbook>`)});
  files.push({name:'xl/_rels/workbook.xml.rels',data:enc(
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
    +sheets.map((sh,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')
    +`<Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`)});
  files.push({name:'_rels/.rels',data:enc(
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`)});
  files.push({name:'[Content_Types].xml',data:enc(
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>`
    +sheets.map((sh,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')
    +sheets.map((sh,i)=>sh.images&&sh.images.length?`<Override PartName="/xl/drawings/drawing${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`:'').join('')
    +`<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`)});
  return zipStore(files);
}

/* ---------- SVG 차트를 PNG 로 ---------- */
function svgToPng(svg,scale){
  return new Promise(res=>{
    try{
      const cl=svg.cloneNode(true);
      let vb=(cl.getAttribute('viewBox')||'0 0 900 400').split(/\s+/).map(Number);
      /* 글자가 뷰박스 밖으로 나가는 경우가 있어 실제 내용 영역으로 넓혀 잡는다 */
      try{const bb=svg.getBBox();const P=6;
        const x0=Math.min(vb[0],bb.x-P),y0=Math.min(vb[1],bb.y-P);
        const x1=Math.max(vb[0]+vb[2],bb.x+bb.width+P),y1=Math.max(vb[1]+vb[3],bb.y+bb.height+P);
        vb=[x0,y0,x1-x0,y1-y0];
        cl.setAttribute('viewBox',vb.join(' '));}catch(e){}
      const w=Math.round(vb[2]||900),h=Math.round(vb[3]||400);
      cl.setAttribute('width',w);cl.setAttribute('height',h);
      cl.setAttribute('xmlns','http://www.w3.org/2000/svg');
      /* CSS 변수는 그림 안에서 풀리지 않으므로 실제 색으로 바꿔 넣는다 */
      const cs=getComputedStyle(document.documentElement);
      let src=new XMLSerializer().serializeToString(cl)
        .replace(/var\(--([a-z0-9-]+)\)/g,(m,n)=>cs.getPropertyValue('--'+n).trim()||'#495e72');
      const img=new Image();
      const k=scale||2;
      img.onload=()=>{
        const cv=document.createElement('canvas');
        cv.width=w*k;cv.height=h*k;
        const ctx=cv.getContext('2d');
        ctx.fillStyle='#ffffff';ctx.fillRect(0,0,cv.width,cv.height);
        ctx.drawImage(img,0,0,cv.width,cv.height);
        const b64=cv.toDataURL('image/png').split(',')[1];
        const bin=atob(b64),arr=new Uint8Array(bin.length);
        for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
        res({png:arr,w,h});};
      img.onerror=()=>res(null);
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);
    }catch(e){res(null);}});
}

/* ---------- 화면의 표를 그대로 엑셀 행으로 ---------- */
const XS={hdr:4,ghdr:5,rowhdr:6,sub:7,total:8,num:10,won:11,pct:12,txt:13,left:14,
  pct2:15,tpct2:16,spct2:17,htxt:18,hnum:19,
  tnum:20,twon:21,tpct:22,hwon:23,hpct:24,hpct2:25,
  label:26,val:27,valWon:28,valPct:29,snum:30,swon:31,spct:32,
  blank:33,sblank:34};
/* 휴일(주말·공휴일) 행 — 같은 서식의 붉은 글씨 짝 */
const XL_HOL={10:XS.hnum,11:XS.hwon,12:XS.hpct,13:XS.htxt,15:XS.hpct2,14:XS.htxt,6:XS.htxt};
/* 소계 행은 단계마다 배경을 달리한다 — 화면(--sub0~3)과 같은 색 (v68).
   기본(7·30·31·32·17·34)은 2단계 색이고, 0·1·3단계만 바꿔치기한다. */
const XL_SUB_L={
  0:{7:35,30:36,31:37,32:38,17:39,34:50},
  1:{7:40,30:41,31:42,32:43,17:44,34:51},
  3:{7:45,30:46,31:47,32:48,17:49,34:52}};
const xlSubStyle=(sty,lvl)=>{const m=XL_SUB_L[lvl];return (m&&m[sty])||sty;};
/* 셀 텍스트를 숫자/통화/퍼센트로 되돌린다 */
function xlCell(txt,role){
  const t=String(txt==null?'':txt).trim();
  if(t===''||t==='–')return {v:'',s:role==='total'?XS.total:role==='sub'?XS.sub:XS.txt};
  const st=(n,w,p)=>role==='total'?(n?XS.tnum:w?XS.twon:XS.tpct)
    :role==='sub'?(n?XS.snum:w?XS.swon:XS.spct)
    :(n?XS.num:w?XS.won:XS.pct);
  /* 퍼센트는 화면에 적힌 소수 자릿수를 그대로 (CTR·VTR 은 2자리) */
  if(/^-?[\d,]+(\.\d+)?%$/.test(t)){
    const dec=((t.match(/\.(\d+)%/)||[,''])[1]||'').length;
    const two=dec>=2;
    const sty=role==='total'?(two?XS.tpct2:XS.tpct):role==='sub'?(two?XS.spct2:XS.spct):(two?XS.pct2:XS.pct);
    return {v:parseFloat(t.replace(/[,%]/g,''))/100,n:1,s:sty};}
  if(/^₩-?[\d,]+(\.\d+)?$/.test(t))return {v:parseFloat(t.replace(/[₩,]/g,'')),n:1,s:st(0,1,0)};
  if(/^-?[\d,]+(\.\d+)?$/.test(t)&&t.length<16)return {v:parseFloat(t.replace(/,/g,'')),n:1,s:st(1,0,0)};
  return {v:t,s:role==='total'?XS.total:role==='sub'?XS.sub:XS.txt};
}
/* DOM 표(table.tbl) → {rows,merges,widths} — rowspan/colspan 을 병합으로 옮긴다 */
function tableToRows(tbl,startRow){
  const rows=[],merges=[];
  const grid=[];
  const trs=[...tbl.querySelectorAll('tr')];
  trs.forEach((tr,ri)=>{
    if(!grid[ri])grid[ri]=[];
    let ci=0;
    [...tr.children].forEach(cell=>{
      while(grid[ri][ci])ci++;
      const rs=+(cell.getAttribute('rowspan')||1), csn=+(cell.getAttribute('colspan')||1);
      const isHead=cell.tagName==='TH';
      const cls=cell.className||'';
      const trCls=tr.className||'';
      const role=trCls.indexOf('total')>=0?'total':trCls.indexOf('sub')>=0?'sub':'';
      /* 소계 단계 — sub-l0(가장 바깥) ~ sub-l3 */
      const subL=role==='sub'?(+((/(?:^|\s)sub-l(\d)/.exec(trCls)||[])[1])||0):-1;
      let sty;
      if(isHead)sty=cls.indexOf(' g')>=0||cls.indexOf('g ')===0||cell.classList.contains('g')?XS.ghdr:XS.hdr;
      else if(role==='total')sty=XS.total;
      else if(role==='sub')sty=XS.sub;
      else if(cell.classList.contains('head'))sty=XS.rowhdr;
      else sty=null;
      const txt=(cell.innerText||cell.textContent||'').replace(/\s+/g,' ').trim();
      let c=sty===null?xlCell(txt,role):(function(){
        const base=xlCell(txt,role);
        return (base.n&&!isHead)?base:{v:txt,s:sty};})();
      /* 주말·공휴일 셀은 붉은 글씨로 (화면과 동일) */
      if(!isHead&&cell.classList.contains('hol')&&XL_HOL[c.s])c={...c,s:XL_HOL[c.s]};
      /* 값이 없는 칸은 화면과 같이 연한 회색으로 채운다 */
      if(!isHead&&cell.classList.contains('blank')&&role!=='total')
        c={v:'',s:role==='sub'?XS.sblank:XS.blank};
      /* 소계는 단계별 배경으로 바꿔 준다 (v68) */
      if(role==='sub'&&subL>=0&&c.s)c={...c,s:xlSubStyle(c.s,subL)};
      grid[ri][ci]=c;
      if(rs>1||csn>1)merges.push({r1:startRow+ri,c1:ci,r2:startRow+ri+rs-1,c2:ci+csn-1});
      for(let a=0;a<rs;a++)for(let b=0;b<csn;b++){
        if(!grid[ri+a])grid[ri+a]=[];
        if(!(a===0&&b===0))grid[ri+a][ci+b]={v:'',s:c.s};}
      ci+=csn;});});
  grid.forEach(r=>rows.push(r.map(x=>x||{v:''})));
  const cols=Math.max(...rows.map(r=>r.length),1);
  return {rows,merges,cols};
}

/* ---------- 대시보드 전체 내보내기 ---------- */
/* 모든 시트는 A열(너비 2.5)과 1행을 비워 두고 B2 부터 시작한다 */
function offsetSheet(sh){
  sh.rows=[[]].concat(sh.rows.map(r=>{const n=[null].concat(r||[]);
    if(r&&r.__h)n.__h=r.__h;return n;}));
  sh.merges=(sh.merges||[]).map(m=>({r1:m.r1+1,c1:m.c1+1,r2:m.r2+1,c2:m.c2+1}));
  (sh.images||[]).forEach(im=>{im.row+=1;im.col=(im.col||0)+1;});
  return sh;
}
/* 열 너비 — 내용 길이에 맞춰 자동으로 (한글은 두 칸으로 셈) */
const xlWidth=t=>{let n=0;const s2=String(t==null?'':t);
  for(let i=0;i<s2.length;i++)n+=s2.charCodeAt(i)>127?2:1;return n;};
function autoWidths(sh,opt){
  /* 최대 폭 — 타겟팅 그룹처럼 이름이 긴 열이 잘리지 않도록 v68 에서 34 → 44 로 넓혔다.
     그보다 더 길면 글자 칸에 걸어 둔 줄바꿈이 받아 준다. */
  const mn=(opt&&opt.min)||9,mx=(opt&&opt.max)||44;
  const merged=new Set();
  (sh.merges||[]).forEach(m=>{if(m.c2>m.c1)for(let r=m.r1;r<=m.r2;r++)merged.add(r+':'+m.c1);});
  const w=[];
  sh.rows.forEach((r,ri)=>(r||[]).forEach((c,ci)=>{
    if(!c||c.v===''||c.v==null)return;
    if(c.s===1||c.s===2||c.s===3)return;              /* 제목·안내줄은 길이에서 뺀다 */
    if(merged.has(ri+':'+ci))return;                   /* 가로 병합된 칸도 제외 */
    const t=c.n?fmt(Math.round(c.v))+(String(c.s).match(/^(11|21|31|28|23)$/)?'₩':''):c.v;
    /* 여러 줄짜리 칸은 가장 긴 줄만 보면 된다 */
    const len=Math.max(...String(t).split('\n').map(xlWidth));
    w[ci]=Math.max(w[ci]||0,len);}));
  sh.widths=w.map((x,i)=>i===0?2.5:Math.min(mx,Math.max(mn,(x||6)+3.2)));
  if(!sh.widths.length)sh.widths=[2.5];
  sh.widths[0]=2.5;
  fitRowHeights(sh,merged);
  return sh;
}
/* 줄바꿈이 걸린 글자 칸 — 엑셀의 자동 행 높이에 맡기지 않고 우리가 직접 재서 넣는다.
   (뷰어에 따라 자동 맞춤이 안 돌아 글자가 잘리는 일이 있었다 · v68) */
const XL_WRAP=new Set([XS.hdr,XS.ghdr,XS.rowhdr,XS.sub,XS.total,XS.txt,XS.left,
  XS.label,XS.val,35,40,45,50,51,52]);
const XL_LINE_H=14.6;
function fitRowHeights(sh,merged){
  (sh.rows||[]).forEach((r,ri)=>{
    if(!r||r.__h)return;                       /* 차트 자리처럼 이미 정해진 행은 그대로 */
    let lines=1;
    r.forEach((c,ci)=>{
      if(!c||c.n||!c.s||!XL_WRAP.has(c.s))return;
      const t=String(c.v==null?'':c.v);
      if(!t)return;
      if(merged&&merged.has(ri+':'+ci))return;  /* 가로로 합친 칸은 옆으로 흘러간다 */
      const wd=(sh.widths&&sh.widths[ci])||9;
      const room=Math.max(4,wd-2.2);
      const n=t.split('\n').reduce((a,seg)=>a+Math.max(1,Math.ceil(xlWidth(seg)/room)),0);
      if(n>lines)lines=n;});
    if(lines>1)r.__h=Math.round(lines*XL_LINE_H*10)/10;});
}
/* 노출이 있었던 날을 이어붙여 M/D~M/D 구간 문자열로 (쉰 구간이 있으면 쉼표로 나눈다) */
function onAirRanges(c){
  const a=c.daily&&c.daily.imp?c.daily.imp:[];
  const out=[];let st=-1;
  for(let i=0;i<TOTAL_DAYS;i++){
    const on=(a[i]||0)>0;
    if(on&&st<0)st=i;
    if(!on&&st>=0){out.push([st,i-1]);st=-1;}}
  if(st>=0)out.push([st,TOTAL_DAYS-1]);
  return out;
}
const md2=d=>`${d.getMonth()+1}/${d.getDate()}`;
/* 쉰 구간이 있으면 줄을 나눠 적는다 — 한 줄로 이어 붙이면 칸을 넘어가 읽기 어렵다 (v68) */
const onAirText=c=>{
  const r=onAirRanges(c);
  if(!r.length)return '–';
  return r.map(([a,b])=>`${md2(ALLDATES[a])}~${md2(ALLDATES[b])}`).join('\n');
};
async function exportDashboard(){
  const btn=$('reportBtn');
  /* 아이콘이 들어 있으므로 글자만 바꾼다 */
  const lb=btn?btn.querySelector('span'):null;
  const label=lb?lb.textContent:'';
  if(btn){btn.disabled=true;if(lb)lb.textContent='만드는 중…';}
  try{
    const sc=viewScope(),pr=paceRatio();
    const T=(v,s)=>({v,s:s||0});
    const push=(rows,arr)=>rows.push(arr);
    const blank=rows=>rows.push([]);

    /* ---- 시트 1 · 서머리 ---- */
    const s1={name:'서머리',rows:[],merges:[],images:[]};
    const R=s1.rows;
    push(R,[T(`${CAMPAIGN.name} — 대시보드 리포트`,1)]);
    push(R,[T(`내려받은 시각 ${dFull(new Date())}`,2)]);
    blank(R);

    /* ---- 캠페인 집행 현황 (라벨 · 값 카드형) ---- */
    const b=aggFacts(paceFacts()),budget=sum(activeLines().map(lineGross));
    /* 종합 KPI 달성률 — KPI 도넛 가운데 숫자와 같은 규칙 (v78).
       라인을 자기 KPI 지표별로 묶어 집행 ÷ 목표를 구하고, KPI 가 여러 개면 예산으로 가중 평균한다.
       예전에는 노출 + 클릭 + 조회 … 를 그냥 더해 나눠서 노출 수가 결과를 좌우했다
       (같은 이유로 "목표 달성 수치 · 종합 목표" 합계 줄도 뺐다 — 단위가 다른 수의 합이다). */
    const kr=kpiAchRows(activeLines());
    const allAch=kpiAchMix(kr);
    /* 집행 경과는 화면(캠페인 진행 현황)과 같이 **캠페인 전체** 기준 —
       조회 기간을 좁혀도 "총 N일" 이 줄지 않는다. 조회 기간은 따로 적는다 (v78) */
    const cs=campScope();
    const elapsedAll=Math.min(cs.days,Math.max(0,dIdx(sc.endIso)-cs.i0+1));
    push(R,[T('캠페인 집행 현황',3)]);
    const info=[
      ['캠페인명',{v:CAMPAIGN.name,s:XS.val}],
      ['광고주',{v:CAMPAIGN.advertiser||'–',s:XS.val}],
      ['집행 기간',{v:`${cs.startIso} ~ ${cs.endIso}  (${cs.days}일)`,s:XS.val}],
      ['조회 기간',{v:`${sc.startIso} ~ ${sc.endIso}  (${sc.days}일)`,s:XS.val}],
      ['집행 경과',{v:`${elapsedAll}일차 / 총 ${cs.days}일`,s:XS.val}],
      ['총 광고비',{v:budget,n:1,s:XS.valWon}],
      ['소진 광고비',{v:b.cost,n:1,s:XS.valWon}],
      ['종합 KPI 달성률',{v:allAch,n:1,s:XS.valPct}]
    ];
    /* KPI 가 여럿이면 지표별 달성률도 적는다 (예산이 큰 KPI 부터) */
    if(kr.length>1)kr.forEach(x=>info.push([`KPI 달성률 · ${KPI_LABEL[x.k]||x.k}`,{v:x.ach,n:1,s:XS.valPct}]));
    info.push(['목표 페이스',{v:pr,n:1,s:XS.valPct}]);
    info.forEach(([k,v])=>{
      const r0=R.length;
      push(R,[T(k,XS.label),v,{v:'',s:v.s},{v:'',s:v.s}]);
      s1.merges.push({r1:r0,c1:1,r2:r0,c2:3});});
    blank(R);

    /* ---- 주요 지표 달성 현황 — 화면 위쪽 카드와 같은 지표·같은 계산 (v68) ----
       지표 / 목표 / 실적 / 달성률 네 열로 컴팩트하게. 단가(CPM·CPC…)는 낮을수록 좋으므로
       달성률을 목표÷실적으로 뒤집어 읽는다 (화면 카드와 같은 규칙). */
    (function statTable(){
      const cols=(typeof cfgCols==='function'&&typeof STAT_CFG!=='undefined')?cfgCols(STAT_CFG):[];
      if(!cols.length)return;
      const ag=aggFacts(paceFacts()),ex=aggExp(activeLines());
      const LOW=['cpm','cpc','cpv','cpa','cpi','cpe'];
      const body=[];
      cols.forEach(k=>{
        const M=METRICS[k];if(!M)return;
        const av=mval(k,ag),ev=mval(k,ex);
        if(!isFinite(av)&&!isFinite(ev))return;
        const isAbs=M.kind==='abs';
        const rate=isAbs?(ev?av/ev:NaN):(LOW.includes(k)?(av?ev/av:NaN):(ev?av/ev:NaN));
        body.push([{v:M.l,s:XS.rowhdr},
          xlCell(isFinite(ev)?M.f(ev):'–',''),
          xlCell(isFinite(av)?M.f(av):'–',''),
          isFinite(rate)?{v:rate,n:1,s:XS.pct}:{v:'–',s:XS.txt}]);});
      if(!body.length)return;
      push(R,[T('주요 지표 달성 현황',3)]);
      push(R,[T('목표는 캠페인 전체 기준(예상 효율·예산), 실적은 조회 기간의 집행값입니다. '
        +'CPM·CPC 처럼 낮을수록 좋은 지표는 목표 ÷ 실적으로 읽습니다.',2)]);
      push(R,[T('지표',XS.hdr),T('목표',XS.hdr),T('실적',XS.hdr),T('달성률',XS.hdr)]);
      body.forEach(r=>push(R,r));
      blank(R);
    })();

    /* ---- 일자별 효율 비교 — 차트 그림 ---- */
    const chartSvg=document.querySelector('#chartDaily svg');
    const pic=chartSvg?await svgToPng(chartSvg,1.6):null;
    if(pic){
      push(R,[T('일자별 캠페인 효율 비교',3)]);
      blank(R);blank(R);blank(R);
      const at=R.length;
      for(let i=0;i<Math.ceil(pic.h*0.62/18)+1;i++){const rr=[];rr.__h=13.5;push(R,rr);}
      s1.images.push({png:pic.png,w:pic.w*0.62,h:pic.h*0.62,row:at,col:0});
      blank(R);}

    /* ---- 서머리 표 — 화면 표 그대로 (병합·색·숫자 서식 유지) ---- */
    document.querySelectorAll('#summaryHost .sec').forEach(sec=>{
      const card=sec.nextElementSibling&&sec.nextElementSibling.nextElementSibling;
      const tbl=card?card.querySelector('table.tbl'):null;
      if(!tbl)return;
      /* 제목만 — 옆에 붙은 범례·버튼·ⓘ 안내 글은 넣지 않는다 (v68) */
      const nmEl=sec.querySelector('[data-nm]');
      push(R,[T(((nmEl?nmEl.textContent:sec.textContent)||'').replace(/\s+/g,' ').trim(),3)]);
      const g=tableToRows(tbl,R.length);
      g.rows.forEach(r=>R.push(r));
      s1.merges.push(...g.merges);
      blank(R);});

    /* ---- 소재별 효율 (달력 대신 온에어 기간을 M/D~M/D 로) ---- */
    const crs=filteredCreatives(),mrg=s1.merges;
    if(crs.length){
      push(R,[T('소재별 효율',3)]);
      push(R,[T('온에어 기간은 노출이 발생한 날 기준입니다. 중간에 쉰 구간이 있으면 줄을 나눠 적습니다.',2)]);
      const dims=GANTT.rows.map(r=>r.k);
      const mcols=cfgCols(GANTT);
      push(R,dims.map(k=>T((DIMS.find(d=>d.k===k)||{l:k}).l,XS.hdr))
        .concat(mcols.map(k=>T(GANTT_DEF[k].l,XS.hdr)))
        .concat([T('온에어 기간',XS.hdr)]));
      /* 화면과 같은 순서 — 예산이 큰 매체·소재가 위로 */
      /* 단계마다 묶음 전체의 예산으로 · 같은 묶음 줄은 붙여서 (v110 — 화면과 같은 계산기) */
      const sorted=ganttBudgetSort(crs.slice(),dims,c=>dims.map(k=>k==='creative'?c.name:c[k]),c=>c);
      /* 매체·광고상품처럼 같은 값이 이어지는 앞쪽 열은 세로로 병합한다 */
      const keys=sorted.map(c=>dims.map(k=>String(k==='creative'?c.name:(c[k]||''))));
      const span=mergeSpans(keys,dims.length);
      const at0=R.length;
      sorted.forEach((c,ri)=>{
        const days=(c.daily.imp||[]).filter(v=>v>0).length;
        const lead=dims.map((k,ci)=>{
          if(span[ri][ci]>1)mrg.push({r1:at0+ri,c1:ci,r2:at0+ri+span[ri][ci]-1,c2:ci});
          return T(span[ri][ci]===0?'':keys[ri][ci],XS.rowhdr);});
        push(R,lead
          .concat(mcols.map(k=>xlCell(k==='days'?days+'일':crVal(c,k),'')))
          .concat([{v:onAirText(c),s:XS.left}]));});
      blank(R);}

    /* ---- 시트 2 · 일자별 상세 효율 ---- */
    const s2={name:'일자별 효율',rows:[],merges:[]};
    push(s2.rows,[T(`${CAMPAIGN.name} — 일자별 효율`,1)]);
    /* 조회 기간을 좁혔으면 **그 구간의 모든 날**, 아니면 캠페인 시작일 ~ 종료일 전체를 행으로 (v78).
       예전에는 좁혀도 "캠페인 전 기간" 이라 적고 조회 기간 밖의 날을 빈 칸으로 채워 실적이 없는 것처럼 보였다.
       (합계 행과 다른 시트가 모두 조회 기간 기준이라 행도 그 구간에 맞춘다) */
    const rawNarrow=!rangeIsDefault();
    push(s2.rows,[T(rawNarrow
      ?`조회 기간 ${sc.startIso} ~ ${sc.endIso}   ·   주말·공휴일은 붉은 글씨, 실적이 없는 날은 빈 칸입니다.`
      :`캠페인 전 기간 ${campStart()} ~ ${campEnd()}   ·   주말·공휴일은 붉은 글씨, `
      +`아직 도래하지 않았거나 실적이 없는 날은 빈 칸입니다.`,2)]);
    blank(s2.rows);
    RAW_ALLDAYS=rawNarrow?{i0:sc.i0,i1:sc.i1}:true;renderRaw();
    document.querySelectorAll('#rawHost .rawblock').forEach(blk=>{
      const ttl=blk.querySelector('.subsec');
      if(ttl)push(s2.rows,[T(ttl.textContent.replace(/\s+/g,' ').trim(),3)]);
      blk.querySelectorAll('table.tbl').forEach(tbl=>{
        const g=tableToRows(tbl,s2.rows.length);
        g.rows.forEach(r=>s2.rows.push(r));
        s2.merges.push(...g.merges);});
      blank(s2.rows);});
    RAW_ALLDAYS=false;renderRaw();

    /* ---- 시트 3 · 미디어믹스 ---- */
    const s3={name:'미디어믹스',rows:[],merges:[]};
    push(s3.rows,[T(`${CAMPAIGN.name} — 미디어믹스 (예상 효율 기준)`,1)]);
    push(s3.rows,[T(`집행 기간 ${campStart()} ~ ${campEnd()}   ·   예산 ${won(sum(areaLines().map(lineGross)))}   ·   Value ${won(sum(areaLines().map(lineValue)))}`,2)]);
    blank(s3.rows);
    renderMix();
    const mtbl=$('tblMix');
    if(mtbl){const g=tableToRows(mtbl,s3.rows.length);
      g.rows.forEach(r=>s3.rows.push(r));
      s3.merges.push(...g.merges);}

    /* 영어 화면이면 리포트도 영어로 (v71) — 너비를 재기 **전에** 옮긴다 (글자 길이가 달라서).
       표에서 가져온 칸은 이미 화면에서 영어가 됐고, 여기서는 코드가 적은 제목 · 라벨을 옮긴다.
       사용자 데이터(매체명 등)를 건드리지 않도록 낱말 대체 없이 사전 · 틀만 쓴다. */
    if(typeof LANG!=='undefined'&&LANG==='en'&&typeof trXL==='function')
      [s1,s2,s3].forEach(sh=>{sh.name=trXL(sh.name);
        (sh.rows||[]).forEach(r=>(r||[]).forEach(c=>{
          if(c&&!c.n&&typeof c.v==='string')c.v=trXL(c.v);}));});
    [s1,s2,s3].forEach(sh=>{offsetSheet(sh);autoWidths(sh);});
    s1.rows[0]=[];                       /* 1행은 비워 둔다 */
    const bytes=buildWorkbook([s1,s2,s3]);
    const fname=`대시보드_${CAMPAIGN.name.replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,'_')}_${sc.startIso}~${sc.endIso}.xlsx`;
    saveFile(bytes,(typeof trXL==='function'?trXL(fname):fname),
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  }catch(err){
    confirmModal('엑셀을 만들지 못했습니다.',String(err&&err.message||err),()=>{},'확인');
  }finally{
    if(btn){btn.disabled=false;if(lb)lb.textContent=label||'엑셀';}}
}
/* ---------- PDF 리포트 ----------
   화면을 그대로 인쇄하면 스크롤 상자·고정 머리글·가로로 긴 표가 종이 위에서 어긋난다.
   그래서 인쇄할 때는 화면을 건드리지 않고 **인쇄 전용 문서(#printdoc)** 를 따로 만든다.
   · 영역마다 복제본을 넣고, 그 영역의 원래 폭을 픽셀로 고정한 뒤 zoom 으로 종이 폭에 맞춘다
     → 종이 위에서 다시 흐르지 않으므로 화면과 같은 배치가 그대로 나온다
   · 조작 항목(버튼·선택·숨기기·ⓘ)과 시행사 전용 항목은 빼서 광고주가 보는 모습으로 만든다
   · 일자별 상세 효율만 제외하고 미디어믹스까지 담는다
   · beforeprint 에서 만들기 때문에 버튼을 눌러도, Ctrl+P 로 인쇄해도 똑같이 나온다 */
const PRINT_W=1010;          /* A4 가로 · 여백 9mm 기준 실제 폭(px) */
const PRINT_H=690;           /* 한 장에 들어가는 높이 — 이보다 크면 페이지를 넘겨서 이어 그린다 */
function printHost(){
  let h=$('printdoc');
  if(!h){h=document.createElement('div');h.id='printdoc';document.body.appendChild(h);}
  return h;
}
/* 복제본에서 조작 항목과 화면 전용 장치를 걷어낸다.
   그래프 안의 id(그라데이션·곡선 경로)는 지우면 안 된다 — 지우면 url(#..) 참조가 끊겨
   달성률 호가 통째로 사라지고 뒤의 붉은 페이스 호만 남는다. 대신 새 이름으로 바꿔 준다. */
let PRINT_UID=0;
function remapSvgIds(root){
  root.querySelectorAll('svg').forEach(svg=>{
    const map={};
    svg.querySelectorAll('[id]').forEach(e=>{
      const old=e.id, nw='p'+(++PRINT_UID);map[old]=nw;e.id=nw;});
    if(!Object.keys(map).length)return;
    svg.querySelectorAll('*').forEach(e=>{
      [...e.attributes].forEach(a=>{
        let v=a.value;
        if(v.indexOf('#')<0)return;
        Object.keys(map).forEach(o=>{
          v=v.split('url(#'+o+')').join('url(#'+map[o]+')').split('#'+o+'"').join('#'+map[o]+'"');
          if(a.name==='href'||a.name==='xlink:href'){if(v==='#'+o)v='#'+map[o];}});
        if(v!==a.value)e.setAttribute(a.name,v);});});});
}
function cleanPrintNode(root){
  root.querySelectorAll('.tools,.hidebtn,.infowrap,.agency-only,.hnav,.ghfix,.colgrip,'
    +'button,select,input,.switch,.barlbl.row').forEach(e=>e.remove());
  /* 코멘트 입력칸은 적힌 내용만 남긴다 */
  root.querySelectorAll('textarea,[contenteditable]').forEach(e=>{
    const txt=(e.value!==undefined?e.value:e.innerHTML)||'';
    const d=document.createElement('div');d.className='cmtprint';
    d.innerHTML=e.value!==undefined?esc(txt).replace(/\n/g,'<br>'):txt;
    e.replaceWith(d);});
  root.querySelectorAll('*').forEach(e=>{
    if(e.namespaceURI&&e.namespaceURI.indexOf('svg')>=0)return;   /* 그래프 내부는 그대로 */
    const st=getComputedStyle(e);
    if(st.position==='sticky'||st.position==='fixed'){e.style.position='static';e.style.top='auto';e.style.left='auto';}
    if(st.overflowX!=='visible'||st.overflowY!=='visible')e.style.overflow='visible';
    if(st.maxHeight&&st.maxHeight!=='none')e.style.maxHeight='none';
    e.style.animation='none';
    if(e.id)e.removeAttribute('id');});
  remapSvgIds(root);
  return root;
}
/* 제목(.sec) 하나와 그 아래 딸린 카드들을 한 덩어리로 묶는다 */
function printBlocks(container){
  const out=[];let cur=null;
  [...container.children].forEach(node=>{
    if(node.classList.contains('hidden'))return;
    if(!node.offsetParent&&getComputedStyle(node).display==='none')return;
    if(node.classList.contains('barlbl'))return;          /* 필터 줄 */
    if(node.classList.contains('sec')){cur=[node];out.push(cur);return;}
    if(!cur){cur=[];out.push(cur);}
    cur.push(node);});
  return out.filter(g=>g.length);
}
function buildPrintDoc(){
  const host=printHost();
  host.innerHTML='';
  /* 재는 동안에는 화면 밖에 펼쳐 둔다 */
  host.className='measuring';
  const W=Math.max(($('sub-perf')||document.body).getBoundingClientRect().width,900);
  host.style.width=W+'px';
  const head=document.createElement('div');
  head.className='phdr';
  const sc=viewScope();
  head.innerHTML=`<div class="t">${esc(CAMPAIGN.name)}</div>`
    +`<div class="s">${esc(CAMPAIGN.advertiser||'')}${CAMPAIGN.advertiser?' · ':''}`
    +`조회 기간 ${sc.startIso} ~ ${sc.endIso} · 출력 ${iso(new Date())}</div>`;
  host.appendChild(head);
  const groups=[];
  const perf=$('sub-perf'); if(perf)printBlocks(perf).forEach(g=>groups.push(g));
  try{if(MIX_STALE)renderMix(true);}catch(e){}
  const mix=$('sub-mix');   if(mix) printBlocks(mix).forEach(g=>groups.push(g));
  groups.forEach(g=>{
    const bk=document.createElement('div');bk.className='pbk';
    const inner=document.createElement('div');inner.className='pbki';
    inner.style.width=W+'px';
    g.forEach(n=>inner.appendChild(cleanPrintNode(n.cloneNode(true))));
    bk.appendChild(inner);host.appendChild(bk);});
  /* 실제 크기를 재서 종이 폭에 맞춘다 */
  host.querySelectorAll('.pbk').forEach(bk=>{
    const inner=bk.firstElementChild;
    /* 가로로 흘러넘치는 것(KPI 카드 줄 · 넓은 표 · 간트)은 scrollWidth 만으로는 안 잡힌다.
       실제 오른쪽 끝까지 재서 그 폭에 맞춰 줄인다 */
    let nw=Math.max(inner.scrollWidth,W);
    const x0=inner.getBoundingClientRect().left;
    inner.querySelectorAll('table,.grid,.strip,.crcols,.tmap,svg,.dgauge,.pacebody').forEach(e=>{
      const w=Math.max(e.scrollWidth||0,Math.ceil(e.getBoundingClientRect().right-x0));
      if(w>nw)nw=w;});
    const k=Math.min(1,PRINT_W/nw);
    inner.style.width=nw+'px';
    bk.style.zoom=k.toFixed(4);
    /* 한 장을 넘는 덩어리는 잘라서 이어 그린다 (안 그러면 통째로 다음 장으로 밀린다) */
    bk.style.breakInside=(inner.scrollHeight*k>PRINT_H)?'auto':'avoid';});
  host.className='';
  return host;
}
function clearPrintDoc(){const h=$('printdoc');if(h)h.innerHTML='';}
/* 인쇄 직전에 항상 새로 만든다 — 버튼으로 눌러도, Ctrl+P 로 눌러도 같은 결과 */
addEventListener('beforeprint',()=>{try{buildPrintDoc();}catch(e){}});
addEventListener('afterprint',()=>{setTimeout(clearPrintDoc,300);});
/* PDF 내려받기 버튼은 없앴다 — 브라우저 인쇄(Ctrl+P)는 그대로 쓸 수 있다 */
/* v112 — 상단 「⤓ 리포트 · 엑셀」 단추는 「⤓ 페이지 저장 (이미지 · PDF)」 로 바뀌었다(22-pagesave). exportDashboard 는 부르는 곳 없이 남겨 둔다 */

/* =========================================================================
   테마 색상 · 광고주 브랜딩
   ========================================================================= */
/* 고를 수 있는 색 계열 — CSS 의 [data-theme=…] 와 짝을 이룬다 */
/* 고르는 톤은 세 가지 — 남색 · 무채색 화이트 · 무채색 다크.
   미리보기 스와치는 실제 팔레트(--acc / --acc-lt / --plane)와 같은 값이어야 한다.
   (예전 다크 스와치는 푸른 기가 섞여 있어 실제 화면과 달라 보였다) */
const THEMES=[
  {k:'',       l:'남색 (기본)',   sw:['#495e72','#8897a6','#eef1f5']},
  {k:'mono',   l:'무채색 화이트', sw:['#4d5257','#979a9e','#f1f2f2']},
  {k:'dark',   l:'무채색 다크',   sw:['#b4b4b4','#727272','#191919']}
];
/* 목록에 없는 톤(예전에 고른 붉은/주황 등)은 applyTheme 에서 남색으로 되돌아간다.
   **처음 화면(샘플·데모)은 무채색 화이트로 시작한다** (v53) —
   저장본을 열면 그 캠페인이 고른 테마(`doc.campaign.theme`)가 이 값을 덮어쓴다. */
let THEME='mono';
/* 그래프는 자바스크립트로 그리므로 테마가 바뀌면 색 값을 다시 읽어 온다.
   효율 히트맵(HM_GOOD/MID/BAD)만은 손대지 않는다 — 잘 됨·안 됨을 뜻하는 색이라서. */
function syncThemeColors(){
  const v=n=>cssVar(n)||'';
  ACC=v('--acc')||ACC; ACC2=v('--acc2')||ACC2; GRAY=v('--gray')||GRAY;
  PACE=v('--pace')||PACE; PACE_LT=v('--pace-lt')||PACE_LT;
  AXIS.fill=v('--muted')||AXIS.fill;
  if(typeof DONUT_TRACK!=='undefined')DONUT_TRACK=v('--gline')||DONUT_TRACK;
  if(typeof PACE_SEG!=='undefined')PACE_SEG=[v('--b5'),v('--b4'),v('--b3'),v('--b2'),v('--b1')]
    .map((x,i)=>x||PACE_SEG[i]);
  if(typeof PACE_TONE!=='undefined')PACE_TONE=v('--acc')||PACE_TONE;
  if(typeof SHADE_LOW!=='undefined'){SHADE_LOW=cssRgb(v('--acc-soft')||'#e7ecf1');
    SHADE_HIGH=cssRgb(v('--b3')||'#4c729a');}
  /* 버블 색상표 — 첫 색만 테마 강조색으로 바꾸고 나머지는 계열을 유지한다 */
  if(typeof BUB_HUES!=='undefined')BUB_HUES[0]=cssRgb(v('--acc')||'#3a668c');
  /* KPI 달성 현황 게이지 · 일자별 효율 비교 꺾은선도 테마 색으로 */
  if(typeof KPI_RING!=='undefined')KPI_RING=[v('--acc')||KPI_RING[0],v('--acc2')||KPI_RING[1],v('--b2')||KPI_RING[2]];
  if(typeof LINE_TONE!=='undefined')LINE_TONE=v('--acc2')||LINE_TONE;
  /* 운영 코멘트 강조색 · 히트맵 배경은 CSS 변수로 처리한다 */
}
/* 다크 보기 — 화면에서만 잠시 어둡게 (v57). 저장하지 않는다. */
let DARK_VIEW=false;
function applyTheme(k,quiet){
  THEME=THEMES.some(t=>t.k===k)?k:'';
  /* 다크 보기가 켜져 있으면 테마를 바꿔도 화면은 다크로 유지한다 */
  const show=DARK_VIEW?'dark':THEME;
  if(show)document.documentElement.setAttribute('data-theme',show);
  else document.documentElement.removeAttribute('data-theme');
  syncThemeColors();
  try{refreshBgDots();}catch(e){}
  try{paintDarkBtn();}catch(e){}
  if(quiet)return;
  try{if(!renderAll()){renderCreatives();renderGantt();}renderKpiTable&&renderKpiTable();}catch(e){}
  try{saveLocal();markDirty();}catch(e){}
}
/* ---- 다크 보기 토글 (v57) ----
   광고주(뷰어)도 자기 화면만 어둡게 볼 수 있어야 한다.
   ⚠ 캠페인 테마를 바꾸는 게 아니다 — 저장하지 않고, 새로고침하면 관리자가 정한 테마로 돌아간다.
   그래서 THEME 변수는 건드리지 않고 data-theme 속성만 잠깐 갈아 끼운다. */
function paintDarkBtn(){
  const b=$('darkToggle');if(!b)return;
  b.setAttribute('aria-pressed',DARK_VIEW?'true':'false');
  b.title=DARK_VIEW
    ? '원래 테마로 되돌립니다 (새로고침해도 원래 테마입니다)'
    : '이 화면에서만 어둡게 봅니다 · 새로고침하면 원래 테마로 돌아갑니다';
}
function applyDarkView(){
  const dark=DARK_VIEW||THEME==='dark';
  if(dark)document.documentElement.setAttribute('data-theme','dark');
  else if(THEME)document.documentElement.setAttribute('data-theme',THEME);
  else document.documentElement.removeAttribute('data-theme');
  syncThemeColors();
  try{refreshBgDots();}catch(e){}
  /* 그래프 색은 자바스크립트 값이라 다시 그려야 바뀐다 (v53 에서 겪은 것과 같은 이유) */
  try{if(!renderAll()){renderCreatives&&renderCreatives();renderGantt&&renderGantt();}
      renderKpiTable&&renderKpiTable();}catch(e){}
  paintDarkBtn();
}
function toggleDarkView(){
  /* 캠페인 테마가 이미 다크면 토글은 "밝게 보기" 로 동작한다 */
  DARK_VIEW=!(DARK_VIEW||THEME==='dark');
  if(THEME==='dark'&&!DARK_VIEW){
    document.documentElement.setAttribute('data-theme','mono');
    syncThemeColors();try{refreshBgDots();}catch(e){}
    try{if(!renderAll()){renderCreatives&&renderCreatives();renderGantt&&renderGantt();}
        renderKpiTable&&renderKpiTable();}catch(e){}
    paintDarkBtn();return;}
  applyDarkView();
}
(function wireDark(){
  const go=()=>{const b=$('darkToggle');
    if(b){b.onclick=toggleDarkView;paintDarkBtn();
      /* 처음에는 대시보드 탭이 열려 있다 */
      try{b.classList.toggle('hidden',!!$('tab-dash').classList.contains('hidden'));}catch(e){}}};
  document.readyState==='loading'?addEventListener('DOMContentLoaded',go):setTimeout(go,0);
})();
function openThemePicker(){
  const card=t=>`<button class="thcard${t.k===THEME?' on':''}" data-th="${t.k}">
      <span class="sws">${t.sw.map(c=>`<i style="background:${c}"></i>`).join('')}</span>
      <span class="thl">${t.l}</span></button>`;
  openModal('디자인 — 테마 색상',
    `<div class="hint" style="margin-bottom:12px">이 캠페인 대시보드 전체(배경 · 강조색 · 표 · 그래프)의 색 계열을 바꿉니다.
       광고주도 같은 색으로 봅니다.<br>
       <b>효율 히트맵</b>(잘 된 곳 초록 · 저조한 곳 붉은색)은 뜻이 정해진 색이라 테마와 무관하게 그대로 둡니다.</div>
     <div class="thgrid">${THEMES.map(card).join('')}</div>
     <div class="sec gap" style="margin:22px 0 8px;font-size:14px">배경 로고</div>
     <div class="hint" style="margin-bottom:10px">배경에 로고를 <b>도트로 크게 깔고</b> 천천히 떠다니게 합니다.
       <b>없음</b>을 고르면 테마 색에 맞춘 은은한 그라데이션이 대신 흐릅니다. 캠페인마다 따로 정해집니다.</div>
     <div class="thgrid bgpick">
       ${[{k:'none',l:'없음 (앰비언트)',d:'테마 색 그라데이션'},
          {k:'adv', l:'광고주 로고',    d:'이 캠페인의 광고주 로고'},
          {k:'agency',l:'대행사 로고',  d:'우리 회사 로고 (전 캠페인 공용)'}]
        .map(o=>`<button class="thcard${bgModeNow()===o.k?' on':''}" data-bg="${o.k}">
            <span class="thl">${o.l}</span><span class="hint">${o.d}</span></button>`).join('')}
     </div>
     <div class="sec gap" style="margin:20px 0 8px;font-size:14px">배경 움직임</div>
     <div class="hint" style="margin-bottom:10px">배경 로고를 천천히 <b>흘려보낼지</b>, 그 자리에 <b>세워 둘지</b> 고릅니다.
       색·크기·위치는 같고 움직임만 달라집니다.
       고정으로 두면 그만큼 그리는 일이 줄어듭니다.</div>
     <div class="thgrid bgpick">
       ${[{k:'float',l:'흘러다니기',d:'천천히 떠다니는 기본값'},
          {k:'still',l:'고정',        d:'움직이지 않음 · 더 가벼움'}]
        .map(o=>`<button class="thcard${bgMotionNow()===o.k?' on':''}" data-bgm="${o.k}">
            <span class="thl">${o.l}</span><span class="hint">${o.d}</span></button>`).join('')}
     </div>
     <div class="form-row" id="bgAgencyRow" style="margin-top:12px${bgModeNow()==='agency'?'':';display:none'}">
       <div class="fld" style="flex:0 0 100%"><label>대행사 로고
         <span class="hint">(1:1 ~ 3:1 · 3MB 이하 · 한 번 올리면 다른 캠페인에서도 쓸 수 있습니다)</span></label>
         <div class="logopick">
           <span class="prev" id="agyPrev">${agencyLogo()?`<img src="${agencyLogo()}" alt="">`:'<em>없음</em>'}</span>
           <button class="btn sm" id="agyPick" type="button">이미지 선택</button>
           <button class="btn sm" id="agyClear" type="button">지우기</button>
         </div></div>
     </div>`,
    '<button class="btn" data-close>닫기</button>',{w:660});
  $('modalHost').querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{
    applyTheme(b.dataset.th);
    $('modalHost').querySelectorAll('[data-th]').forEach(x=>x.classList.toggle('on',x.dataset.th===THEME));});
  const host2=$('modalHost').querySelector('.modal#mdl')||$('modalHost');
  const paintAgy=()=>{const p=$('agyPrev');
    if(p)p.innerHTML=agencyLogo()?`<img src="${agencyLogo()}" alt="">`:'<em>없음</em>';};
  host2.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{
    CAMPAIGN.bgMode=b.dataset.bg;delete CAMPAIGN.bgLogo;      /* 옛 boolean 은 버린다 */
    host2.querySelectorAll('[data-bg]').forEach(x=>x.classList.toggle('on',x.dataset.bg===CAMPAIGN.bgMode));
    const row=$('bgAgencyRow');if(row)row.style.display=CAMPAIGN.bgMode==='agency'?'':'none';
    try{refreshBgDots();}catch(e){}
    try{markDirty();saveLocal();}catch(e){}});
  host2.querySelectorAll('[data-bgm]').forEach(b2=>b2.onclick=()=>{
    CAMPAIGN.bgMotion=b2.dataset.bgm;
    host2.querySelectorAll('[data-bgm]').forEach(x=>x.classList.toggle('on',x.dataset.bgm===CAMPAIGN.bgMotion));
    try{applyBgMotion();}catch(e){}
    try{markDirty();saveLocal();}catch(e){}});
  {const pk=$('agyPick');
   if(pk)pk.onclick=()=>pickLogo(u=>{setAgencyLogo(u);paintAgy();
     try{refreshBgDots();markDirty();saveLocal();}catch(e){}});}
  {const cl=$('agyClear');
   if(cl)cl.onclick=()=>{setAgencyLogo('');paintAgy();
     try{refreshBgDots();markDirty();saveLocal();}catch(e){}};}
}
/* 배경 로고 종류 — 'none' 앰비언트 · 'adv' 광고주 로고 · 'agency' 대행사 로고.
   예전 저장본의 bgLogo(true/false) 도 그대로 읽어 준다. */
function bgModeNow(){
  if(CAMPAIGN.bgMode)return CAMPAIGN.bgMode;
  return CAMPAIGN.bgLogo===false?'none':'adv';
}
/* 배경 움직임 (v56) — 'float' 흘러다니기(기본) · 'still' 고정.
   캐페인마다 따로 정해지고, 예전 저장본에는 없으므로 지금까지의 동작인 float 이 기본이다. */
function bgMotionNow(){return CAMPAIGN.bgMotion==='still'?'still':'float';}
function applyBgMotion(){
  const still=bgMotionNow()==='still';
  const host=$('bgdots');
  if(host)host.classList.toggle('still',still);
}
/* 대행사 로고는 캠페인이 아니라 **회사** 것이라 브라우저에도 남긴다.
   (광고주에게 보이는 화면을 위해 캠페인 문서에도 함께 담는다) */
const AGY_KEY='dmd:agencylogo';
function agencyLogo(){
  if(CAMPAIGN.agencyLogo)return CAMPAIGN.agencyLogo;
  try{return localStorage.getItem(AGY_KEY)||'';}catch(e){return '';}
}
function setAgencyLogo(u){
  CAMPAIGN.agencyLogo=u||'';
  try{if(u)localStorage.setItem(AGY_KEY,u);else localStorage.removeItem(AGY_KEY);}catch(e){}
}

/* ---------- 광고주 · 로고 ----------
   광고주마다 로고를 한 번 등록해 두면 그 광고주의 캠페인을 열 때 좌상단에 함께 보인다. */
let ADV_BOOK={};                        /* { 광고주명: {logo:dataURL} } */
const ADV_KEY='dmd:advbook';
function loadAdvBook(){try{ADV_BOOK=JSON.parse(localStorage.getItem(ADV_KEY)||'{}')||{};}catch(e){ADV_BOOK={};}}
function saveAdvBook(){try{localStorage.setItem(ADV_KEY,JSON.stringify(ADV_BOOK));}catch(e){}}
/* 지금까지 쓴 광고주 이름 — 내 캠페인 목록 + 로고를 등록해 둔 이름 */
function advNames(){
  const s=new Set(Object.keys(ADV_BOOK));
  try{(CLOUD.list||[]).forEach(c=>{if(c.advertiser)s.add(c.advertiser);});}catch(e){}
  if(CAMPAIGN.advertiser)s.add(CAMPAIGN.advertiser);
  return [...s].filter(Boolean).sort((a,b)=>a.localeCompare(b,'ko'));
}
const advLogo=n=>(ADV_BOOK[n]&&ADV_BOOK[n].logo)||'';
/* 좌상단 — [광고주 로고] 광고주명 · Media Dashboard */
function renderBrand(){
  const mark=$('brandMark'),nm=$('brandAdv');
  if(!mark||!nm)return;
  const adv=CAMPAIGN.advertiser||'';
  const logo=CAMPAIGN.advLogo||advLogo(adv);
  const isDMD=!adv||/^(digital )?media dashboard$/i.test(adv);
  /* v72 — 서비스 마크(DmD)는 쓰지 않는다. 광고주 로고가 없으면 로고 자리를 비운다 */
  if(logo){mark.src=logo;mark.classList.add('adv');mark.alt=adv;mark.hidden=false;}
  else{mark.removeAttribute('src');mark.classList.remove('adv');mark.alt='';mark.hidden=true;}
  nm.hidden=isDMD;nm.textContent=isDMD?'':adv;
  try{refreshBgDots();tuneTopbarForLogo();}catch(e){}
  /* 브라우저 탭·작업표시줄 아이콘에는 광고주 로고를 쓰지 않는다 (v71).
     광고주마다 밝은 바탕 / 어두운 바탕용 로고 규정이 따로 있는데, 탭·작업표시줄의 바탕색은
     사용자의 OS·브라우저 테마가 정해서 우리가 맞춰 줄 수 없다 → 가이드 위반 소지를 아예 없앤다.
     화면 안(좌상단)의 로고는 우리 테마에 맞춰 보여 주므로 그대로 둔다. */
  try{setFavicon('');}catch(e){}
  try{document.title=(adv&&!isDMD?adv+' — ':'')
    +(CAMPAIGN.name?CAMPAIGN.name+' · ':'')+'Media Dashboard';}catch(e){}
}
/* 브라우저 탭 아이콘 — 서비스 마크(DMD_MARK)만 쓴다 (v71 부터 광고주 로고는 쓰지 않는다).
   정사각 캔버스 가운데에 얹어 잘리지 않게 만든다. */
let FAV_SRC='';
function setFavicon(src){
  /* v72 — 로고 없이: 빈 아이콘(data:,)을 걸어 두면 브라우저 기본 아이콘이 나오고
     /favicon.ico 를 따로 찾지도 않는다 */
  if(!src){let l=document.querySelector('link[rel="icon"]');
    if(!l){l=document.createElement('link');l.rel='icon';document.head.appendChild(l);}
    if(l.getAttribute('href')!=='data:,'){l.removeAttribute('type');l.setAttribute('href','data:,');}
    FAV_SRC='';return;}
  if(src===FAV_SRC)return;
  FAV_SRC=src;
  const put=href=>{
    let l=document.querySelector('link[rel="icon"]');
    if(!l){l=document.createElement('link');l.rel='icon';document.head.appendChild(l);}
    l.type='image/png';l.href=href;};
  const im=new Image();
  im.onload=()=>{
    try{
      const N=64,cv=document.createElement('canvas');
      cv.width=N;cv.height=N;
      const g=cv.getContext('2d');
      g.clearRect(0,0,N,N);
      const r=Math.min(N/Math.max(im.width,1),N/Math.max(im.height,1))*0.92;
      const w=im.width*r,h=im.height*r;
      g.drawImage(im,(N-w)/2,(N-h)/2,w,h);
      put(cv.toDataURL('image/png'));
    }catch(e){put(src);}};
  im.onerror=()=>{};
  im.src=src;
}
let DMD_MARK='';
/* 이미지 파일 → 데이터 URL (가로세로 1:1 ~ 3:1 만 받는다) */
function pickLogo(cb){
  const inp=document.createElement('input');
  inp.type='file';inp.accept='image/png,image/jpeg,image/svg+xml,image/webp';
  inp.onchange=()=>{
    const f=inp.files&&inp.files[0];if(!f)return;
    if(f.size>3*1024*1024){confirmModal('파일이 큽니다.','로고는 3MB 이하로 올려 주세요.',()=>{},'확인');return;}
    const rd=new FileReader();
    rd.onload=()=>{
      const url=String(rd.result||'');
      const im=new Image();
      im.onload=()=>{
        const r=im.width/Math.max(im.height,1);
        if(r<0.95||r>3.05){
          confirmModal('가로세로 비율이 맞지 않습니다.',
            `로고는 1:1 부터 3:1 까지 등록할 수 있습니다. (지금 ${r.toFixed(2)}:1)`,()=>{},'확인');return;}
        cb(url);};
      im.onerror=()=>cb(url);
      im.src=url;};
    rd.readAsDataURL(f);};
  inp.click();
}
/* 광고주 고르기 UI — 기존 광고주 드롭다운 + 새 광고주 직접 입력 + 로고 */
function advPickerHTML(cur,logo){
  const names=advNames();
  return `<div class="fld" style="flex:1;min-width:200px"><label>광고주</label>
      <select id="advSel">
        ${names.map(n=>`<option ${n===cur?'selected':''}>${esc(n)}</option>`).join('')}
        <option value="__new" ${names.includes(cur)?'':'selected'}>＋ 새 광고주 직접 입력</option>
      </select></div>
    <div class="fld" id="advNewFld" style="flex:1;min-width:180px"><label>새 광고주명</label>
      <input id="advNew" placeholder="예: OO전자" value="${names.includes(cur)?'':esc(cur||'')}"></div>
    <div class="fld" style="flex:0 0 100%"><label>광고주 로고 <span class="hint">(선택 · 가로세로 1:1 ~ 3:1 · 높이는 자동으로 맞춰집니다)</span></label>
      <div class="logopick">
        <span class="prev" id="advPrev">${logo?`<img src="${logo}" alt="">`:'<em>없음</em>'}</span>
        <button class="btn sm" id="advPick" type="button">이미지 선택</button>
        <button class="btn sm" id="advClear" type="button">지우기</button>
      </div></div>`;
}
function wireAdvPicker(state){
  const sel=$('advSel'),nf=$('advNewFld');
  /* 광고주와 로고는 한 세트 — 광고주를 고르면 그 광고주의 로고가 따라오고,
     로고를 바꾸면 그 광고주의 로고로 저장된다 */
  const nameNow=()=>(sel.value==='__new'?($('advNew').value||'').trim():sel.value)||'';
  const paint=()=>{const p=$('advPrev');
    p.innerHTML=state.logo?`<img src="${state.logo}" alt="">`:'<em>없음</em>';
    const t=$('advSetNote');
    if(t)t.textContent=nameNow()?`“${nameNow()}” 광고주의 로고로 저장됩니다`:'광고주를 먼저 골라 주세요';};
  const sync=()=>{const isNew=sel.value==='__new';nf.style.display=isNew?'':'none';
    state.logo=isNew?(advLogo(($('advNew').value||'').trim())||state.logo||''):(advLogo(sel.value)||'');
    paint();};
  sel.onchange=sync;
  const nv=$('advNew');if(nv)nv.oninput=()=>{const g=advLogo(nv.value.trim());if(g)state.logo=g;paint();};
  sync();
  $('advPick').onclick=()=>pickLogo(u=>{state.logo=u;
    const n=nameNow();if(n){ADV_BOOK[n]=ADV_BOOK[n]||{};ADV_BOOK[n].logo=u;saveAdvBook();}
    paint();});
  $('advClear').onclick=()=>{state.logo='';
    const n=nameNow();if(n&&ADV_BOOK[n]){ADV_BOOK[n].logo='';saveAdvBook();}
    paint();};
  return ()=>({name:nameNow(),logo:state.logo});
}
function openAdvEditor(){
  const st={logo:CAMPAIGN.advLogo||advLogo(CAMPAIGN.advertiser)||''};
  openModal('광고주 · 로고',
    `<div class="hint" style="margin-bottom:10px">로고를 등록하면 이 캠페인 대시보드 왼쪽 위에
       <b>로고 · 광고주명 · Media Dashboard</b> 순서로 함께 보입니다.</div>
     <div class="form-row">${advPickerHTML(CAMPAIGN.advertiser,st.logo)}</div>`,
    '<button class="btn" data-close>취소</button><button class="btn primary" id="advGo">적용</button>',{w:620});
  const read=wireAdvPicker(st);
  $('advGo').onclick=()=>{
    const v=read();
    if(v.name){CAMPAIGN.advertiser=v.name;
      ADV_BOOK[v.name]=ADV_BOOK[v.name]||{};ADV_BOOK[v.name].logo=v.logo||'';saveAdvBook();}
    CAMPAIGN.advLogo=v.logo||'';
    closeModal();renderBrand();renderCampBar();renderCampForm&&renderCampForm();
    try{markDirty();saveLocal();}catch(e){}};
}
(function initBrandTheme(){
  const go=()=>{
    const m=$('brandMark');if(m)DMD_MARK=m.getAttribute('src')||'';
    loadAdvBook();
    const tb=$('themeBtn');if(tb)tb.onclick=openThemePicker;
    applyTheme(THEME,true);
    /* ⚠ 첫 그림은 p8 끝에서 **이 시점 전에** 이미 그려졌다 (v53).
       그래프 색은 자바스크립트 값(ACC · KPI_RING …)이라 CSS 변수만 바꿔서는 안 바뀐다 —
       기본(남색)이 아닌 테마로 시작할 때는 색을 반영해 한 번 다시 그린다. */
    if(THEME){try{
      /* renderAll 이 (보이는) 효율 탭을 이미 그렸으면 겹쳐 그리지 않는다 (v78) */
      const drew=renderAll();
      renderKpiTable&&renderKpiTable();
      if(!drew){renderCreatives&&renderCreatives();renderGantt&&renderGantt();
        renderHeat&&renderHeat();renderBubble&&renderBubble();}
      setTimeout(()=>{try{equalizeDuo&&equalizeDuo();renderTreemap&&renderTreemap();}catch(e){}},0);
    }catch(e){}}
    renderBrand();};
  document.readyState==='loading'?addEventListener('DOMContentLoaded',go):setTimeout(go,0);
})();

/* ---------- 표 위쪽 가로 스크롤바 ----------
   예상 효율처럼 세로로 긴 표는 스크롤바가 화면 밖 아래에 있어 좌우로 옮기기가 번거롭다.
   같은 폭의 얇은 막대를 표 위에 하나 더 두고 서로 위치를 맞춘다. */
function attachTopScroll(wrap){
  /* 좌우 버튼으로 넘기는 표(서머리 · enableHPager)에는 달지 않는다 (v75) */
  if(!wrap||wrap.dataset.tsc||wrap.classList.contains('hpwrap'))return;
  wrap.dataset.tsc='1';
  const bar=el('div','topscroll'),inner=el('i','',bar);
  wrap.parentNode.insertBefore(bar,wrap);
  const sync=()=>{inner.style.width=wrap.scrollWidth+'px';
    bar.style.display=wrap.scrollWidth>wrap.clientWidth+2?'':'none';};
  /* ⚠ 메아리 막기 (v75) — 표가 움직여 막대를 맞추면 막대의 scroll 이벤트가 **나중에(비동기로)** 와서
     예전 lock 은 이미 풀려 있었다 → 막대가 표의 scrollLeft 를 다시 써서 **부드러운 스크롤이 찔끔 멈췄다**(함정 54).
     내가 맞춘 값(exp)과 같으면 무시한다. */
  let exp=null;
  bar.addEventListener('scroll',()=>{if(exp!=null&&Math.abs(bar.scrollLeft-exp)<1)return;
    exp=null;wrap.scrollLeft=bar.scrollLeft;});
  wrap.addEventListener('scroll',()=>{exp=wrap.scrollLeft;bar.scrollLeft=exp;});
  new ResizeObserver(sync).observe(wrap);
  const t=wrap.querySelector('table');
  if(t)new MutationObserver(()=>setTimeout(sync,0)).observe(t,{childList:true,subtree:true});
  setTimeout(sync,120);
}
(function initTopScroll(){
  const go=()=>{
    const k=$('tblKpi');if(k)attachTopScroll(k.closest('.tbl-wrap'));
    const sh=$('sheet');if(sh)attachTopScroll(sh.closest('.sheet-wrap'));
    const mx=$('tblMix');if(mx)attachTopScroll(mx.closest('.tbl-wrap'));};
  document.readyState==='loading'?addEventListener('DOMContentLoaded',go):setTimeout(go,80);
})();

/* =========================================================================
   배경 — 광고주 로고를 도트 패턴으로 크게 깔고 아주 천천히 움직인다.
   · 로고를 작은 캔버스에 그린 뒤 밝기로 도트 격자를 만든다(글자·형태만 남는다)
   · 색은 테마 강조색, 배경과 다투지 않도록 아주 옅게
   · 크기는 화면(가로)의 약 50% → 넓이 기준 화면의 25% 정도를 차지한다
   ========================================================================= */
const BGDOT={url:'',theme:'',svg:''};
function bgDotBuild(url,cb){
  const im=new Image();
  im.onload=()=>{
    try{
      const GRID=46;                                   /* 가로 도트 개수 */
      const ratio=im.height/Math.max(im.width,1);
      const gh=Math.max(6,Math.round(GRID*ratio));
      const cv=document.createElement('canvas');
      cv.width=GRID;cv.height=gh;
      const cx=cv.getContext('2d',{willReadFrequently:true});
      cx.drawImage(im,0,0,GRID,gh);
      const d=cx.getImageData(0,0,GRID,gh).data;
      const dots=[];
      for(let y=0;y<gh;y++)for(let x=0;x<GRID;x++){
        const i=(y*GRID+x)*4, a=d[i+3]/255;
        if(a<0.25)continue;
        /* 밝기가 낮을수록(=로고의 잉크 부분) 크게 */
        const l=(0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2])/255;
        const w=(1-l)*a;
        if(w<0.16)continue;
        dots.push([x,y,(0.16+w*0.34).toFixed(3)]);}
      if(dots.length<14){cb('');return;}
      const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${GRID} ${gh}">`
        +dots.map(([x,y,r])=>`<circle cx="${x+.5}" cy="${y+.5}" r="${r}" fill="CLR"/>`).join('')
        +'</svg>';
      cb(svg);
    }catch(e){cb('');}};
  im.onerror=()=>cb('');
  im.crossOrigin='anonymous';
  im.src=url;
}
function paintBgDots(svg){
  const host=$('bgdots');if(!host)return;
  const layer=host.querySelector('.bgfloat>i')||host;
  if(!svg){layer.style.backgroundImage='';host.classList.remove('on');return;}
  /* 테마 강조색을 옅게 — 배경 위에서 튀지 않을 만큼만 */
  const c=cssRgb(cssVar('--acc')||'#495e72');
  const dark=document.documentElement.getAttribute('data-theme')==='dark';
  const col=`rgba(${c[0]},${c[1]},${c[2]},${dark?0.14:0.10})`;
  const url='data:image/svg+xml;utf8,'+encodeURIComponent(svg.replace(/CLR/g,col));
  layer.style.backgroundImage=`url("${url}")`;
  host.classList.add('on');
}
function refreshBgDots(){
  const host=$('bgdots');
  const mode=bgModeNow();
  applyBgMotion();
  /* 없음 → 테마색 앰비언트 그라데이션 */
  if(host)host.classList.toggle('amb',mode==='none');
  if(mode==='none'){BGDOT.url='';BGDOT.svg='';paintBgDots('');if(host)host.classList.add('on');return;}
  const url=mode==='agency'?agencyLogo()
    :(CAMPAIGN.advLogo||advLogo(CAMPAIGN.advertiser)||'');
  const th=document.documentElement.getAttribute('data-theme')||'';
  if(!url){BGDOT.url='';BGDOT.svg='';paintBgDots('');return;}
  if(url===BGDOT.url){if(th!==BGDOT.theme){BGDOT.theme=th;paintBgDots(BGDOT.svg);}return;}
  BGDOT.url=url;BGDOT.theme=th;
  bgDotBuild(url,svg=>{BGDOT.svg=svg;paintBgDots(svg);});
}
/* 로고가 밝으면 상단 바를 짙게 — 흰 배경 위 흰 로고가 안 보이던 문제 */
/* v144 — 로고에 배경색이 칠해져 있으면(네 모서리가 불투명하고 같은 색) 상단 바를 그 색으로 맞춘다.
   흰 바탕 로고(코웨이)가 짙은 상단 바 위에 흰 네모로 떠 보이던 문제. 바 글자색은 그 색의 밝기로 고른다 */
function tuneTopbarForLogo(){
  const bar=document.querySelector('.topbar');if(!bar)return;
  const url=CAMPAIGN.advLogo||advLogo(CAMPAIGN.advertiser)||'';
  const clearBg=()=>{bar.classList.remove('logobg','logobg-dk');bar.style.removeProperty('--tbbg');};
  if(!url){bar.classList.remove('darkbar');clearBg();return;}
  const im=new Image();
  im.onload=()=>{
    try{
      const cv=document.createElement('canvas');cv.width=24;cv.height=24;
      const cx=cv.getContext('2d',{willReadFrequently:true});
      cx.drawImage(im,0,0,24,24);
      const d=cx.getImageData(0,0,24,24).data;
      /* 모서리 색 */
      const px=(x,y)=>{const i=(y*24+x)*4;return [d[i],d[i+1],d[i+2],d[i+3]];};
      const cs=[px(0,0),px(23,0),px(0,23),px(23,23),px(1,1),px(22,1),px(1,22),px(22,22)];
      const opaque=cs.every(c=>c[3]>235);
      const avgC=[0,1,2].map(k=>cs.reduce((s,c)=>s+c[k],0)/cs.length);
      const same=cs.every(c=>Math.abs(c[0]-avgC[0])+Math.abs(c[1]-avgC[1])+Math.abs(c[2]-avgC[2])<36);
      if(opaque&&same){
        const L=(0.2126*avgC[0]+0.7152*avgC[1]+0.0722*avgC[2])/255;
        bar.classList.remove('darkbar');bar.classList.add('logobg');bar.classList.toggle('logobg-dk',L<0.55);
        bar.style.setProperty('--tbbg',`rgb(${avgC.map(Math.round).join(',')})`);
        return;}
      clearBg();
      let lum=0,n=0;
      for(let i=0;i<d.length;i+=4){
        const a=d[i+3]/255;if(a<0.25)continue;
        lum+=(0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2])/255;n++;}
      const avg=n?lum/n:0;
      bar.classList.toggle('darkbar',n>0&&avg>0.72);
    }catch(e){bar.classList.remove('darkbar');clearBg();}};
  im.onerror=()=>{bar.classList.remove('darkbar');clearBg();};
  im.crossOrigin='anonymous';
  im.src=url;
}

/* 어떤 이유로든 부팅이 끝나지 않으면 6초 뒤 가림막을 걷는다 (화면이 영영 비어 있지 않도록).
   (v118) 다만 내 캠페인을 아직 불러오는 중이면(로그인 확인 · 목록 · 데이터 받기) 기다린다 — 최대 30초.
   예전에는 6초가 넘으면 가림막이 걷혔다가 캠페인 열기가 다시 덮어, 로딩 화면이 처음부터 다시 도는 것처럼 보였다 */
(function bootGuard(){
  const t0=Date.now();
  const busy=()=>{try{return typeof CLOUD!=='undefined'&&!!CLOUD&&!!(CLOUD.busy||(CLOUD.on&&CLOUD.user&&!CLOUD.campaign&&!CLOUD.shareView));}catch(e){return false;}};
  const tick=()=>{try{
    if(!document.body.classList.contains('booting'))return;
    if(busy()&&Date.now()-t0<30000){setTimeout(tick,1500);return;}
    document.body.classList.remove('booting');}catch(e){}};
  setTimeout(tick,6000);})();

/* =========================================================================
   표 머리글을 끌어서 열 순서 바꾸기 (일별 실적 입력 · 예상 효율)
   ========================================================================= */
function enableColDrag(tbl,cols,onDone,off){
  if(!tbl||!tbl.tHead||!tbl.tHead.rows[0])return;
  off=off||0;
  const ths=[...tbl.tHead.rows[0].cells];
  let from=-1;
  const clear=()=>ths.forEach(t=>t.classList.remove('cdrag','cdropL','cdropR'));
  cols.forEach((c,i)=>{
    const th=ths[off+i];if(!th)return;
    th.draggable=true;
    th.classList.add('cmove');
    if(!th.title)th.title='끌어서 열 순서를 바꿀 수 있습니다';
    th.addEventListener('dragstart',e=>{
      /* 너비 조절 손잡이를 잡은 것이면 순서 바꾸기가 아니다 */
      if(e.target.classList&&e.target.classList.contains('colgrip')){e.preventDefault();return;}
      from=i;th.classList.add('cdrag');
      try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','col');}catch(x){}});
    th.addEventListener('dragend',()=>{from=-1;clear();});
    th.addEventListener('dragover',e=>{
      if(from<0||from===i)return;
      e.preventDefault();
      const r=th.getBoundingClientRect(),after=e.clientX>r.left+r.width/2;
      th.classList.toggle('cdropR',after);th.classList.toggle('cdropL',!after);});
    th.addEventListener('dragleave',()=>th.classList.remove('cdropL','cdropR'));
    th.addEventListener('drop',e=>{
      if(from<0||from===i)return;
      e.preventDefault();
      const r=th.getBoundingClientRect(),after=e.clientX>r.left+r.width/2;
      /* 화면에 보이는 열(cols)의 순서를 원본 배열에서도 그대로 옮긴다 */
      const moved=cols[from];
      let to=i+(after?1:0);
      if(from<to)to--;
      const view=cols.slice();
      view.splice(from,1);view.splice(to,0,moved);
      onDone(view);
      clear();from=-1;});});
}
/* 보이는 열만 담긴 배열(view)의 순서를 전체 열 배열에 반영한다 */
function applyColOrder(all,view){
  const order=view.map(c=>c.k);
  const rest=all.filter(c=>!order.includes(c.k));
  const moved=order.map(k=>all.find(c=>c.k===k)).filter(Boolean);
  /* 숨긴 열은 원래 자리 근처에 그대로 둔다 — 뒤에 붙인다 */
  return moved.concat(rest);
}

/* =========================================================================
   광고주 관리 — 목록 · 로고 · 추가 · 삭제
   내가 만든(= 내 브라우저 장부에 있는) 광고주만 지울 수 있다.
   다른 사람이 만든 캠페인에 붙은 광고주는 목록에 보이되 "다른 계정이 등록" 으로 잠근다.
   ========================================================================= */
function advOwnedByMe(name){
  const rec=ADV_BOOK[name];
  return !!(rec&&rec.mine!==false);
}
/* 그 광고주를 쓰고 있는 캠페인 수 */
function advUseCount(name){
  let n=0;
  try{(CLOUD.list||[]).forEach(c=>{if(c.advertiser===name)n++;});}catch(e){}
  if(CAMPAIGN.advertiser===name&&!n)n=1;
  return n;
}
function openAdvManage(after){
  const draw=()=>{
    const names=advNames();
    let h=`<div class="hint" style="margin-bottom:12px">
        광고주마다 로고를 한 번 등록해 두면, 그 광고주의 캠페인을 열 때
        왼쪽 위에 <b>로고 · 광고주명 · Media Dashboard</b> 순서로 함께 보입니다.<br>
        로고는 가로세로 <b>1:1 ~ 3:1</b>, <b>3MB</b> 이하 이미지를 올려 주세요.
        내가 등록한 광고주만 지울 수 있습니다.</div>`;
    if(!names.length)h+='<div class="card" style="padding:22px;text-align:center">아직 등록된 광고주가 없습니다. 아래 <b>＋ 광고주 추가</b>로 시작하세요.</div>';
    else{
      h+=`<table class="tbl lite" style="background:var(--surface);border-radius:10px;overflow:hidden"><thead><tr>
        <th style="width:120px">로고</th><th style="min-width:200px">광고주</th>
        <th style="width:110px">캠페인</th><th style="width:230px"></th></tr></thead><tbody>`;
      names.forEach(n=>{
        const lg=advLogo(n),mine=advOwnedByMe(n),used=advUseCount(n);
        h+=`<tr>
          <td><span class="advprev">${lg?`<img src="${lg}" alt="">`:'<em>없음</em>'}</span></td>
          <td style="text-align:left"><b>${esc(n)}</b>${CAMPAIGN.advertiser===n?' <span class="cnt2">지금 캠페인</span>':''}</td>
          <td class="mono">${used?used+'개':'–'}</td>
          <td class="acts"><div class="ln">
            <button class="btn sm" data-alogo="${esc(n)}">${lg?'로고 변경':'로고 등록'}</button>
            ${lg?`<button class="btn sm" data-aclear="${esc(n)}">로고 삭제</button>`:''}
            <button class="btn sm" data-aren="${esc(n)}">이름 변경</button>
            ${mine?`<button class="btn sm danger" data-adel="${esc(n)}">삭제</button>`
                  :'<span class="hint">다른 계정이 등록</span>'}
          </div></td></tr>`;});
      h+='</tbody></table>';}
    return h;};
  let wire=()=>{};
  const open=()=>{
    openModal('광고주 관리',draw(),
      '<button class="btn primary" id="advAdd">＋ 광고주 추가</button>'
      +'<div class="spacer"></div><button class="btn" data-close>닫기</button>',{w:840});
    wire=()=>{
    const host=$('modalHost').querySelector('.modal#mdl')||$('modalHost');
    /* 창을 닫았다 열지 않고 본문만 갈아 끼운다 */
    const redraw=()=>{
      if(!repaintModal(draw()))
        {closeModal();open();return;}
      wire();
      if(typeof after==='function')after();};
    host.querySelectorAll('[data-alogo]').forEach(b=>b.onclick=()=>{
      const n=b.dataset.alogo;
      pickLogo(u=>{ADV_BOOK[n]=ADV_BOOK[n]||{};ADV_BOOK[n].logo=u;ADV_BOOK[n].mine=true;saveAdvBook();
        if(CAMPAIGN.advertiser===n){CAMPAIGN.advLogo=u;renderBrand();try{markDirty();saveLocal();}catch(e){}}
        redraw();});});
    host.querySelectorAll('[data-aclear]').forEach(b=>b.onclick=()=>{
      const n=b.dataset.aclear;
      if(ADV_BOOK[n]){ADV_BOOK[n].logo='';saveAdvBook();}
      if(CAMPAIGN.advertiser===n){CAMPAIGN.advLogo='';renderBrand();try{markDirty();saveLocal();}catch(e){}}
      redraw();});
    host.querySelectorAll('[data-aren]').forEach(b=>b.onclick=()=>{
      const n=b.dataset.aren;
      openModal('광고주 이름 변경',
        `<div class="fld"><label>새 이름</label><input class="txt" id="advRenNew" value="${esc(n)}" style="width:100%"></div>
         <div class="hint" style="margin-top:9px">이 광고주를 쓰는 캠페인 <b>${advUseCount(n)}개</b>의 표시 이름이 함께 바뀝니다.</div>`,
        '<button class="btn" data-close>취소</button><button class="btn primary" id="advRenGo">바꾸기</button>',{w:460});
      $('advRenGo').onclick=()=>{
        const nv=($('advRenNew').value||'').trim();
        if(!nv||nv===n){closeModal();return;}
        ADV_BOOK[nv]={...(ADV_BOOK[n]||{}),mine:true};delete ADV_BOOK[n];saveAdvBook();
        if(CAMPAIGN.advertiser===n){CAMPAIGN.advertiser=nv;renderBrand();renderCampBar();
          try{markDirty();saveLocal();}catch(e){}}
        closeModal();redraw();};});
    host.querySelectorAll('[data-adel]').forEach(b=>b.onclick=()=>{
      const n=b.dataset.adel,used=advUseCount(n);
      confirmModal(`‘${n}’ 광고주를 지울까요?`,
        used?`이 광고주를 쓰는 캠페인 <b>${used}개</b>는 그대로 남고, 목록과 로고만 사라집니다.`
            :'등록해 둔 로고가 함께 사라집니다.',
        ()=>{delete ADV_BOOK[n];saveAdvBook();
          if(CAMPAIGN.advertiser===n){CAMPAIGN.advLogo='';renderBrand();}
          redraw();},'삭제',true);});
    $('advAdd').onclick=()=>{
      const st={logo:''};
      openModal('광고주 추가',
        `<div class="form-row">
           <div class="fld" style="flex:1;min-width:220px"><label>광고주명</label>
             <input id="advNewName" placeholder="예: OO전자"></div>
           <div class="fld" style="flex:0 0 100%"><label>로고 <span class="hint">(선택 · 1:1 ~ 3:1 · 3MB 이하)</span></label>
             <div class="logopick">
               <span class="prev" id="advPrev2"><em>없음</em></span>
               <button class="btn sm" id="advPick2" type="button">이미지 선택</button>
               <button class="btn sm" id="advClear2" type="button">지우기</button>
             </div></div>
         </div>`,
        '<button class="btn" data-close>취소</button><button class="btn primary" id="advAddGo">추가</button>',{w:600});
      const paint=()=>{$('advPrev2').innerHTML=st.logo?`<img src="${st.logo}" alt="">`:'<em>없음</em>';};
      $('advPick2').onclick=()=>pickLogo(u=>{st.logo=u;paint();});
      $('advClear2').onclick=()=>{st.logo='';paint();};
      $('advAddGo').onclick=()=>{
        const n=($('advNewName').value||'').trim();
        if(!n){confirmModal('이름을 적어 주세요.','광고주명은 반드시 필요합니다.',()=>{},'확인');return;}
        ADV_BOOK[n]={logo:st.logo||'',mine:true};saveAdvBook();
        closeModal();redraw();};};
    };
    wire();
  };
  loadAdvBook();open();
}

/* ---------- ⚙ 통합 설정 ----------
   상단바 오른쪽 톱니바퀴 하나에 설정을 모았다.
   실제 동작은 화면에 숨겨 둔 원래 버튼(#hubHost)을 눌러 그대로 재사용한다. */
/* 자주 쓰는 셋은 큰 카드로, 가끔 쓰는 셋은 아래에 작게 */
const HUB_MAIN=[
  {id:'campMng',t:'캠페인 관리',d:'새 캠페인 · 이름 변경 · 복제 · 삭제 · 코드 전달',need:'camp'},
  {id:'__adv',t:'광고주 관리',d:'광고주 이름과 로고를 관리합니다',need:'adv'},
  {id:'themeBtn',t:'디자인',d:'테마 색상과 배경을 고릅니다'},
  {id:'__media',t:'메뉴 설정',d:'쓸 메뉴와 광고주(뷰어)에게 보일 메뉴를 고릅니다',need:'edit'}
];
const HUB_SUB=[
  {id:'guideBtn',t:'사용 가이드'},
  {id:'__cols',t:'열 설정'},
  {id:'holBtn',t:'공휴일 설정'},
  {id:'campHistBtn',t:'변경 히스토리'}
];
/* ---------- 열 사전 (v55) ----------
   "이 열이 뭐고 어떻게 계산되는지" 를 한 곳에서 본다.
   계산식은 화면에서 실제로 쓰는 식을 그대로 적는다 — 여기와 코드가 어긋나면 안 된다. */
const COL_FORMULA={
  /* 단가 — 모두 소진금액 기준 */
  cpm:'소진금액 ÷ 노출 × 1,000',cpc:'소진금액 ÷ 클릭',cpv:'소진금액 ÷ 조회',
  cpa:'소진금액 ÷ 전환',cpe:'소진금액 ÷ 참여',cpi:'소진금액 ÷ 설치',
  /* 목표 단가 — 예산 ÷ 목표 수치 */
  g_cpm:'예산 ÷ 목표 노출 × 1,000',g_cpc:'예산 ÷ 목표 클릭',g_cpv:'예산 ÷ 목표 조회',
  g_cpa:'예산 ÷ 목표 전환',g_cpe:'예산 ÷ 목표 참여',
  g_vtr:'목표 조회 ÷ 목표 노출',
  /* 비율 */
  ctr:'클릭 ÷ 노출',vtr:'조회 ÷ 노출',cvr:'전환 ÷ 클릭',etr:'참여 ÷ 노출',
  roas:'매출 ÷ 소진금액',
  imp_r:'노출 ÷ 목표 노출',click_r:'클릭 ÷ 목표 클릭',
  view_r:'조회 ÷ 목표 조회',conv_r:'전환 ÷ 목표 전환',eng_r:'참여 ÷ 목표 참여',
  spend_r:'소진금액 ÷ 예산',
  progress:'오늘까지 지난 일수 ÷ 전체 집행 일수 (목표 페이스)',
  bonusRate:'보너스 밸류 ÷ 예산',
  /* 금액 */
  budget:'예상효율 입력에 적은 예산의 합',
  cost:'데이터 입력에 적은 소진비용의 합',
  value:'예상 효율에 적은 판매 단위 수량',
  period:'그 행에 걸린 라인들의 가장 이른 시작일 ~ 가장 늦은 종료일',
  bid:'그 행에 걸린 라인들의 비드 타입 (여러 개면 함께 표시)',
  /* 유입 · 체류시간 (v92) */
  iwvr:'IWV (All) ÷ 클릭',cpiwv:'소진금액 ÷ IWV (All)',
  dwv:'체류시간 구간 방문수의 합',
  dwavg:'구간별 방문수 × 구간 중앙값(15초 미만 7.5초 · 1~3분 2분 …) ÷ 체류 방문수',
  dw30r:'30초 이상 구간 방문수 ÷ 체류 방문수'
};
/* 머리글 팝업에 쓰는 설명 (v72) — "이 칸은 무슨 값인가" 를 한 문장으로.
   계산 열은 COL_FORMULA 의 식을 함께 보여 준다. */
const COL_DESC={
  date:'실적이 발생한 날짜입니다.',segment:'캠페인 안의 큰 묶음(예: 브랜딩 · 퍼포먼스)입니다.',
  media:'광고를 집행한 매체입니다.',product:'매체의 광고상품입니다.',slot:'광고가 노출된 지면입니다.',
  target:'광고를 보여 준 타겟팅 그룹입니다.',line:'광고하는 제품입니다.',creative:'광고 소재 이름입니다.',
  month:'실적이 발생한 달입니다.',
  imp:'광고가 화면에 노출된 횟수입니다 (매체 리포트 기준).',click:'광고를 누른 횟수입니다.',
  view:'광고 영상을 조회한 횟수입니다 (매체가 정한 조회 기준).',
  conv:'구매 · 가입처럼 목표로 잡은 행동이 일어난 횟수입니다.',lead:'상담 신청 같은 양식을 제출한 횟수입니다.',
  install:'앱을 설치한 횟수입니다.',eng:'좋아요 · 댓글 · 공유처럼 광고에 반응한 횟수입니다.',
  like:'공감(좋아요) 수입니다.',rev:'광고로 발생한 매출입니다.',
  cost:'실제로 집행(소진)된 광고비입니다.',budget:'예상효율 입력에 적은 예산입니다.',
  value:'판매 단위 수량(밸류)입니다.',bonus:'무상으로 더 받은 밸류입니다.',
  v25:'영상을 25% 지점까지 본 조회 수입니다.',v50:'영상을 50% 지점까지 본 조회 수입니다.',
  v75:'영상을 75% 지점까지 본 조회 수입니다.',v100:'영상을 끝까지 본 조회 수입니다.',
  v3:'영상을 3초 이상 본 조회 수입니다.',v15:'영상을 15초 이상 본 조회 수입니다.',v30:'영상을 30초 이상 본 조회 수입니다.',
  period:'라인이 집행되는 기간입니다.',bid:'과금 방식(CPM · CPC · CPV …)입니다.',
  kpi:'이 라인에서 가장 중요하게 보는 지표입니다.',kpiGoal:'KPI 지표의 목표 수치입니다.',
  price:'판매 단가입니다.',device:'광고가 나가는 기기(PC · MO · CTV)입니다.',sec:'영상 소재의 길이(초)입니다.',
  note:'자유롭게 적은 메모입니다.',start:'라인의 집행 시작일입니다.',end:'라인의 집행 종료일입니다.',
  startT:'집행 시작 시간입니다.',endT:'집행 종료 시간입니다.',sub:'KPI 와 함께 보조로 보는 지표입니다.',
  spend_r:'예산 중 얼마나 썼는지입니다.',progress:'캠페인 기간이 얼마나 지났는지입니다 — 목표 페이스의 기준입니다.',
  bonusRate:'예산 대비 보너스 밸류의 비율입니다.',roas:'광고비 1원당 매출입니다.',
  landing:'일자별 실적 입력에 적은 랜딩(첫 방문) 페이지입니다. 행에 적지 않은 몫은 (랜딩 미입력)으로 묶입니다.',
  iwv:'인터랙팅 방문(IWV) — 유입(방문) 중 ① 2페이지 이상 방문 ② 홈페이지 내 특정 기능 활용 ③ 페이지에 20초 이상 머묾 중 하나를 충족한 방문입니다. 랜딩 구분 없는 합계입니다.',
  iwv_mh:'첫 방문 페이지가 모빌리티 허브인 인터랙팅 방문입니다.',
  iwv_mp:'첫 방문 페이지가 모델 페이지인 인터랙팅 방문입니다.',
  iwv_tda:'첫 방문 페이지가 시승 신청(TDA) 페이지인 인터랙팅 방문입니다.',
  iwvr:'클릭 대비 실제로 사이트에 들어와 반응한 비율입니다.',cpiwv:'인터랙팅 방문 1회를 얻는 데 든 광고비입니다.',
  dwv:'체류시간이 기록된 방문 수입니다.',dwavg:'방문 1회당 평균 체류시간(구간 중앙값으로 어림)입니다.',
  dw30r:'30초 이상 머문 방문의 비율입니다.',
  dw15:'15초 안에 떠난 방문 수입니다.',dw30:'15~29초 머문 방문 수입니다.',dw60:'30~59초 머문 방문 수입니다.',
  dw3m:'1~3분 머문 방문 수입니다.',dw5m:'3~5분 머문 방문 수입니다.',dw10m:'5~10분 머문 방문 수입니다.',
  dw15m:'10~15분 머문 방문 수입니다.',dw20m:'15~20분 머문 방문 수입니다.',dw30m:'20~30분 머문 방문 수입니다.',
  dw30p:'30분 넘게 머문 방문 수입니다.',
  dw1m:'1분 안에 떠난 방문 수입니다.',dw1_5m:'1~5분 머문 방문 수입니다.',dw10_30m:'10~30분 머문 방문 수입니다.',
  dw60m:'30~60분 머문 방문 수입니다.',dw2h:'1~2시간 머문 방문 수입니다.'};
/* TV 표 (v72) */
const TV_DESC={
  ch:'광고가 나간 채널(방송사)입니다.',prog:'광고가 붙은 프로그램입니다.',
  grade:'광고 시간대 등급(시급 — SA · A · B · C)입니다.',dur:'광고 길이(초)입니다.',
  cnt:'방송 횟수입니다.',price:'1회 방송 단가입니다.',rating:'가구 시청률(%)입니다.',
  amt:'계획 금액입니다.',grp:'시청률의 합 — 광고가 닿은 총량입니다.',cprp:'시청률 1%p 를 얻는 데 든 비용입니다.',
  cost:'실제로 집행된 광고비입니다.',date:'광고가 방송된 날짜입니다.',time:'광고가 방송된 시간입니다.',
  cr:'방송된 광고 소재입니다.',note:'자유롭게 적은 메모입니다.',
  spots:'그날 방송된 횟수의 합입니다.',cumgrp:'캠페인 첫날부터 그날까지 쌓인 GRP 입니다.',
  cumcost:'캠페인 첫날부터 그날까지 쓴 광고비입니다.',share:'전체 계획 금액 중 차지하는 비중입니다.',
  grpshare:'전체 예상 GRP 중 차지하는 비중입니다.',progs:'계획에 넣은 프로그램 수입니다.',wd:'요일입니다.'};
const TV_FORMULA={amt:'횟수 × 단가',grp:'횟수 × 시청률(%)',cprp:'금액 ÷ GRP',
  cumgrp:'첫날부터 그날까지 GRP 합',cumcost:'첫날부터 그날까지 광고비 합',share:'금액 ÷ 전체 금액',grpshare:'GRP ÷ 전체 GRP'};
/* 열 설명 한 벌 — {desc, formula, note}. scope 가 'tv' 면 TV 사전을 먼저 본다 */
function colInfo(k,label,scope){
  k=String(k||'');
  if(scope==='raw'&&k.includes('|'))k=k.split('|')[1];
  /* 설정 › 열 설정에서 직접 만든 TV · OOH 열 (v81) */
  if((scope==='tv'||scope==='ooh')&&/^x_/.test(k))return {desc:'설정 › 열 설정에서 직접 만든 열입니다.',formula:'',note:''};
  if(scope==='tv'){
    const f=TV_FORMULA[k];
    return {desc:TV_DESC[k]||'',formula:f||'',note:k==='cprp'?'낮을수록 효율이 좋습니다.':''};}
  if(scope==='ooh'){
    const D=(typeof OOH_DESC!=='undefined')?OOH_DESC:{};
    const ex={period:'게재 시작일 ~ 종료일입니다.',sched:'캠페인 전체 게재 기간 안에서 이 지면의 게재 구간입니다 — 세로선은 오늘입니다.',
      st:'오늘 기준 게재 중 · 예정 · 종료입니다.',share:'전체 광고비 중 이 지면이 차지하는 비중입니다.'};
    return {desc:D[k]||ex[k]||'',formula:{days:'종료일 − 시작일 + 1',share:'광고비 ÷ 전체 광고비'}[k]||'',note:''};}
  if(scope==='mix'&&k==='share')return {desc:'전체 예산 중 이 행이 차지하는 비중입니다.',formula:'예산 ÷ 전체 예산'};
  const out={desc:COL_DESC[k]||'',formula:COL_FORMULA[k]||'',note:''};
  if(!out.desc&&/^e_/.test(k)){const b=(typeof FLD!=='undefined'&&FLD[k.slice(2)])?FLD[k.slice(2)].l:k.slice(2);
    out.desc=`예상효율 입력에 적은 목표 ${b}입니다.`;}
  if(!out.desc&&/^g_cp/.test(k))out.desc='예산을 목표 수치로 나눈 목표 단가입니다.';
  if(!out.desc&&k==='g_vtr')out.desc='예상효율 입력의 목표 조회를 목표 노출로 나눈 목표 VTR 입니다. 실적 VTR 과 나란히 견줍니다.';
  if(!out.desc&&/_r$/.test(k))out.desc='목표 대비 실적의 비율(달성률)입니다.';
  if(!out.desc&&/^(cpm|cpc|cpv|cpa|cpe|cpi)$/.test(k))out.desc='실적 단가입니다 — 낮을수록 효율이 좋습니다.';
  if(!out.desc&&/^(ctr|vtr|cvr|etr)$/.test(k))out.desc='비율 지표입니다 — 높을수록 좋습니다.';
  if(!out.desc){const f=(typeof FLD!=='undefined')&&FLD[k];
    if(f&&f.__uc)out.desc='열 사전에서 직접 만든 열입니다.';}
  const n=(typeof COL_NOTE!=='undefined')&&COL_NOTE[k];if(n)out.note=n;
  return out;}
const COL_NOTE={
  budget:'모든 예산 · 소진 금액은 하나의 기준(입력한 금액 그대로)으로 계산합니다.',
  spend_r:'페이스 대비는 이 값에서 목표 페이스(진도율)를 뺀 %p 입니다.',
  imp_r:'달성률은 기간 필터를 따릅니다 — 조회 기간의 실적 ÷ 그 기간의 목표.',
  creative:'소재별 실적은 입력 시트에 적힌 소재 그대로 집계합니다. 시트에 소재를 적지 않은 날만 소재 비중으로 나눕니다.'
};
/* 체류시간 구간 열 — 칸 색 안내 (v100) */
['dw15','dw30','dw60','dw3m','dw5m','dw10m','dw15m','dw20m','dw30m','dw30p','dw1m','dw1_5m','dw10_30m','dw60m','dw2h'].forEach(k=>{
  COL_NOTE[k]='칸 색이 진할수록 그 행의 체류 방문 중 이 구간 비율이 큽니다(합계 · 소계 행 제외). 칸에 마우스를 올리면 비율이 보입니다.';});
/* 사용자 열을 적용하고 어디에나 반영한다 (v57) */
function applyUserCols(list){
  const arr=(list||[]).map(c=>({...c}));
  saveUserCols(arr);
  regUserCols(arr);
  try{if(typeof pushUserCols==='function')pushUserCols(arr);}catch(e){}
  try{buildFacts();}catch(e){}
  try{renderAll();renderKpiTable&&renderKpiTable();}catch(e){}
  try{if(typeof renderSheet==='function')renderSheet();}catch(e){}
  try{markDirty();saveLocal();}catch(e){}
}
/* 열 하나 만들기 · 고치기 */
function openUserColEdit(col){
  const isNew=!col;
  const c=col?{...col}:{k:'u_'+Math.random().toString(36).slice(2,8),l:'',kind:'calc',expr:'',fmt:'num'};
  /* 수식에 넣을 수 있는 열 목록 — 이름을 눌러 넣는다 */
  const pick=FIELDS.filter(f=>ucBaseKeys().indexOf(f.k)>=0&&METRICS[f.k])
    .map(f=>({k:f.k,l:f.l}));
  openModal(isNew?'열 추가':'열 수정',
    `<div class="fld"><label>열 이름</label>
       <input class="txt" id="ucName" value="${esc(c.l)}" placeholder="예: 노출클릭효율" style="width:100%"></div>
     <div class="fld" style="margin-top:12px"><label>종류</label>
       <div class="thgrid" style="margin-top:6px">
         ${[{k:'calc',l:'수식으로 계산',d:'다른 열로 계산합니다 (예: 클릭 ÷ 노출)'},
            {k:'in', l:'숫자 직접 입력',d:'리포트 데이터 입력에 칸이 생깁니다'}]
           .map(o=>`<button type="button" class="thcard${c.kind===o.k?' on':''}" data-uk="${o.k}">
              <span class="thl">${o.l}</span><span class="hint">${o.d}</span></button>`).join('')}
       </div></div>
     <div id="ucExprBox" style="margin-top:12px${c.kind==='calc'?'':';display:none'}">
       <div class="fld"><label>수식
         <span class="hint">숫자와 + − × ÷ ( ) 를 쓸 수 있습니다. 아래에서 열 이름을 눌러 넣으세요.</span></label>
         <input class="txt" id="ucExpr" value="${esc(c.expr||'')}" placeholder="예: click/imp" style="width:100%"
           spellcheck="false" autocomplete="off"></div>
       <div class="ucpick" id="ucPick">${pick.map(x=>
         `<button type="button" data-ins="${esc(x.k)}" title="${esc(x.k)}">${esc(x.l)}</button>`).join('')}</div>
     </div>
     <div class="fld" style="margin-top:12px"><label>표시 형식</label>
       <div class="thgrid" style="margin-top:6px">
         ${Object.keys(UC_FMT).map(k=>`<button type="button" class="thcard${c.fmt===k?' on':''}" data-uf="${k}">
             <span class="thl">${UC_FMT[k].l}</span></button>`).join('')}
       </div></div>
     <div class="hint" id="ucMsg" style="margin-top:12px;min-height:18px"></div>`,
    `<button class="btn" data-close>취소</button><button class="btn primary" id="ucSave">저장</button>`,
    {w:620});
  const host=$('modalHost');
  const pane=host.querySelector('.modal#mdl')||host;
  const setKind=k=>{c.kind=k;
    pane.querySelectorAll('[data-uk]').forEach(b=>b.classList.toggle('on',b.dataset.uk===k));
    const bx=$('ucExprBox');if(bx)bx.style.display=k==='calc'?'':'none';};
  pane.querySelectorAll('[data-uk]').forEach(b=>b.onclick=()=>setKind(b.dataset.uk));
  pane.querySelectorAll('[data-uf]').forEach(b=>b.onclick=()=>{c.fmt=b.dataset.uf;
    pane.querySelectorAll('[data-uf]').forEach(x=>x.classList.toggle('on',x.dataset.uf===c.fmt));});
  pane.querySelectorAll('[data-ins]').forEach(b=>b.onclick=()=>{
    const i=$('ucExpr');if(!i)return;
    const p0=i.selectionStart==null?i.value.length:i.selectionStart;
    const p1=i.selectionEnd==null?p0:i.selectionEnd;
    i.value=i.value.slice(0,p0)+b.dataset.ins+i.value.slice(p1);
    i.focus();const np=p0+b.dataset.ins.length;i.setSelectionRange(np,np);});
  $('ucSave').onclick=()=>{
    c.l=($('ucName').value||'').trim();
    const ex=$('ucExpr');c.expr=ex?(ex.value||'').trim():'';
    const err=ucValidate(c,USER_COLS.filter(x=>x.k!==c.k));
    const msg=$('ucMsg');
    if(err){if(msg){msg.textContent='⚠ '+err;msg.style.color='var(--neg)';}return;}
    c.at=Date.now();
    const next=USER_COLS.filter(x=>x.k!==c.k).concat([c]);
    applyUserCols(next);
    closeModal();
    /* 열 사전을 새로 그려 방금 만든 열을 보여 준다 */
    closeModal();openColDict();};
  setTimeout(()=>{const i=$('ucName');if(i){i.focus();i.select();}},40);
}
/* ---------- 설정 › 열 설정 (v81 — 예전 "열 사전") ----------
   디지털 · TV · OOH 를 탭으로 나눠 따로 설정한다.
   · 디지털 — 예상효율 입력 · 데이터 입력 표의 열 켜기/끄기(기존 열 설정 창) + 열 사전(전체 열과 계산식 · 직접 만든 열)
   · TV · OOH — 입력 표마다 열 표시 · 이름 · 직접 만든 열(텍스트 · 숫자). 캠페인 문서(doc.tblCols)에 담긴다 */
let COLSET_TAB='digital';
function openColDict(){openColSettings('digital');}
function openColSettings(tab){
  COLSET_TAB=tab||COLSET_TAB||'digital';
  const md=(typeof campMedia==='function')?campMedia():{digital:true};
  /* 디지털 탭의 열은 OTT(v141)도 함께 쓴다 */
  const tabs=[{k:'digital',l:md.ott?'디지털 · OTT':'디지털'},{k:'tv',l:'TV'},{k:'ooh',l:'OOH'}];
  const tOn=k=>k==='digital'?(md.digital||md.ott):md[k];
  const box=openModal('열 설정',
    `<div class="cstabs" role="tablist">${tabs.map(t=>`<button type="button" class="cstab" data-cst="${t.k}" role="tab">${t.l}${tOn(t.k)?'':'<i>이 캠페인에서 끔</i>'}</button>`).join('')}</div>
     <div id="csBody"></div>`,
    '<span id="csFoot"></span><div class="spacer"></div><button class="btn primary" data-close>닫기</button>',{w:980});
  const draw=()=>{
    box.querySelectorAll('[data-cst]').forEach(b=>{const on=b.dataset.cst===COLSET_TAB;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
    const bd=box.querySelector('#csBody'),ft=box.querySelector('#csFoot');
    if(COLSET_TAB==='digital')drawDigitalCols(bd,ft);
    else drawTblCols(bd,ft,COLSET_TAB);};
  box.querySelectorAll('[data-cst]').forEach(b=>b.onclick=()=>{COLSET_TAB=b.dataset.cst;draw();});
  draw();
}
/* 디지털 — 입력 표 열 설정 바로 가기 + 열 사전 */
function drawDigitalCols(bd,ft){
  const KIND={in:'입력',calc:'계산'};
  const agency=!(typeof isClient==='function'&&isClient());
  const rows=FIELDS.map(f=>({k:f.k,l:f.l,en:f.en,cat:f.cat,kind:f.kind,uc:f.__uc}))
    .concat([{k:'period',l:'기간',en:'period',cat:'기타',kind:'calc'},
             {k:'bid',l:'비드 타입',en:'bid type',cat:'기타',kind:'calc'}])
    /* 분류 순서대로 — '기타' 가 사용자 열 뒤에 한 번 더 나오지 않게 (v92) */
    .map((r,i)=>({r,i})).sort((a,b)=>((CAT_ORDER.indexOf(a.r.cat)+99)%99-(CAT_ORDER.indexOf(b.r.cat)+99)%99)||a.i-b.i).map(x=>x.r);
  const where=k=>{
    const w=[];
    const f=FLD[k];
    if(!f){w.push('서머리');}
    else{
      if(f.dashOk)w.push('대시보드');
      if(f.mixOk)w.push('미디어믹스');
      if(f.kind==='in'&&f.dashOk&&!/^e_/.test(k)
        &&!['date','start','end','startT','endT','budget','value','feeA','feeR','net'].includes(k))
        w.push('데이터 입력');}
    return w.join(' · ')||'–';};
  bd.innerHTML=(agency?`<div class="csjump">
      <button type="button" class="hubcard" id="csLine"><b>예상효율 입력 표</b><i>예상효율 입력 표에 보일 열을 켜고 끕니다 · 열 이름 바꾸기</i></button>
      <button type="button" class="hubcard" id="csSheet"><b>데이터 입력 표</b><i>데이터 입력 표에 보일 열을 켜고 끕니다 · 수식 열 만들기</i></button>
    </div>`:'')
    +`<div class="cssub"><b>열 사전</b><span class="hint">화면에 쓸 수 있는 모든 열입니다. <b>계산</b> 열은 아래 식으로 그때그때 만들어지므로 따로 입력하지 않습니다.
      단가·비율은 모두 <b>소진금액</b> 기준입니다.</span></div>
    <div class="fld" style="margin-bottom:10px">
      <input class="txt" id="cdQ" placeholder="이름 · 영문 · 계산식으로 검색" style="width:100%" autocomplete="off"></div>
    <div class="tbl-wrap" style="max-height:46vh">
      <table class="tbl lite" id="cdTbl"><thead><tr>
        <th style="min-width:140px">열 이름</th><th style="min-width:110px">영문</th>
        <th style="min-width:66px">구분</th><th style="min-width:74px">분류</th>
        <th style="min-width:230px">계산식 · 설명</th><th style="min-width:130px">쓰이는 곳</th>
        <th style="min-width:76px"></th>
      </tr></thead><tbody></tbody></table></div>`;
  ft.innerHTML='<button class="btn" id="cdAdd">＋ 열 추가</button>';
  {const ab=$('cdAdd');if(ab)ab.onclick=()=>openUserColEdit(null);}
  {const b1=$('csLine');if(b1)b1.onclick=()=>openLineColCfg();
   const b2=$('csSheet');if(b2)b2.onclick=()=>openColCfg();}
  const tb=bd.querySelector('#cdTbl tbody');
  const drawT=q=>{
    const s=(q||'').trim().toLowerCase();
    const hit=rows.filter(r=>!s||[r.l,r.en,r.k,r.cat,COL_FORMULA[r.k]||'',COL_NOTE[r.k]||'']
      .join(' ').toLowerCase().includes(s));
    tb.innerHTML=hit.map(r=>{
      const fx=COL_FORMULA[r.k];
      const nt=COL_NOTE[r.k];
      const desc=fx?`<b class="mono" style="font-weight:700">${esc(fx)}</b>`
        :(r.kind==='in'?'<span style="color:var(--ink2)">직접 입력하는 값</span>'
                       :'<span style="color:var(--muted)">–</span>');
      return `<tr><td style="text-align:left;font-weight:700">${esc(r.l)}</td>
        <td style="text-align:left;color:var(--ink2)">${esc(r.en)}</td>
        <td>${KIND[r.kind]||r.kind}</td><td>${esc(r.cat)}</td>
        <td style="text-align:left;white-space:normal">${desc}
          ${nt?`<div class="hint" style="margin-top:3px">${esc(nt)}</div>`:''}</td>
        <td style="text-align:left;color:var(--ink2)">${esc(where(r.k))}</td>
        <td style="white-space:nowrap">${r.uc&&r.uc!=='e'
          ? `<button class="btn sm" data-uce="${esc(r.k)}">수정</button>`
           +`<button class="btn sm danger" data-ucd="${esc(r.k)}" style="margin-left:4px">✕</button>`
          : (r.uc==='e'?'<span class="hint">자동</span>':'')}</td></tr>`;}).join('')
      ||'<tr><td colspan="7" class="hint" style="padding:16px">찾는 열이 없습니다</td></tr>';
    tb.querySelectorAll('[data-uce]').forEach(b2=>b2.onclick=()=>
      openUserColEdit(USER_COLS.find(x=>x.k===b2.dataset.uce)||null));
    tb.querySelectorAll('[data-ucd]').forEach(b2=>b2.onclick=()=>{
      const c2=USER_COLS.find(x=>x.k===b2.dataset.ucd);if(!c2)return;
      confirmModal(`'${c2.l}' 열을 지울까요?`,
        '이 열을 켜 둔 표에서 함께 사라집니다. 입력해 둔 숫자는 그대로 남아 있어, 다시 만들면 되살아납니다.',
        ()=>{applyUserCols(USER_COLS.filter(x=>x.k!==c2.k));closeModal();openColDict();},'지우기');});};
  drawT('');
  const q=$('cdQ');
  if(q){q.oninput=()=>drawT(q.value);}
}
/* TV · OOH — 입력 표마다 열 표시 · 이름 · 직접 만든 열 */
function drawTblCols(bd,ft,area){
  const agency=!(typeof isClient==='function'&&isClient());
  const keys=area==='tv'?[['mix','TV 채널별 계획 표','채널별 월 예산 · 노출 횟수 · 예상 GRP · Reach — TV › 예상효율 입력'],
      ['ch','TV 채널별 실적 표','채널별 집행 — TV › 데이터 입력'],['seg','TV 구분별 표','구분(품목)별 계획 · 실적 — TV › 데이터 입력'],['day','TV 일자별 실적 표','일자별 퍼포먼스 — TV › 데이터 입력'],['week','TV 주차별 실적 표','주차별 퍼포먼스 — TV › 데이터 입력'],['mon','TV 월별 실적 표','월별 퍼포먼스 — TV › 데이터 입력'],['wkch','TV 주차 × 채널 표','주차 × 채널 실적 — TV › 데이터 입력'],['wkrt','TV 주차별 시청률 표','주차별 시청률 — TV › 데이터 입력'],['wkseg','TV 구분 × 주차 표','구분(품목) × 주차 계획 · 실적 — TV › 데이터 입력'],['segch','TV 구분 × 채널 표','구분(품목) × 채널 실적 — TV › 데이터 입력'],['segcr','TV 구분 × 소재 표','구분(품목) × 소재 실적 — TV › 데이터 입력']]
      .concat(typeof TV_PLAN!=='undefined'&&TV_PLAN.length?[['plan','TV 프로그램별 계획 표 (이전 형식)','채널 · 프로그램별 계획 — TV › 예상효율 입력']]:[])
      .concat(typeof TV_SPOTS!=='undefined'&&TV_SPOTS.length?[['spot','TV 방송 실적 표 (이전 형식)','방송 실적(스팟) — TV › 데이터 입력']]:[])
    :[['ooh','OOH 예상효율 입력 표','지면별 계획 — OOH › 예상효율 입력 · OOH 서머리의 게재 지면 표도 이 설정을 따릅니다']];
  const md=(typeof campMedia==='function')?campMedia():{};
  const KIND=c=>c.extra?'직접 만든 열':c.type==='calc'?'자동 계산':c.type==='date'?'날짜':c.type==='num'||c.type==='pct'||c.type==='dec'?'숫자':'텍스트';
  const one=([key,ttl,sub])=>{
    const cfg=tblCfg(key),fx=TBL_FIXED[key]||[];
    const cols=tblColsAll(key);
    const info=c=>{const o=colInfo(c.k,c.l,area==='ooh'?'ooh':'tv');
      return (o.formula?`<b class="mono">${esc(o.formula)}</b> `:'')+`<span class="hint">${esc(o.desc||'')}</span>`;};
    return `<div class="cstbl" data-tk="${key}"><div class="cssub"><b>${ttl}</b><span class="hint">${sub}</span>
        ${agency?`<span class="spacer"></span><button type="button" class="btn sm" data-csreset="${key}" title="표시 · 이름을 기본으로 되돌립니다 (직접 만든 열은 남습니다)">기본으로</button>`:''}</div>
      <table class="tbl lite csgrid"><thead><tr><th style="width:56px">표시</th><th style="min-width:170px">열 이름</th>
        <th style="width:110px">기본 이름</th><th style="width:96px">구분</th><th>설명 · 계산식</th><th style="width:60px"></th></tr></thead><tbody>
      ${cols.map(c=>{const fixed=fx.includes(c.k),on=fixed||!cfg.hide.includes(c.k);
        return `<tr class="${on?'':'off'}"><td><label class="colcfg-lab" style="justify-content:center"><input type="checkbox" class="colcfg-chk" data-cson="${c.k}" ${on?'checked':''} ${fixed||!agency?'disabled':''}></label></td>
          <td><input class="txt" data-csl="${c.k}" value="${esc(c.l)}" ${agency?'':'disabled'} placeholder="${esc(c.base||c.l)}"></td>
          <td class="hint" style="text-align:left">${esc(c.base||c.l)}</td><td>${KIND(c)}${fixed?' <span class="mtag">필수</span>':''}</td>
          <td style="text-align:left;white-space:normal">${c.extra?'<span class="hint">이 캠페인에서 직접 만든 열입니다.</span>':info(c)}</td>
          <td>${c.extra&&agency?`<button class="btn sm danger" data-csdel="${c.k}" title="열 삭제">✕</button>`:''}</td></tr>`;}).join('')}
      </tbody></table>
      ${agency?`<div class="csadd"><input class="txt" data-csnn="${key}" placeholder="새 열 이름 (예: 타깃 · 편성 · 사이즈)">
        <select class="ctl" data-csnt="${key}"><option value="text">텍스트</option><option value="num">숫자</option></select>
        <button type="button" class="btn sm" data-csadd="${key}">＋ 열 추가</button></div>`:''}</div>`;};
  bd.innerHTML=(md[area]?'':`<div class="notice" style="margin-bottom:12px"><span>ⓘ</span><div>${L(`${area==='tv'?'TV':'OOH'} 영역이 이 캠페인에서 꺼져 있습니다 — 설정은 해 둘 수 있고, <b>설정 › 메뉴 설정</b>에서 켜면 바로 적용됩니다.`,
      `${area==='tv'?'TV':'OOH'} is turned off for this campaign — you can still set it up here; it applies as soon as you turn it on in <b>Settings › Menu settings</b>.`)}</div></div>`)
    +`<div class="hint" style="margin-bottom:10px">${L(`체크한 열만 입력 표에 나타납니다. 숨긴 열의 값은 지워지지 않아 다시 켜면 그대로 돌아옵니다.
      열 이름을 바꾸면 엑셀 불러오기에서도 그 이름의 머리글을 알아봅니다. <b>바꾸는 즉시 반영됩니다.</b>`,
      `Only checked columns appear in the input table. Values in hidden columns are kept and come back when you turn them on again.
      Renamed columns are also recognized as headers when importing Excel. <b>Changes apply immediately.</b>`)}</div>`
    +keys.map(one).join('');
  ft.innerHTML='';
  const done=key=>{try{renderTvTable(key);}catch(e){}tblChanged(key);
    try{if(key==='ooh'&&typeof renderOohDash==='function')renderOohDash();}catch(e){}};
  const redraw=()=>drawTblCols(bd,ft,area);
  bd.querySelectorAll('[data-cson]').forEach(cb=>cb.onchange=()=>{
    const key=cb.closest('[data-tk]').dataset.tk,cfg=tblCfg(key),k=cb.dataset.cson;
    cfg.hide=cfg.hide.filter(x=>x!==k);if(!cb.checked)cfg.hide.push(k);
    cb.closest('tr').classList.toggle('off',!cb.checked);done(key);});
  bd.querySelectorAll('[data-csl]').forEach(inp=>inp.onchange=()=>{
    const key=inp.closest('[data-tk]').dataset.tk,cfg=tblCfg(key),k=inp.dataset.csl;
    const ex=cfg.extra.find(x=>x.k===k);
    const v=inp.value.trim();
    if(ex){if(v)ex.l=v;delete cfg.label[k];}
    else{const base=(TV_TBL[key].base.find(x=>x.k===k)||{}).l;
      if(!v||v===base)delete cfg.label[k];else cfg.label[k]=v;}
    done(key);redraw();});
  bd.querySelectorAll('[data-csdel]').forEach(b=>b.onclick=()=>{
    const key=b.closest('[data-tk]').dataset.tk,cfg=tblCfg(key),k=b.dataset.csdel;
    const c=cfg.extra.find(x=>x.k===k);if(!c)return;
    confirmModal(`'${c.l}' 열을 지울까요?`,'이 열에 적어 둔 값도 함께 지워집니다.',()=>{
      cfg.extra=cfg.extra.filter(x=>x.k!==k);cfg.hide=cfg.hide.filter(x=>x!==k);delete cfg.label[k];
      TV_TBL[key].rows().forEach(r=>{delete r[k];});
      done(key);redraw();},'지우기');});
  bd.querySelectorAll('[data-csadd]').forEach(b=>b.onclick=()=>{
    const key=b.dataset.csadd,cfg=tblCfg(key);
    const ni=bd.querySelector(`[data-csnn="${key}"]`),nt=bd.querySelector(`[data-csnt="${key}"]`);
    const nm=(ni&&ni.value||'').trim();
    if(!nm){if(ni){ni.focus();ni.classList.add('bad');setTimeout(()=>ni.classList.remove('bad'),900);}return;}
    if(tblColsAll(key).some(c=>c.l===nm)){confirmModal('같은 이름의 열이 이미 있습니다.','다른 이름을 적어 주세요.',()=>{},'확인');return;}
    cfg.extra.push({k:'x_'+Math.random().toString(36).slice(2,8),l:nm,type:nt&&nt.value==='num'?'num':'text'});
    done(key);redraw();});
  bd.querySelectorAll('[data-csnn]').forEach(inp=>inp.onkeydown=e=>{if(e.key==='Enter'){const b=bd.querySelector(`[data-csadd="${inp.dataset.csnn}"]`);if(b)b.click();}});
  bd.querySelectorAll('[data-csreset]').forEach(b=>b.onclick=()=>{
    const key=b.dataset.csreset,cfg=tblCfg(key);cfg.hide=[];cfg.label={};done(key);redraw();});
}
/* 광고주·캠페인 관리는 **내 계정으로 로그인한 관리자**만.
   공유 링크(뷰어 코드)로 들어온 화면에서는 열 수 없다. */
function canManageAdv(){
  try{
    if(typeof CLOUD==='undefined'||!CLOUD)return true;
    if(CLOUD.shareView)return false;
    if(!CLOUD.on)return true;                       /* 데모 · 파일로 연 화면 */
    if(!CLOUD.user)return false;
    return CLOUD.appRole==='super'||CLOUD.appRole==='master';
  }catch(e){return true;}
}
function canManageCamp(){
  try{
    if(typeof CLOUD==='undefined'||!CLOUD)return true;
    if(CLOUD.shareView)return false;
    if(!CLOUD.on)return true;
    /* v117 — 캠페인 만들기 · 고치기 · 지우기는 마스터 이상 */
    return !!CLOUD.user&&(CLOUD.appRole==='super'||CLOUD.appRole==='master');
  }catch(e){return true;}
}
function openSettingsHub(){
  const agency=!(typeof isClient==='function'&&isClient());
  const okNeed=n=>!n||(n==='adv'?canManageAdv():n==='camp'?canManageCamp()
    :n==='edit'?(typeof canSaveView==='function'?canSaveView():true):true);
  const items=HUB_MAIN.filter(x=>agency&&okNeed(x.need));
  const box=openModal('설정',
    (items.length?`<div class="hubgrid${items.length%2===0&&items.length<=4?' two':''}">`+items.map(x=>
      `<button class="hubcard" type="button" data-hub="${x.id}">
         <b>${x.t}</b><i>${x.d}</i></button>`).join('')+`</div>`:'')
    +`<div class="hubsub">`+HUB_SUB.map(x=>
      `<button class="hubmini" type="button" data-hub="${x.id}">${x.t}</button>`).join('')+`</div>`,
    '<button class="btn" data-close>닫기</button>',{w:640});
  /* 하위 화면은 **설정 위에 겹쳐** 연다 — 닫으면 설정으로 돌아온다 */
  box.querySelectorAll('[data-hub]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.hub;
    if(id==='__adv'){if(typeof openAdvManage==='function')openAdvManage();return;}
    if(id==='__cols'){openColSettings();return;}
    if(id==='__media'){openMenuSettings();return;}
    const t=$(id);if(t&&t.onclick)t.onclick();});
}
(function initHub(){
  const go=()=>{const g=$('gearBtn');if(g)g.onclick=openSettingsHub;};
  document.readyState==='loading'?addEventListener('DOMContentLoaded',go):setTimeout(go,0);
})();

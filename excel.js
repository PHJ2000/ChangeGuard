// Minimal, uncompressed OOXML workbook. All user-entered strings are literal inline text.
function workbook(rows) {
  const xml = value => String(value).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'')
    .replace(/_x([\dA-Fa-f]{4})_/g,'_x005F_x$1_')
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const ns = 'http://schemas.openxmlformats.org/';
  const office = ns+'officeDocument/2006/relationships';
  const rels = (type,path) => '<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+office+'/'+type+'" Target="'+path+'"/></Relationships>';
  const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const sheet = ns+'spreadsheetml/2006/main';
  const data=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map(v=>typeof v==='number'?
    '<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>').join('')+'</row>').join('');
  const files = {
    '[Content_Types].xml':'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+mime+'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+mime+'worksheet+xml"/></Types>',
    '_rels/.rels':rels('officeDocument','xl/workbook.xml'),
    'xl/workbook.xml':'<workbook xmlns="'+sheet+'" xmlns:r="'+office+'"><sheets><sheet name="ChangeGuard" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':rels('worksheet','worksheets/sheet1.xml'),
    'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+sheet+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="20" width="26" customWidth="1"/></cols><sheetData>'+data+'</sheetData></worksheet>'
  };
  const encode=s=>new TextEncoder().encode(s);
  const u16=n=>[n&255,n>>>8&255], u32=n=>[...u16(n),...u16(n>>>16)];
  const parts=[],directory=[];
  let offset=0;
  for (const [name,content] of Object.entries(files)) {
    const bytes=encode(content), path=encode(name);
    let crc=-1;
    for(const byte of bytes) {
      crc^=byte;
      for(let j=0;j<8;j++) crc=(crc>>>1)^((crc&1)?0xedb88320:0);
    }
    const header=[...u16(20),0,0,0,0,0,0,33,0,...u32(~crc),...u32(bytes.length),
      ...u32(bytes.length),...u16(path.length),0,0];
    const local=new Uint8Array([80,75,3,4,...header,...path]);
    parts.push(local,bytes);
    directory.push(80,75,1,2,20,0,...header,...Array(10).fill(0),...u32(offset),...path);
    offset+=local.length+bytes.length;
  }
  const count=u16(Object.keys(files).length);
  return new Blob([...parts,new Uint8Array(directory),new Uint8Array([80,75,5,6,0,0,0,0,
    ...count,...count,...u32(directory.length),...u32(offset),0,0])],{type:mime+'sheet'});
}

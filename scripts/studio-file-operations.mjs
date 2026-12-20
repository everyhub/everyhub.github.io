import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PDFDocument, rgb } from '../src/utility-vendor/pdf-lib-1.17.1.mjs';

async function openFile(page, canvas, filename, mimeType, bytes, shortcut = 'Control+o') {
  await canvas.scrollIntoViewIfNeeded();
  await canvas.focus();
  const chooser = page.waitForEvent('filechooser', { timeout: 15000 });
  await page.keyboard.press(shortcut);
  await (await chooser).setFiles({ name: filename, mimeType, buffer: Buffer.from(bytes) });
  // The canvas file picker consumes bytes asynchronously on the next UI frames.
  await page.waitForTimeout(1600);
}

async function download(page, canvas, shortcut = 'Control+s', alternative) {
  await canvas.focus();
  const pending = page.waitForEvent('download', { timeout: 30000 });
  const settlement = pending.then(value => ({ value }), error => ({ error }));
  await page.keyboard.press(shortcut);
  let result = alternative ? await Promise.race([settlement, new Promise(ok => setTimeout(() => ok(null), 2500))]) : await settlement;
  if (!result) { await page.keyboard.press(alternative); result = await settlement; }
  if (result.error) throw result.error;
  return { name: result.value.suggestedFilename(), bytes: await readFile(await result.value.path()) };
}

function psdInfo(bytes) {
  assert.equal(bytes.subarray(0,4).toString(), '8BPS', 'PhotoCraft native PSD signature');
  assert.equal(bytes.readUInt16BE(4), 1, 'PSD version');
  let offset = 26;
  for (let section = 0; section < 2; section++) offset += 4 + bytes.readUInt32BE(offset);
  const layerMaskLength = bytes.readUInt32BE(offset);
  offset += 4;
  let layers = 0;
  if (layerMaskLength > 0 && bytes.readUInt32BE(offset) > 0) layers = Math.abs(bytes.readInt16BE(offset + 4));
  return { width: bytes.readUInt32BE(18), height: bytes.readUInt32BE(14), layers };
}

async function imageFixture(page, type, width = 80, height = 60) {
  const encoded = await page.evaluate(({ type, width, height }) => {
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const g = canvas.getContext('2d');
    g.fillStyle = '#0d7790'; g.fillRect(0, 0, width, height);
    g.fillStyle = '#ed9440'; g.fillRect(15, 10, 20, 25);
    return canvas.toDataURL(type).split(',')[1];
  }, { type, width, height });
  return Buffer.from(encoded, 'base64');
}

async function photo(page, canvas, stress) {
  const width = stress ? 2048 : 80, height = stress ? 1536 : 60;
  // The home screen's Open button is at (130,130) in the 1440px audit viewport.
  // Register the native chooser before clicking; a generic focus click at that
  // position could otherwise open an unobserved picker before the shortcut.
  const initialBytes = await imageFixture(page, 'image/png', width, height);
  const initialChooser = page.waitForEvent('filechooser', { timeout:15000 });
  await canvas.click({position:{x:120,y:136}});
  await (await initialChooser).setFiles({name:'한글-사진.png', mimeType:'image/png', buffer:initialBytes});
  await page.waitForTimeout(1600);
  console.log('PhotoCraft initial home Open picker completed');
  await page.keyboard.press('Control+j');
  await page.waitForTimeout(300);
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+Shift+z');
  const edited = await download(page, canvas, 'Control+s', 'Control+Shift+s');
  assert.match(edited.name, /한글.*\.psd$/i);
  const info = psdInfo(edited.bytes);
  assert.deepEqual([info.width, info.height], [width, height]);
  assert.ok(info.layers >= 2, 'PhotoCraft duplicate layer absent from PSD');
  await openFile(page, canvas, '한글-JPEG.jpg', 'image/jpeg', await imageFixture(page, 'image/jpeg'));
  const fromJpeg = await download(page, canvas, 'Control+s', 'Control+Shift+s');
  assert.deepEqual([psdInfo(fromJpeg.bytes).width, psdInfo(fromJpeg.bytes).height], [80, 60]);
  await openFile(page, canvas, '한글-PSD-재열기.psd', 'application/octet-stream', edited.bytes);
  const reopened = await download(page, canvas, 'Control+s', 'Control+Shift+s');
  assert.deepEqual(psdInfo(reopened.bytes), info);
  return { opened: ['PNG','JPEG','PSD'], dimensions: [width, height], layers: info.layers, bytes: edited.bytes.length, koreanFilename: true };
}

async function pdf(page, canvas) {
  const document = await PDFDocument.create();
  for (let n = 0; n < 2; n++) document.addPage([180,120]).drawRectangle({ x:25, y:25, width:60, height:40, color:rgb(.1,.4,.6) });
  await openFile(page, canvas, '한글-PDF-검사.pdf', 'application/pdf', await document.save());
  await page.keyboard.press('Control+k');
  await page.waitForTimeout(450);
  const box = await canvas.boundingBox();
  await canvas.click({ position: { x:Math.round(box.width * .503), y:Math.round(box.height * .253) } });
  await page.keyboard.insertText('Rotate pages clockwise');
  await page.waitForTimeout(500);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  const output = await download(page, canvas);
  const rotated = await PDFDocument.load(output.bytes);
  assert.match(output.name, /한글.*\.pdf$/i);
  assert.equal(rotated.getPageCount(), 2, 'PdfCraft lost an imported page');
  assert.deepEqual(rotated.getPages().map(p => p.getRotation().angle), [90, 0]);
  await page.keyboard.press('Control+z');
  const undone = await PDFDocument.load((await download(page, canvas)).bytes);
  assert.deepEqual(undone.getPages().map(p => p.getRotation().angle), [0,0]);
  await page.keyboard.press('Control+Shift+z');
  const redone = await download(page, canvas);
  assert.deepEqual((await PDFDocument.load(redone.bytes)).getPages().map(p => p.getRotation().angle), [90,0]);
  await openFile(page, canvas, '한글-PDF-재열기.pdf', 'application/pdf', redone.bytes);
  const reopened = await PDFDocument.load((await download(page, canvas)).bytes);
  assert.equal(reopened.getPageCount(), 2);
  assert.deepEqual(reopened.getPages().map(p => p.getRotation().angle), [90,0]);
  return { pages: 2, rotation: 90, undoRedo: true, reopened: true, bytes: redone.bytes.length };
}

async function vector(child, canvas) {
  // The canvas and command catalog can appear before the live document receiver is attached.
  // Only retry the known startup error; unexpected command failures still fail immediately.
  const deadline = Date.now() + 30000;
  for (;;) {
    try {
      await child.evaluate(() => vectorcraft.execute('file.new', { name:'한글 문서', width:160, height:120 }));
      break;
    } catch (error) {
      if (!/VectorCraft is not running yet/i.test(String(error)) || Date.now() >= deadline) throw error;
      await child.waitForTimeout(250);
    }
  }
  const edit = await child.evaluate(async () => {
    const api = window.vectorcraft;
    const rectangle = await api.execute('shape.rectangle',{ x:20, y:20, width:80, height:45 });
    const before = await api.docInspect({ ids:[rectangle.id], depth:2 });
    const undo = await api.execute('edit.undo',{});
    let removed = false;
    try { await api.docInspect({ ids:[rectangle.id], depth:2 }); } catch (error) { removed = /no such object id/i.test(error.message); }
    const redo = await api.execute('edit.redo',{});
    const after = await api.docInspect({ ids:[rectangle.id], depth:2 });
    await api.captureDownloads(true);
    const saving = await api.execute('file.saveCopy',{ path:'한글-벡터.svg', format:'svg' });
    return { dialog: Boolean(saving.dialog), before:before.nodes[0]?.kind, title:after.title, after:after.nodes[0]?.kind, removed, undo:undo.undone, redo:redo.redone };
  });
  const { dialog, ...document } = edit;
  assert.deepEqual(document, { before:'Rectangle', title:'한글 문서', after:'Rectangle', removed:true, undo:'Rectangle', redo:'Rectangle' });
  if (dialog) {
    const box = await canvas.boundingBox();
    await canvas.click({ position:{ x:Math.round(box.width * .697), y:Math.round(box.height * .885) } });
  }
  await child.waitForFunction(async () => (await vectorcraft.files()).some(f => f.path.endsWith('.svg')), null, { timeout:30000 });
  const exported = await child.evaluate(async () => {
    const api = window.vectorcraft;
    const file = (await api.files()).find(f => f.path.endsWith('.svg'));
    const bytes = await api.readFile(file.path);
    const text = new TextDecoder().decode(bytes);
    await api.openFile('한글-벡터-재열기.svg', bytes);
    return { text, bytes:bytes.length, path:file.path };
  });
  assert.match(exported.text, /<svg\b/i);
  assert.match(exported.text, /<(?:rect|path)\b/i);
  await child.waitForFunction(async () => {
    const doc = await vectorcraft.docInspect({ depth:2 });
    return doc.title?.includes('한글') && doc.objects > 1;
  }, null, { timeout:15000 });
  return { rectangle:true, undoRedo:true, svgBytes:exported.bytes, reopened:true };
}

async function light(page, child, canvas, temp) {
  // The upstream welcome dialog supports Escape. Avoid pixel coordinates that depend on fonts,
  // renderer and DPI; the real file chooser remains mandatory below.
  await canvas.focus();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  await openFile(page, canvas, '한글-RAW-보정.jpg', 'image/jpeg', await imageFixture(page, 'image/jpeg'), 'Control+Shift+i');
  const original = await child.evaluate(async () => JSON.parse(await lightcraft.command('photo.inspect','{}')));
  assert.equal(original.file_name, '한글-RAW-보정.jpg');
  assert.deepEqual([original.width, original.height], [80,60]);
  const levels = await child.evaluate(async () => {
    const command = async (id, params={}) => JSON.parse(await lightcraft.command(id,JSON.stringify(params)));
    const exposure = async () => (await command('photo.inspect')).develop.light.exposure;
    const initial = await exposure();
    await command('develop.set',{ values:{ 'light.exposure':.7 } });
    const changed = await exposure();
    await command('edit.undo'); const undone = await exposure();
    await command('edit.redo'); const redone = await exposure();
    return { initial, changed, undone, redone, path:(await command('library.info')).path };
  });
  assert.ok(Math.abs(levels.changed - .7) < .001);
  assert.equal(levels.undone, levels.initial);
  assert.equal(levels.redone, levels.changed);
  assert.match(levels.path, /^browser:memory\//);
  const pending = page.waitForEvent('download',{ timeout:30000 });
  await child.evaluate(() => lightcraft.command('app.export',JSON.stringify({path:'/한글-보정.jpg',format:'jpeg',longEdge:0,quality:90})));
  const file = await pending, bytes = await readFile(await file.path());
  assert.match(file.suggestedFilename(), /한글.*\.jpg$/);
  assert.deepEqual([...bytes.subarray(0,3)],[255,216,255]);
  const output = join(temp,'light-export.jpg'); await writeFile(output,bytes);
  const image = JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',output],{encoding:'utf8'})).streams[0];
  assert.deepEqual([image.width,image.height],[80,60]);
  console.log('LightCraft edited JPEG export validated; reopening through Import Photos toolbar');
  // Pinned LightCraft topbar.rs dispatches file.addPhotos from its Import Photos (+)
  // button. After export, use a fresh native pointer gesture instead of relying
  // on the previous keyboard focus. The patched web bar has right margin 12,
  // icon center offset 18 and 40px spacing; Help, Export then Import.
  await page.bringToFront();
  await canvas.scrollIntoViewIfNeeded();
  const toolbar = await canvas.boundingBox();
  assert.ok(toolbar && toolbar.width >= 400, 'LightCraft import toolbar unavailable');
  const chooser = page.waitForEvent('filechooser', { timeout: 15000 });
  await canvas.click({ position: { x: Math.round(toolbar.width - 110), y: 20 } });
  await (await chooser).setFiles({ name:'한글-보정-재열기.jpg', mimeType:'image/jpeg', buffer:bytes });
  await page.waitForTimeout(1600);
  const reopened = await child.evaluate(async () => JSON.parse(await lightcraft.command('photo.inspect','{}')));
  assert.equal(reopened.file_name,'한글-보정-재열기.jpg');
  assert.deepEqual([reopened.width,reopened.height],[80,60]);
  return { exposure:levels.redone, undoRedo:true, bytes:bytes.length, reopened:true };
}

async function design(page, canvas, temp) {
  await canvas.focus(); await page.keyboard.press('Control+n'); await page.waitForTimeout(1500);
  // Upstream New Document accepts Enter as Create. The hosted failure screenshot showed
  // the dialog still open after the old fixed-coordinate click.
  await page.keyboard.press('Enter'); await page.waitForTimeout(1200);
  await canvas.click({ position:{x:22,y:338} });
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x+180,box.y+255); await page.mouse.down();
  await page.mouse.move(box.x+345,box.y+390,{steps:10}); await page.mouse.up();
  await page.waitForTimeout(300);
  await page.keyboard.press('Control+z'); await page.keyboard.press('Control+Shift+z');
  const obtain = async () => {
    const file = await download(page,canvas);
    assert.match(file.name,/\.designcraft$/i);
    const path = join(temp,'design-check.designcraft'); await writeFile(path,file.bytes);
    const binary = execFileSync(process.platform==='win32'?'tar':'unzip',
      process.platform==='win32'?['-xOf',path,'document.json']:['-p',path,'document.json']);
    const document = JSON.parse(binary.toString('utf8'));
    assert.equal(document.spreads[0].pages.length,1);
    assert.ok(document.spreads.flatMap(spread=>spread.items).some(item=>item.shape==='rectangle'));
    return { ...file, document };
  };
  const output = await obtain();
  // Reopen a genuine project with a Unicode document title and filename.
  const source = join(temp,'design-check.designcraft');
  const unicode = join(temp,'design-unicode.designcraft');
  execFileSync(process.platform==='win32'?'python':'python3',['-c',
    'import json, sys, zipfile\nwith zipfile.ZipFile(sys.argv[1]) as src, zipfile.ZipFile(sys.argv[2], "w") as dst:\n for entry in src.infolist():\n  data = src.read(entry.filename)\n  if entry.filename == "document.json":\n   document = json.loads(data); document["title"] = "한글 디자인 테스트"; data = json.dumps(document, ensure_ascii=False).encode("utf-8")\n  dst.writestr(entry, data)',source,unicode]);
  await openFile(page,canvas,'한글-디자인-재열기.designcraft','application/octet-stream',await readFile(unicode));
  const reopened = await obtain();
  // Pinned upstream file.openBytes deliberately derives the document title from the
  // uploaded filename, not the serialized title (open_bytes_titles_a_native_document_without_its_extension).
  assert.equal(reopened.document.title,'한글-디자인-재열기');
  assert.equal(reopened.name,'한글-디자인-재열기.designcraft');
  assert.equal(reopened.document.spreads.flatMap(spread=>spread.items).length, output.document.spreads.flatMap(spread=>spread.items).length);
  return { pages:1, rectangle:true, bytes:output.bytes.length, reopened:true, title:reopened.document.title };
}

export async function verifyStudioFileOperations({app,page,child,temp,stress=false}) {
  const canvas = child.locator('canvas').first();
  await page.bringToFront();
  // egui can replace its canvas during initialization; retry only a detached-node scroll.
  for (let attempt = 0; ; attempt++) {
    await canvas.waitFor({ state:'visible', timeout:30000 });
    try { await canvas.scrollIntoViewIfNeeded({ timeout:30000 }); break; }
    catch (error) {
      if (attempt >= 2 || !String(error.message).includes('Element is not attached to the DOM')) throw error;
      await page.waitForTimeout(400);
    }
  }
  await page.waitForTimeout(1200);
  // User-like focus, required by the sandbox's native file chooser.
  if (app.id === 'pdfcraft') await canvas.click({position:{x:130,y:130}});
  let result;
  switch (app.id) {
    case 'photocraft': result=await photo(page,canvas,stress); break;
    case 'pdfcraft': result=await pdf(page,canvas); break;
    case 'vectorcraft': result=await vector(child,canvas); break;
    case 'lightcraft': result=await light(page,child,canvas,temp); break;
    case 'designcraft': result=await design(page,canvas,temp); break;
    default: return;
  }
  console.log('Studio actual file/edit/undo/redo/reopen PASS: ' + JSON.stringify({editor:app.id,...result}));
}

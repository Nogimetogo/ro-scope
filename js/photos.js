// 写真フォルダを選んでもらい、色を調べて RO-SCOPE に渡す。
// 調べた結果はこのブラウザの中（IndexedDB）に控え、次に同じフォルダを選んだときは調べ直さない。
(() => {
  'use strict';
  const panel = document.querySelector('#ro-scope');
  if (!panel || !window.RoScope || !window.RoScopeAnalyzer) return;
  const status = panel.querySelector('.ro-scope__status');
  const folderInput = document.querySelector('#folder-input'), filesInput = document.querySelector('#files-input');
  const folderButton = document.querySelector('#choose-folder'), filesButton = document.querySelector('#choose-files');
  const IMAGE = /\.(jpe?g|png|webp|avif|gif|bmp|hei[cf])$/i;
  const PARALLEL = 3, VERSION = 1;

  // ---- 控え ----
  let opening = null;
  const database = () => opening ??= new Promise((resolve) => {
    try {
      const request = indexedDB.open('ro-scope', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('photos');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch (error) { resolve(null); }   // 控えが使えないブラウザでは毎回調べる
  });
  async function store(mode, action) {
    const db = await database();
    if (!db) return undefined;
    return new Promise((resolve) => {
      try {
        const request = action(db.transaction('photos', mode).objectStore('photos'));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(undefined);
      } catch (error) { resolve(undefined); }
    });
  }

  // ---- 読み込み ----
  let run = 0, shown = [];
  async function use(files) {
    const images = [...files].filter((file) => IMAGE.test(file.name) && !file.name.startsWith('.'));
    if (!images.length) { status.textContent = '写真が見つかりませんでした。JPEG・PNG・WebPの写真が入ったフォルダを選んでください。'; return; }
    const current = ++run, found = new Array(images.length);
    const failed = [];
    let next = 0, done = 0;
    status.textContent = `写真の色を調べています… 0 / ${images.length}`;
    const worker = async () => {
      while (next < images.length && current === run) {
        const index = next++, file = images[index];
        const key = [VERSION, file.webkitRelativePath || file.name, file.size, file.lastModified].join('|');
        try {
          let result = await store('readonly', (s) => s.get(key));
          if (!result) {
            result = await window.RoScopeAnalyzer.analyze(file);
            store('readwrite', (s) => s.put(result, key));
          }
          found[index] = { name: file.name, file, colors: result.colors, complexity: result.complexity, thumb: URL.createObjectURL(result.thumb) };
        } catch (error) { failed.push(file.name); }
        done++;
        if (current === run) status.textContent = `写真の色を調べています… ${done} / ${images.length}`;
        await new Promise((resolve) => setTimeout(resolve));   // 画面の操作を止めない
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    const photos = found.filter(Boolean);
    if (current !== run) { photos.forEach((p) => URL.revokeObjectURL(p.thumb)); return; }
    const skipped = failed.length ? `開けなかった写真が${failed.length}枚あります（${failed.slice(0, 3).join('、')}${failed.length > 3 ? ' など' : ''}）。HEICなどブラウザが対応していない形式は、JPEGに変換してください。` : '';
    if (!photos.length) { status.textContent = skipped; return; }
    status.textContent = `${photos.length}枚の写真から探しています。${skipped}`;
    folderButton.textContent = '別のフォルダを選ぶ';
    const old = shown;
    shown = photos;
    window.RoScope.setPhotos(photos);
    old.forEach((p) => URL.revokeObjectURL(p.thumb));
  }
  for (const [button, input] of [[folderButton, folderInput], [filesButton, filesInput]]) {
    button.addEventListener('click', () => input.click());
    input.addEventListener('change', () => { const files = [...input.files]; input.value = ''; if (files.length) use(files); });
  }
  // フォルダを選べないブラウザ（一部のスマホなど）では、写真を選ぶボタンだけにする
  if (!('webkitdirectory' in folderInput)) folderButton.hidden = true;

  // ---- 大きく見る ----
  const viewer = document.querySelector('#viewer'), image = viewer.querySelector('img'), caption = viewer.querySelector('p');
  let url = null;
  window.RoScopeViewer = {
    open(photo) {
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(photo.file);
      image.src = url; image.alt = photo.name; caption.textContent = photo.name;
      viewer.showModal();
    }
  };
  viewer.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => { image.removeAttribute('src'); if (url) URL.revokeObjectURL(url); url = null; });
})();

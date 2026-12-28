/** GitHub-backed photo manager, adapted for leemgs/weekend-farm. */
(() => {
  'use strict';

  const REPO = { owner: 'leemgs', name: 'weekend-farm', branch: 'main' };
  const BASE = 'docs/photos';
  const MANIFEST = `${BASE}/manifest.json`;
  const TOKEN_KEY = 'weekend_farm_github_token';
  const CATEGORIES = ['아지트', '텃밭', '바베큐', '농기구'];
  const ALLOWED = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif'];
  let token = '';
  try { token = sessionStorage.getItem(TOKEN_KEY) || ''; } catch (error) { token = ''; }

  const $ = (id) => document.getElementById(id);
  const repoPath = (path = '') => `/repos/${REPO.owner}/${REPO.name}${path ? `/${path}` : ''}`;
  const status = (message, error = false) => {
    $('adminStatus').textContent = message;
    $('adminStatus').classList.toggle('error', error);
  };

  async function github(path, options = {}) {
    let response;
    try {
      response = await fetch(`https://api.github.com${path}`, {
        method: options.method || 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28'
        },
        body: options.body ? JSON.stringify(options.body) : undefined
      });
    } catch {
      throw new Error('GitHub API에 연결할 수 없습니다. 네트워크 상태를 확인해 주세요.');
    }
    if (!response.ok) {
      const detail = await response.json().catch(() => ({}));
      throw new Error(`GitHub API ${response.status}: ${detail.message || response.statusText}`);
    }
    return response.status === 204 ? null : response.json();
  }

  function bytesToBase64(bytes) {
    let binary = '';
    for (let index = 0; index < bytes.length; index += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
    }
    return btoa(binary);
  }

  function textToBase64(value) {
    return bytesToBase64(new TextEncoder().encode(value));
  }

  async function commitChanges(baseSha, changes, message, onPhotoStored) {
    const baseCommit = await github(repoPath(`git/commits/${baseSha}`));
    const treeEntries = [];

    for (const change of changes) {
      if (change.remove) {
        treeEntries.push({ path: change.path, mode: '100644', type: 'blob', sha: null });
      } else if (change.blobSha) {
        treeEntries.push({ path: change.path, mode: '100644', type: 'blob', sha: change.blobSha });
      } else {
        const blob = await github(repoPath('git/blobs'), {
          method: 'POST',
          body: { content: change.base64, encoding: 'base64' }
        });
        treeEntries.push({ path: change.path, mode: '100644', type: 'blob', sha: blob.sha });
        if (change.isPhoto && onPhotoStored) onPhotoStored(change);
      }
    }

    const tree = await github(repoPath('git/trees'), {
      method: 'POST', body: { base_tree: baseCommit.tree.sha, tree: treeEntries }
    });
    const commit = await github(repoPath('git/commits'), {
      method: 'POST', body: { message, tree: tree.sha, parents: [baseSha] }
    });
    await github(repoPath(`git/refs/heads/${REPO.branch}`), {
      method: 'PATCH', body: { sha: commit.sha, force: false }
    });
  }

  async function getManifest(baseSha) {
    try {
      const file = await github(repoPath(`contents/${MANIFEST}?ref=${baseSha}`));
      const binary = atob(file.content.replace(/\s/g, ''));
      const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (error) {
      if (error.message.includes('404')) return { photos: [] };
      throw error;
    }
  }

  function safeName(name) {
    const extension = name.split('.').pop().toLowerCase();
    if (!ALLOWED.includes(extension)) throw new Error('JPG, PNG, GIF, WEBP 또는 AVIF 이미지만 업로드할 수 있습니다.');
    const stem = name.slice(0, -(extension.length + 1))
      .normalize('NFC').replace(/[^\p{L}\p{N}_.-]+/gu, '-').replace(/^-+|-+$/g, '');
    return `${stem || 'photo'}.${extension}`;
  }

  function validYear(year) {
    const number = Number(year);
    return Number.isInteger(number) && number >= 1900 && number <= new Date().getFullYear() + 2;
  }

  function yearFromFilename(name) {
    const timestamp = name.match(/^((?:19|20)\d{2})\d{4}(?:[-_]?\d{6})?/);
    if (timestamp && validYear(timestamp[1])) return Number(timestamp[1]);
    const separated = name.match(/(?:^|\D)((?:19|20)\d{2})(?=\D|$)/);
    return separated && validYear(separated[1]) ? Number(separated[1]) : null;
  }

  function exifAscii(view, offset, length) {
    let value = '';
    for (let index = 0; index < length; index += 1) {
      const character = view.getUint8(offset + index);
      if (!character) break;
      value += String.fromCharCode(character);
    }
    return value;
  }

  function exifYearFromJpeg(buffer) {
    const view = new DataView(buffer);
    if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return null;
    let marker = 2;
    while (marker + 4 < view.byteLength) {
      if (view.getUint8(marker) !== 0xff) break;
      const type = view.getUint8(marker + 1);
      const size = view.getUint16(marker + 2);
      if (type === 0xe1 && marker + 10 < view.byteLength && exifAscii(view, marker + 4, 6) === 'Exif') {
        const tiff = marker + 10;
        const little = view.getUint16(tiff) === 0x4949;
        const uint16 = (offset) => view.getUint16(offset, little);
        const uint32 = (offset) => view.getUint32(offset, little);
        if (uint16(tiff + 2) !== 42) return null;

        function readIfd(relativeOffset, wantedTags) {
          const offset = tiff + relativeOffset;
          if (offset + 2 > view.byteLength) return {};
          const result = {};
          const count = uint16(offset);
          for (let index = 0; index < count; index += 1) {
            const entry = offset + 2 + index * 12;
            if (entry + 12 > view.byteLength) break;
            const tag = uint16(entry);
            if (!wantedTags.includes(tag)) continue;
            const length = uint32(entry + 4);
            const valueOffset = length <= 4 ? entry + 8 : tiff + uint32(entry + 8);
            if (valueOffset + length <= view.byteLength) result[tag] = exifAscii(view, valueOffset, length);
          }
          return result;
        }

        const ifd0Offset = uint32(tiff + 4);
        const ifd0 = tiff + ifd0Offset;
        if (ifd0 + 2 > view.byteLength) return null;
        let exifOffset = null;
        const count = uint16(ifd0);
        for (let index = 0; index < count; index += 1) {
          const entry = ifd0 + 2 + index * 12;
          if (entry + 12 > view.byteLength) break;
          if (uint16(entry) === 0x8769) exifOffset = uint32(entry + 8);
        }
        const dates = { ...readIfd(ifd0Offset, [0x0132]), ...(exifOffset ? readIfd(exifOffset, [0x9003, 0x9004]) : {}) };
        const date = dates[0x9003] || dates[0x9004] || dates[0x0132];
        const match = date?.match(/^((?:19|20)\d{2}):\d{2}:\d{2}/);
        return match && validYear(match[1]) ? Number(match[1]) : null;
      }
      if (size < 2) break;
      marker += size + 2;
    }
    return null;
  }

  async function detectPhotoYear(file) {
    if (/jpe?g$/i.test(file.name)) {
      try {
        const exifYear = exifYearFromJpeg(await file.arrayBuffer());
        if (exifYear) return { year: exifYear, source: 'EXIF 촬영일' };
      } catch { /* 손상되었거나 EXIF가 없는 사진은 다음 기준을 사용한다. */ }
    }
    const filenameYear = yearFromFilename(file.name);
    if (filenameYear) return { year: filenameYear, source: '파일명' };
    const modifiedYear = new Date(file.lastModified || Date.now()).getFullYear();
    return { year: modifiedYear, source: '파일 수정일' };
  }

  async function listDirectory(path) {
    try {
      return await github(repoPath(`contents/${encodeURI(path)}?ref=${REPO.branch}`));
    } catch (error) {
      if (error.message.includes('404')) return [];
      throw error;
    }
  }

  async function refreshAdminList() {
    const category = $('adminCategory').value;
    const selectedYear = $('adminYear').value;
    const list = $('repoPhotoList');
    list.innerHTML = '<li class="repo-list-loading">기존 사진을 불러오는 중…</li>';
    try {
      let images = [];
      if (selectedYear === 'auto') {
        const categoryEntries = await listDirectory(`${BASE}/${category}`);
        const years = categoryEntries
          .filter((entry) => entry.type === 'dir' && validYear(entry.name))
          .map((entry) => entry.name);
        const directories = await Promise.all(years.map(async (year) => ({
          year,
          entries: await listDirectory(`${BASE}/${category}/${year}`)
        })));
        images = directories.flatMap(({ year, entries }) => entries
          .filter((entry) => entry.type === 'file' && ALLOWED.includes(entry.name.split('.').pop().toLowerCase()))
          .map((entry) => ({ ...entry, year })));
      } else {
        const entries = await listDirectory(`${BASE}/${category}/${selectedYear}`);
        images = entries
          .filter((entry) => entry.type === 'file' && ALLOWED.includes(entry.name.split('.').pop().toLowerCase()))
          .map((entry) => ({ ...entry, year: selectedYear }));
      }
      images.sort((a, b) => Number(b.year) - Number(a.year) || a.name.localeCompare(b.name));
      list.replaceChildren();
      images.forEach((image) => {
      const item = document.createElement('li');
      item.innerHTML = `<img alt=""><span></span><div></div>`;
      item.querySelector('img').src = image.download_url;
      item.querySelector('span').textContent = `${image.year} · ${image.name}`;
      const actions = item.querySelector('div');
      const replace = document.createElement('button');
      replace.textContent = '사진·파일명 수정';
      replace.onclick = () => replacePhoto(category, image.year, image);
      const rename = document.createElement('button');
      rename.textContent = '이름 변경';
      rename.onclick = () => renamePhoto(category, image.year, image);
      const remove = document.createElement('button');
      remove.textContent = '삭제';
      remove.className = 'danger';
      remove.onclick = () => deletePhoto(category, image.year, image);
      actions.append(replace, rename, remove);
      list.append(item);
      });
      status(`${selectedYear === 'auto' ? '전체 연도' : `${selectedYear}년`} ${category}: ${images.length}장 · 아래에서 수정하거나 삭제할 수 있습니다.`);
    } catch (error) {
      list.replaceChildren();
      status(error.message, true);
    }
  }

  async function updateManifest(mutator, extraChanges, message, onPhotoStored) {
    // Read the manifest from the same immutable commit used to create the new tree.
    // A concurrent branch update must fail the non-force ref update, not lose photos.
    const ref = await github(repoPath(`git/ref/heads/${REPO.branch}`));
    const baseSha = ref.object.sha;
    const manifest = await getManifest(baseSha);
    mutator(manifest.photos);
    const manifestChange = { path: MANIFEST, base64: textToBase64(`${JSON.stringify(manifest, null, 2)}\n`) };
    await commitChanges(baseSha, [...extraChanges, manifestChange], message, onPhotoStored);
  }

  async function uploadPhotos() {
    const files = [...$('repoUpload').files];
    if (!files.length) return status('업로드할 사진을 선택해 주세요.', true);
    const category = $('adminCategory').value;
    const selectedYear = $('adminYear').value;
    const english = window.FarmI18n?.language === 'en';
    const showUploadProgress = (message, error = false) => {
      status(message, error);
      $('uploadProgressText').textContent = message;
      $('uploadProgressText').classList.toggle('error', error);
    };
    $('uploadRepoBtn').disabled = true;
    $('uploadProgress').hidden = false;
    $('uploadProgress').max = files.length;
    $('uploadProgress').value = 0;
    showUploadProgress(english ? `Preparing ${files.length} photos for GitHub…` : `${files.length}장의 사진을 GitHub에 저장할 준비 중…`);
    try {
      const records = [];
      const changes = [];
      const existingByYear = new Map();
      const queuedPaths = new Set();
      const skipped = [];
      let overwriteCount = 0;
      for (const file of files) {
        const detection = selectedYear === 'auto'
          ? await detectPhotoYear(file)
          : { year: Number(selectedYear), source: '직접 선택' };
        const year = detection.year;
        if (!existingByYear.has(year)) {
          const current = await listDirectory(`${BASE}/${category}/${year}`);
          const existing = new Set(current.map((entry) => entry.name));
          existingByYear.set(year, existing);
        }
        const name = safeName(file.name);
        const path = `${BASE}/${category}/${year}/${name}`;
        const alreadyUploaded = existingByYear.get(year).has(name);

        if (queuedPaths.has(path)) {
          throw new Error(`선택한 파일 중 “${name}” 파일명이 중복됩니다. 중복 파일을 하나만 선택해 주세요.`);
        }
        if (alreadyUploaded) {
          const overwrite = confirm(
            `“${name}” 파일은 ${year}년 ${category} 사진첩에 이미 업로드되어 있습니다.\n\n` +
            '기존 사진을 새 사진으로 덮어쓰기(overwrite) 하시겠습니까?'
          );
          if (!overwrite) {
            skipped.push(name);
            continue;
          }
          overwriteCount += 1;
        }

        queuedPaths.add(path);
        changes.push({ path, base64: bytesToBase64(new Uint8Array(await file.arrayBuffer())), isPhoto: true });
        records.push({ category, year: Number(year), name, path: path.replace(/^docs\//, '') });
      }
      if (!changes.length) {
        $('repoUpload').value = '';
        $('uploadProgress').hidden = true;
        showUploadProgress(english ? 'No photos were uploaded because overwrite was cancelled.' : '기존 파일 덮어쓰기를 취소하여 업로드된 사진이 없습니다.');
        return;
      }
      const total = changes.length;
      let stored = 0;
      $('uploadProgress').max = total;
      showUploadProgress(english ? `0 of ${total} photos stored · ${total} remaining` : `총 ${total}장 중 0장 저장 완료 · ${total}장 남음`);
      await updateManifest((photos) => {
        records.forEach((record) => {
          const existing = photos.find((photo) => photo.path === record.path);
          if (existing) Object.assign(existing, record);
          else photos.push(record);
        });
      }, changes, `${overwriteCount ? 'Add or overwrite' : 'Add'} ${changes.length} farm photo(s) in ${category}`, () => {
        stored += 1;
        $('uploadProgress').value = stored;
        const remaining = total - stored;
        showUploadProgress(english
          ? `${stored} of ${total} photos stored · ${remaining} remaining`
          : `총 ${total}장 중 ${stored}장 저장 완료 · ${remaining}장 남음`);
      });
      $('repoUpload').value = '';
      const result = english
        ? `All ${total} photos stored in GitHub${overwriteCount ? ` (${overwriteCount} overwritten)` : ''}${skipped.length ? ` · ${skipped.length} skipped` : ''}. Pages may take a moment to update.`
        : `총 ${total}장 GitHub 저장 완료${overwriteCount ? ` (덮어쓰기 ${overwriteCount}장)` : ''}${skipped.length ? ` · 취소 ${skipped.length}장` : ''}. Pages 반영에는 잠시 시간이 걸릴 수 있습니다.`;
      showUploadProgress(result);
      await refreshAdminList();
      window.dispatchEvent(new Event('farm-gallery-updated'));
    } catch (error) {
      showUploadProgress(error.message, true);
    } finally {
      $('uploadRepoBtn').disabled = false;
    }
  }

  function pickImage(accept) {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = accept;
      let settled = false;
      const finish = (value) => { if (!settled) { settled = true; resolve(value); } };
      input.onchange = () => finish(input.files[0] || null);
      input.addEventListener('cancel', () => finish(null), { once: true });
      input.click();
    });
  }

  async function replacePhoto(category, year, image) {
    const file = await pickImage(ALLOWED.map((extension) => `.${extension}`).join(','));
    if (!file) return;
    const requested = prompt('저장할 파일 이름을 입력하세요. 확장자도 포함해 주세요.', image.name);
    if (!requested) return;
    try {
      const name = safeName(requested);
      const oldPath = `${BASE}/${category}/${year}/${image.name}`;
      const newPath = `${BASE}/${category}/${year}/${name}`;
      if (newPath !== oldPath) {
        const entries = await listDirectory(`${BASE}/${category}/${year}`);
        if (entries.some((entry) => entry.name === name)) throw new Error(`“${name}” 파일이 이미 있습니다. 다른 이름을 입력해 주세요.`);
      }
      const bytes = new Uint8Array(await file.arrayBuffer());
      const changes = [{ path: newPath, base64: bytesToBase64(bytes) }];
      if (newPath !== oldPath) changes.push({ path: oldPath, remove: true });
      await updateManifest((photos) => {
        const record = photos.find((photo) => photo.path === oldPath.replace(/^docs\//, ''));
        if (record) { record.name = name; record.path = newPath.replace(/^docs\//, ''); }
      }, changes, `Replace farm photo ${image.name}${name === image.name ? '' : ` and rename to ${name}`}`);
      status('사진과 파일 이름을 수정했습니다.');
      await refreshAdminList();
      window.dispatchEvent(new Event('farm-gallery-updated'));
    } catch (error) { status(error.message, true); }
  }

  async function renamePhoto(category, year, image) {
    const requested = prompt('새 파일 이름을 입력하세요.', image.name);
    if (!requested || requested === image.name) return;
    try {
      const name = safeName(requested);
      const oldPath = `${BASE}/${category}/${year}/${image.name}`;
      const newPath = `${BASE}/${category}/${year}/${name}`;
      const entries = await listDirectory(`${BASE}/${category}/${year}`);
      if (entries.some((entry) => entry.name === name)) throw new Error(`“${name}” 파일이 이미 있습니다. 다른 이름을 입력해 주세요.`);
      await updateManifest((photos) => {
        const record = photos.find((photo) => photo.path === oldPath.replace(/^docs\//, ''));
        if (record) { record.name = name; record.path = newPath.replace(/^docs\//, ''); }
      }, [{ path: newPath, blobSha: image.sha }, { path: oldPath, remove: true }], `Rename farm photo ${image.name} to ${name}`);
      status('파일 이름을 변경했습니다.');
      await refreshAdminList();
      window.dispatchEvent(new Event('farm-gallery-updated'));
    } catch (error) { status(error.message, true); }
  }

  async function deletePhoto(category, year, image) {
    if (!confirm(`“${image.name}” 사진을 저장소에서 완전히 삭제할까요?`)) return;
    const path = `${BASE}/${category}/${year}/${image.name}`;
    try {
      await updateManifest((photos) => {
        const index = photos.findIndex((photo) => photo.path === path.replace(/^docs\//, ''));
        if (index >= 0) photos.splice(index, 1);
      }, [{ path, remove: true }], `Delete farm photo ${image.name}`);
      status('GitHub 저장소에서 사진을 삭제했습니다.');
      await refreshAdminList();
      window.dispatchEvent(new Event('farm-gallery-updated'));
    } catch (error) { status(error.message, true); }
  }

  async function connect() {
    const entered = $('githubToken').value.trim();
    if (entered) token = entered;
    if (!token) return status('GitHub 토큰을 입력해 주세요.', true);
    status('저장소 쓰기 권한을 확인하는 중…');
    try {
      const repo = await github(repoPath());
      if (!repo.permissions?.push) throw new Error('Contents: Read and write 권한이 필요합니다.');
      sessionStorage.setItem(TOKEN_KEY, token);
      $('githubToken').value = '';
      $('adminManager').hidden = false;
      $('connectionBadge').hidden = false;
      status(`${repo.full_name} 저장소에 연결했습니다.`);
      await refreshAdminList();
    } catch (error) {
      token = '';
      sessionStorage.removeItem(TOKEN_KEY);
      $('connectionBadge').hidden = true;
      status(error.message, true);
    }
  }

  function init() {
    const now = new Date().getFullYear();
    const english = window.FarmI18n?.language === 'en';
    let opener = null;
    const openAdminDialog = () => {
      opener = document.activeElement;
      $('adminOverlay').hidden = false;
      const closeButton = $('closeAdmin');
      if (closeButton) closeButton.focus();
      if (token) connect();
    };
    const closeAdminDialog = () => {
      $('adminOverlay').hidden = true;
      if (opener && typeof opener.focus === 'function') opener.focus();
    };
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !$('adminOverlay').hidden) {
        event.preventDefault();
        closeAdminDialog();
      }
    });
    $('adminCategory').innerHTML = [
      ['아지트', english ? 'Retreat' : '아지트'], ['텃밭', english ? 'Garden' : '텃밭'],
      ['바베큐', english ? 'Barbecue' : '바베큐'], ['농기구', english ? 'Farm Tools' : '농기구']
    ].map(([value, label]) => `<option value="${value}">${label}</option>`).join('');
    $('adminYear').innerHTML = `<option value="auto">${english ? 'Detect year automatically' : '연도 자동 감지'}</option>` +
      Array.from({ length: 12 }, (_, index) => now + 2 - index)
        .map((year) => `<option value="${year}">${english ? `${year} manual` : `${year}년 직접 선택`}</option>`).join('');
    $('openAdmin').onclick = openAdminDialog;
    $('closeAdmin').onclick = closeAdminDialog;
    $('adminOverlay').onclick = (event) => { if (event.target === $('adminOverlay')) closeAdminDialog(); };
    $('connectGithub').onclick = connect;
    $('disconnectGithub').onclick = () => {
      token = '';
      sessionStorage.removeItem(TOKEN_KEY);
      $('adminManager').hidden = true;
      $('connectionBadge').hidden = true;
      status('연결을 해제하고 이 탭에서 토큰을 삭제했습니다.');
    };
    $('adminCategory').onchange = refreshAdminList;
    $('adminYear').onchange = refreshAdminList;
    $('uploadRepoBtn').onclick = uploadPhotos;
  }

  document.addEventListener('DOMContentLoaded', init);
})();

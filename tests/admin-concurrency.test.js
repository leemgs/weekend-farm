const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

test('manifest and parent use one snapshot; concurrent ref update is rejected', async () => {
  const calls = [];
  let head = 'old-head';
  const manifest = { photos: [{ name: 'existing.jpg' }] };
  const source = readFileSync(require('node:path').join(__dirname, '../docs/admin.js'), 'utf8')
    .replace("document.addEventListener('DOMContentLoaded', init);", 'globalThis.updateManifest = updateManifest;');
  const context = vm.createContext({
    sessionStorage: { getItem: () => null },
    TextEncoder, TextDecoder, Uint8Array, btoa, atob,
    fetch: async (url, request) => {
      const { pathname, searchParams } = new URL(url);
      const path = pathname.replace('/repos/leemgs/weekend-farm/', '');
      const body = request.body ? JSON.parse(request.body) : null;
      calls.push({ path, body });
      const reply = (value, status = 200) => ({ ok: status < 400, status, json: async () => value });
      if (path === 'git/ref/heads/main') return reply({ object: { sha: head } });
      if (path === 'contents/docs/photos/manifest.json') {
        assert.equal(searchParams.get('ref'), 'old-head');
        head = 'concurrent-head';
        return reply({ content: Buffer.from(JSON.stringify(manifest)).toString('base64') });
      }
      if (path === 'git/commits/old-head') return reply({ tree: { sha: 'old-tree' } });
      if (path === 'git/blobs') {
        assert.deepEqual(JSON.parse(Buffer.from(body.content, 'base64').toString()), { photos: [{ name: 'existing.jpg' }, { name: 'new.jpg' }] });
        return reply({ sha: 'manifest-blob' });
      }
      if (path === 'git/trees') {
        assert.equal(body.base_tree, 'old-tree');
        return reply({ sha: 'new-tree' });
      }
      if (path === 'git/commits') {
        assert.deepEqual(body.parents, ['old-head']);
        return reply({ sha: 'new-commit' });
      }
      if (path === 'git/refs/heads/main') {
        assert.equal(head, 'concurrent-head');
        assert.deepEqual(body, { sha: 'new-commit', force: false });
        return reply({ message: 'Update is not a fast forward' }, 422);
      }
      throw new Error('Unexpected path: ' + path);
    }
  });
  vm.runInContext(source, context);
  await assert.rejects(context.updateManifest(photos => photos.push({ name: 'new.jpg' }), [], 'add photo'), /GitHub API 422/);
  assert.equal(calls.filter(call => call.path === 'git/ref/heads/main').length, 1);
  assert.equal(calls.at(-1).path, 'git/refs/heads/main');
});

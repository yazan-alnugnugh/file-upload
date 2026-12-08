import assert from 'node:assert/strict';
import test from 'node:test';
import { createUploadBody, getFileKind, getUploadProgress } from '../src/upload.mjs';

test('builds an independent multipart body for each file and includes a zero id', () => {
    const first = createUploadBody(new File(['a'], 'a.txt'), 0);
    const second = createUploadBody(new File(['b'], 'b.txt'), null);
    assert.deepEqual(first.getAll('file').map(file => file.name), ['a.txt']);
    assert.deepEqual(second.getAll('file').map(file => file.name), ['b.txt']);
    assert.equal(first.get('id'), '0');
    assert.equal(second.has('id'), false);
});

test('classifies previews and handles missing upload totals', () => {
    assert.equal(getFileKind({ type: 'image/png' }), 'image');
    assert.equal(getFileKind({ type: 'video/mp4' }), 'video');
    assert.equal(getFileKind({ type: '' }), 'file');
    assert.equal(getUploadProgress({ loaded: 10 }), 0);
    assert.equal(getUploadProgress({ loaded: 2, total: 4 }), 50);
    assert.equal(getUploadProgress({ loaded: 5, total: 4 }), 100);
});

test('creates through POST and spoofs PUT or PATCH for Laravel multipart updates', () => {
    const file = new File(['body'], 'replacement.txt');
    assert.equal(createUploadBody(file).has('_method'), false);
    assert.equal(createUploadBody(file, 42, 'patch').get('_method'), 'PATCH');
    assert.equal(createUploadBody(file, 42, 'PUT').get('_method'), 'PUT');
    assert.equal(createUploadBody(file, 42, 'PUT').get('id'), '42');
});

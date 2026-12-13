const { test } = require('node:test');
const assert = require('node:assert/strict');
const axios = require('axios');
const pool = require('../src/config/db');
const controller = require('../src/controllers/gst.controller');

const gstin = '27AAPFU0939F1ZV';

async function request(body) {
    const res = {
        status(code) { this.code = code; return this; },
        json(data) { this.data = data; }
    };
    await controller.verifyGSTIN({ body }, res);
    return res;
}

test('rejects missing and malformed input', async () => {
    for (const body of [undefined, { gstin: 'bad' }, { gstin: gstin.slice(0, -1) + '0' }]) {
        assert.equal((await request(body)).code, 400);
    }
});

test('fetches and saves an uncached GSTIN, then reads it from cache', async t => {
    let saved;
    const fetch = t.mock.method(axios, 'get', async () => ({ data: { data: { gstin } } }));
    t.mock.method(pool, 'query', async (sql, values) => {
        assert.equal(values[0], gstin);
        if (sql.includes('INSERT INTO')) saved = { gstin: values[0] };
        return { rows: saved ? [saved] : [] };
    });
    for (const source of ['external_api', 'cache']) {
        const res = await request({ gstin: ' ' + gstin.toLowerCase() + ' ' });
        assert.equal(res.code, 200);
        assert.deepEqual(res.data, { source, data: { gstin } });
    }
    assert.equal(fetch.mock.callCount(), 1);
});

test('returns meaningful statuses for provider failures', async t => {
    t.mock.method(pool, 'query', async () => ({ rows: [] }));
    let status;
    t.mock.method(axios, 'get', async () => { throw Object.assign(new Error(), { response: { status } }); });
    for (const [upstream, expected] of [[404, 404], [429, 429], [401, 502], [403, 502], [500, 502]]) {
        status = upstream;
        assert.equal((await request({ gstin })).code, expected);
    }
});

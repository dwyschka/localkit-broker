import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildClientsPayload, normalizeIp } from '../lib/clients-payload.js';
import ClientManager from '../emitter.js';

test('builds id and ip for every client', () => {
    const payload = buildClientsPayload([
        { id: 'd_AB_1234', ip: '10.10.46.5' },
        { id: 'd_CD_5678', ip: null },
    ]);

    assert.deepEqual(payload, [
        { id: 'd_AB_1234', ip: '10.10.46.5' },
        { id: 'd_CD_5678', ip: null },
    ]);
});

test('missing ip becomes null, never undefined or an empty string', () => {
    const payload = buildClientsPayload([
        { id: 'no-ip' },
        { id: 'empty-ip', ip: '' },
        { id: 'undefined-ip', ip: undefined },
    ]);

    assert.deepEqual(payload, [
        { id: 'no-ip', ip: null },
        { id: 'empty-ip', ip: null },
        { id: 'undefined-ip', ip: null },
    ]);
    assert.ok(payload.every((entry) => entry.ip === null));
});

test('normalises IPv4-mapped addresses to plain IPv4', () => {
    assert.equal(normalizeIp('::ffff:10.10.46.5'), '10.10.46.5');
    assert.equal(normalizeIp('::FFFF:192.168.0.1'), '192.168.0.1');

    const payload = buildClientsPayload([{ id: 'mapped', ip: '::ffff:10.10.46.5' }]);
    assert.deepEqual(payload, [{ id: 'mapped', ip: '10.10.46.5' }]);
});

test('passes real IPv6 addresses through unchanged', () => {
    assert.equal(normalizeIp('2001:db8::1'), '2001:db8::1');
    assert.equal(normalizeIp('fe80::1ff:fe23:4567:890a'), 'fe80::1ff:fe23:4567:890a');

    const payload = buildClientsPayload([{ id: 'v6', ip: '2001:db8::1' }]);
    assert.deepEqual(payload, [{ id: 'v6', ip: '2001:db8::1' }]);
});

test('empty client list yields an empty array', () => {
    assert.deepEqual(buildClientsPayload([]), []);
    assert.equal(JSON.stringify(buildClientsPayload([])), '[]');
});

test('ClientManager keeps the address instead of the client object', () => {
    const manager = new ClientManager();
    const client = { id: 'd_AB_1234', conn: { remoteAddress: '::ffff:10.10.46.5' } };

    manager.addClient(client, client.conn.remoteAddress);

    assert.deepEqual(manager.connectedClients, [{ id: 'd_AB_1234', ip: '10.10.46.5' }]);
});

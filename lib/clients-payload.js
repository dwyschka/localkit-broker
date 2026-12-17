const IPV4_MAPPED = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i;

export function normalizeIp(ip) {
    if (typeof ip !== 'string' || ip.length === 0) {
        return null;
    }

    const mapped = IPV4_MAPPED.exec(ip);

    return mapped ? mapped[1] : ip;
}

export function buildClientsPayload(clients) {
    return clients.map((client) => ({
        id: client.id,
        ip: normalizeIp(client.ip),
    }));
}

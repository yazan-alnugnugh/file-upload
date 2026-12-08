export function createUploadBody(file, id, method = 'POST') {
    const body = new FormData();
    body.append('file', file);
    if (id !== null && id !== undefined) body.append('id', id);
    const verb = method.toUpperCase();
    if (verb !== 'POST') body.append('_method', verb);
    return body;
}

export function getFileKind(file) {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    return 'file';
}

export function getUploadProgress({ loaded, total }) {
    return total > 0 ? Math.min(100, Math.max(0, loaded / total * 100)) : 0;
}

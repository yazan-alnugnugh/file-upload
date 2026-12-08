import axios from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Vue from 'vue';
import FileUpload from '../Index.vue';

let unmount;
let host;

function mount(props = {}) {
    const uploaded = vi.fn();
    const uploadError = vi.fn();
    host = document.createElement('div');
    const target = document.createElement('div');
    host.append(target);
    document.body.append(host);

    if (Vue.createApp) {
        const app = Vue.createApp(FileUpload, { ...props, onUploaded: uploaded, onUploadError: uploadError });
        app.mount(target);
        unmount = () => app.unmount();
    } else {
        const vm = new Vue.default({
            render: h => h(FileUpload, { props, on: { uploaded, 'upload-error': uploadError } }),
        }).$mount(target);
        unmount = () => vm.$destroy();
    }

    return { uploaded, uploadError };
}

async function choose(...files) {
    const input = host.querySelector('input[type=file]');
    Object.defineProperty(input, 'files', { configurable: true, value: files });
    input.dispatchEvent(new Event('change'));
    await (Vue.nextTick || Vue.default.nextTick)();
}

function click(label) {
    const button = [...host.querySelectorAll('button')].find(element => element.textContent.trim() === label);
    expect(button).toBeDefined();
    expect(button.disabled).toBe(false);
    button.click();
}

afterEach(() => {
    unmount?.();
    unmount = undefined;
    host?.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe('FileUpload', () => {
    it('uploads each file independently through POST and emits both results', async () => {
        const response = { data: { ok: true } };
        const post = vi.spyOn(axios, 'post').mockResolvedValue(response);
        const { uploaded } = mount({ url: '/attachments' });
        const first = new File(['A'], 'first.txt');
        const second = new File(['B'], 'second.txt');

        await choose(first, second);
        click('Start upload');
        await vi.waitFor(() => expect(uploaded).toHaveBeenCalledTimes(2));

        expect(post.mock.calls.map(([url, body]) => [url, body.get('file').name, body.has('_method')]))
            .toEqual([['/attachments', 'first.txt', false], ['/attachments', 'second.txt', false]]);
        expect(uploaded).toHaveBeenCalledWith(response, first);
        expect(uploaded).toHaveBeenCalledWith(response, second);
    });

    it.each(['PATCH', 'PUT'])('sends multipart method override for %s with only one replacement', async method => {
        const post = vi.spyOn(axios, 'post').mockResolvedValue({ data: {} });
        const { uploaded } = mount({ url: '/attachments/42', id: 42, method, multiple: false });

        await choose(new File(['A'], 'replace.txt'), new File(['B'], 'ignored.txt'));
        click('Start upload');
        await vi.waitFor(() => expect(uploaded).toHaveBeenCalledOnce());

        const [[url, body]] = post.mock.calls;
        expect(url).toBe('/attachments/42');
        expect(body.get('_method')).toBe(method);
        expect(body.get('id')).toBe('42');
        expect(body.get('file').name).toBe('replace.txt');
    });

    it('cancels in flight, ignores an outdated response and uploads a retry', async () => {
        let finishFirst;
        const post = vi.spyOn(axios, 'post').mockImplementationOnce(() => new Promise(resolve => {
            finishFirst = resolve;
        })).mockResolvedValueOnce({ data: { retried: true } });
        const { uploaded } = mount();
        const file = new File(['A'], 'retry.txt');
        await choose(file);
        click('Start upload');
        await (Vue.nextTick || Vue.default.nextTick)();
        click('Cancel');
        expect(axios.isCancel(post.mock.calls[0][2].cancelToken.reason)).toBe(true);

        await (Vue.nextTick || Vue.default.nextTick)();
        click('Start upload');
        finishFirst({ data: { outdated: true } });
        await vi.waitFor(() => expect(uploaded).toHaveBeenCalledOnce());
        expect(uploaded).toHaveBeenCalledWith({ data: { retried: true } }, file);
    });

    it('keeps failed files available and emits the request error', async () => {
        const failure = new Error('Request failed');
        vi.spyOn(axios, 'post').mockRejectedValueOnce(failure).mockResolvedValueOnce({ data: {} });
        const { uploaded, uploadError } = mount();
        const file = new File(['A'], 'retry.txt');

        await choose(file);
        click('Start upload');
        await vi.waitFor(() => expect(uploadError).toHaveBeenCalledWith(failure, file));
        click('Retry');
        await vi.waitFor(() => expect(uploaded).toHaveBeenCalledOnce());
    });

    it('cancels pending requests and releases preview URLs on unmount', async () => {
        const create = vi.fn().mockReturnValue('blob:preview');
        const revoke = vi.fn();
        vi.stubGlobal('URL', class extends URL {
            static createObjectURL = create;
            static revokeObjectURL = revoke;
        });
        const post = vi.spyOn(axios, 'post').mockImplementation(() => new Promise(() => {}));
        mount();

        await choose(new File(['A'], 'preview.png', { type: 'image/png' }));
        click('Start upload');
        unmount();
        unmount = undefined;

        expect(create).toHaveBeenCalledOnce();
        expect(revoke).toHaveBeenCalledWith('blob:preview');
        expect(axios.isCancel(post.mock.calls[0][2].cancelToken.reason)).toBe(true);
    });
    it('shows a preview loader and then a measurable upload progress ring', async () => {
        vi.stubGlobal('URL', class extends URL {
            static createObjectURL() { return 'blob:preview'; }
            static revokeObjectURL() {}
        });
        let progress;
        let finish;
        vi.spyOn(axios, 'post').mockImplementation((url, body, config) => {
            progress = config.onUploadProgress;
            return new Promise(resolve => { finish = resolve; });
        });
        const { uploaded } = mount();

        await choose(new File(['A'], 'photo.png', { type: 'image/png' }));
        expect(host.querySelector('.fu-preview-loader')).not.toBeNull();
        host.querySelector('img').dispatchEvent(new Event('load'));
        await (Vue.nextTick || Vue.default.nextTick)();
        expect(host.querySelector('.fu-preview-loader')).toBeNull();
        expect(host.querySelector('.fu-media-ready')).not.toBeNull();

        click('Start upload');
        await (Vue.nextTick || Vue.default.nextTick)();
        expect(host.querySelector('[role=progressbar]').hasAttribute('aria-valuenow')).toBe(false);

        progress({ loaded: 4, total: 8 });
        await (Vue.nextTick || Vue.default.nextTick)();
        expect(host.querySelector('[role=progressbar]').getAttribute('aria-valuenow')).toBe('50');

        finish({ data: { ok: true } });
        await vi.waitFor(() => expect(uploaded).toHaveBeenCalledOnce());
        expect(host.querySelector('[role=progressbar]')).toBeNull();
    });

    it('highlights the drop zone and queues a dropped file', async () => {
        mount();
        const zone = host.querySelector('.fu-drop');
        const file = new File(['A'], 'drop.txt');
        zone.dispatchEvent(new Event('dragenter', { bubbles: true, cancelable: true }));
        await (Vue.nextTick || Vue.default.nextTick)();
        expect(zone.classList.contains('fu-drop--active')).toBe(true);

        const drop = new Event('drop', { bubbles: true, cancelable: true });
        Object.defineProperty(drop, 'dataTransfer', { value: { files: [file] } });
        zone.dispatchEvent(drop);
        await (Vue.nextTick || Vue.default.nextTick)();
        expect(zone.classList.contains('fu-drop--active')).toBe(false);
        expect(host.querySelector('.fu-file-name').textContent).toBe('drop.txt');
    });
});

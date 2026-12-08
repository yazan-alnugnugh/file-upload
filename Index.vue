<template>
    <section class="fu" aria-label="File uploader">
        <label class="fu-drop" :class="{ 'fu-drop--active': dragDepth > 0 }"
            @dragenter.prevent="dragDepth++" @dragover.prevent @dragleave.prevent="leaveDropZone"
            @drop.prevent="dropFiles">
            <input class="fu-visually-hidden" type="file" :multiple="multiple" :accept="accept"
                :aria-label="multiple ? 'Choose files' : 'Choose a file'" @change="chooseFiles">
            <span class="fu-drop-icon"><upload-icon name="media" /></span>
            <span class="fu-drop-title">{{ multiple ? 'Drop files here' : 'Drop a file here' }}</span>
            <span v-if="label" class="fu-drop-hint">{{ label }}</span>
            <span class="fu-browse">{{ multiple ? 'Browse files' : 'Browse file' }}</span>
        </label>

        <template v-if="items.length">
            <tool-bar :count="items.length" :uploading="uploading" :ready="ready"
                @upload="uploadAll" @cancel="cancelAll" @clear="clear" />
            <items :items="items" @preview="setPreviewState"
                @retry="upload" @cancel="cancel" @remove="remove" />
        </template>
    </section>
</template>

<script>
import axios from 'axios';
import ToolBar from './ToolBar.vue';
import Items from './Items.vue';
import UploadIcon from './UploadIcon.vue';
import { createUploadBody, getFileKind, getUploadProgress } from './src/upload.mjs';

const activeUploads = new WeakMap();

export default {
    name: 'FileUpload',
    emits: ['uploaded', 'upload-error'],
    components: { ToolBar, Items, UploadIcon },
    props: {
        url: { type: String, default: '/' },
        id: { type: Number, default: null },
        method: {
            type: String,
            default: 'POST',
            validator: method => ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase()),
        },
        label: { type: String, default: '' },
        multiple: { type: Boolean, default: true },
        accept: { type: String, default: '' },
    },
    data() {
        return { items: [], nextKey: 0, dragDepth: 0 };
    },
    computed: {
        uploading() {
            return this.items.some(item => item.status === 'uploading');
        },
        ready() {
            return this.items.some(item => item.status !== 'uploaded');
        },
    },
    beforeDestroy() {
        this.clear();
    },
    beforeUnmount() {
        this.clear();
    },
    methods: {
        chooseFiles(event) {
            this.addFiles(event.target.files);
            event.target.value = '';
        },
        leaveDropZone() {
            this.dragDepth = Math.max(0, this.dragDepth - 1);
        },
        dropFiles(event) {
            this.dragDepth = 0;
            this.addFiles(event.dataTransfer && event.dataTransfer.files);
        },
        addFiles(files) {
            const chosen = Array.from(files || []);
            if (!chosen.length) return;
            if (!this.multiple) this.clear();

            for (const file of this.multiple ? chosen : chosen.slice(0, 1)) {
                const type = getFileKind(file);
                this.items.push({
                    key: this.nextKey++,
                    file,
                    type,
                    preview: type === 'file' ? null : URL.createObjectURL(file),
                    previewState: type === 'file' ? 'unavailable' : 'loading',
                    status: 'pending',
                    percent: null,
                });
            }
        },
        setPreviewState(item, state) {
            item.previewState = state;
        },
        uploadAll() {
            if (this.uploading) return;
            return Promise.all(this.items.filter(item => item.status !== 'uploaded').map(this.upload));
        },
        async upload(item) {
            if (item.status === 'uploading' || item.status === 'uploaded') return;
            const source = axios.CancelToken.source();
            activeUploads.set(item, source);
            item.status = 'uploading';
            item.percent = null;

            try {
                const response = await axios.post(this.url, createUploadBody(item.file, this.id, this.method), {
                    cancelToken: source.token,
                    onUploadProgress: event => {
                        if (activeUploads.get(item) === source) {
                            item.percent = event.total > 0 ? getUploadProgress(event) : null;
                        }
                    },
                });
                if (activeUploads.get(item) !== source) return;
                item.status = 'uploaded';
                this.$emit('uploaded', response, item.file);
            } catch (error) {
                if (activeUploads.get(item) !== source) return;
                item.status = axios.isCancel(error) ? 'cancelled' : 'failed';
                if (item.status === 'failed') this.$emit('upload-error', error, item.file);
            } finally {
                if (activeUploads.get(item) === source) activeUploads.delete(item);
            }
        },
        cancel(item) {
            const source = activeUploads.get(item);
            if (!source) return;
            activeUploads.delete(item);
            item.status = 'cancelled';
            source.cancel();
        },
        cancelAll() {
            this.items.forEach(this.cancel);
        },
        release(item) {
            this.cancel(item);
            if (item.preview) URL.revokeObjectURL(item.preview);
        },
        remove(item) {
            this.release(item);
            this.items = this.items.filter(entry => entry !== item);
        },
        clear() {
            this.items.forEach(this.release);
            this.items = [];
        },
    },
};
</script>

<style src="./src/file-upload.css"></style>

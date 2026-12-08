<template>
    <section class="border rounded p-8 mb-8">
        <tool-bar :uploading="uploading" :ready="ready" :has-items="items.length > 0"
            @upload="uploadAll" @cancel="cancelAll" @clear="clear" />
        <items :items="items" @cancel="cancel" @remove="remove" />
        <label class="block cursor-pointer border-2 border-dashed rounded p-5"
            @dragover.prevent @drop.prevent="addFiles($event.dataTransfer.files)">
            <span>Choose files or drag and drop</span>
            <input ref="input" type="file" :multiple="multiple" :accept="accept" @change="chooseFiles">
            <span class="block">{{ label }}</span>
        </label>
    </section>
</template>

<script>
import axios from 'axios';
import ToolBar from './ToolBar.vue';
import Items from './Items.vue';
import { createUploadBody, getFileKind, getUploadProgress } from './src/upload.mjs';

const activeUploads = new WeakMap();

export default {
    name: 'FileUpload',
    emits: ['uploaded', 'upload-error'],
    components: { ToolBar, Items },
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
        return { items: [], nextKey: 0 };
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
        addFiles(files) {
            if (!this.multiple && files.length) this.clear();
            for (const file of Array.from(files).slice(0, this.multiple ? files.length : 1)) {
                const type = getFileKind(file);
                this.items.push({
                    key: this.nextKey++,
                    file,
                    type,
                    preview: type === 'file' ? null : URL.createObjectURL(file),
                    status: 'pending',
                    percent: 0,
                });
            }
        },
        uploadAll() {
            if (this.uploading) return;
            return Promise.all(this.items.filter(item => item.status !== 'uploaded').map(this.upload));
        },
        async upload(item) {
            const source = axios.CancelToken.source();
            activeUploads.set(item, source);
            item.status = 'uploading';
            item.percent = 0;

            try {
                const response = await axios.post(this.url, createUploadBody(item.file, this.id, this.method), {
                    cancelToken: source.token,
                    onUploadProgress: event => {
                        if (activeUploads.get(item) === source) item.percent = getUploadProgress(event);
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
        remove(item) {
            this.cancel(item);
            if (item.preview) URL.revokeObjectURL(item.preview);
            this.items = this.items.filter(entry => entry !== item);
        },
        clear() {
            this.items.forEach(this.remove);
        },
    },
};
</script>

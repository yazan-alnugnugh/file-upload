<template>
    <ul class="fu-files" aria-label="Selected files">
        <li v-for="item in items" :key="item.key" class="fu-file"
            :class="{ 'fu-file--removable': canRemove(item) }">
            <div class="fu-preview" :class="{ 'fu-preview--loading': item.previewState === 'loading' }">
                <img v-if="item.type === 'image' && item.previewState !== 'unavailable'"
                    :src="item.preview" alt="" :class="{ 'fu-media-ready': item.previewState === 'ready' }"
                    @load="$emit('preview', item, 'ready')" @error="$emit('preview', item, 'unavailable')">
                <video v-else-if="item.type === 'video' && item.previewState !== 'unavailable'"
                    :src="item.preview" muted playsinline controls preload="metadata"
                    :aria-label="item.file.name" :class="{ 'fu-media-ready': item.previewState === 'ready' }"
                    @loadedmetadata="$emit('preview', item, 'ready')" @error="$emit('preview', item, 'unavailable')"></video>
                <span v-else class="fu-file-icon"><upload-icon name="file" /></span>

                <div v-if="item.status === 'uploading'" class="fu-overlay">
                    <circle-progress :percent="item.percent" :label="'Uploading ' + item.file.name" />
                </div>
                <div v-else-if="item.previewState === 'loading'" class="fu-preview-loader" role="status">
                    <span class="fu-spinner" aria-hidden="true"></span>
                    <span class="fu-visually-hidden">Loading preview for {{ item.file.name }}</span>
                </div>
                <span v-else-if="item.type !== 'file' && item.previewState === 'unavailable'"
                    class="fu-visually-hidden">Preview unavailable</span>
            </div>
            <div class="fu-file-info">
                <div class="fu-file-name" :title="item.file.name">{{ item.file.name }}</div>
                <div class="fu-file-details">
                    <span>{{ formatSize(item.file.size) }}</span>
                    <span class="fu-status" :class="'fu-status--' + item.status" role="status">
                        <upload-icon :name="statusIcons[item.status]" /> {{ statusLabels[item.status] }}
                    </span>
                </div>
            </div>
            <div v-if="item.status === 'uploading' || item.status === 'failed' || item.status === 'cancelled'"
                class="fu-file-actions">
                <button v-if="item.status === 'uploading'" class="fu-button" type="button"
                    :aria-label="'Cancel ' + item.file.name" @click="$emit('cancel', item)">
                    <upload-icon name="stop" /> Cancel
                </button>
                <button v-else class="fu-button" type="button"
                    :aria-label="'Retry ' + item.file.name" @click="$emit('retry', item)">
                    <upload-icon name="retry" /> Retry
                </button>
            </div>
            <button v-if="canRemove(item)" class="fu-button fu-button--remove" type="button"
                :title="'Remove ' + item.file.name" :aria-label="'Remove ' + item.file.name"
                @click="$emit('remove', item)">
                <upload-icon name="close" />
            </button>
        </li>
    </ul>
</template>

<script>
import CircleProgress from './CircleProgress.vue';
import UploadIcon from './UploadIcon.vue';

const statusLabels = {
    pending: 'Ready',
    uploading: 'Uploading',
    uploaded: 'Uploaded',
    failed: 'Upload failed',
    cancelled: 'Cancelled',
};

const statusIcons = {
    pending: 'dot',
    uploading: 'upload',
    uploaded: 'check',
    failed: 'alert',
    cancelled: 'stop',
};

export default {
    emits: ['preview', 'retry', 'cancel', 'remove'],
    components: { CircleProgress, UploadIcon },
    props: { items: { type: Array, required: true } },
    data() {
        return { statusLabels, statusIcons };
    },
    methods: {
        canRemove(item) {
            return item.status !== 'uploading' && item.status !== 'uploaded';
        },
        formatSize(bytes) {
            if (bytes < 1024) return bytes + ' B';
            if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
            return (bytes / 1048576).toFixed(1) + ' MB';
        },
    },
};
</script>

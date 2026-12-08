<template>
    <div class="fu-toolbar" role="group" aria-label="Upload queue">
        <strong>{{ count }} {{ count === 1 ? 'file' : 'files' }}</strong>
        <div class="fu-actions">
            <button v-if="uploading" class="fu-button" type="button" @click="$emit('cancel')">
                <upload-icon name="stop" /> Cancel uploads
            </button>
            <button v-else-if="ready" class="fu-button fu-button--primary" type="button" @click="$emit('upload')">
                <upload-icon name="upload" /> Start upload
            </button>
            <button class="fu-button fu-button--clear" type="button" @click="$emit('clear')">
                <upload-icon name="trash" /> Clear list
            </button>
        </div>
    </div>
</template>

<script>
import UploadIcon from './UploadIcon.vue';

export default {
    emits: ['upload', 'cancel', 'clear'],
    components: { UploadIcon },
    props: { count: { type: Number, required: true }, uploading: Boolean, ready: Boolean },
};
</script>

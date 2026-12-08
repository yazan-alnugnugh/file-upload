<template>
    <div class="flex space-x-3 mb-6">
        <button type="button" :disabled="uploading || !ready" @click="$emit('upload')">Start upload</button>
        <button type="button" :disabled="!uploading" @click="$emit('cancel')">Cancel uploads</button>
        <button type="button" :disabled="!hasItems" @click="$emit('clear')">Clear list</button>
    </div>
</template>

<script>
export default {
    emits: ['upload', 'cancel', 'clear'],
    props: { uploading: Boolean, ready: Boolean, hasItems: Boolean },
};
</script>

<template>
    <span class="fu-ring" :class="{ 'fu-ring--indeterminate': percent === null }"
        :style="{ '--fu-progress': displayed + '%' }" role="progressbar" :aria-label="label"
        :aria-valuenow="percent === null ? null : displayed">
        <span v-if="percent === null" class="fu-spinner" aria-hidden="true"></span>
        <span v-else class="fu-ring-value" aria-hidden="true">{{ displayed }}%</span>
    </span>
</template>

<script>
export default {
    props: {
        percent: { type: Number, default: null },
        label: { type: String, default: 'Upload progress' },
    },
    computed: {
        displayed() {
            return Math.round(Math.min(100, Math.max(0, this.percent)));
        },
    },
};
</script>

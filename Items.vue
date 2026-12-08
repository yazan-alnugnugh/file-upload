<template>
    <ul class="flex flex-wrap mb-8">
        <li v-for="item in items" :key="item.key" class="border rounded p-2 m-2">
            <img v-if="item.type === 'image'" :src="item.preview" alt="" class="w-24 h-24 object-cover">
            <video v-else-if="item.type === 'video'" :src="item.preview" muted playsinline controls
                class="w-24 h-24 object-cover"></video>
            <div>{{ item.file.name }}</div>
            <span role="status">{{ item.status }}</span>
            <template v-if="item.status === 'uploading'">
                <progress :value="item.percent" max="100" :aria-label="'Uploading ' + item.file.name"></progress>
                <button type="button" @click="$emit('cancel', item)">Cancel</button>
            </template>
            <button v-else-if="item.status !== 'uploaded'" type="button" @click="$emit('remove', item)">Remove</button>
        </li>
    </ul>
</template>

<script>
export default {
    emits: ['cancel', 'remove'],
    props: { items: { type: Array, required: true } },
};
</script>

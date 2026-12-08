<script setup>
import axios from 'axios';
import { computed, ref } from 'vue';
import FileUpload from '../Index.vue';

const mode = ref('create');
const failNext = ref(false);
const results = ref([]);
const request = ref(null);
const updating = computed(() => mode.value === 'update');

axios.defaults.adapter = config => new Promise((resolve, reject) => {
    const file = config.data.get('file');
    const method = config.data.get('_method');
    const shouldFail = failNext.value;
    failNext.value = false;
    request.value = {
        transport: config.method.toUpperCase(),
        url: config.url,
        fields: { file: file.name, ...(method ? { _method: method } : {}), ...(config.data.has('id') ? { id: config.data.get('id') } : {}) },
    };

    let completed = 0;
    function stop() {
        clearInterval(timer);
        config.cancelToken?.unsubscribe(cancel);
    }
    function cancel(reason) {
        stop();
        reject(reason);
    }
    const timer = setInterval(() => {
        completed++;
        config.onUploadProgress?.({ loaded: completed, total: 5 });
        if (completed < 5) return;
        stop();
        if (shouldFail) reject(new Error('Simulated upload failure.'));
        else resolve({ config, status: method ? 200 : 201, statusText: 'OK', headers: {}, data: { file: file.name } });
    }, 270);
    config.cancelToken?.subscribe(cancel);
});

function uploaded(response, file) {
    results.value.push('HTTP ' + response.status + ' · ' + file.name + ' completed');
}
function failed(error, file) {
    results.value.push(file.name + ' · ' + error.message);
}
function changeMode() {
    request.value = null;
    results.value = [];
}
</script>

<template>
    <div class="upload-demo demo-stack">
        <div class="controls">
            <label>
                Operation
                <select v-model="mode" @change="changeMode">
                    <option value="create">Create attachment</option>
                    <option value="update">Replace attachment #42</option>
                </select>
            </label>
            <label class="failure-toggle"><span><input v-model="failNext" type="checkbox"> Fail next upload</span></label>
        </div>
        <FileUpload :key="mode" :url="updating ? '/attachments/42' : '/attachments'"
            :id="updating ? 42 : null" :method="updating ? 'PATCH' : 'POST'" :multiple="!updating"
            @uploaded="uploaded" @upload-error="failed" />
        <div aria-live="polite"><p v-for="(result, index) in results" :key="index">{{ result }}</p></div>
        <details v-if="request">
            <summary>Latest multipart request</summary>
            <pre><code>{{ JSON.stringify(request, null, 2) }}</code></pre>
        </details>
    </div>
</template>

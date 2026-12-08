<script setup>
import axios from 'axios';
import { computed, ref } from 'vue';
import FileUpload from '../Index.vue';
import UploadIcon from '../UploadIcon.vue';

const mode = ref('create');
const failNext = ref(false);
const notice = ref(null);
const request = ref(null);
const uploader = ref(null);
const updating = computed(() => mode.value === 'update');
const url = computed(() => updating.value ? '/attachments/42' : '/attachments');
const method = computed(() => updating.value ? 'PATCH' : 'POST');

axios.defaults.adapter = config => new Promise((resolve, reject) => {
    const file = config.data.get('file');
    const override = config.data.get('_method');
    const shouldFail = failNext.value;
    const hasId = config.data.has('id');
    failNext.value = false;
    notice.value = null;
    request.value = {
        transport: config.method.toUpperCase(),
        url: config.url,
        fields: { file: file.name, ...(override ? { _method: override } : {}), ...(hasId ? { id: config.data.get('id') } : {}) },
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
        config.onUploadProgress?.({ loaded: completed, total: 8 });
        if (completed < 8) return;
        stop();
        if (shouldFail) reject(new Error('Simulated upload failure.'));
        else resolve({ config, status: override ? 200 : 201, statusText: 'OK', headers: {}, data: { file: file.name } });
    }, 260);
    config.cancelToken?.subscribe(cancel);
});

function uploaded(response, file) {
    notice.value = { message: file.name + (response.status === 201 ? ' created' : ' replaced'), code: response.status };
}

function failed(error, file) {
    notice.value = { message: file.name + ': ' + error.message, failed: true };
}

function changeMode() {
    request.value = null;
    notice.value = null;
    failNext.value = false;
}

function useSampleImage() {
    const component = uploader.value;
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 270;
    const context = canvas.getContext('2d');
    if (!context) return;

    context.fillStyle = '#dda48b';
    context.fillRect(0, 0, 360, 270);
    context.fillStyle = '#ffd9a6';
    context.beginPath();
    context.arc(244, 86, 47, 0, 2 * Math.PI);
    context.fill();
    for (const [color, y] of [['#b15d48', 105], ['#884437', 146], ['#5c332c', 192]]) {
        context.fillStyle = color;
        context.beginPath();
        context.moveTo(0, y);
        context.bezierCurveTo(74, y - 58, 223, y + 96, 360, y - 37);
        context.lineTo(360, 270);
        context.lineTo(0, 270);
        context.fill();
    }
    canvas.toBlob(blob => {
        if (blob && component && uploader.value === component) {
            component.addFiles([new File([blob], 'sample-image.png', { type: 'image/png' })]);
        }
    }, 'image/png');
}
</script>

<template>
    <div class="upload-playground">
        <fieldset class="mode-select">
            <legend>Demo operation</legend>
            <div class="mode-switch">
                <label>
                    <input v-model="mode" type="radio" name="upload-operation" value="create" @change="changeMode">
                    <span><upload-icon name="plus" /> Create</span>
                </label>
                <label>
                    <input v-model="mode" type="radio" name="upload-operation" value="update" @change="changeMode">
                    <span><upload-icon name="retry" /> Update</span>
                </label>
            </div>
        </fieldset>

        <div class="demo-tools">
            <code class="endpoint"><strong>{{ method }}</strong><span>{{ url }}</span></code>
            <button class="demo-sample" type="button" @click="useSampleImage">
                <upload-icon name="media" /> Try sample image
            </button>
        </div>

        <section class="component-frame" aria-labelledby="component-caption">
            <h3 id="component-caption">File Upload component</h3>
            <FileUpload :key="mode" ref="uploader" :url="url" :id="updating ? 42 : null"
                :method="method" :multiple="!updating"
                @uploaded="uploaded" @upload-error="failed" />
        </section>

        <div v-if="notice" class="demo-notice" :class="{ 'demo-notice--error': notice.failed }" role="status">
            <upload-icon :name="notice.failed ? 'alert' : 'check'" />
            <span>{{ notice.message }}</span>
            <code v-if="notice.code">HTTP {{ notice.code }}</code>
        </div>

        <details class="demo-options">
            <summary>Request details and test controls</summary>
            <label class="failure-toggle"><input v-model="failNext" type="checkbox"> Fail next upload</label>
            <pre v-if="request"><code>{{ JSON.stringify(request, null, 2) }}</code></pre>
            <p v-else>The multipart request appears here when you start an upload.</p>
        </details>
    </div>
</template>

<style scoped>
.upload-playground { display: grid; gap: .8rem; min-width: 0; }
.mode-select { min-width: 0; padding: 0; margin: 0; border: 0; }
.mode-select legend {
    margin-bottom: .35rem;
    padding: 0;
    font-size: .84rem;
    font-weight: 700;
    color: var(--muted);
}
.mode-switch {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: .2rem;
    padding: .21rem;
    background: #f5efec;
    border: 1px solid #eadfda;
    border-radius: .64rem;
}
.mode-switch label { display: block; position: relative; cursor: pointer; }
.mode-switch input {
    position: absolute;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
}
.mode-switch label span:not(.fu-icon) {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: .38rem;
    min-height: 2.35rem;
    padding: .35rem .5rem;
    border: 1px solid transparent;
    border-radius: .48rem;
    font-size: .89rem;
    font-weight: 650;
    color: #6a5048;
}
.mode-switch input:checked + span {
    border-color: #e8d4cc;
    background: #fff;
    color: var(--accent);
    box-shadow: 0 1px 3px #5e35281b;
}
.mode-switch input:focus-visible + span { outline: 2px solid var(--accent); outline-offset: 1px; }

.demo-tools {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: .45rem .75rem;
}
.endpoint {
    display: inline-flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: .32rem .5rem;
    font-size: .78rem;
    color: #67534b;
}
.endpoint strong {
    padding: .08rem .3rem;
    border-radius: .26rem;
    color: #852f22;
    background: #f9ede7;
}
.demo-sample {
    display: inline-flex;
    gap: .35rem;
    align-items: center;
    min-height: 2rem;
    border: 0;
    background: transparent;
    color: #8d3327;
    font: inherit;
    font-size: .83rem;
    font-weight: 700;
    padding: .25rem;
}
.demo-sample:hover { text-decoration: underline; text-underline-offset: .22em; }

.component-frame {
    margin: 0;
    padding: .62rem .65rem .65rem;
    background: #fcf9f7;
    border: 1px solid #e6d6cf;
    border-radius: .85rem;
}
.component-frame h3 {
    margin: 0 0 .54rem .14rem;
    color: #68504a;
    font-size: .78rem;
    letter-spacing: 0;
    font-weight: 700;
    line-height: 1.35;
}
.demo-options { padding: .58rem .08rem 0; border-top: 1px solid #ede3df; }
.demo-options summary { min-height: 1.75rem; font-size: .84rem; }
.failure-toggle {
    display: inline-flex;
    gap: .45rem;
    align-items: center;
    min-height: 2rem;
    font-size: .86rem;
    color: var(--muted);
    cursor: pointer;
}
.failure-toggle input { accent-color: var(--accent); }
.demo-options p { margin: .24rem 0 0; font-size: .83rem; color: var(--muted); }
.demo-notice {
    display: flex;
    align-items: center;
    gap: .42rem;
    padding: .45rem .6rem;
    border-radius: .42rem;
    background: #e8f3eb;
    color: #215738;
    font-size: .82rem;
    overflow-wrap: anywhere;
}
.demo-notice code { white-space: nowrap; margin-inline-start: auto; }
.demo-notice--error { background: #faebe8; color: #842725; }
</style>

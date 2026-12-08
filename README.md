# Vue File Upload

A Vue 2 component for uploading files selected from the file picker or dropped onto the upload area. It shows per-file status and progress and supports cancellation and retry. Use a bundler with Vue single-file component support.

```sh
npm install @yazan.alnughnugh/file-upload vue@2 axios
```

```vue
<template>
    <div>
        <file-upload url="/attachments" @uploaded="onUploaded" />
        <file-upload :url="'/attachments/' + attachment.id" method="PATCH" :multiple="false"
            :id="attachment.id" accept="image/*" @uploaded="onUploaded" />
    </div>
</template>

<script>
import FileUpload from '@yazan.alnughnugh/file-upload';

export default {
    components: { FileUpload },
    props: { attachment: { type: Object, required: true } },
    methods: {
        onUploaded(response, file) {
            this.$emit('attachment-saved', response.data, file);
        },
    },
};
</script>
```

| Prop | Purpose |
| --- | --- |
| `url` | Upload endpoint, defaults to `/`. |
| `method` | `POST` for create, or `PUT` or `PATCH` for update. |
| `id` | Optional numeric identifier appended to the multipart body. |
| `multiple` | Select several files at a time. Defaults to true. |
| `accept` | File types offered by the browser picker. |
| `label` | Optional hint shown next to the picker. |

Each file gets its own multipart POST with a `file` field. For updates, the component adds `_method=PUT` or `_method=PATCH` so Laravel can read the uploaded file and route the request to the update action. If the endpoint replaces a single file, set `:multiple="false"` to keep a single replacement in the queue.

`uploaded` receives the Axios response and the original File. `upload-error` receives the error and File. Validate file types and sizes on the server and authorize updates. Clearing the list removes local previews and cancels active requests.

If you use Tailwind CSS, include the package's Vue files in its content scan. Run `npm test` with Node.js 22 or newer.

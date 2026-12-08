# Vue File Upload

[![Documentation](https://img.shields.io/badge/documentation-GitHub%20Pages-2854a5)](https://yazan-alnugnugh.github.io/file-upload/)
[![GitHub tag](https://img.shields.io/github/v/tag/yazan-alnugnugh/file-upload?sort=semver&label=GitHub%20tag)](https://github.com/yazan-alnugnugh/file-upload/tags)
[![Build and tests](https://github.com/yazan-alnugnugh/file-upload/actions/workflows/tests.yml/badge.svg)](https://github.com/yazan-alnugnugh/file-upload/actions/workflows/tests.yml)
[![npm version](https://img.shields.io/npm/v/@yazan.alnughnugh/file-upload)](https://www.npmjs.com/package/@yazan.alnughnugh/file-upload)
[![npm downloads per month](https://img.shields.io/npm/dm/@yazan.alnughnugh/file-upload)](https://www.npmjs.com/package/@yazan.alnughnugh/file-upload)
[![ISC license](https://img.shields.io/badge/license-ISC-slate)](https://github.com/yazan-alnugnugh/file-upload/blob/master/package.json)

File Upload is a Vue 2 and Vue 3 component for selecting, previewing, and uploading files. It includes a styled drop zone, image and video previews, and per-file progress, cancellation, and retry. Its styles ship with the Vue component.

[Read the full documentation and try the live Vue 3 playground](https://yazan-alnugnugh.github.io/file-upload/)

## Install

File Upload 1.6 supports **Vue 2.6.14+ or Vue 3.2+** and **Axios 1**. Your application needs a bundler with a single-file component loader for its Vue version. Install the GitHub tag for the Vue 3-compatible version.

```sh
npm install axios@1
npm install github:yazan-alnugnugh/file-upload#v1.6.1
```

The npm badge reflects the version published to the npm registry. The GitHub tag command above installs this release directly.

## Create an attachment

```vue
<script setup>
import { ref } from 'vue';
import FileUpload from '@yazan.alnughnugh/file-upload';

const message = ref('');

function onUploaded(response, file) {
    message.value = file.name + ' uploaded';
    // Read response.data to use the saved attachment in your app.
}

function onUploadError(error, file) {
    message.value = file.name + ' could not be uploaded. Try again.';
    console.error(error);
}
</script>

<template>
    <file-upload url="/attachments" accept="image/*"
        label="Choose an image up to 10 MB"
        @uploaded="onUploaded" @upload-error="onUploadError" />
    <p role="status">{{ message }}</p>
</template>
```

Choose or drop a file, then select **Start upload**. The component sends a multipart POST with a field named `file`. It includes an `id` part when you pass the `id` prop.

## Replace an attachment

```vue
<file-upload
    :url="'/attachments/' + attachment.id"
    method="PATCH"
    :id="attachment.id"
    :multiple="false"
    accept="image/png,image/jpeg"
    @uploaded="onUploaded"
    @upload-error="onUploadError"
/>
```

Use `PUT` or `PATCH` to add Laravel’s multipart `_method` override. Route the request to a controller that validates `file`, authorizes the record update, and stores the new file before removing the previous one. If your backend uses another framework, configure it to accept that multipart POST or enable method override.

## Component API

| Prop | Default | Purpose |
| --- | --- | --- |
| `url` | `/` | Upload endpoint. |
| `method` | `POST` | Create with POST, or use PUT/PATCH for Laravel updates. |
| `id` | `null` | Numeric record ID, included in multipart data if supplied. |
| `multiple` | `true` | Allow multiple files. Set false for one replacement. |
| `accept` | Empty string | File types suggested by the file picker. Validate the file on the server. |
| `label` | Empty string | Optional hint about file types or size. |

- `uploaded(response, file)` fires for each successful Axios request.
- `upload-error(error, file)` fires for failed uploads. Failed and cancelled files remain available for retry.
- Clearing the list cancels in-flight requests and removes local previews.

## Upgrade an existing app to Vue 3

1. Install File Upload 1.6 while your app still uses Vue 2, or install it during your Vue 3 migration. Existing imports, props, and event names work on both versions.
2. Upgrade your app’s Vue loader. For Vite, replace `@vitejs/plugin-vue2` with `@vitejs/plugin-vue` and drop the Vue 2-only `vue-template-compiler`.
3. If the component is registered globally, use `app.component('FileUpload', FileUpload)` on the Vue 3 app instance. Local registration and template usage stay the same.
4. Verify create and update against the real endpoint with authentication, CSRF, and file validation enabled. Test failed uploads, retry, and cancellation.

[Upgrade examples and troubleshooting](https://yazan-alnugnugh.github.io/file-upload/#upgrade)

## Tests

Run `npm test` with Node.js 22 or newer for request helper tests. GitHub Actions also mounts the actual component on Vue 2.7 and Vue 3. To reproduce that check on Vue 3 in the package root:

```sh
npm install --no-save --no-package-lock vue@3.5 @vitejs/plugin-vue@5 axios@1 vite@6 vitest@3 jsdom@26
npm run test:component
```

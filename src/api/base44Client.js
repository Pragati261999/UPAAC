// Minimal stand-in for the Base44 browser SDK. The SPA has no file server, so file
// uploads are turned into data URLs that get stored inline in db.json — which keeps
// the upload UI (library resources, portal logo) working with no backend storage.

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const base44 = {
  integrations: {
    Core: {
      async UploadPublicFile({ file }) {
        return { file_url: await fileToDataUrl(file) };
      },
      async UploadPrivateFile({ file }) {
        return { file_uri: await fileToDataUrl(file) };
      },
      async CreateFileSignedUrl({ file_uri }) {
        // Already a data URL / plain URL in this build — hand it straight back.
        return { signed_url: file_uri, url: file_uri };
      },
    },
  },
};

export default base44;

function bindImagePreviewEvents() {
    if (!imageModal || !imageModalClose || !imageModalDownload) return;

    imageModalClose.addEventListener('click', closeImageModal);
    imageModal.addEventListener('click', function (event) {
        if (event.target === imageModal) closeImageModal();
    });
    imageModalDownload.addEventListener('click', downloadActiveImage);
    if (imageModalCopy) {
        imageModalCopy.addEventListener('click', async function () {
            const imageData = currentData.images[activeImageIndex];
            if (!imageData) return;

            try {
                await copyImageToClipboard(imageData.blob);
                showMessage(tMessage('status.copyImageSuccess', {}, 'Image copied to clipboard!'), 'success');
            } catch (error) {
                console.error('Copy image failed:', error);
                const isUnsupported = error && error.message === 'clipboard-image-unsupported';
                const message = isUnsupported
                    ? tMessage('status.copyImageUnsupported', {}, 'This browser does not support image copy.')
                    : tMessage('status.copyImageFailed', {}, 'Unable to copy image. Please download it.');
                showMessage(message, 'error');
            }
        });
    }
    if (imageModalDownloadOpaquePng) {
        imageModalDownloadOpaquePng.addEventListener('click', function () {
            const imageData = currentData.images[activeImageIndex];
            if (imageData) downloadOpaquePngImage(imageData);
        });
    }

    if (imageModalPrev) {
        imageModalPrev.addEventListener('click', function (event) {
            event.stopPropagation();
            showAdjacentImage(-1);
        });
    }
    if (imageModalNext) {
        imageModalNext.addEventListener('click', function (event) {
            event.stopPropagation();
            showAdjacentImage(1);
        });
    }

    document.addEventListener('keydown', function (event) {
        if (imageModal.classList.contains('hidden')) return;

        if (event.key === 'Escape') {
            closeImageModal();
            return;
        }

        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            showAdjacentImage(-1);
            return;
        }

        if (event.key === 'ArrowRight') {
            event.preventDefault();
            showAdjacentImage(1);
        }
    });

    window.addEventListener('languagechange', function () {
        updateImageModalNavLabels();
        if (!previewContainer.classList.contains('hidden')) {
            displayResult();
        }
    });
}

function openImageModal(imageIndex) {
    showImageAtIndex(imageIndex);
    if (activeImageIndex < 0 || !imageModal) return;
    imageModal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
}

function showImageAtIndex(imageIndex) {
    const imageData = currentData.images[imageIndex];
    if (!imageData || !imageModalPreview || !imageModalFileName) return;

    closeActiveImageObjectUrl();

    activeImageIndex = imageIndex;
    activeImageObjectUrl = URL.createObjectURL(imageData.blob);
    imageModalPreview.src = activeImageObjectUrl;
    imageModalPreview.alt = imageData.name;
    imageModalFileName.textContent = imageData.name;
    updateImageModalNav();
}

function showAdjacentImage(direction) {
    const total = currentData.images.length;
    if (total <= 1 || activeImageIndex < 0) return;

    const nextIndex = (activeImageIndex + direction + total) % total;
    showImageAtIndex(nextIndex);
}

function updateImageModalNav() {
    const canNavigate = currentData.images.length > 1 && activeImageIndex >= 0;
    if (imageModalPrev) imageModalPrev.classList.toggle('hidden', !canNavigate);
    if (imageModalNext) imageModalNext.classList.toggle('hidden', !canNavigate);
    updateImageModalNavLabels();
}

function updateImageModalNavLabels() {
    if (imageModalPrev) {
        imageModalPrev.setAttribute('aria-label', tMessage('preview.previousImage', {}, 'Previous image'));
        imageModalPrev.setAttribute('title', tMessage('preview.previousImage', {}, 'Previous image'));
    }
    if (imageModalNext) {
        imageModalNext.setAttribute('aria-label', tMessage('preview.nextImage', {}, 'Next image'));
        imageModalNext.setAttribute('title', tMessage('preview.nextImage', {}, 'Next image'));
    }
}

function closeImageModal() {
    if (!imageModal || !imageModalPreview || !imageModalFileName) return;

    imageModal.classList.add('hidden');
    imageModalPreview.removeAttribute('src');
    imageModalPreview.alt = '';
    imageModalFileName.textContent = '';
    activeImageIndex = -1;
    closeActiveImageObjectUrl();
    updateImageModalNav();
    document.body.classList.remove('overflow-hidden');
}

function closeActiveImageObjectUrl() {
    if (activeImageObjectUrl) {
        URL.revokeObjectURL(activeImageObjectUrl);
        activeImageObjectUrl = '';
    }
}

function getImageDownloadFileName(imageName) {
    const baseName = (currentData.fileName || '').trim() || 'document';
    return `${baseName}_${imageName}`;
}

function downloadActiveImage() {
    const imageData = currentData.images[activeImageIndex];
    if (!imageData) return;
    saveAs(imageData.blob, getImageDownloadFileName(imageData.name));
}


/* Composite each image onto white before encoding to avoid transparent PNG pixels. */
async function createOpaquePng(imageBlob) {
    const bitmap = await createImageBitmap(imageBlob);
    try {
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Could not create image canvas');
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(bitmap, 0, 0);
        return await new Promise(function (resolve, reject) {
            canvas.toBlob(function (png) {
                if (png) resolve(png);
                else reject(new Error('Could not encode opaque PNG'));
            }, 'image/png');
        });
    } finally {
        bitmap.close();
    }
}

function getOpaquePngFileName(imageName) {
    return imageName.replace(/\.[^./\\]+$/, '') + '_white-bg.png';
}

async function downloadOpaquePngImage(imageData) {
    try {
        const png = await createOpaquePng(imageData.blob);
        saveAs(png, getImageDownloadFileName(getOpaquePngFileName(imageData.name)));
    } catch (error) {
        console.error('Opaque PNG export failed:', error);
        showMessage(tMessage('status.opaquePngFailed', {}, 'Unable to export PNG. Please download the original image.'), 'error');
    }
}

(function () {
  'use strict';

  // Screenshot lightbox.
  var lightbox = document.getElementById('lightbox');
  var lightboxImage = document.getElementById('lightbox-image');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var closeButton = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  var lastFocused = null;

  function openLightbox(src, alt, caption) {
    if (!lightbox || !lightboxImage) return;
    lastFocused = document.activeElement;
    lightboxImage.src = src;
    lightboxImage.alt = alt || '';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (closeButton) closeButton.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxImage) lightboxImage.src = '';
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    lastFocused = null;
  }

  var shotButtons = document.querySelectorAll('.shot-button');
  Array.prototype.forEach.call(shotButtons, function (button) {
    button.addEventListener('click', function () {
      var image = button.querySelector('img');
      openLightbox(
        button.getAttribute('data-lightbox') || (image ? image.src : ''),
        image ? image.alt : '',
        button.getAttribute('data-caption') || ''
      );
    });
  });

  if (lightbox) {
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) closeLightbox();
    });
  }
  if (closeButton) closeButton.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeLightbox();
  });

  // Copy buttons for install commands.
  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        resolve();
      } catch (error) {
        reject(error);
      } finally {
        document.body.removeChild(textarea);
      }
    });
  }

  var copyButtons = document.querySelectorAll('.copy-btn');
  Array.prototype.forEach.call(copyButtons, function (button) {
    var original = button.textContent;
    var timer = null;
    button.addEventListener('click', function () {
      var text = button.getAttribute('data-copy') || '';
      copyText(text).then(function () {
        button.textContent = '已复制';
        button.classList.add('is-copied');
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () {
          button.textContent = original;
          button.classList.remove('is-copied');
          timer = null;
        }, 1600);
      }).catch(function () {
        button.textContent = '复制失败';
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () {
          button.textContent = original;
          timer = null;
        }, 1600);
      });
    });
  });
})();

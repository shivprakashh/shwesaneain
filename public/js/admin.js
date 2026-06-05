function updatePreviewValue(inputName, value) {
  const preview = document.getElementById('previewCard');
  if (!preview) return;

  if (inputName === 'siteName') {
    preview.querySelector('h3').textContent = value;
  }
  if (inputName === 'heroSubtitle') {
    preview.querySelector('p').textContent = value;
  }
  if (inputName === 'heroImage') {
    const img = preview.querySelector('img');
    if (img) img.src = value;
  }
}

function listenInputs() {
  const form = document.getElementById('adminForm');
  if (!form) return;
  const inputs = form.querySelectorAll('input, textarea');
  inputs.forEach((input) => {
    input.addEventListener('input', () => {
      if (input.name === 'accentColor') {
        document.documentElement.style.setProperty('--accent', input.value);
      }
      updatePreviewValue(input.name, input.value);
    });
  });
}

document.addEventListener('DOMContentLoaded', listenInputs);

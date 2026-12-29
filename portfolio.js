// Copy the email address
const copyButton = document.getElementById('copy-email');

copyButton.addEventListener('click', async () => {
  const email = copyButton.previousElementSibling.textContent;
  let message = 'Email copied';
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    message = 'Select the address to copy it';
  }
  copyButton.textContent = message;
  document.getElementById('copy-status').textContent = message;
  setTimeout(() => { copyButton.textContent = 'Copy email'; }, 2500);
});

// On case studies, show which section you are reading
const sectionLinks = [...document.querySelectorAll('.case-nav a')];

if (sectionLinks.length) {
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-20% 0px -70% 0px' });

  sectionLinks.forEach((link) => watcher.observe(document.querySelector(link.hash)));
}

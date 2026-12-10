// SPIKE: point the shared shell at another page (crumb + active nav).
const p = document.documentElement.dataset.page
document.querySelector('.crumb').textContent = { events: 'Events', sources: 'Sources', ai: 'Freshpaint AI' }[p]
document.querySelector('.sub.on')?.classList.add('off')
const label = { events: 'Events', sources: 'Sources', ai: 'Freshpaint AI' }[p]
for (const r of document.querySelectorAll('.navrow')) if (r.querySelector('.label')?.textContent === label) r.classList.add('on')

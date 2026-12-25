// Native controls cannot be drag-selected. Copy their visible label when focused.
document.addEventListener('copy', event => {
  const field = document.activeElement;
  if (!event.clipboardData || !window.getSelection().isCollapsed || !field.matches('button, select')) return;
  const value = field.matches('button') ? field.innerText :
    Array.from(field.selectedOptions, option => option.label).join('\n');
  if (!value.trim()) return;
  event.clipboardData.setData('text/plain', value.trim());
  event.preventDefault();
});

// Dragging across a label should select text without activating the control.
document.addEventListener('click', event => {
  const control = event.target.closest('summary, button, label, a, .collapsible');
  const selection = window.getSelection();
  if (event.detail && control && selection && !selection.isCollapsed && control.contains(selection.anchorNode)) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);
(() => {
  const menu = document.querySelector('.nav-sidebar');
  const compactMenu = matchMedia('(max-width:1199px)');
  function sizeMenu() { menu.open = !compactMenu.matches; }
  sizeMenu();
  compactMenu.addEventListener('change', sizeMenu);
  for (const link of menu.querySelectorAll('a')) {
    if (!document.getElementById(link.hash.slice(1))) {
      link.remove();
      continue;
    }
    link.addEventListener('click', () => { if (compactMenu.matches) menu.open = false; });
  }
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  // The compact layout uses the same cells and values as the wide table.
  for (const table of document.querySelectorAll('main table')) {
    if (table.closest('#kernel-execution') || !table.rows.length) continue;
    let labels, dataRows;
    if (table.classList.contains('paired-table')) {
      const metrics = Array.from(table.tHead.rows[0].cells).slice(1, -1);
      const sides = Array.from(table.tHead.rows[1].cells, cell => cell.textContent.trim());
      labels = ['#'];
      for (const [i, metric] of metrics.entries()) {
        for (const side of sides.slice(i * 2, i * 2 + 2)) labels.push(side + ' · ' + metric.textContent);
      }
      labels.push('差值 · ' + sides.at(-2), '倍率 · ' + sides.at(-1));
      dataRows = table.tBodies[0].rows;
    } else {
      const [header, ...rows] = table.rows;
      if (header.cells.length <= 4 || !Array.from(header.cells).every(c => c.tagName === 'TH' && c.colSpan === 1)) continue;
      labels = Array.from(header.cells, cell => cell.textContent.trim());
      dataRows = rows;
      table.classList.add('compact-table');
    }
    for (const row of dataRows) {
      Array.from(row.cells).forEach((cell, i) => {
        const label = document.createElement('span');
        label.className = 'cell-label';
        label.setAttribute('aria-hidden', 'true');
        label.textContent = labels[i] ?? '';
        cell.prepend(label);
      });
    }
  }
})();

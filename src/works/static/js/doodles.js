const svgNS = 'http://www.w3.org/2000/svg';

function circle(width, height) {
  // Leave a short overlapping stroke where the pen comes back around.
  return `M ${width * .68} -1
    C ${width * .38} -2.6 -4 0 -3 ${height * .57}
    C -2 ${height + 1} ${width * .28} ${height + 2} ${width * .51} ${height + 1.5}
    C ${width * .85} ${height + 1} ${width + 4} ${height} ${width + 3} ${height * .45}
    C ${width + 2} -1 ${width * .63} -2 ${width * .43} .1`;
}

function sparkle(width) {
  return `M ${width + 1} -6
    q .3 4.5 3.8 5 q -3.4 .3 -4.1 4.6 q -.4 -4 -3.8 -4.6 q 3.6 -.8 4.1 -5
    M ${width - 7} -7 q .2 2.4 2.1 2.8 q -2 .1 -2.4 2.5
    q -.1 -2.2 -2.2 -2.6 q 2.1 -.3 2.5 -2.7`;
}

function waveform(width, height) {
  // A compact audio waveform with quiet ends under the introduction.
  const peaks = [0, -.3, .24, -.58, .69, -1, .9, -.42, .24, -.18, .46, -.76, .64, -.32, .2, -.1, 0];
  const step = width / (peaks.length - 1);
  const baseline = height + 1.8;
  let d = `M 0 ${baseline}`;
  for (let i = 1; i < peaks.length; i++) {
    const y = baseline + peaks[i] * height * .21;
    d += ` Q ${step * (i - .21)} ${y} ${step * i} ${y}`;
  }
  return d;
}

function wave(width, height) {
  const count = Math.max(1, Math.round(width / height));
  const step = width / count;
  let d = `M 0 ${height + 1}`;
  for (let i = 0; i < count; i++) {
    const amplitude = height * (i % 2 ? .18 : .22);
    d += ` c ${step * .36} ${-amplitude} ${step * .61} ${amplitude} ${step} 0`;
  }
  return d;
}

function double(width, height) {
  return `M -1 ${height} q ${width * .53} -1.6 ${width + 2} -.3
    M ${width * .94} ${height + 2} q ${-width * .44} -.8 ${-width * .88} .8`;
}

function box(width, height) {
  return `M 3 -1 Q ${width * .45} .5 ${width + 3} -1.5
    l -.6 ${height + 3} Q ${width * .4} ${height} -2 ${height + 2}
    l -.7 ${-height - 3.5} l 9 .3`;
}

function cloud(width, height) {
  const count = Math.max(2, Math.round(width / 15));
  const step = width / count;
  let d = 'M 0 1';
  for (let i = 0; i < count; i++) d += ` q ${step * .42} ${i % 2 ? -4 : -6} ${step} 0`;
  d += ` c 5 0 6 ${height - 2} 0 ${height - 2}`;
  for (let i = 0; i < count; i++) d += ` q ${-step * .55} ${i % 2 ? 6 : 4} ${-step} 0`;
  return d + ` C -5 ${height} -6 1 1 1`;
}

// Small illustrations use a 20 × 18 coordinate system beside the last word.
const generators = new Map([
  ['circle', { draw: circle, duration: 450 }],
  ['sparkle', { draw: sparkle, duration: 300, last: true }],
  ['wave', { draw: wave, duration: 500 }],
  ['waveform', { draw: waveform, duration: 0 }],
  ['double', { draw: double, duration: 450 }],
  ['box', { draw: box, duration: 550 }],
  ['cloud', { draw: cloud, duration: 650 }],
  ['rays', { draw: w => `M ${w - 5} 1 l -1 -4 M ${w - 1} 2 l 3 -5 M ${w + 2} 5 l 4 -1`, duration: 250, last: true }],
  ['arrow', { duration: 450, icon: 'M 19 2 C 18 10 11 13 2 10 M 8 7 L 2 10 L 6 15' }],
  ['note', { duration: 400, icon: `M 8 13.2 C 3 11 1 17 5 16.7 Q 8 16.5 8 13.2
    L 7.6 4 L 17 1.5 L 17.4 11 C 13 9 10 15 14.5 14.5 Q 17.7 14 17.4 11 M 8 6.6 L 17 4` }],
  ['network', { duration: 550, icon: `M 6 6 L 13 3 M 15 5 L 11 13 M 8 13 L 5 8
    M 6 6 a 2.2 2.1 0 1 1 -4.4 0 a 2.2 2.1 0 1 1 4.4 0
    M 17.7 3 a 2.3 2 0 1 1 -4.6 0 a 2.3 2 0 1 1 4.6 0
    M 12 15 a 2.4 2.1 0 1 1 -4.8 0 a 2.4 2.1 0 1 1 4.8 0` }],
  ['cursor', { duration: 400, icon: `M 6 5 L 8 16 L 11 12 L 14 17 L 16.5 15 L 13 10.5 L 18 10 Z
    M 3 3 L 1 1 M 6 2 L 6 -.5 M 9 3 L 11 1 M 3 6 L .5 7` }],
]);

function ink() {
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('doodle-ink');
  return svg;
}

function stroke(d, x = 0, y = 0, scale = 1) {
  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`);
  path.setAttribute('d', d);
  path.setAttribute('pathLength', '1');
  return path;
}

const doodles = new Map();
const bio = document.querySelector('.bio-text-s');
const panel = bio?.closest('.right-panel');
const comments = new Map();

function addComment(element) {
  const paragraph = element.closest('p, h2, h4') || element.parentElement;
  const container = element.closest('.work-title, .work-summary, .bio-text-s, .left-panel-links');
  if (!comments.has(container)) comments.set(container, []);
  const group = comments.get(container);
  const comment = document.createElement('span');
  comment.className = 'doodle-comment';
  const label = document.createElement('span');
  label.textContent = element.dataset.note.trim();
  const arrow = ink();
  comment.append(arrow, label);

  // Keep the text in reading order, outside any annotated link.
  const previous = group.at(-1);
  const block = paragraph.closest('.work-title > a') || paragraph;
  const after = previous?.paragraph === paragraph ? previous.comment : block;
  if (container?.matches('.left-panel-links')) {
    // Keep annotations out of the inline links, even when the links wrap.
    let notes = container.querySelector('.doodle-link-notes');
    if (!notes) {
      notes = document.createElement('span');
      notes.className = 'doodle-link-notes';
      container.prepend(notes);
    }
    notes.append(comment);
  } else if (paragraph === bio) bio.append(comment);
  else if (paragraph.matches('h4')) paragraph.append(comment);
  else after.after(comment);
  group.push({ element, paragraph, comment, arrow });
  return comment;
}

// Align the arrowhead with the final tangent of the curve.
function arrowhead(dx, dy) {
  const scale = 1 / Math.hypot(dx, dy);
  const x = dx * scale;
  const y = dy * scale;
  return `m ${-7*x - 4*y} ${-7*y + 4*x} l ${7*x + 4*y} ${7*y - 4*x} l ${-7*x + 4*y} ${-7*y - 4*x}`;
}

function marginConnector(element, paragraph, rect, origin, sameLine) {
  const rest = document.createRange();
  rest.selectNodeContents(paragraph);
  rest.setStartAfter(element);
  const remaining = Array.from(rest.getClientRects());
  const trailing = remaining.some(r =>
    r.top < rect.bottom && r.bottom > rect.top && r.right > rect.right + 12);
  const lastLine = !remaining.some(r => r.top >= rect.bottom);

  // One continuous sweep from the note, approaching the phrase from above or below.
  const x = rect.right - origin.left + (trailing || sameLine ? 5 : 12);
  let y = rect.top - origin.top + rect.height / 2;
  if (sameLine) y = rect.bottom - origin.top + 4;
  else if (trailing) y = rect.top - origin.top - 1;
  const above = trailing && !sameLine;
  const room = above ? rect.top - paragraph.getBoundingClientRect().top < 8 : lastLine;
  const bend = (above ? -1 : 1) * Math.min(room ? 24 : 7, -x * .14);
  const cx = x * .74;
  const cy = y + bend;
  return `M -5 0 C ${x * .3} ${y * .7 + bend} ${cx} ${cy} ${x} ${y}` + arrowhead(x - cx, y - cy);
}

function inlineConnector(rect, origin, right) {
  // Mirror the same curve along the nearer edge of the paragraph.
  const side = right ? -1 : 1;
  const inset = right ? origin.left - rect.right : rect.left - origin.left;
  const x = Math.max(-2, inset - 3);
  const y = rect.bottom - origin.top + 3;
  const turn = Math.min(20, -y * .45);
  const cx = x * .52 - 6;
  const cy = y + Math.min(7, (x + 3) * .28);
  return `M ${side * 19} 0
    C ${side * 2} 0 ${-side * 10} -5 ${-side * 10} ${-turn}
    C ${-side * 10} ${y + 3} ${side * cx} ${cy} ${side * x} ${y}`
    + arrowhead(side * (x - cx), y - cy);
}

function layoutLinkComments(container, group) {
  const links = [...container.querySelectorAll('.links-item')].flatMap(link => [...link.getClientRects()]);
  if (!links.length) return;
  const left = Math.min(...links.map(r => r.left)) - 12;
  const right = Math.max(...links.map(r => r.right)) + 12;
  for (const { element, comment, arrow } of group) {
    const rect = element.getClientRects()[0];
    if (!rect) continue;
    const circle = element.dataset.doodle === 'circle';
    const targetX = rect.left + rect.width * (circle ? .94 : .5);
    if (circle && group.length === 1) {
      // Keep a lone note near the arrow tip, even on a wide row.
      const bounds = container.getBoundingClientRect();
      const limit = (bounds.width - comment.offsetWidth) / 2;
      const shift = targetX + 14 - (bounds.left + bounds.width / 2);
      comment.style.left = Math.max(-limit, Math.min(shift, limit)) + 'px';
    }
    const origin = arrow.getBoundingClientRect();
    if (rect.top >= links[0].bottom) {
      // Approach a wrapped row from its outer edge, clear of the links above.
      const row = links.filter(r => r.top < rect.bottom && r.bottom > rect.top);
      const side = rect.left - row[0].left < row.at(-1).right - rect.right ? -1 : 1;
      const x = (side < 0 ? rect.left : rect.right) + side * 9 - origin.left;
      const y = rect.top + rect.height / 2 - origin.top;
      const label = comment.getBoundingClientRect();
      const turn = (side < 0 ? left : right) - origin.left;
      const fromSide = side * turn > label.width / 2 + 10;
      const startX = fromSide ? side * (label.width / 2 + 3) : 0;
      const startY = fromSide ? -label.height / 2 : 0;
      const path = `M ${startX} ${startY}
        C ${turn} ${startY} ${turn} 4 ${turn} ${y / 2}
        S ${turn} ${y} ${x} ${y}`;
      arrow.replaceChildren(stroke(path + arrowhead(-side, 0)));
      continue;
    }
    // Approach the circle's upper-right shoulder from above and to the right.
    const x = targetX - origin.left;
    const y = rect.top - origin.top - (circle ? 2 : 5);
    const bend = x > 0 ? 1 : -1;
    const cx = x + (circle ? 10 : bend * 6);
    const cy = y * .55;
    const startX = circle ? x * .45 + 10 : bend * 16;
    const path = `M 0 0 C ${startX} 2 ${cx} ${cy} ${x} ${y}`;
    arrow.replaceChildren(stroke(path + arrowhead(x - cx, y - cy)));
  }
}

function layoutComments(container, group) {
  if (container.matches('.left-panel-links')) return layoutLinkComments(container, group);
  const bounds = container.getBoundingClientRect();
  const space = container === bio && panel ? panel.getBoundingClientRect().right - bounds.right : 0;
  const wide = space >= 160;
  container.classList.toggle('doodle-margins', wide);
  if (wide) container.style.setProperty('--note-width', Math.min(200, space - 50) + 'px');
  else container.style.removeProperty('min-height');

  let next = 0;
  let previousBottom = -Infinity;
  let previousRight;
  for (const { element, comment, paragraph, arrow } of group) {
    const rect = Array.from(element.getClientRects()).at(-1);
    if (!rect) continue;
    // Alternate sides for successive notes under the same title or summary.
    let right = !wide && bounds.right - rect.right < rect.left - bounds.left;
    if (container !== bio && previousRight !== undefined) right = !previousRight;
    previousRight = right;
    comment.classList.toggle('doodle-right', right);
    if (wide) {
      const top = Math.max(next, rect.top - bounds.top - 26);
      comment.style.setProperty('--note-top', top + 'px');
      next = top + comment.getBoundingClientRect().height + 12;
    }
    const origin = arrow.getBoundingClientRect();
    const path = wide
      ? marginConnector(element, paragraph, rect, origin, rect.top < previousBottom)
      : inlineConnector(rect, origin, right);
    arrow.replaceChildren(stroke(path));
    previousBottom = rect.bottom;
  }
  if (wide) container.style.minHeight = next + 'px';
}

function draw() {
  for (const [container, group] of comments) {
    if (container) layoutComments(container, group);
  }
  const updates = [];
  for (const [element, { svg, shape }] of doodles) {
    const origin = svg.getBoundingClientRect();
    const lines = Array.from(element.getClientRects()).filter(rect => rect.width && rect.height);
    const fragments = shape.icon || shape.last ? lines.slice(-1) : lines;
    const paths = fragments.map(rect => {
      const y = rect.top - origin.top;
      if (shape.icon) {
        const size = parseFloat(getComputedStyle(element).paddingRight);
        return stroke(shape.icon, rect.right - origin.left - size, y + (rect.height - size * .9) / 2, size / 20);
      }
      return stroke(shape.draw(rect.width, rect.height), rect.left - origin.left, y);
    });
    updates.push({ svg, paths });
  }
  // Keep the SVG and its transition across reflows.
  for (const { svg, paths } of updates) svg.replaceChildren(...paths);
}

const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    const { svg, comment } = doodles.get(target);
    svg.classList.remove('doodle-pending');
    comment?.classList.remove('doodle-pending');
    observer.unobserve(target);
  }
});

const resize = 'ResizeObserver' in window && new ResizeObserver(draw);
const orders = new Map();
for (const element of document.querySelectorAll('[data-doodle]')) {
  const type = element.dataset.doodle;
  const shape = generators.get(type === 'wave' && element.hasAttribute('data-waveform') ? 'waveform' : type);
  if (!shape) continue;

  const svg = ink();
  element.classList.add('doodle-anchor');
  if (shape.icon) element.classList.add('doodle-icon');
  element.append(svg);
  const comment = element.dataset.note?.trim() ? addComment(element) : null;
  doodles.set(element, { svg, shape, comment });

  if (observer && (shape.duration || comment)) {
    // Each work card and homepage section starts its own sequence.
    const section = element.closest('.work-block, #showWorkBody, .bio-text-s, .article-container, .landing-text, .left-panel-links');
    const order = orders.get(section) || 0;
    orders.set(section, order + 1);
    const delay = order * 150;
    if (shape.duration) {
      svg.classList.add('doodle-pending');
      svg.style.setProperty('--doodle-duration', shape.duration + 'ms');
      svg.style.setProperty('--doodle-delay', delay + 'ms');
    }
    if (comment) {
      comment.classList.add('doodle-pending');
      comment.style.setProperty('--doodle-delay', (delay + shape.duration) + 'ms');
    }
    observer.observe(element);
  }
  if (resize) {
    let container = element.parentElement;
    while (getComputedStyle(container).display === 'inline') container = container.parentElement;
    resize.observe(container);
    if (comment) resize.observe(comment);
  }
}

if (resize && panel) resize.observe(panel);
if (!resize) window.addEventListener('resize', draw);
document.fonts?.ready.then(draw);
draw();

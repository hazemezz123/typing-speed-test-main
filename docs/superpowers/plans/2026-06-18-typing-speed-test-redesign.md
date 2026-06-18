# Typing Speed Test Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the typing test app to match the supplied dark desktop reference while keeping the existing typing, scoring, and persistence behavior intact.

**Architecture:** Keep the current single-page structure and interaction logic. Update the HTML only where needed for the header and stat/control hierarchy, then replace the CSS with a darker editorial system that reproduces the screenshot's spacing, borders, and pill controls. Leave the JavaScript logic mostly unchanged so the behavior stays stable while the surface is redesigned.

**Tech Stack:** HTML, CSS, vanilla JavaScript, localStorage

---

### Task 1: Rework the top chrome

**Files:**
- Modify: `index.html:12-67`

- [ ] **Step 1: Update the header markup**

```html
<header class="header">
  <div class="brand-lockup">
    <img src="./assets/images/logo-large.svg" alt="Typing Speed Test" class="logo-large">
    <p class="brand-tagline">Type as fast as you can in 60 seconds</p>
  </div>
  <div class="personal-best">
    <img src="./assets/images/icon-personal-best.svg" alt="" aria-hidden="true" class="pb-icon">
    <div class="pb-text">
      <span class="pb-label">Personal best:</span>
      <span class="pb-value"><span class="pb-wpm">0</span> WPM</span>
    </div>
  </div>
</header>
```

- [ ] **Step 2: Rework the stats and control row markup**

```html
<section class="stats-bar" aria-label="Live typing stats">
  <div class="stat"><span class="stat-label">WPM:</span><span class="stat-value" id="wpm">0</span></div>
  <div class="stat"><span class="stat-label">Accuracy:</span><span class="stat-value" id="accuracy">100%</span></div>
  <div class="stat"><span class="stat-label">Time:</span><span class="stat-value" id="time">0:60</span></div>
</section>
```

```html
<section class="controls" aria-label="Test settings">
  <div class="control-group difficulty-group">
    <span class="control-label">Difficulty:</span>
    <div class="dropdown" id="difficulty-dropdown">
      <button class="dropdown-toggle" id="difficulty-toggle" aria-haspopup="listbox" aria-expanded="false">
        <span class="dropdown-value" id="difficulty-value">Easy</span>
        <img src="./assets/images/icon-down-arrow.svg" alt="" class="dropdown-arrow">
      </button>
      <ul class="dropdown-menu" id="difficulty-menu" role="listbox">
        <li class="dropdown-item active" role="option" data-value="easy">Easy</li>
        <li class="dropdown-item" role="option" data-value="medium">Medium</li>
        <li class="dropdown-item" role="option" data-value="hard">Hard</li>
      </ul>
    </div>
  </div>
  <div class="control-group mode-group">
    <span class="control-label">Mode:</span>
    <div class="mode-buttons">
      <button class="mode-btn active" data-mode="timed">Timed (60s)</button>
      <button class="mode-btn" data-mode="passage">Passage</button>
    </div>
  </div>
  <button class="restart-btn" id="restart-btn" aria-label="Restart test">
    <img src="./assets/images/icon-restart.svg" alt="" aria-hidden="true">
  </button>
</section>
```

- [ ] **Step 3: Verify the header reads like the reference before moving on**

Run: inspect the rendered top bar in the browser preview
Expected: left-aligned title block, right-aligned personal best, compact inline stats, and pill controls on one row

### Task 2: Rebuild the visual skin

**Files:**
- Modify: `style.css:1-687`

- [ ] **Step 1: Rebind the palette to a dark canvas**

```css
:root {
  --neutral-900: hsl(0, 0%, 7%);
  --neutral-800: hsl(0, 0%, 11%);
  --neutral-500: hsl(0, 0%, 61%);
  --neutral-400: hsl(0, 0%, 75%);
  --neutral-0: hsl(0, 0%, 97%);
  --blue-600: hsl(214, 100%, 58%);
  --blue-400: hsl(214, 100%, 68%);
  --red-500: hsl(354, 70%, 58%);
  --green-500: hsl(140, 63%, 57%);
  --yellow-400: hsl(49, 100%, 72%);
}
```

- [ ] **Step 2: Restyle the shell, stats, controls, and passage area**

```css
body {
  background: var(--neutral-900);
  color: var(--neutral-0);
  min-height: 100vh;
}

.header,
.main {
  max-width: 1220px;
  width: 100%;
  margin: 0 auto;
}

.stats-bar {
  display: flex;
  align-items: baseline;
  gap: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.stat {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.dropdown-toggle,
.mode-btn,
.restart-btn {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 999px;
}

.dropdown-toggle.open,
.dropdown-item.active,
.mode-btn.active {
  border-color: var(--blue-600);
  color: var(--neutral-0);
}

.passage-container {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding-top: 2rem;
}
```

- [ ] **Step 3: Make the start state feel blurred and centered**

```css
.passage-container:not(.active) .passage-text {
  filter: blur(6px);
  opacity: 0.45;
}

.start-overlay {
  background: transparent;
  backdrop-filter: none;
}

.start-btn {
  box-shadow: 0 12px 28px rgba(47, 117, 255, 0.24);
}
```

- [ ] **Step 4: Rework results and mobile collapse**

```css
@media (max-width: 768px) {
  .stats-bar,
  .controls {
    flex-wrap: wrap;
  }

  .mode-buttons {
    flex-wrap: wrap;
  }
}
```

### Task 3: Keep behavior stable

**Files:**
- Modify: `script.js:1-392` only if needed for copy or state defaults

- [ ] **Step 1: Leave the typing logic, scoring, and persistence untouched unless the new markup requires a selector change**

```js
// No functional changes unless a renamed selector needs to be re-bound.
```

- [ ] **Step 2: Confirm the UI still supports start, restart, difficulty changes, mode toggles, and results overlays**

Run: load the app and exercise each control
Expected: no console errors, the passage still renders, and state resets still work

### Task 4: Verify the redesign against the reference

**Files:**
- Check: `index.html`, `style.css`, `script.js`

- [ ] **Step 1: Compare the rendered page to `design/desktop-not-started.jpg`**

Run: visually compare the header spacing, stat line, pill controls, and blurred passage start state
Expected: the app reads like the reference at a glance

- [ ] **Step 2: Check mobile behavior**

Run: reduce viewport below 768px and then below 375px
Expected: no horizontal scroll, the top chrome wraps cleanly, and controls remain usable

- [ ] **Step 3: Final sanity pass**

Run: type a short passage, backspace, restart, and finish a test
Expected: the new skin does not break the existing interactions

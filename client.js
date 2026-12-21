window.__ModuleLoader__.load({
  id: "@local/dsh-novel-panel",
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
var be=Object.defineProperty;var ot=Object.getOwnPropertyDescriptor;var at=Object.getOwnPropertyNames;var rt=Object.prototype.hasOwnProperty;var it=(n,t)=>{for(var o in t)be(n,o,{get:t[o],enumerable:!0})},st=(n,t,o,g)=>{if(t&&typeof t=="object"||typeof t=="function")for(let f of at(t))!rt.call(n,f)&&f!==o&&be(n,f,{get:()=>t[f],enumerable:!(g=ot(t,f))||g.enumerable});return n};var lt=n=>st(be({},"__esModule",{value:!0}),n);var zt={};it(zt,{apply:()=>Ft,inject:()=>It});module.exports=lt(zt);var D=require("react");var Pe=`/* Novel Panel styles: DSH theme tokens only, no literal colors. */

.np-root {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  padding-top: var(--dsh-frame-top-clearance, 0px);
  color: var(--dsw-alias-label-primary);
  font-size: var(--dsh-content-font-size, 14px);
  background: var(--dsw-alias-bg-base);
}

.np-root.is-dragging {
  user-select: none;
  cursor: grabbing;
}

.np-topbar {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: 8px 12px;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px 8px calc(12px + var(--dsh-frame-leading-clearance, 0px));
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.np-topbar-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  min-width: 0;
}

.np-topbar-right {
  margin-left: auto;
}

.np-brand {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  margin-right: 2px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}

.np-select,
.np-btn {
  box-sizing: border-box;
  height: 28px;
  padding: 3px 8px;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
}

.np-select {
  max-width: 180px;
}

.np-project-select {
  min-width: 110px;
}

.np-btn {
  cursor: pointer;
  white-space: nowrap;
}

.np-btn:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2);
}

.np-btn:disabled {
  cursor: default;
  opacity: 0.5;
}

.np-btn.is-primary {
  color: var(--dsw-alias-bg-base);
  background: var(--dsw-alias-brand-primary);
  border-color: var(--dsw-alias-brand-primary);
}

.np-btn.is-primary:hover:not(:disabled) {
  background: var(--dsw-alias-brand-primary);
  opacity: 0.9;
}

.np-btn.is-danger {
  color: var(--dsw-alias-state-error-primary);
  border-color: var(--dsw-alias-state-error-primary);
}

.np-stats {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  white-space: nowrap;
}

.np-banner {
  display: flex;
  flex: none;
  gap: 8px;
  align-items: center;
  padding: 6px 12px;
  font-size: 12px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.np-banner > span {
  flex: 1;
  min-width: 0;
}

.np-banner.is-error {
  color: var(--dsw-alias-state-error-primary);
}

.np-banner.is-notice {
  color: var(--dsw-alias-label-secondary);
}

.np-workspace {
  position: relative;
  display: flex;
  flex: 1;
  min-width: 0;
  min-height: 0;
  padding: 8px;
  overflow: hidden;
}

.np-empty {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 24px;
  overflow: auto;
  color: var(--dsw-alias-label-secondary);
  text-align: center;
}

.np-empty-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  width: 100%;
  max-width: 420px;
}

.np-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
}

.np-empty-card h2 {
  margin: 4px 0 0;
  color: var(--dsw-alias-label-primary);
  font-size: 17px;
  font-weight: 600;
}

.np-empty-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
}

.np-empty-actions {
  display: flex;
  gap: 8px;
  margin-top: 6px;
}

.np-empty-recent {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  margin-top: 14px;
  text-align: left;
}

.np-empty-recent h3,
.np-dialog-section h3 {
  margin: 0 0 4px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 600;
}

.np-split {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
}

.np-split.np-column {
  flex-direction: column;
}

.np-split-child {
  display: flex;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.np-divider {
  position: relative;
  z-index: 2;
  flex: none;
  background: transparent;
}

.np-row > .np-divider {
  width: 6px;
  cursor: col-resize;
}

.np-column > .np-divider {
  height: 6px;
  cursor: row-resize;
}

.np-divider:hover,
.np-divider:active {
  background: var(--dsw-alias-border-l2);
}

.np-divider:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}

.np-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
}

.np-panel.is-active {
  border-color: var(--dsw-alias-border-l2);
}

.np-panel.is-dragging {
  opacity: 0.6;
}

.np-panel-head {
  display: flex;
  flex: none;
  gap: 1px;
  align-items: center;
  min-height: 30px;
  padding: 3px 6px 3px 6px;
  background: var(--dsw-alias-bg-layer-2);
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.np-grip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  color: var(--dsw-alias-label-secondary);
  border-radius: 4px;
  cursor: grab;
  touch-action: none;
}

.np-grip:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-border-l1);
}

.np-panel-title {
  flex: 1;
  min-width: 0;
  margin-left: 4px;
  overflow: hidden;
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.np-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  line-height: 1;
  background: transparent;
  border: 0;
  border-radius: 4px;
  cursor: pointer;
}

.np-icon-btn:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-border-l1);
}

.np-icon-btn:disabled {
  cursor: default;
  opacity: 0.35;
}

.np-panel-body {
  display: flex;
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.np-panel-message {
  padding: 16px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.np-panel-error {
  flex: none;
  padding: 6px 10px;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

/* Outline */

.np-outline {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  padding: 8px;
  overflow: auto;
}

.np-outline-toolbar {
  display: flex;
  flex: none;
  gap: 6px;
  align-items: center;
}

.np-outline-search {
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  height: 26px;
  padding: 2px 8px;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  outline: none;
}

.np-outline-search:focus {
  border-color: var(--dsw-alias-brand-primary);
}

.np-outline-filter {
  flex: none;
  max-width: 108px;
  height: 26px;
  padding: 1px 4px;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 11px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  outline: none;
}

.np-distribution {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: 4px 8px;
  align-items: center;
  font-size: 11px;
}

.np-distribution-total {
  color: var(--dsw-alias-label-primary);
  white-space: nowrap;
}

.np-distribution-track {
  display: flex;
  flex: 1;
  min-width: 60px;
  height: 4px;
  overflow: hidden;
  background: var(--dsw-alias-border-l1);
  border-radius: 2px;
}

.np-distribution-seg {
  display: block;
  height: 100%;
}

.np-distribution-seg.is-draft {
  background: var(--dsw-alias-state-idle-primary);
}

.np-distribution-seg.is-writing {
  background: var(--dsw-alias-state-warn-primary);
}

.np-distribution-seg.is-done {
  background: var(--dsw-alias-state-success-primary);
}

.np-distribution-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 8px;
  width: 100%;
  color: var(--dsw-alias-label-secondary);
}

.np-distribution-legend > span {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  white-space: nowrap;
}

.np-collapse-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  padding: 0;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  border: 0;
  border-radius: 4px;
  cursor: pointer;
}

.np-collapse-btn:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-border-l1);
}

.np-collapse-btn svg {
  transform: rotate(0deg);
  transition: transform 120ms ease;
}

.np-collapse-btn.is-open svg {
  transform: rotate(90deg);
}

.np-volume-head {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: space-between;
  padding: 2px 4px 4px;
}

.np-volume-title {
  margin: 0;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: default;
}

.np-volume-meta {
  flex: none;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  white-space: nowrap;
}
.np-link-btn {
  display: inline-flex;
  gap: 3px;
  align-items: center;
  padding: 2px 4px;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 11px;
  white-space: nowrap;
  background: transparent;
  border: 0;
  border-radius: 4px;
  cursor: pointer;
}

.np-link-btn:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-border-l1);
}

.np-chapter {
  margin-bottom: 4px;
}

.np-chapter-head {
  display: flex;
  gap: 2px;
  align-items: center;
  min-height: 26px;
  padding: 1px 2px 1px 6px;
  font-size: 12px;
  font-weight: 600;
}

.np-chapter-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.np-chapter-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 2px 8px 6px 10px;
}

.np-chapter-summary {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.np-chapter-progress {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.np-chapter-progress-text {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
}

.np-progress-track {
  display: block;
  height: 3px;
  overflow: hidden;
  background: var(--dsw-alias-border-l1);
  border-radius: 2px;
}

.np-progress-fill {
  display: block;
  height: 100%;
  background: var(--dsw-alias-brand-primary);
  border-radius: 2px;
}

.np-empty-hint {
  padding: 4px 10px 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}

.np-scene {
  display: flex;
  gap: 2px;
  align-items: stretch;
  border-radius: 6px;
}

.np-scene:hover {
  background: var(--dsw-alias-bg-layer-2);
}

.np-scene.is-active {
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary);
}

.np-scene-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 5px 6px 5px 10px;
  color: inherit;
  font: inherit;
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: 6px;
  cursor: pointer;
}

.np-scene-title {
  overflow: hidden;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.np-scene-meta {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
}

.np-status-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  background: var(--dsw-alias-state-idle-primary);
  border-radius: 50%;
}

.np-status-dot.is-draft {
  background: var(--dsw-alias-state-idle-primary);
}

.np-status-dot.is-writing {
  background: var(--dsw-alias-state-warn-primary);
}

.np-status-dot.is-done {
  background: var(--dsw-alias-state-success-primary);
}

.np-scene-more {
  align-self: center;
  margin-right: 2px;
  opacity: 0.55;
}

.np-scene:hover .np-scene-more,
.np-scene-more:focus-visible {
  opacity: 1;
}

.np-rename-input {
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  height: 26px;
  margin: 0 2px;
  padding: 2px 6px;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-brand-primary);
  border-radius: 4px;
  outline: none;
}

.np-menu {
  position: fixed;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  min-width: 132px;
  padding: 4px;
  background: var(--dsw-alias-bg-overlay);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
}

.np-menu-item {
  padding: 6px 10px;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: 5px;
  cursor: pointer;
}

.np-menu-item:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2);
}

.np-menu-item:disabled {
  cursor: default;
  opacity: 0.4;
}

.np-menu-item.is-danger {
  color: var(--dsw-alias-state-error-primary);
}

/* Editor */

.np-editor {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.np-editor-head {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  padding: 5px 8px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.np-editor-title {
  flex: 1;
  min-width: 80px;
  padding: 3px 6px;
  color: inherit;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 4px;
}

.np-editor-title:hover,
.np-editor-title:focus {
  background: var(--dsw-alias-bg-base);
  border-color: var(--dsw-alias-border-l1);
  outline: none;
}

.np-status-select {
  height: 24px;
  padding: 1px 4px;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 11px;
  background: transparent;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 4px;
}

.np-editor-status {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  white-space: nowrap;
}

.np-editor-status.is-dirty {
  color: var(--dsw-alias-state-warn-primary);
}

.np-editor-status.is-conflict {
  color: var(--dsw-alias-state-error-primary);
}

.np-editor-error {
  flex: none;
  padding: 6px 10px;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.np-editor-text {
  box-sizing: border-box;
  flex: 1;
  width: 100%;
  min-height: 0;
  padding: 20px 24px;
  resize: none;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: var(--dsh-content-font-size, 15px);
  line-height: 1.9;
  background: var(--dsw-alias-bg-base);
  border: 0;
  outline: none;
}

.np-editor-text:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}

.np-editor-foot {
  display: flex;
  flex: none;
  justify-content: flex-end;
  padding: 3px 10px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}

/* Chat */

.np-chat {
  display: flex;
  flex: 1;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  background: var(--dsw-alias-bg-base);
  isolation: isolate;
}

.np-chat-toolbar {
  display: flex;
  flex: none;
  gap: 6px;
  padding: 5px 8px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.np-chat-toolbar select {
  flex: 1;
  min-width: 0;
  height: 24px;
  padding: 1px 4px;
  color: inherit;
  font: inherit;
  font-size: 12px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 4px;
}

.np-quote-bar {
  display: flex;
  flex: none;
  gap: 6px;
  align-items: center;
  padding: 5px 8px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.np-quote-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.np-chat-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.np-chat-body > * {
  flex: 1;
  min-height: 0;
}

/* Drag-to-split overlay */

.np-drop {
  position: absolute;
  z-index: 5;
  pointer-events: none;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent);
  border: 2px solid var(--dsw-alias-brand-primary);
  border-radius: 6px;
}

.np-drop-left { top: 0; left: 0; width: 50%; height: 100%; }
.np-drop-right { top: 0; right: 0; width: 50%; height: 100%; }
.np-drop-top { top: 0; left: 0; width: 100%; height: 50%; }
.np-drop-bottom { bottom: 0; left: 0; width: 100%; height: 50%; }
.np-drop-center { inset: 8px; }

.np-drag-ghost {
  position: fixed;
  z-index: 1001;
  padding: 4px 10px;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  pointer-events: none;
  background: var(--dsw-alias-bg-overlay);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  box-shadow: 0 6px 18px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);
}

/* Dialogs */

.np-modal-mask {
  position: fixed;
  z-index: 1100;
  display: flex;
  inset: 0;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 55%, transparent);
}

.np-modal {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 420px;
  max-height: 80vh;
  overflow: hidden;
  background: var(--dsw-alias-bg-overlay);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  box-shadow: 0 12px 40px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);
}

.np-modal-head {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px 8px;
}

.np-modal-head h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.np-modal-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 4px 14px 12px;
  overflow: auto;
  font-size: 13px;
}

.np-modal-body p {
  margin: 0;
  line-height: 1.6;
}

.np-modal-foot {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  padding: 10px 14px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}

.np-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
}

.np-field > span {
  color: var(--dsw-alias-label-secondary);
}

.np-field select {
  box-sizing: border-box;
  width: 100%;
  height: 30px;
  padding: 4px 8px;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  outline: none;
}

.np-summary-input {
  box-sizing: border-box;
  width: 100%;
  min-height: 72px;
  padding: 6px 8px;
  resize: vertical;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 1.5;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  outline: none;
}

.np-summary-input:focus {
  border-color: var(--dsw-alias-brand-primary);
}

.np-detail-textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 54px;
  padding: 6px 8px;
  resize: vertical;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 1.5;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  outline: none;
}

.np-detail-textarea:focus {
  border-color: var(--dsw-alias-brand-primary);
}

.np-field input {
  box-sizing: border-box;
  width: 100%;
  height: 30px;
  padding: 4px 8px;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  outline: none;
}

.np-field input:focus {
  border-color: var(--dsw-alias-brand-primary);
}

.np-field-row {
  display: flex;
  gap: 6px;
  align-items: center;
}

.np-field-row input {
  flex: 1;
  min-width: 0;
}

.np-field-row .np-btn {
  height: 30px;
  flex: none;
}

.np-dialog-section {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.np-project-row {
  display: flex;
  flex-direction: column;
  gap: 1px;
  width: 100%;
  padding: 6px 8px;
  color: inherit;
  font: inherit;
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: 6px;
  cursor: pointer;
}

.np-project-row:hover {
  background: var(--dsw-alias-bg-layer-2);
}

.np-project-row-title {
  font-size: 13px;
}

.np-project-row-path {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Selection action menu */

.np-selection-menu {
  position: fixed;
  z-index: 1000;
  display: flex;
  flex-direction: row;
  gap: 4px;
  padding: 4px;
  background: var(--dsw-alias-bg-overlay);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
}

.np-selection-menu .np-btn {
  height: 26px;
  font-size: 12px;
}

/* Anchors */

.np-anchors {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: auto;
}

.np-anchors-empty {
  padding: 16px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.6;
}

.np-anchors-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
}

.np-anchor {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 8px 10px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
}

.np-anchor-head {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: space-between;
  min-width: 0;
}

.np-anchor-scene {
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.np-anchor-status {
  flex: none;
  padding: 1px 6px;
  font-size: 11px;
  border-radius: 10px;
}

.np-anchor-status.is-pending {
  color: var(--dsw-alias-state-warn-primary);
  background: var(--dsw-alias-bg-layer-2);
}

.np-anchor-status.is-ready {
  color: var(--dsw-alias-state-success-primary);
  background: var(--dsw-alias-bg-layer-2);
}

.np-anchor-status.is-failed {
  color: var(--dsw-alias-state-error-primary);
  background: var(--dsw-alias-bg-layer-2);
}

.np-anchor-excerpt {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 1.6;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.np-anchor-error {
  color: var(--dsw-alias-state-error-primary);
  font-size: 11px;
  line-height: 1.5;
}

.np-anchor-coords {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 8px;
}

.np-anchor-coord {
  display: inline-flex;
  gap: 4px;
  min-width: 0;
  font-size: 11px;
  line-height: 1.5;
}

.np-anchor-coord-label {
  flex: none;
  color: var(--dsw-alias-label-secondary);
}

.np-anchor-coord-label::after {
  content: '\xB7';
  margin-left: 4px;
}

.np-anchor-actions {
  display: flex;
  gap: 8px;
  align-items: center;
  padding-top: 4px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}

.np-link-btn.is-danger {
  color: var(--dsw-alias-state-error-primary);
}
`;var ke=0;function te(n){return ke+=1,`${n}-${Date.now().toString(36)}-${ke.toString(36)}`}function ne(n,t,o={}){return{type:"panel",panel:{id:n,kind:t,params:o}}}function me(){return{root:{type:"split",id:"split-root",dir:"row",ratio:.2,children:[ne("p-outline","outline"),{type:"split",id:"split-main",dir:"row",ratio:.62,children:[ne("p-editor","editor"),ne("p-chat","chat")]}]},activePanelId:"p-editor"}}function Se(n){if(n==="default")return me();if(n==="focus"){let g=ne(te("panel"),"editor");return{root:g,activePanelId:g.panel.id}}if(n==="outline"){let g=ne(te("panel"),"outline"),f=ne(te("panel"),"editor");return{root:{type:"split",id:te("split"),dir:"row",ratio:.25,children:[g,f]},activePanelId:f.panel.id}}let t=ne(te("panel"),"editor"),o=ne(te("panel"),"chat");return{root:{type:"split",id:te("split"),dir:"row",ratio:.62,children:[t,o]},activePanelId:t.panel.id}}function se(n){return n.type==="panel"?[n.panel]:[...se(n.children[0]),...se(n.children[1])]}function ce(n){return n.type==="panel"?n.panel.id:ce(n.children[0])??ce(n.children[1])}function re(n,t){return n.type==="panel"?n.panel.id===t?n.panel:null:re(n.children[0],t)??re(n.children[1],t)}function ge(n,t){if(n.type==="panel"){let f=t(n.panel);return f===n.panel?n:{type:"panel",panel:f}}let o=ge(n.children[0],t),g=ge(n.children[1],t);return o===n.children[0]&&g===n.children[1]?n:{...n,children:[o,g]}}function ue(n,t,o){if(n.type==="panel")return n.panel.id===t?o(n):n;if(n.id===t)return o(n);let g=ue(n.children[0],t,o),f=ue(n.children[1],t,o);return g===n.children[0]&&f===n.children[1]?n:{...n,children:[g,f]}}function fe(n,t){if(n.type==="panel")return n.panel.id===t?null:n;let o=fe(n.children[0],t),g=fe(n.children[1],t);return o===null&&g===null?null:o===null?g:g===null?o:o===n.children[0]&&g===n.children[1]?n:{...n,children:[o,g]}}function je(n,t){return t!==null&&re(n.root,t)===null||n.activePanelId===t?n:{...n,activePanelId:t}}function Ne(n,t,o){let g=Math.min(.9,Math.max(.1,o)),f=ue(n.root,t,y=>y.type!=="split"||Math.abs(y.ratio-g)<5e-4?y:{...y,ratio:g});return f===n.root?n:{...n,root:f}}function we(n,t,o,g,f={}){if(!re(n.root,t))return n;let k=ne(te("panel"),g,f);return{root:ue(n.root,t,d=>({type:"split",id:te("split"),dir:o,ratio:.5,children:[d,k]})),activePanelId:k.panel.id}}function Ce(n,t,o={}){let g=n.activePanelId??ce(n.root);if(g===null||re(n.root,g)===null){let f=ne(te("panel"),t,o);return{root:f,activePanelId:f.panel.id}}return we(n,g,"row",t,o)}function De(n,t){let o=fe(n.root,t);if(o===null)return n;let g=n.activePanelId===t?ce(o):n.activePanelId;return{root:o,activePanelId:g}}function Ae(n,t,o,g){if(t===o)return n;let f=re(n.root,t),y=re(n.root,o);if(!f||!y)return n;if(g==="center")return{root:ge(n.root,x=>x.id===t?y:x.id===o?f:x),activePanelId:t};let k=fe(n.root,t);if(k===null)return n;let s=ne(t,f.kind,f.params);return{root:ue(k,o,p=>{if(p.type!=="panel")return p;let x=g==="left"||g==="right"?"row":"column",m=g==="left"||g==="top"?[s,p]:[p,s];return{type:"split",id:te("split"),dir:x,ratio:.5,children:m}}),activePanelId:t}}function Le(n,t,o){let g=ge(n.root,f=>{if(f.id!==t)return f;let y={...f.params,...o};return{...f,params:y}});return g===n.root?n:{...n,root:g}}function Ie(n){if(typeof n!="object"||n===null)return null;let t=n;if(typeof t.root!="object"||t.root===null)return null;let o=new Set,g=(y,k)=>{if(k>40||typeof y!="object"||y===null)return!1;let s=y;if(s.type==="panel"){let d=s.panel;return!d||typeof d.id!="string"||typeof d.kind!="string"||o.has(d.id)||typeof d.params!="object"||d.params===null?!1:(o.add(d.id),!0)}if(s.type==="split"){if(typeof s.id!="string"||s.dir!=="row"&&s.dir!=="column"||typeof s.ratio!="number"||!Number.isFinite(s.ratio))return!1;let d=s.children;return!Array.isArray(d)||d.length!==2?!1:g(d[0],k+1)&&g(d[1],k+1)}return!1};if(!g(t.root,0))return null;let f=typeof t.activePanelId=="string"&&o.has(t.activePanelId)?t.activePanelId:ce(t.root);return{root:t.root,activePanelId:f}}var Fe="dsh.novel-panel.lastProject.v1",dt="dsh.novel-panel.layout.v1.",ze="dsh.novel-panel.recent.v1";function de(){try{return typeof localStorage>"u"?null:localStorage}catch{return null}}function Ee(n){return dt+encodeURIComponent(n)}function pt(n){let t=de();if(!t)return null;try{let o=t.getItem(Ee(n));return o?Ie(JSON.parse(o)):null}catch{return null}}function ut(n,t){let o=de();if(o)try{o.setItem(Ee(n),JSON.stringify(t))}catch{}}function ht(n){try{de()?.setItem(Fe,n)}catch{}}function gt(){try{return de()?.getItem(Fe)??null}catch{return null}}function ft(){try{let n=de()?.getItem(ze);if(!n)return[];let t=JSON.parse(n);return Array.isArray(t)?t.filter(o=>typeof o=="object"&&o!==null&&typeof o.path=="string").map(o=>({path:o.path,title:typeof o.title=="string"?o.title:o.path})).slice(0,8):[]}catch{return[]}}function mt(n){try{de()?.setItem(ze,JSON.stringify(n.slice(0,8)))}catch{}}function le(n){return n?n.outline.volumes.flatMap(t=>t.chapters.flatMap(o=>o.scenes)):[]}function M(n){return n instanceof Error?n.message:String(n)}function vt(n){return typeof n?.code=="string"?String(n.code):""}function Te(n,t){let o={project:null,loading:!1,error:null,notice:null,activeSceneId:null,selection:null,anchors:[],anchorBusy:!1,layout:me(),drafts:{},knownProjects:[],chatSessionIds:[],recentProjects:ft(),autoOpenAttempted:!1,pollError:null,outlineSearch:"",outlineFilter:"all",collapsed:{volumes:[],chapters:[]}},g=new Set,f=new Map,y=0,k=()=>o,s=r=>{o={...o,...r};for(let i of g)i()},d=r=>(g.add(r),()=>{g.delete(r)});async function p(r,i){let l=await n(r,i);if(!l||l.ok!==!0){let h=new Error(l?.error?.message??`novel RPC failed: ${r}`);throw h.code=l?.error?.code,h.details=l?.error?.details,h}return l.value}function x(r){s({layout:r}),o.project&&ut(o.project.path,r)}function m(r){let i=f.get(r);i!==void 0&&(clearTimeout(i),f.delete(r))}function v(){for(let r of[...f.keys()])m(r)}function b(r){m(r),f.set(r,setTimeout(()=>{f.delete(r),T(r)},900))}async function S(r,i){try{let l=await p("scene/read",{path:r,sceneId:i});if(o.project?.path!==r||o.drafts[i]?.dirty)return;s({drafts:{...o.drafts,[i]:{text:l.text,baseRevision:l.revision,dirty:!1,saving:!1,error:null,conflict:!1}}})}catch(l){s({notice:t("loadSceneFailed",{error:M(l)})})}}async function N(r){if(o.project&&(await U(),Object.values(o.drafts).some(l=>l.dirty||l.saving))){s({notice:t("unsavedSwitch")});return}v(),s({loading:!0,error:null,notice:null});try{let i=await p("project/open",{path:r}),l=le(i),h=o.activeSceneId,A=l.find(z=>z.id===h)?.id??l[0]?.id??null,L=pt(i.path)??me();s({project:i,loading:!1,error:null,notice:null,layout:L,activeSceneId:A,selection:null,drafts:{}}),ht(i.path);let F=[{path:i.path,title:i.title},...o.recentProjects.filter(z=>z.path!==i.path)].slice(0,8);mt(F),s({recentProjects:F}),P(i.path),A&&await S(i.path,A)}catch(i){s({loading:!1,error:M(i)})}}async function R(){if(o.autoOpenAttempted||(s({autoOpenAttempted:!0}),o.project))return;let r=gt();r&&await N(r)}async function V(r,i){s({loading:!0,error:null,notice:null});try{if((await p("project/probe",{path:r}))?.novel===!0){await N(r),s({notice:t("existingProject")});return}let h=await p("project/create",{path:r,title:i});await N(h.path)}catch(l){s({loading:!1,error:M(l)})}}async function O(r){let i=await Promise.all(r.map(async l=>{try{let h=await p("project/probe",{path:l});return h?.novel===!0?{path:String(h.path),title:String(h.title??l)}:null}catch{return null}}));s({knownProjects:i.filter(l=>l!==null)})}async function P(r){try{let i=await p("chat/list",{path:r}),l=Array.isArray(i?.sessions)?i.sessions.map(h=>String(h.sessionId??"")).filter(Boolean):[];o.project?.path===r&&s({chatSessionIds:l})}catch{}}async function j(r){let i=o.project;if(i)try{let l=await p("chat/add",{path:i.path,sessionId:r}),h=Array.isArray(l?.sessions)?l.sessions.map(A=>String(A.sessionId??"")).filter(Boolean):[];s({chatSessionIds:h})}catch(l){s({notice:t("chatRegisterFailed",{error:M(l)})})}}async function Q(){let r=o.project;if(!(!r||o.loading))try{let{revision:i}=await p("project/revision",{path:r.path});if(o.project?.path!==r.path||(y=0,o.pollError!==null&&s({pollError:null}),i===r.revision))return;let l=await p("project/open",{path:r.path});if(o.project?.path!==r.path)return;let h=le(l);for(let F of h){let z=o.drafts[F.id];if(!(!z||z.saving)){if(z.dirty){if(F.revision!==z.baseRevision&&!z.conflict){let Y=o.drafts[F.id];Y&&Y.dirty&&!Y.saving&&!Y.conflict&&s({drafts:{...o.drafts,[F.id]:{...Y,conflict:!0,error:t("conflictMessage")}}})}continue}if(z.baseRevision!==F.revision)try{let Y=await p("scene/read",{path:l.path,sceneId:F.id}),ee=o.drafts[F.id];if(!ee||ee.dirty||ee.saving)continue;s({drafts:{...o.drafts,[F.id]:{...ee,text:Y.text,baseRevision:Y.revision,dirty:!1,error:null,conflict:!1}}})}catch{}}}if(o.project?.path!==r.path)return;let A=le(l),L=o.activeSceneId;(!L||!A.some(F=>F.id===L))&&(L=A[0]?.id??null),s({project:l,activeSceneId:L}),L&&!o.drafts[L]&&await S(l.path,L)}catch(i){y+=1,y>=3&&o.pollError===null&&s({pollError:t("pollFailed",{error:M(i)})})}}async function E(r){let i=o.project;if(!i||!le(i).some(A=>A.id===r))return;let h=o.activeSceneId;h&&h!==r&&await J(h),o.project?.path===i.path&&(s({activeSceneId:r,...o.selection&&o.selection.sceneId!==r?{selection:null}:{}}),o.drafts[r]||await S(i.path,r))}async function K(r){let i=o.project;i&&await S(i.path,r)}function q(r,i){let l=o.drafts[r];l&&(s({drafts:{...o.drafts,[r]:{...l,text:i,dirty:!0,error:l.conflict?l.error:null}}}),l.conflict||b(r))}async function J(r){if(!r)return;let i=o.drafts[r];!i||!i.dirty||i.saving||i.conflict||i.error!==null||(m(r),await T(r))}async function U(){let r=Object.keys(o.drafts).filter(i=>{let l=o.drafts[i];return!!(l&&l.dirty&&!l.saving&&!l.conflict&&l.error===null)});for(let i of r)await T(i)}async function T(r){let i=o.project,l=o.drafts[r];if(!i||!l||l.saving||l.conflict||!l.dirty&&l.error===null)return;m(r),s({drafts:{...o.drafts,[r]:{...l,saving:!0}}});let h=l.text,A;try{A=await p("scene/write",{path:i.path,sceneId:r,text:h,baseRevision:l.baseRevision})}catch(z){let Y=o.drafts[r]??l,ee=vt(z)==="novel/conflict";s({drafts:{...o.drafts,[r]:{...Y,saving:!1,conflict:ee,error:ee?t("conflictMessage"):M(z)}}});return}let L=o.drafts[r]??l,F=L.text;s({drafts:{...o.drafts,[r]:{...L,baseRevision:A.revision,dirty:F!==h,saving:!1,error:null,conflict:!1}},notice:null}),F!==h&&b(r);try{let z=await p("project/open",{path:i.path});o.project?.path===i.path&&s({project:z})}catch{}}async function oe(r){let i=o.project;if(!(!i||o.drafts[r]?.saving))try{let h=await p("scene/read",{path:i.path,sceneId:r});s({drafts:{...o.drafts,[r]:{text:h.text,baseRevision:h.revision,dirty:!1,saving:!1,error:null,conflict:!1}}})}catch(h){s({notice:t("reloadFailed",{error:M(h)})})}}async function _(r,i){let l=o.project;if(l)try{let h=await p("outline/updateScene",{path:l.path,sceneId:r,patch:i});o.project?.path===l.path&&s({project:h})}catch(h){s({notice:t("updateSceneFailed",{error:M(h)})})}}async function u(r,i){let l=o.project;if(l)try{let h=await p("outline/addScene",{path:l.path,chapterId:r,title:i}),A=h.project;s({project:A,activeSceneId:h.sceneId,drafts:{...o.drafts}}),await S(A.path,h.sceneId)}catch(h){s({notice:t("addSceneFailed",{error:M(h)})})}}async function W(r,i){let l=o.project;if(l)try{let h=await p("outline/addChapter",{path:l.path,volumeId:r,title:i});o.project?.path===l.path&&s({project:h.project})}catch(h){s({notice:t("addChapterFailed",{error:M(h)})})}}async function H(r,i){let l=o.project;if(l)try{let h=await p("outline/updateChapter",{path:l.path,chapterId:r,patch:i});o.project?.path===l.path&&s({project:h})}catch(h){s({notice:t("updateChapterFailed",{error:M(h)})})}}async function ae(r,i){let l=o.project;if(l)try{let h=await p("outline/moveChapter",{path:l.path,chapterId:r,direction:i});o.project?.path===l.path&&s({project:h})}catch(h){s({notice:t("moveChapterFailed",{error:M(h)})})}}async function B(r){let i=o.project;if(!i)return;let h=le(i).filter(A=>{for(let L of i.outline.volumes)for(let F of L.chapters)if(F.id===r)return!F.scenes.some(z=>z.id===A.id);return!0})[0]?.id??null;try{let A=await p("outline/deleteChapter",{path:i.path,chapterId:r});if(o.project?.path!==i.path)return;let L=new Set(i.outline.volumes.flatMap(Y=>Y.chapters.find(ee=>ee.id===r)?.scenes.map(ee=>ee.id)??[])),F={...o.drafts};for(let Y of L)delete F[Y],m(Y);let z=L.has(o.activeSceneId??"")?h:o.activeSceneId;s({project:A,drafts:F,activeSceneId:z}),z&&!F[z]&&await S(i.path,z)}catch(A){s({notice:t("deleteChapterFailed",{error:M(A)})})}}async function ve(r,i){let l=o.project;if(l)try{let h=await p("outline/moveScene",{path:l.path,sceneId:r,direction:i});o.project?.path===l.path&&s({project:h})}catch(h){s({notice:t("moveSceneFailed",{error:M(h)})})}}async function a(r){let i=o.project;if(!i)return;let l=le(i),h=l.findIndex(L=>L.id===r),A=l[h+1]??l[h-1]??null;try{let L=await p("outline/deleteScene",{path:i.path,sceneId:r});if(o.project?.path!==i.path)return;let F={...o.drafts};delete F[r],m(r);let z=o.activeSceneId===r?A?.id??null:o.activeSceneId;s({project:L,drafts:F,activeSceneId:z}),z&&!F[z]&&await S(i.path,z)}catch(L){s({notice:t("deleteSceneFailed",{error:M(L)})})}}async function c(r){let i=o.project;if(i)try{let h=(await p("outline/addVolume",{path:i.path,title:r})).project;o.project?.path===i.path&&s({project:h})}catch(l){s({notice:t("addVolumeFailed",{error:M(l)})})}}async function C(r,i){let l=o.project;if(l)try{let h=await p("outline/updateVolume",{path:l.path,volumeId:r,patch:i});o.project?.path===l.path&&s({project:h})}catch(h){s({notice:t("updateVolumeFailed",{error:M(h)})})}}async function I(r,i){let l=o.project;if(l)try{let h=await p("outline/moveVolume",{path:l.path,volumeId:r,direction:i});o.project?.path===l.path&&s({project:h})}catch(h){s({notice:t("moveVolumeFailed",{error:M(h)})})}}async function w(r){let i=o.project;if(!i)return;let l=new Set(i.outline.volumes.find(A=>A.id===r)?.chapters.flatMap(A=>A.scenes.map(L=>L.id))??[]),h=le(i).find(A=>!l.has(A.id))?.id??null;try{let A=await p("outline/deleteVolume",{path:i.path,volumeId:r});if(o.project?.path!==i.path)return;let L={...o.drafts};for(let z of l)delete L[z],m(z);let F=l.has(o.activeSceneId??"")?h:o.activeSceneId;s({project:A,drafts:L,activeSceneId:F}),F&&!L[F]&&await S(i.path,F)}catch(A){s({notice:t("deleteVolumeFailed",{error:M(A)})})}}function X(r,i){let l=i.trim();if(l===""){o.selection!==null&&s({selection:null});return}o.selection?.sceneId===r&&o.selection.text===l||s({selection:{sceneId:r,text:l}})}function G(){o.selection!==null&&s({selection:null})}async function $(){let r=o.project;if(r)try{let i=await p("anchor/list",{path:r.path});if(o.project?.path!==r.path)return;s({anchors:Array.isArray(i?.anchors)?i.anchors:[]})}catch{}}async function ye(r,i){let l=o.project;if(!(!l||o.anchorBusy)){s({anchorBusy:!0});try{let h=await p("anchor/add",{path:l.path,sceneId:r,text:i});if(o.project?.path===l.path){let A=h?.anchor;s({anchors:A?[A,...o.anchors]:o.anchors,...h?.project?{project:h.project}:{},notice:t("anchorAdded")}),G()}}catch(h){s({notice:t("addAnchorFailed",{error:M(h)})})}finally{s({anchorBusy:!1})}}}async function Be(r,i){let l=o.project;if(l)try{let h=await p("anchor/update",{path:l.path,id:r,patch:i});if(o.project?.path!==l.path)return;let A=h?.anchor;s({anchors:o.anchors.map(L=>L.id===r?A??{...L,...i}:L),...h?.project?{project:h.project}:{}})}catch(h){s({notice:t("updateAnchorFailed",{error:M(h)})})}}async function Ke(r){let i=o.project;if(i)try{let l=await p("anchor/delete",{path:i.path,id:r});if(o.project?.path!==i.path)return;s({anchors:o.anchors.filter(h=>h.id!==r),...l?.project?{project:l.project}:{}})}catch(l){s({notice:t("deleteAnchorFailed",{error:M(l)})})}}function $e(r){let i=je(o.layout,r);i!==o.layout&&x(i)}function Ue(r,i,l,h={}){x(we(o.layout,r,i,l,h))}function qe(r,i={}){x(Ce(o.layout,r,i))}function He(r){let i=De(o.layout,r);i!==o.layout&&x(i)}function Ze(r,i,l){let h=Ae(o.layout,r,i,l);h!==o.layout&&x(h)}function Qe(r,i){let l=Ne(o.layout,r,i);l!==o.layout&&x(l)}function Ye(r,i){let l=Le(o.layout,r,i);l!==o.layout&&x(l)}function Je(r){x(Se(r))}function Xe(r){s({notice:r})}function _e(r){o.outlineSearch!==r&&s({outlineSearch:r})}function Ge(r){o.outlineFilter!==r&&s({outlineFilter:r})}function et(r){let i=o.collapsed.volumes;s({collapsed:{...o.collapsed,volumes:i.includes(r)?i.filter(l=>l!==r):[...i,r]}})}function tt(r){let i=o.collapsed.chapters;s({collapsed:{...o.collapsed,chapters:i.includes(r)?i.filter(l=>l!==r):[...i,r]}})}function nt(){s({error:null})}return{getState:k,subscribe:d,actions:{openProject:N,createProject:V,createChatSession:j,autoOpen:R,probeWorkspaces:O,refresh:Q,selectScene:E,loadDraft:K,updateDraft:q,saveScene:T,saveAllDirty:U,reloadScene:oe,updateSceneMeta:_,addScene:u,addChapter:W,addVolume:c,updateVolume:C,moveVolume:I,deleteVolume:w,updateChapter:H,moveChapter:ae,deleteChapter:B,moveScene:ve,deleteScene:a,setSelection:X,clearSelection:G,loadAnchors:$,addAnchor:ye,updateAnchor:Be,deleteAnchor:Ke,setActivePanel:$e,splitPanel:Ue,addPanel:qe,removePanel:He,movePanel:Ze,setRatio:Qe,setPanelParams:Ye,applyPreset:Je,setNotice:Xe,setOutlineSearch:_e,setOutlineFilter:Ge,toggleVolumeCollapsed:et,toggleChapterCollapsed:tt,dismissError:nt}}}var e=require("react/jsx-runtime"),Re="novel",ie="novelPanel",yt={panel:"\u5C0F\u8BF4\u5DE5\u4F5C\u53F0",open:"\u6253\u5F00\u5C0F\u8BF4\u5DE5\u4F5C\u53F0",editor:"\u5199\u4F5C",outline:"\u5927\u7EB2",chat:"\u5BF9\u8BDD",chooseProject:"\u9009\u62E9\u9879\u76EE\u2026",openProject:"\u6253\u5F00\u9879\u76EE\u2026",newProject:"\u65B0\u5EFA\u9879\u76EE\u2026",openTitle:"\u6253\u5F00\u5C0F\u8BF4\u9879\u76EE",newTitle:"\u65B0\u5EFA\u5C0F\u8BF4\u9879\u76EE",projectPath:"\u9879\u76EE\u76EE\u5F55",projectPathHint:"\u4F8B\u5982 ~/novels/\u6211\u7684\u5C0F\u8BF4",bookTitle:"\u4E66\u540D\uFF08\u53EF\u9009\uFF09",cancel:"\u53D6\u6D88",openAction:"\u6253\u5F00",createAction:"\u521B\u5EFA",recentProjects:"\u6700\u8FD1\u9879\u76EE",workspaceProjects:"\u5DE5\u4F5C\u533A\u91CC\u7684\u9879\u76EE",noRecent:"\u8FD8\u6CA1\u6709\u6700\u8FD1\u9879\u76EE",addPanel:"\u6DFB\u52A0\u9762\u677F",resetLayout:"\u91CD\u7F6E\u5E03\u5C40",close:"\u5173\u95ED",words:"\u5B57",scenes:"\u573A\u666F",loading:"\u52A0\u8F7D\u4E2D\u2026",emptyTitle:"\u5F00\u59CB\u5199\u4F60\u7684\u5C0F\u8BF4",emptyHint:"\u9009\u62E9\u4E00\u4E2A\u672C\u5730\u76EE\u5F55\u4F5C\u4E3A\u9879\u76EE\u3002\u6587\u4EF6\u4FDD\u5B58\u5728\u4F60\u7684\u7535\u8111\u4E0A\uFF0C\u53EF\u76F4\u63A5\u7528\u5176\u4ED6\u7F16\u8F91\u5668\u6253\u5F00\u3002",needPath:"\u8BF7\u5148\u8F93\u5165\u9879\u76EE\u76EE\u5F55\u8DEF\u5F84\u3002",existingProject:"\u8BE5\u76EE\u5F55\u5DF2\u662F\u4E00\u4E2A\u5C0F\u8BF4\u9879\u76EE\uFF0C\u5DF2\u76F4\u63A5\u6253\u5F00\u3002",addScene:"\u65B0\u5EFA\u573A\u666F",newScene:"\u65B0\u573A\u666F",noProject:"\u8FD8\u6CA1\u6709\u6253\u5F00\u9879\u76EE\u3002",noScene:"\u5728\u5DE6\u4FA7\u5927\u7EB2\u91CC\u9009\u62E9\u4E00\u4E2A\u573A\u666F\u5F00\u59CB\u5199\u4F5C\u3002",noScenes:"\u8FD8\u6CA1\u6709\u573A\u666F",saved:"\u5DF2\u4FDD\u5B58",unsaved:"\u672A\u4FDD\u5B58",saving:"\u4FDD\u5B58\u4E2D\u2026",conflict:"\u6709\u51B2\u7A81",reload:"\u91CD\u65B0\u52A0\u8F7D",save:"\u4FDD\u5B58",quote:"\u5F15\u7528",clearQuote:"\u6E05\u9664\u5F15\u7528",quoteFailed:"\u65E0\u6CD5\u628A\u9009\u533A\u63D2\u5165\u5BF9\u8BDD\u8F93\u5165\u6846\u3002",status:"\u72B6\u6001",draft:"\u8349\u7A3F",writing:"\u5199\u4F5C\u4E2D",done:"\u5B8C\u6210",chooseSession:"\u9009\u62E9\u4F1A\u8BDD\u2026",newChat:"\u65B0\u5EFA\u5BF9\u8BDD",creating:"\u521B\u5EFA\u4E2D\u2026",chatEmpty:"\u9009\u62E9\u4E00\u4E2A\u4F1A\u8BDD\uFF0C\u6216\u65B0\u5EFA\u4E00\u4E2A\u5BF9\u8BDD\u3002",chatEmptyDedicated:"\u9009\u62E9\u4E00\u4E2A\u5C0F\u8BF4\u5BF9\u8BDD\uFF0C\u6216\u65B0\u5EFA\u4E00\u4E2A\u3002\u8FD9\u91CC\u7684\u4F1A\u8BDD\u4F7F\u7528\u5C0F\u8BF4\u5DE5\u4F5C\u53F0\u4E13\u5C5E\u52A9\u624B\uFF0C\u4E0D\u4F1A\u4E0E\u666E\u901A\u5BF9\u8BDD\u6DF7\u5728\u4E00\u8D77\u3002",connecting:"\u6B63\u5728\u8FDE\u63A5\u4F1A\u8BDD\u2026",sessionUnavailable:"\u4F1A\u8BDD\u4E0D\u53EF\u7528\uFF1A",dragPanel:"\u62D6\u52A8\u9762\u677F",splitRight:"\u5411\u53F3\u5206\u5272",splitDown:"\u5411\u4E0B\u5206\u5272",closePanel:"\u5173\u95ED\u9762\u677F",unknownPanel:"\u8FD9\u4E2A\u9762\u677F\u7C7B\u578B\u5C1A\u672A\u6CE8\u518C\u3002",more:"\u66F4\u591A",rename:"\u91CD\u547D\u540D",moveUp:"\u4E0A\u79FB",moveDown:"\u4E0B\u79FB",delete:"\u5220\u9664",addChapter:"\u65B0\u5EFA\u7AE0\u8282",chapterTitle:"\u7AE0\u8282\u6807\u9898",sceneTitle:"\u573A\u666F\u6807\u9898",confirmDeleteTitle:"\u5220\u9664\u573A\u666F",confirmDeleteBody:"\u5C06\u5220\u9664\u573A\u666F\u300C{title}\u300D\u53CA\u5176\u6B63\u6587\u6587\u4EF6\uFF0C\u65E0\u6CD5\u6062\u590D\u3002",loadSceneFailed:"\u8BFB\u53D6\u573A\u666F\u5931\u8D25\uFF1A{error}",unsavedSwitch:"\u6709\u672A\u4FDD\u5B58\u7684\u573A\u666F\u4FEE\u6539\uFF0C\u8BF7\u5148\u89E3\u51B3\u4FDD\u5B58\u95EE\u9898\u518D\u5207\u6362\u9879\u76EE\u3002",conflictMessage:"\u573A\u666F\u5DF2\u5728\u5916\u90E8\u88AB\u4FEE\u6539\uFF1B\u8BF7\u91CD\u65B0\u52A0\u8F7D\u540E\u518D\u4FDD\u5B58\u3002",reloadFailed:"\u91CD\u65B0\u52A0\u8F7D\u5931\u8D25\uFF1A{error}",updateSceneFailed:"\u66F4\u65B0\u573A\u666F\u4FE1\u606F\u5931\u8D25\uFF1A{error}",addSceneFailed:"\u65B0\u5EFA\u573A\u666F\u5931\u8D25\uFF1A{error}",addChapterFailed:"\u65B0\u5EFA\u7AE0\u8282\u5931\u8D25\uFF1A{error}",updateChapterFailed:"\u66F4\u65B0\u7AE0\u8282\u5931\u8D25\uFF1A{error}",moveSceneFailed:"\u79FB\u52A8\u573A\u666F\u5931\u8D25\uFF1A{error}",deleteSceneFailed:"\u5220\u9664\u573A\u666F\u5931\u8D25\uFF1A{error}",pollFailed:"\u65E0\u6CD5\u8BFB\u53D6\u9879\u76EE\uFF1A{error}",unnamed:"\u672A\u547D\u540D",browse:"\u6D4F\u89C8\u2026",layout:"\u5E03\u5C40",layoutDefault:"\u9ED8\u8BA4\u4E09\u680F",layoutFocus:"\u4E13\u6CE8\u5199\u4F5C",layoutOutline:"\u5927\u7EB2 + \u5199\u4F5C",layoutWriteChat:"\u5199\u4F5C + \u5BF9\u8BDD",writePlaceholder:"\u5F00\u59CB\u5199\u4F5C\u2026",chapterDetails:"\u7AE0\u8282\u4FE1\u606F",summary:"\u6458\u8981",summaryPlaceholder:"\u8FD9\u4E00\u7AE0\u8BB2\u4E86\u4EC0\u4E48\u2026",targetWords:"\u76EE\u6807\u5B57\u6570",targetWordsPlaceholder:"\u4F8B\u5982 3000",chapterProgress:"\u8FDB\u5EA6",chapterStatus:"\u7AE0\u8282\u72B6\u6001",deleteChapterTitle:"\u5220\u9664\u7AE0\u8282",deleteChapterBody:"\u5C06\u5220\u9664\u7AE0\u8282\u300C{title}\u300D\u53CA\u5176\u4E0B\u6240\u6709\u573A\u666F\u548C\u6B63\u6587\u6587\u4EF6\uFF0C\u65E0\u6CD5\u6062\u590D\u3002",moveChapterFailed:"\u79FB\u52A8\u7AE0\u8282\u5931\u8D25\uFF1A{error}",deleteChapterFailed:"\u5220\u9664\u7AE0\u8282\u5931\u8D25\uFF1A{error}",chatRegisterFailed:"\u767B\u8BB0\u5C0F\u8BF4\u5BF9\u8BDD\u5931\u8D25\uFF1A{error}",editDetails:"\u7F16\u8F91\u4FE1\u606F",wordsUnit:"\u5B57",addVolume:"\u65B0\u5EFA\u5377",volumeTitle:"\u5377\u6807\u9898",chapters:"\u7AE0\u8282",deleteVolumeTitle:"\u5220\u9664\u5377",deleteVolumeBody:"\u5C06\u5220\u9664\u5377\u300C{title}\u300D\u53CA\u5176\u4E0B\u6240\u6709\u7AE0\u8282\u3001\u573A\u666F\u548C\u6B63\u6587\u6587\u4EF6\uFF0C\u65E0\u6CD5\u6062\u590D\u3002",addVolumeFailed:"\u65B0\u5EFA\u5377\u5931\u8D25\uFF1A{error}",updateVolumeFailed:"\u66F4\u65B0\u5377\u5931\u8D25\uFF1A{error}",moveVolumeFailed:"\u79FB\u52A8\u5377\u5931\u8D25\uFF1A{error}",deleteVolumeFailed:"\u5220\u9664\u5377\u5931\u8D25\uFF1A{error}",sceneDetails:"\u573A\u666F\u4FE1\u606F",sceneStatus:"\u573A\u666F\u72B6\u6001",sceneConflict:"\u6838\u5FC3\u51B2\u7A81",hook:"\u60AC\u5FF5\u94A9\u5B50",foreshadowing:"\u4F0F\u7B14",notes:"\u5907\u6CE8",pov:"\u89C6\u89D2",characters:"\u4EBA\u7269",charactersPlaceholder:"\u4F8B\u5982 \u5F20\u4E09, \u674E\u56DB",search:"\u641C\u7D22",searchPlaceholder:"\u641C\u7D22\u5927\u7EB2\u2026",statusFilter:"\u72B6\u6001\u7B5B\u9009",filterAll:"\u5168\u90E8\u72B6\u6001",totalWords:"\u603B\u5B57\u6570",wordDistribution:"\u5B57\u6570\u5206\u5E03",collapse:"\u6298\u53E0",expand:"\u5C55\u5F00",selectionQuote:"\u5F15\u7528\u5230\u5BF9\u8BDD",selectionAddAnchor:"\u6DFB\u52A0\u951A\u70B9",anchorBusy:"\u89E3\u6790\u4E2D\u2026",addAnchorFailed:"\u6DFB\u52A0\u951A\u70B9\u5931\u8D25\uFF1A{error}",anchorAdded:"\u951A\u70B9\u5DF2\u6DFB\u52A0\u3002",updateAnchorFailed:"\u66F4\u65B0\u951A\u70B9\u5931\u8D25\uFF1A{error}",deleteAnchorFailed:"\u5220\u9664\u951A\u70B9\u5931\u8D25\uFF1A{error}",anchors:"\u951A\u70B9",anchorEmpty:"\u8FD8\u6CA1\u6709\u951A\u70B9\u3002\u5728\u5199\u4F5C\u9762\u677F\u9009\u4E2D\u6587\u5B57\u540E\u70B9\u300C\u6DFB\u52A0\u951A\u70B9\u300D\u3002",anchorSummary:"\u6458\u8981",anchorCharacters:"\u4EBA\u7269",anchorLocation:"\u5730\u70B9",anchorStoryTime:"\u65F6\u95F4",anchorPlotFunction:"\u60C5\u8282\u4F5C\u7528",anchorEmotion:"\u60C5\u7EEA",anchorTags:"\u6807\u7B7E",anchorScene:"\u573A\u666F",anchorJump:"\u8DF3\u8F6C\u5230\u573A\u666F",anchorStatusPending:"\u5904\u7406\u4E2D",anchorStatusReady:"\u5C31\u7EEA",anchorStatusFailed:"\u5931\u8D25",deleteAnchorTitle:"\u5220\u9664\u951A\u70B9",deleteAnchorBody:"\u5C06\u5220\u9664\u8BE5\u951A\u70B9\uFF0C\u65E0\u6CD5\u6062\u590D\u3002"},bt={panel:"Novel studio",open:"Open the novel studio",editor:"Writing",outline:"Outline",chat:"Chat",chooseProject:"Choose project\u2026",openProject:"Open project\u2026",newProject:"New project\u2026",openTitle:"Open a novel project",newTitle:"New novel project",projectPath:"Project directory",projectPathHint:"e.g. ~/novels/my-novel",bookTitle:"Title (optional)",cancel:"Cancel",openAction:"Open",createAction:"Create",recentProjects:"Recent projects",workspaceProjects:"Projects in workspaces",noRecent:"No recent projects yet",addPanel:"Add panel",resetLayout:"Reset layout",close:"Close",words:"words",scenes:"scenes",loading:"Loading\u2026",emptyTitle:"Start your novel",emptyHint:"Pick a local directory for your project. Files stay on your computer and open in any editor.",needPath:"Enter a project directory path first.",existingProject:"That directory is already a novel project; opened it.",addScene:"New scene",newScene:"New scene",noProject:"No project is open.",noScene:"Select a scene in the outline to start writing.",noScenes:"No scenes yet",saved:"Saved",unsaved:"Unsaved",saving:"Saving\u2026",conflict:"Conflict",reload:"Reload",save:"Save",quote:"Quote",clearQuote:"Clear quote",quoteFailed:"Could not insert the selection into the chat composer.",status:"Status",draft:"Draft",writing:"Writing",done:"Done",chooseSession:"Choose a session\u2026",newChat:"New chat",creating:"Creating\u2026",chatEmpty:"Choose a session, or start a new chat.",chatEmptyDedicated:"Choose a novel chat, or start a new one. Sessions here use the Novel Studio assistant and stay separate from your ordinary conversations.",connecting:"Connecting to the session\u2026",sessionUnavailable:"Session unavailable: ",dragPanel:"Drag panel",splitRight:"Split right",splitDown:"Split down",closePanel:"Close panel",unknownPanel:"This panel kind is not registered.",more:"More",rename:"Rename",moveUp:"Move up",moveDown:"Move down",delete:"Delete",addChapter:"New chapter",chapterTitle:"Chapter title",sceneTitle:"Scene title",confirmDeleteTitle:"Delete scene",confirmDeleteBody:'Deletes scene "{title}" and its prose file. This cannot be undone.',loadSceneFailed:"Could not read the scene: {error}",unsavedSwitch:"Some scenes have unsaved changes. Resolve the save problem before switching projects.",conflictMessage:"The scene changed on disk. Reload it before saving.",reloadFailed:"Reload failed: {error}",updateSceneFailed:"Could not update the scene: {error}",addSceneFailed:"Could not create the scene: {error}",addChapterFailed:"Could not create the chapter: {error}",updateChapterFailed:"Could not update the chapter: {error}",moveSceneFailed:"Could not move the scene: {error}",deleteSceneFailed:"Could not delete the scene: {error}",pollFailed:"Could not read the project: {error}",unnamed:"Untitled",browse:"Browse\u2026",layout:"Layout",layoutDefault:"Default layout",layoutFocus:"Focus writing",layoutOutline:"Outline + writing",layoutWriteChat:"Writing + chat",writePlaceholder:"Start writing\u2026",chapterDetails:"Chapter details",summary:"Summary",summaryPlaceholder:"What happens in this chapter\u2026",targetWords:"Target words",targetWordsPlaceholder:"e.g. 3000",chapterProgress:"Progress",chapterStatus:"Chapter status",deleteChapterTitle:"Delete chapter",deleteChapterBody:'Deletes chapter "{title}" and all its scenes and prose files. This cannot be undone.',moveChapterFailed:"Could not move the chapter: {error}",deleteChapterFailed:"Could not delete the chapter: {error}",chatRegisterFailed:"Could not register the novel chat: {error}",editDetails:"Edit details",wordsUnit:"words",addVolume:"New volume",volumeTitle:"Volume title",chapters:"chapters",deleteVolumeTitle:"Delete volume",deleteVolumeBody:'Deletes volume "{title}" and all its chapters, scenes and prose files. This cannot be undone.',addVolumeFailed:"Could not create the volume: {error}",updateVolumeFailed:"Could not update the volume: {error}",moveVolumeFailed:"Could not move the volume: {error}",deleteVolumeFailed:"Could not delete the volume: {error}",sceneDetails:"Scene details",sceneStatus:"Scene status",sceneConflict:"Central conflict",hook:"Hook",foreshadowing:"Foreshadowing",notes:"Notes",pov:"POV",characters:"Characters",charactersPlaceholder:"e.g. Alice, Bob",search:"Search",searchPlaceholder:"Search outline\u2026",statusFilter:"Filter by status",filterAll:"All statuses",totalWords:"Total words",wordDistribution:"Word distribution",collapse:"Collapse",expand:"Expand",selectionQuote:"Quote to chat",selectionAddAnchor:"Add anchor",anchorBusy:"Parsing\u2026",addAnchorFailed:"Could not add the anchor: {error}",anchorAdded:"Anchor added.",updateAnchorFailed:"Could not update the anchor: {error}",deleteAnchorFailed:"Could not delete the anchor: {error}",anchors:"Anchors",anchorEmpty:'No anchors yet. Select text in the Writing panel and choose "Add anchor".',anchorSummary:"Summary",anchorCharacters:"Characters",anchorLocation:"Location",anchorStoryTime:"Story time",anchorPlotFunction:"Plot function",anchorEmotion:"Emotion",anchorTags:"Tags",anchorScene:"Scene",anchorJump:"Jump to scene",anchorStatusPending:"Pending",anchorStatusReady:"Ready",anchorStatusFailed:"Failed",deleteAnchorTitle:"Delete anchor",deleteAnchorBody:"This will delete the anchor. This cannot be undone."},Me=["editor","outline","chat","anchors"];function he(n){return(0,D.useSyncExternalStore)(n.subscribe,n.getState,n.getState)}function wt(n){let t=n.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu)?.length??0,o=n.replace(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu," ").match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)?.length??0;return t+o}function Ve(n,t){return n(t==="writing"?"writing":t==="done"?"done":"draft")}function We({size:n=18}){return(0,e.jsxs)("svg",{width:n,height:n,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,e.jsx)("path",{d:"M4 5.5c2.5-1 5.2-1 8 0v13c-2.8-1-5.5-1-8 0z"}),(0,e.jsx)("path",{d:"M20 5.5c-2.5-1-5.2-1-8 0v13c2.8-1 5.5-1 8 0z"}),(0,e.jsx)("path",{d:"M8 9h2M8 12h2M14 9h2M14 12h2"})]})}function Z({name:n,size:t=14}){return(0,e.jsx)("svg",{width:t,height:t,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:{more:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("circle",{cx:"5",cy:"12",r:"1.4",fill:"currentColor",stroke:"none"}),(0,e.jsx)("circle",{cx:"12",cy:"12",r:"1.4",fill:"currentColor",stroke:"none"}),(0,e.jsx)("circle",{cx:"19",cy:"12",r:"1.4",fill:"currentColor",stroke:"none"})]}),plus:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"}),close:(0,e.jsx)("path",{d:"M6 6l12 12M18 6L6 18"}),grip:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("circle",{cx:"9",cy:"6",r:"1.3",fill:"currentColor",stroke:"none"}),(0,e.jsx)("circle",{cx:"15",cy:"6",r:"1.3",fill:"currentColor",stroke:"none"}),(0,e.jsx)("circle",{cx:"9",cy:"12",r:"1.3",fill:"currentColor",stroke:"none"}),(0,e.jsx)("circle",{cx:"15",cy:"12",r:"1.3",fill:"currentColor",stroke:"none"}),(0,e.jsx)("circle",{cx:"9",cy:"18",r:"1.3",fill:"currentColor",stroke:"none"}),(0,e.jsx)("circle",{cx:"15",cy:"18",r:"1.3",fill:"currentColor",stroke:"none"})]}),splitRight:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"2"}),(0,e.jsx)("path",{d:"M12 4v16"})]}),splitDown:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("rect",{x:"4",y:"3",width:"16",height:"18",rx:"2"}),(0,e.jsx)("path",{d:"M4 12h16"})]}),reset:(0,e.jsx)("path",{d:"M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"}),book:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("path",{d:"M4 5.5c2.5-1 5.2-1 8 0v13c-2.8-1-5.5-1-8 0z"}),(0,e.jsx)("path",{d:"M20 5.5c-2.5-1-5.2-1-8 0v13c2.8-1 5.5-1 8 0z"})]}),chevron:(0,e.jsx)("path",{d:"M9 6l6 6-6 6"})}[n]})}function pe({title:n,children:t,onClose:o,footer:g,t:f}){return(0,D.useEffect)(()=>{let y=k=>{k.key==="Escape"&&(k.stopPropagation(),o())};return window.addEventListener("keydown",y),()=>window.removeEventListener("keydown",y)},[o]),(0,e.jsx)("div",{className:"np-modal-mask",onMouseDown:y=>{y.target===y.currentTarget&&o()},children:(0,e.jsxs)("div",{className:"np-modal",role:"dialog","aria-modal":"true","aria-label":n,children:[(0,e.jsxs)("div",{className:"np-modal-head",children:[(0,e.jsx)("h2",{children:n}),(0,e.jsx)("button",{type:"button",className:"np-icon-btn","aria-label":f("close"),onClick:o,children:(0,e.jsx)(Z,{name:"close"})})]}),(0,e.jsx)("div",{className:"np-modal-body",children:t}),g?(0,e.jsx)("div",{className:"np-modal-foot",children:g}):null]})})}function xt({studio:n,t,quoteToChat:o}){let g=he(n),f=g.project,y=g.activeSceneId,k=(0,D.useMemo)(()=>{if(!f||!y)return null;for(let P of f.outline.volumes)for(let j of P.chapters){let Q=j.scenes.find(E=>E.id===y);if(Q)return Q}return null},[f,y]),s=y?g.drafts[y]:void 0,[d,p]=(0,D.useState)(k?.title??""),[x,m]=(0,D.useState)(null);if((0,D.useEffect)(()=>{p(k?.title??"")},[k?.id,k?.title]),(0,D.useEffect)(()=>{y&&!s&&n.actions.loadDraft(y)},[y,s===void 0]),(0,D.useEffect)(()=>{m(null)},[y]),(0,D.useEffect)(()=>{if(!x)return;let P=()=>m(null);return window.addEventListener("scroll",P,!0),()=>window.removeEventListener("scroll",P,!0)},[x]),!f)return(0,e.jsx)("div",{className:"np-panel-message",children:t("noProject")});if(!y||!k)return(0,e.jsx)("div",{className:"np-panel-message",children:t("noScene")});if(!s)return(0,e.jsx)("div",{className:"np-panel-message",children:t("loading")});let v=s.conflict?"is-conflict":s.dirty?"is-dirty":"",b=s.saving?t("saving"):s.conflict?t("conflict"):s.dirty?t("unsaved"):t("saved"),S=(P,j)=>{let Q=P.selectionStart,E=P.selectionEnd,K=P.value.slice(Q,E);if(K.trim()===""){n.actions.clearSelection(),m(null);return}n.actions.setSelection(y,K);let q=P.getBoundingClientRect(),J=168,U=38,T=j?.x??q.left+12,oe=j?.y??q.top+10,_=Math.min(Math.max(8,T),Math.max(8,window.innerWidth-J-8)),u=Math.min(Math.max(8,oe-U-6),Math.max(8,window.innerHeight-U-8));m({x:_,y:u})},N=g.selection,R=!!g.anchorBusy,V=!!(x&&N&&N.sceneId===y&&N.text.trim()!==""),O=()=>{let P=d.trim();P!==""&&P!==k.title?n.actions.updateSceneMeta(y,{title:P}):p(k.title)};return(0,e.jsxs)("div",{className:"np-editor",children:[(0,e.jsxs)("div",{className:"np-editor-head",children:[(0,e.jsx)("input",{className:"np-editor-title",value:d,"aria-label":t("sceneTitle"),onChange:P=>p(P.target.value),onBlur:O,onKeyDown:P=>{P.key==="Enter"&&(P.preventDefault(),P.currentTarget.blur())}}),(0,e.jsxs)("select",{className:"np-status-select","aria-label":t("status"),value:k.status??"draft",onChange:P=>{n.actions.updateSceneMeta(y,{status:P.target.value})},children:[(0,e.jsx)("option",{value:"draft",children:t("draft")}),(0,e.jsx)("option",{value:"writing",children:t("writing")}),(0,e.jsx)("option",{value:"done",children:t("done")})]}),(0,e.jsx)("span",{className:`np-editor-status ${v}`,children:b}),s.dirty&&!s.conflict&&!s.saving?(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:()=>{n.actions.saveScene(y)},children:t("save")}):null,s.error||s.conflict?(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:()=>{n.actions.reloadScene(y)},children:t("reload")}):null]}),s.error?(0,e.jsx)("div",{className:"np-editor-error",role:"alert",children:s.error}):null,(0,e.jsx)("textarea",{className:"np-editor-text",value:s.text,spellCheck:!1,"aria-label":t("editor"),placeholder:t("writePlaceholder"),onChange:P=>n.actions.updateDraft(y,P.target.value),onMouseUp:P=>S(P.currentTarget,{x:P.clientX,y:P.clientY}),onKeyUp:P=>S(P.currentTarget),onSelect:P=>S(P.currentTarget),onBlur:()=>m(null),onScroll:()=>m(null),onKeyDown:P=>{(P.metaKey||P.ctrlKey)&&P.key.toLowerCase()==="s"&&(P.preventDefault(),n.actions.saveScene(y))}}),V?(0,e.jsxs)("div",{className:"np-selection-menu",role:"menu",style:{left:x?.x??0,top:x?.y??0},onMouseDown:P=>P.preventDefault(),children:[(0,e.jsx)("button",{type:"button",className:"np-btn",role:"menuitem",onClick:()=>{o?.(N?.text??"")===!1&&n.actions.setNotice(t("quoteFailed")),m(null)},children:t("selectionQuote")}),(0,e.jsx)("button",{type:"button",className:"np-btn",role:"menuitem",disabled:R,onClick:()=>{let P=N?.text??"";m(null),n.actions.addAnchor(y,P)},children:t(R?"anchorBusy":"selectionAddAnchor")})]}):null,(0,e.jsx)("div",{className:"np-editor-foot",children:(0,e.jsxs)("span",{children:[wt(s.text)," ",t("words")]})})]})}function Pt({studio:n,t}){let o=he(n),g=o.project,f=g?.path,[y,k]=(0,D.useState)(null);if((0,D.useEffect)(()=>{f&&n.actions.loadAnchors()},[f]),!g)return(0,e.jsx)("div",{className:"np-panel-message",children:t("noProject")});let s=Array.isArray(o.anchors)?o.anchors:[],d=(m,v)=>{if(v==null)return null;let b=Array.isArray(v)?v.join(", "):String(v);return b.trim()===""?null:(0,e.jsxs)("span",{className:"np-anchor-coord",children:[(0,e.jsx)("span",{className:"np-anchor-coord-label",children:m}),(0,e.jsx)("span",{children:b})]})},p=m=>m==="ready"?"is-ready":m==="failed"?"is-failed":"is-pending",x=m=>t(m==="ready"?"anchorStatusReady":m==="failed"?"anchorStatusFailed":"anchorStatusPending");return(0,e.jsxs)("div",{className:"np-anchors",children:[s.length===0?(0,e.jsx)("div",{className:"np-anchors-empty",children:t("anchorEmpty")}):(0,e.jsx)("div",{className:"np-anchors-list",children:s.map(m=>(0,e.jsxs)("article",{className:"np-anchor",children:[(0,e.jsxs)("div",{className:"np-anchor-head",children:[(0,e.jsxs)("span",{className:"np-anchor-scene",title:m.sceneId,children:[t("anchorScene"),": ",m.sceneId]}),(0,e.jsx)("span",{className:`np-anchor-status ${p(m.status)}`,children:x(m.status)})]}),(0,e.jsx)("p",{className:"np-anchor-excerpt",title:m.text,children:m.text}),(0,e.jsxs)("div",{className:"np-anchor-coords",children:[d(t("anchorSummary"),m.summary),d(t("anchorCharacters"),m.characters),d(t("anchorLocation"),m.location),d(t("anchorStoryTime"),m.storyTime),d(t("anchorPlotFunction"),m.plotFunction),d(t("anchorEmotion"),m.emotion),d(t("anchorTags"),m.tags)]}),m.error?(0,e.jsx)("div",{className:"np-anchor-error",role:"alert",children:m.error}):null,(0,e.jsxs)("div",{className:"np-anchor-actions",children:[(0,e.jsx)("button",{type:"button",className:"np-link-btn",onClick:()=>{n.actions.selectScene(m.sceneId)},children:t("anchorJump")}),(0,e.jsx)("button",{type:"button",className:"np-link-btn is-danger",onClick:()=>k(m.id),children:t("delete")})]})]},m.id))}),y?(0,e.jsx)(pe,{t,title:t("deleteAnchorTitle"),onClose:()=>k(null),footer:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:()=>k(null),children:t("cancel")}),(0,e.jsx)("button",{type:"button",className:"np-btn is-danger",onClick:()=>{let m=y;k(null),n.actions.deleteAnchor(m)},children:t("delete")})]}),children:(0,e.jsx)("p",{children:t("deleteAnchorBody")})}):null]})}function kt(n){return!n.targetWords||n.targetWords<=0?0:Math.min(1,n.words/n.targetWords)}function St({studio:n,t}){let o=he(n),g=o.project,[f,y]=(0,D.useState)(null),[k,s]=(0,D.useState)(null),[d,p]=(0,D.useState)(null),[x,m]=(0,D.useState)(null),[v,b]=(0,D.useState)(null),S=(0,D.useRef)(null),N=(0,D.useMemo)(()=>{let a={draft:0,writing:0,done:0},c=0;for(let C of g?.outline.volumes??[])for(let I of C.chapters)for(let w of I.scenes){let X=w.words??0;c+=X;let G=w.status==="writing"||w.status==="done"?w.status:"draft";a[G]+=X}return{total:c,...a}},[g]);if((0,D.useEffect)(()=>{if(!f)return;let a=C=>{S.current&&!S.current.contains(C.target)&&y(null)},c=C=>{C.key==="Escape"&&y(null)};return window.addEventListener("pointerdown",a),window.addEventListener("keydown",c),()=>{window.removeEventListener("pointerdown",a),window.removeEventListener("keydown",c)}},[f]),!g)return(0,e.jsx)("div",{className:"np-panel-message",children:t("noProject")});let R=typeof o.outlineSearch=="string"?o.outlineSearch:"",V=typeof o.outlineFilter=="string"?o.outlineFilter:"all",O=R.trim().toLowerCase(),P=O!==""||V!=="all",j=o.collapsed?.volumes??[],Q=o.collapsed?.chapters??[],E=(...a)=>a.flatMap(c=>Array.isArray(c)?c:[c]).filter(Boolean).join(" ").toLowerCase(),K=a=>O===""||a.includes(O),q=a=>E(a.title,a.summary,a.pov,a.characters,a.conflict,a.hook,a.foreshadowing,a.notes),J=a=>K(q(a))&&(V==="all"||(a.status??"draft")===V),U=(a,c,C)=>{a.stopPropagation();let I=a.currentTarget.getBoundingClientRect(),w=148,X=c==="chapter"?168:160,G=Math.min(Math.max(8,I.right-w),window.innerWidth-w-8),$=Math.min(I.bottom+4,window.innerHeight-X-8);y({kind:c,id:C,x:G,y:$})},T=(a,c,C)=>{y(null),s({kind:a,id:c,value:C})},oe=async()=>{if(!k)return;let a=k.value.trim(),c=k;s(null),a!==""&&(c.kind==="scene"?await n.actions.updateSceneMeta(c.id,{title:a}):c.kind==="volume"?await n.actions.updateVolume(c.id,{title:a}):await n.actions.updateChapter(c.id,{title:a}))},_=a=>{y(null),m({id:a.id,title:a.title,summary:a.summary??"",status:a.status??"draft",targetWords:a.targetWords!==void 0?String(a.targetWords):""})},u=async()=>{if(!x)return;let a=x;m(null);let c={title:a.title.trim()||t("unnamed"),summary:a.summary,status:a.status},C=Number(a.targetWords);c.targetWords=a.targetWords.trim()===""||!Number.isFinite(C)?void 0:C,await n.actions.updateChapter(a.id,c)},W=a=>{y(null),b({id:a.id,title:a.title??"",status:a.status??"draft",pov:a.pov??"",characters:Array.isArray(a.characters)?a.characters.join(", "):a.characters??"",targetWords:a.targetWords!==void 0?String(a.targetWords):"",summary:a.summary??"",conflict:a.conflict??"",hook:a.hook??"",foreshadowing:a.foreshadowing??"",notes:a.notes??""})},H=async()=>{if(!v)return;let a=v;b(null);let c=w=>w.trim()===""?void 0:w.trim(),C={title:a.title.trim()||t("unnamed"),status:a.status,pov:c(a.pov),characters:a.characters.split(",").map(w=>w.trim()).filter(Boolean),summary:c(a.summary),conflict:c(a.conflict),hook:c(a.hook),foreshadowing:c(a.foreshadowing),notes:c(a.notes)},I=Number(a.targetWords);C.targetWords=a.targetWords.trim()===""||!Number.isFinite(I)?void 0:I,await n.actions.updateSceneMeta(a.id,C)},ae=(a,c,C)=>(0,e.jsx)("input",{className:"np-rename-input",autoFocus:!0,value:k?.kind===a&&k.id===c?k.value:C,"aria-label":t(a==="scene"?"sceneTitle":a==="volume"?"volumeTitle":"chapterTitle"),onChange:I=>s(w=>w&&{...w,value:I.target.value}),onBlur:()=>{oe()},onClick:I=>I.stopPropagation(),onKeyDown:I=>{I.key==="Enter"&&(I.preventDefault(),oe()),I.key==="Escape"&&(I.preventDefault(),s(null))}}),B=(a,c,C=!1,I=!1)=>(0,e.jsx)("button",{type:"button",className:`np-menu-item ${I?"is-danger":""}`,disabled:C,onClick:()=>{y(null),c()},children:a}),ve=f?(0,e.jsx)("div",{ref:S,className:"np-menu",role:"menu",style:{left:f.x,top:f.y},onPointerDown:a=>a.stopPropagation(),children:f.kind==="scene"?(()=>{for(let a of g.outline.volumes)for(let c of a.chapters){let C=c.scenes.findIndex(w=>w.id===f.id);if(C===-1)continue;let I=c.scenes[C];return(0,e.jsxs)(e.Fragment,{children:[B(t("rename"),()=>T("scene",I.id,I.title)),B(t("editDetails"),()=>W(I)),B(t("moveUp"),()=>{n.actions.moveScene(I.id,"up")},C===0),B(t("moveDown"),()=>{n.actions.moveScene(I.id,"down")},C===c.scenes.length-1),B(t("delete"),()=>p({kind:"scene",id:I.id,title:I.title}),!1,!0)]})}return null})():f.kind==="volume"?(()=>{let a=g.outline.volumes.findIndex(C=>C.id===f.id);if(a===-1)return null;let c=g.outline.volumes[a];return(0,e.jsxs)(e.Fragment,{children:[B(t("rename"),()=>T("volume",c.id,c.title)),B(t("addChapter"),()=>{n.actions.addChapter(c.id)}),B(t("moveUp"),()=>{n.actions.moveVolume(c.id,"up")},a===0),B(t("moveDown"),()=>{n.actions.moveVolume(c.id,"down")},a===g.outline.volumes.length-1),B(t("delete"),()=>p({kind:"volume",id:c.id,title:c.title}),!1,!0)]})})():(()=>{for(let a of g.outline.volumes){let c=a.chapters.findIndex(I=>I.id===f.id);if(c===-1)continue;let C=a.chapters[c];return(0,e.jsxs)(e.Fragment,{children:[B(t("rename"),()=>T("chapter",C.id,C.title)),B(t("addScene"),()=>{n.actions.addScene(C.id)}),B(t("editDetails"),()=>_(C)),B(t("moveUp"),()=>{n.actions.moveChapter(C.id,"up")},c===0),B(t("moveDown"),()=>{n.actions.moveChapter(C.id,"down")},c===a.chapters.length-1),B(t("delete"),()=>p({kind:"chapter",id:C.id,title:C.title}),!1,!0)]})}return null})()}):null;return(0,e.jsxs)("div",{className:"np-outline",children:[(0,e.jsxs)("div",{className:"np-outline-toolbar",children:[(0,e.jsx)("input",{className:"np-outline-search",type:"search",value:R,placeholder:t("searchPlaceholder"),"aria-label":t("search"),onChange:a=>n.actions.setOutlineSearch(a.target.value)}),(0,e.jsxs)("select",{className:"np-outline-filter",value:V,"aria-label":t("statusFilter"),onChange:a=>n.actions.setOutlineFilter(a.target.value),children:[(0,e.jsx)("option",{value:"all",children:t("filterAll")}),(0,e.jsx)("option",{value:"draft",children:t("draft")}),(0,e.jsx)("option",{value:"writing",children:t("writing")}),(0,e.jsx)("option",{value:"done",children:t("done")})]}),(0,e.jsxs)("button",{type:"button",className:"np-btn",title:t("addVolume"),"aria-label":t("addVolume"),onClick:()=>{n.actions.addVolume()},children:[(0,e.jsx)(Z,{name:"plus",size:12}),t("addVolume")]})]}),(0,e.jsxs)("div",{className:"np-distribution",title:t("wordDistribution"),children:[(0,e.jsxs)("span",{className:"np-distribution-total",children:[t("totalWords")," ",N.total]}),(0,e.jsx)("span",{className:"np-distribution-track","aria-hidden":"true",children:["draft","writing","done"].map(a=>(0,e.jsx)("span",{className:`np-distribution-seg is-${a}`,style:{width:`${N.total>0?N[a]/N.total*100:0}%`}},a))}),(0,e.jsx)("span",{className:"np-distribution-legend",children:["draft","writing","done"].map(a=>(0,e.jsxs)("span",{children:[(0,e.jsx)("span",{className:`np-status-dot is-${a}`,"aria-hidden":"true"}),Ve(t,a)," ",N[a]]},a))})]}),g.outline.volumes.map(a=>{let c=P||!j.includes(a.id),C=a.chapters.map(w=>({chapter:w,scenes:w.scenes.filter(J)})).filter(({chapter:w,scenes:X})=>!P||K(E(w.title,w.summary))||X.length>0);if(P&&!K(E(a.title,a.summary))&&C.length===0)return null;let I=a.chapters.reduce((w,X)=>w+(X.words??0),0);return(0,e.jsxs)("section",{className:"np-volume",children:[(0,e.jsxs)("div",{className:"np-volume-head",children:[(0,e.jsx)("button",{type:"button",className:`np-collapse-btn ${c?"is-open":""}`,title:t(c?"collapse":"expand"),"aria-label":t(c?"collapse":"expand"),"aria-expanded":c,onClick:()=>{n.actions.toggleVolumeCollapsed(a.id)},children:(0,e.jsx)(Z,{name:"chevron",size:12})}),k?.kind==="volume"&&k.id===a.id?ae("volume",a.id,a.title):(0,e.jsx)("h3",{className:"np-volume-title",title:a.title,onDoubleClick:()=>T("volume",a.id,a.title),children:a.title}),a.status?(0,e.jsx)("span",{className:`np-status-dot is-${a.status}`,"aria-hidden":"true"}):null,(0,e.jsxs)("span",{className:"np-volume-meta",children:[I," ",t("words")," \xB7 ",a.chapters.length," ",t("chapters")]}),(0,e.jsxs)("button",{type:"button",className:"np-link-btn",title:t("addChapter"),onClick:()=>{n.actions.addChapter(a.id)},children:[(0,e.jsx)(Z,{name:"plus",size:12}),t("addChapter")]}),(0,e.jsx)("button",{type:"button",className:"np-icon-btn",title:t("more"),"aria-label":t("more"),onClick:w=>U(w,"volume",a.id),children:(0,e.jsx)(Z,{name:"more",size:12})})]}),c?C.map(({chapter:w,scenes:X})=>{let G=P||!Q.includes(w.id);return(0,e.jsxs)("div",{className:"np-chapter",children:[(0,e.jsxs)("div",{className:"np-chapter-head",children:[(0,e.jsx)("button",{type:"button",className:`np-collapse-btn ${G?"is-open":""}`,title:t(G?"collapse":"expand"),"aria-label":t(G?"collapse":"expand"),"aria-expanded":G,onClick:()=>{n.actions.toggleChapterCollapsed(w.id)},children:(0,e.jsx)(Z,{name:"chevron",size:12})}),k?.kind==="chapter"&&k.id===w.id?ae("chapter",w.id,w.title):(0,e.jsx)("span",{className:"np-chapter-title",onDoubleClick:()=>T("chapter",w.id,w.title),children:w.title}),w.status&&(0,e.jsx)("span",{className:`np-status-dot is-${w.status}`,"aria-hidden":"true"}),(0,e.jsx)("button",{type:"button",className:"np-icon-btn",title:t("addScene"),"aria-label":t("addScene"),onClick:()=>{n.actions.addScene(w.id)},children:(0,e.jsx)(Z,{name:"plus",size:12})}),(0,e.jsx)("button",{type:"button",className:"np-icon-btn",title:t("more"),"aria-label":t("more"),onClick:$=>U($,"chapter",w.id),children:(0,e.jsx)(Z,{name:"more",size:12})})]}),w.summary||w.targetWords||w.words>0?(0,e.jsxs)("div",{className:"np-chapter-meta",children:[w.summary?(0,e.jsx)("span",{className:"np-chapter-summary",title:w.summary,children:w.summary}):null,(0,e.jsxs)("span",{className:"np-chapter-progress",children:[(0,e.jsxs)("span",{className:"np-chapter-progress-text",children:[w.words,w.targetWords?` / ${w.targetWords}`:""," ",t("words")," \xB7 ",w.sceneCount," ",t("scenes")]}),w.targetWords&&w.targetWords>0?(0,e.jsx)("span",{className:"np-progress-track",children:(0,e.jsx)("span",{className:"np-progress-fill",style:{width:`${Math.round(kt(w)*100)}%`}})}):null]})]}):null,G?(0,e.jsxs)(e.Fragment,{children:[X.length===0&&w.scenes.length===0?(0,e.jsx)("div",{className:"np-empty-hint",children:t("noScenes")}):null,X.map($=>(0,e.jsxs)("div",{className:`np-scene ${$.id===o.activeSceneId?"is-active":""}`,children:[k?.kind==="scene"&&k.id===$.id?ae("scene",$.id,$.title):(0,e.jsxs)("button",{type:"button",className:"np-scene-main",onClick:()=>{n.actions.selectScene($.id)},onDoubleClick:()=>T("scene",$.id,$.title),children:[(0,e.jsx)("span",{className:"np-scene-title",children:$.title}),(0,e.jsxs)("span",{className:"np-scene-meta",children:[(0,e.jsx)("span",{className:`np-status-dot is-${$.status??"draft"}`,"aria-hidden":"true"}),Ve(t,$.status)," \xB7 ",$.words," ",t("words")]})]}),(0,e.jsx)("button",{type:"button",className:"np-icon-btn np-scene-more",title:t("more"),"aria-label":t("more"),onClick:ye=>U(ye,"scene",$.id),children:(0,e.jsx)(Z,{name:"more",size:12})})]},$.id))]}):null]},w.id)}):null]},a.id)}),ve,d?(0,e.jsx)(pe,{t,title:d.kind==="chapter"?t("deleteChapterTitle"):d.kind==="volume"?t("deleteVolumeTitle"):t("confirmDeleteTitle"),onClose:()=>p(null),footer:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:()=>p(null),children:t("cancel")}),(0,e.jsx)("button",{type:"button",className:"np-btn is-danger",onClick:()=>{let a=d;p(null),a.kind==="chapter"?n.actions.deleteChapter(a.id):a.kind==="volume"?n.actions.deleteVolume(a.id):n.actions.deleteScene(a.id)},children:t("delete")})]}),children:(0,e.jsx)("p",{children:(d.kind==="chapter"?t("deleteChapterBody"):d.kind==="volume"?t("deleteVolumeBody"):t("confirmDeleteBody")).replace("{title}",d.title)})}):null,x?(0,e.jsxs)(pe,{t,title:t("chapterDetails"),onClose:()=>m(null),footer:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:()=>m(null),children:t("cancel")}),(0,e.jsx)("button",{type:"button",className:"np-btn is-primary",onClick:()=>{u()},children:t("save")})]}),children:[(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("chapterTitle")}),(0,e.jsx)("input",{autoFocus:!0,value:x.title,onChange:a=>m(c=>c&&{...c,title:a.target.value}),onKeyDown:a=>{a.key==="Enter"&&(a.preventDefault(),u())}})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("chapterStatus")}),(0,e.jsxs)("select",{value:x.status,onChange:a=>m(c=>c&&{...c,status:a.target.value}),children:[(0,e.jsx)("option",{value:"draft",children:t("draft")}),(0,e.jsx)("option",{value:"writing",children:t("writing")}),(0,e.jsx)("option",{value:"done",children:t("done")})]})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("targetWords")}),(0,e.jsx)("input",{type:"number",min:0,value:x.targetWords,placeholder:t("targetWordsPlaceholder"),onChange:a=>m(c=>c&&{...c,targetWords:a.target.value})})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("summary")}),(0,e.jsx)("textarea",{className:"np-summary-input",value:x.summary,placeholder:t("summaryPlaceholder"),onChange:a=>m(c=>c&&{...c,summary:a.target.value})})]})]}):null,v?(0,e.jsxs)(pe,{t,title:t("sceneDetails"),onClose:()=>b(null),footer:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:()=>b(null),children:t("cancel")}),(0,e.jsx)("button",{type:"button",className:"np-btn is-primary",onClick:()=>{H()},children:t("save")})]}),children:[(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("sceneTitle")}),(0,e.jsx)("input",{autoFocus:!0,value:v.title,onChange:a=>b(c=>c&&{...c,title:a.target.value}),onKeyDown:a=>{a.key==="Enter"&&(a.preventDefault(),H())}})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("sceneStatus")}),(0,e.jsxs)("select",{value:v.status,onChange:a=>b(c=>c&&{...c,status:a.target.value}),children:[(0,e.jsx)("option",{value:"draft",children:t("draft")}),(0,e.jsx)("option",{value:"writing",children:t("writing")}),(0,e.jsx)("option",{value:"done",children:t("done")})]})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("pov")}),(0,e.jsx)("input",{value:v.pov,onChange:a=>b(c=>c&&{...c,pov:a.target.value})})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("characters")}),(0,e.jsx)("input",{value:v.characters,placeholder:t("charactersPlaceholder"),onChange:a=>b(c=>c&&{...c,characters:a.target.value})})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("targetWords")}),(0,e.jsx)("input",{type:"number",min:0,value:v.targetWords,placeholder:t("targetWordsPlaceholder"),onChange:a=>b(c=>c&&{...c,targetWords:a.target.value})})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("summary")}),(0,e.jsx)("textarea",{className:"np-detail-textarea",value:v.summary,placeholder:t("summaryPlaceholder"),onChange:a=>b(c=>c&&{...c,summary:a.target.value})})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("sceneConflict")}),(0,e.jsx)("textarea",{className:"np-detail-textarea",value:v.conflict,onChange:a=>b(c=>c&&{...c,conflict:a.target.value})})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("hook")}),(0,e.jsx)("textarea",{className:"np-detail-textarea",value:v.hook,onChange:a=>b(c=>c&&{...c,hook:a.target.value})})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("foreshadowing")}),(0,e.jsx)("textarea",{className:"np-detail-textarea",value:v.foreshadowing,onChange:a=>b(c=>c&&{...c,foreshadowing:a.target.value})})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:t("notes")}),(0,e.jsx)("textarea",{className:"np-detail-textarea",value:v.notes,onChange:a=>b(c=>c&&{...c,notes:a.target.value})})]})]}):null]})}function jt({renderSlot:n}){return(0,e.jsx)(e.Fragment,{children:n("conversation.session",{view:"chat"})})}function Nt({panel:n,studio:t,t:o,createSession:g,quoteIntoSession:f,useSessions:y,renderFactorySlot:k}){let s=he(t),d=s.project,p=typeof n.params.sessionId=="string"?n.params.sessionId:null,x=y(j=>j),[m,v]=(0,D.useState)(!1),[b,S]=(0,D.useState)(null),N=new Set(s.chatSessionIds),R=d?Object.values(x.byId).filter(j=>N.has(j.id)&&j.cwd===d.path).sort((j,Q)=>(Q.updatedAt??0)-(j.updatedAt??0)):[];(0,D.useEffect)(()=>{p||n.params.sessionId!==void 0||!d||s.chatSessionIds.length!==0&&R.length>0&&t.actions.setPanelParams(n.id,{sessionId:R[0].id})},[p,R.length,n.params.sessionId]);let V=j=>{S(null),t.actions.setPanelParams(n.id,{sessionId:j===""?null:j})},O=async()=>{if(d){v(!0),S(null);try{let j=await g(d.path);await t.actions.createChatSession(j),t.actions.setPanelParams(n.id,{sessionId:j})}catch(j){S(j instanceof Error?j.message:String(j))}finally{v(!1)}}},P=(0,e.jsxs)("div",{className:"np-chat-toolbar",children:[(0,e.jsxs)("select",{value:p??"","aria-label":o("chat"),onChange:j=>V(j.target.value),children:[(0,e.jsx)("option",{value:"",children:o("chooseSession")}),R.map(j=>(0,e.jsx)("option",{value:j.id,children:j.displayTitle??j.title??j.id},j.id)),p&&!R.some(j=>j.id===p)?(0,e.jsx)("option",{value:p,children:p}):null]}),(0,e.jsx)("button",{type:"button",className:"np-btn",disabled:m||!d,onClick:()=>{O()},children:o(m?"creating":"newChat")})]});return d?p?(0,e.jsxs)("div",{className:"np-chat",children:[P,b?(0,e.jsx)("div",{className:"np-panel-error",children:b}):null,s.selection?(0,e.jsxs)("div",{className:"np-quote-bar",children:[(0,e.jsx)("span",{className:"np-quote-text",title:s.selection.text,children:s.selection.text}),(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:()=>{let j=f(p,s.selection.text);S(j?null:o("quoteFailed"))},children:o("quote")}),(0,e.jsx)("button",{type:"button",className:"np-icon-btn",title:o("clearQuote"),"aria-label":o("clearQuote"),onClick:()=>t.actions.clearSelection(),children:(0,e.jsx)(Z,{name:"close",size:12})})]}):null,(0,e.jsx)("div",{className:"np-chat-body",children:k("conversation.content",{variant:"embedded",phase:"active",hero:!1,onWorkspaceSelected:()=>Promise.resolve()},{slots:{views:jt}})})]}):(0,e.jsxs)("div",{className:"np-chat",children:[P,b?(0,e.jsx)("div",{className:"np-panel-error",children:b}):null,(0,e.jsx)("div",{className:"np-panel-message",children:o("chatEmptyDedicated")})]}):(0,e.jsx)("div",{className:"np-panel-message",children:o("noProject")})}function Oe(n,t){return Me.includes(n.kind)?t(n.kind):n.kind}function Ct(n,t,o){let g=n.getBoundingClientRect(),f=(t-g.left)/Math.max(1,g.width),y=(o-g.top)/Math.max(1,g.height);return f<.25?"left":f>.75?"right":y<.25?"top":y>.75?"bottom":"center"}function Dt({panel:n,ctx:t}){let{api:o,state:g,renderSlot:f,SessionProvider:y,retainSession:k,t:s,kinds:d,drag:p,setDrag:x}=t,m=g.layout.activePanelId===n.id,v=n.kind==="chat"&&typeof n.params.sessionId=="string"?n.params.sessionId:null,[b,S]=(0,D.useState)(null),[N,R]=(0,D.useState)(null),V=b!==null&&b.id===v?b.reference:null;(0,D.useEffect)(()=>{if(!v){S(null),R(null);return}try{let E=k(v);return S({id:v,reference:E}),R(null),()=>{S(K=>K?.reference===E?null:K),E.release()}}catch(E){S(null);let K=E instanceof Error?E.message:String(E);R(K),o.actions.setPanelParams(n.id,{sessionId:null}),o.actions.setNotice(s("sessionUnavailable")+K)}},[v]);let O=d.some(E=>E.key===n.kind),P=O?f("novel.panel",{panel:n,studio:o},{entryKey:n.kind}):null,j=se(g.layout.root).length<=1,Q=E=>{if(E.button!==0)return;E.preventDefault(),E.stopPropagation();let K=E.currentTarget;try{K.setPointerCapture(E.pointerId)}catch{}let q=null,J=T=>{let oe=document.elementsFromPoint(T.clientX,T.clientY),_=null;for(let H of oe){let ae=H.closest("[data-novel-panel-id]");if(ae){_=ae;break}}let u=_?.getAttribute("data-novel-panel-id")??null;if(!u||u===n.id){q=null,x({panelId:n.id,x:T.clientX,y:T.clientY,targetId:null,zone:"center"});return}let W=Ct(_,T.clientX,T.clientY);q={targetId:u,zone:W},x({panelId:n.id,x:T.clientX,y:T.clientY,targetId:u,zone:W})},U=()=>{window.removeEventListener("pointermove",J),window.removeEventListener("pointerup",U),window.removeEventListener("pointercancel",U),x(null),q&&q.targetId!==n.id&&o.actions.movePanel(n.id,q.targetId,q.zone)};window.addEventListener("pointermove",J),window.addEventListener("pointerup",U),window.addEventListener("pointercancel",U)};return(0,e.jsxs)("div",{className:`np-panel ${m?"is-active":""} ${p?.panelId===n.id?"is-dragging":""}`,"data-novel-panel-id":n.id,"data-novel-panel-kind":n.kind,onPointerDown:()=>o.actions.setActivePanel(n.id),children:[(0,e.jsxs)("div",{className:"np-panel-head",children:[(0,e.jsx)("span",{className:"np-grip",role:"button",tabIndex:-1,"aria-label":s("dragPanel"),title:s("dragPanel"),onPointerDown:Q,children:(0,e.jsx)(Z,{name:"grip",size:14})}),(0,e.jsx)("span",{className:"np-panel-title",children:Oe(n,s)}),(0,e.jsx)("button",{type:"button",className:"np-icon-btn",title:s("splitRight"),"aria-label":s("splitRight"),onClick:()=>o.actions.splitPanel(n.id,"row",n.kind,{}),children:(0,e.jsx)(Z,{name:"splitRight",size:13})}),(0,e.jsx)("button",{type:"button",className:"np-icon-btn",title:s("splitDown"),"aria-label":s("splitDown"),onClick:()=>o.actions.splitPanel(n.id,"column",n.kind,{}),children:(0,e.jsx)(Z,{name:"splitDown",size:13})}),(0,e.jsx)("button",{type:"button",className:"np-icon-btn",title:s("closePanel"),"aria-label":s("closePanel"),disabled:j,onClick:()=>o.actions.removePanel(n.id),children:(0,e.jsx)(Z,{name:"close",size:12})})]}),(0,e.jsx)("div",{className:"np-panel-body",children:O?v?V?(0,e.jsx)(y,{session:V,children:P},v):(0,e.jsx)("div",{className:"np-panel-message",children:N??s("connecting")}):P:(0,e.jsx)("div",{className:"np-panel-message",children:s("unknownPanel")})}),p&&p.targetId===n.id?(0,e.jsx)("div",{className:`np-drop np-drop-${p.zone}`,"aria-hidden":"true"}):null]})}function At({node:n,ctx:t}){let{api:o}=t,g=(0,D.useRef)(null),f=d=>{d.preventDefault();let p=g.current;if(!p)return;let x=d.currentTarget;try{x.setPointerCapture(d.pointerId)}catch{}let m=p.getBoundingClientRect(),v=S=>{let N=n.dir==="row"?(S.clientX-m.left)/Math.max(1,m.width):(S.clientY-m.top)/Math.max(1,m.height);o.actions.setRatio(n.id,N)},b=()=>{x.removeEventListener("pointermove",v),x.removeEventListener("pointerup",b),x.removeEventListener("pointercancel",b)};x.addEventListener("pointermove",v),x.addEventListener("pointerup",b),x.addEventListener("pointercancel",b)},y=d=>{let p=n.dir==="row"?"ArrowLeft":"ArrowUp",x=n.dir==="row"?"ArrowRight":"ArrowDown";if(d.key!==p&&d.key!==x)return;d.preventDefault();let m=d.shiftKey?.08:.03;o.actions.setRatio(n.id,n.ratio+(d.key===x?m:-m))},k={flex:`${n.ratio} 1 0%`},s={flex:`${1-n.ratio} 1 0%`};return(0,e.jsxs)("div",{ref:g,className:`np-split ${n.dir==="row"?"np-row":"np-column"}`,children:[(0,e.jsx)("div",{className:"np-split-child",style:k,children:(0,e.jsx)(xe,{node:n.children[0],ctx:t})}),(0,e.jsx)("div",{className:"np-divider",role:"separator",tabIndex:0,"aria-valuemin":10,"aria-valuemax":90,"aria-valuenow":Math.round(n.ratio*100),"aria-orientation":n.dir==="row"?"vertical":"horizontal",onPointerDown:f,onKeyDown:y}),(0,e.jsx)("div",{className:"np-split-child",style:s,children:(0,e.jsx)(xe,{node:n.children[1],ctx:t})})]})}function xe({node:n,ctx:t}){return n.type==="panel"?(0,e.jsx)(Dt,{panel:n.panel,ctx:t}):(0,e.jsx)(At,{node:n,ctx:t})}function Lt(n){let{api:t,retainSession:o,useKinds:g,renderSlot:f,SessionProvider:y,useWorkspaces:k,pickDirectory:s,t:d}=n,p=he(t),x=k(u=>u.items),m=g(u=>u),[v,b]=(0,D.useState)(""),[S,N]=(0,D.useState)(""),[R,V]=(0,D.useState)(null),[O,P]=(0,D.useState)(null);(0,D.useEffect)(()=>{t.actions.autoOpen()},[]),(0,D.useEffect)(()=>{let u=()=>{t.actions.saveAllDirty()},W=()=>{document.visibilityState==="hidden"&&u()};return window.addEventListener("beforeunload",u),document.addEventListener("visibilitychange",W),()=>{window.removeEventListener("beforeunload",u),document.removeEventListener("visibilitychange",W),u()}},[]);let j=(0,D.useMemo)(()=>Array.isArray(x)?x.map(u=>u.path).join(`
`):"",[x]);(0,D.useEffect)(()=>{let u=j===""?[]:j.split(`
`);u.length>0&&t.actions.probeWorkspaces(u)},[j]);let Q=m.map(u=>({key:u.key,label:Me.includes(u.key)?d(u.key):u.label})),E=(0,D.useMemo)(()=>{let u=[],W=(H,ae)=>{H&&!u.some(B=>B.path===H)&&u.push({path:H,title:ae||H})};p.project&&W(p.project.path,p.project.title);for(let H of p.recentProjects)W(H.path,H.title);for(let H of p.knownProjects)W(H.path,H.title);return u},[p.knownProjects,p.recentProjects,p.project]),K=()=>{let u=v.trim();if(u===""){t.actions.setNotice(d("needPath"));return}V(null),t.actions.openProject(u)},q=()=>{let u=v.trim();if(u===""){t.actions.setNotice(d("needPath"));return}V(null),t.actions.createProject(u,S.trim()||void 0)},J=u=>{b(""),N(""),V(u)},U=(u,W)=>(0,e.jsxs)("button",{type:"button",className:"np-project-row",onClick:W,title:u.path,children:[(0,e.jsx)("span",{className:"np-project-row-title",children:u.title}),(0,e.jsx)("span",{className:"np-project-row-path",children:u.path})]},u.path),T=R==="open"?(0,e.jsxs)(pe,{t:d,title:d("openTitle"),onClose:()=>V(null),footer:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:()=>V(null),children:d("cancel")}),(0,e.jsx)("button",{type:"button",className:"np-btn is-primary",onClick:K,children:d("openAction")})]}),children:[(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:d("projectPath")}),(0,e.jsxs)("div",{className:"np-field-row",children:[(0,e.jsx)("input",{autoFocus:!0,value:v,placeholder:d("projectPathHint"),onChange:u=>b(u.target.value),onKeyDown:u=>{u.key==="Enter"&&K()}}),(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:async()=>{let u=await s();u&&b(u)},children:d("browse")})]})]}),p.recentProjects.length>0?(0,e.jsxs)("div",{className:"np-dialog-section",children:[(0,e.jsx)("h3",{children:d("recentProjects")}),p.recentProjects.map(u=>U(u,()=>{V(null),t.actions.openProject(u.path)}))]}):null,p.knownProjects.length>0?(0,e.jsxs)("div",{className:"np-dialog-section",children:[(0,e.jsx)("h3",{children:d("workspaceProjects")}),p.knownProjects.map(u=>U(u,()=>{V(null),t.actions.openProject(u.path)}))]}):null]}):R==="new"?(0,e.jsxs)(pe,{t:d,title:d("newTitle"),onClose:()=>V(null),footer:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:()=>V(null),children:d("cancel")}),(0,e.jsx)("button",{type:"button",className:"np-btn is-primary",onClick:q,children:d("createAction")})]}),children:[(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:d("projectPath")}),(0,e.jsxs)("div",{className:"np-field-row",children:[(0,e.jsx)("input",{autoFocus:!0,value:v,placeholder:d("projectPathHint"),onChange:u=>b(u.target.value),onKeyDown:u=>{u.key==="Enter"&&q()}}),(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:async()=>{let u=await s();u&&(b(u),S.trim()===""&&N(u.split("/").filter(Boolean).pop()??""))},children:d("browse")})]})]}),(0,e.jsxs)("label",{className:"np-field",children:[(0,e.jsx)("span",{children:d("bookTitle")}),(0,e.jsx)("input",{value:S,onChange:u=>N(u.target.value),onKeyDown:u=>{u.key==="Enter"&&q()}})]})]}):null,oe={api:t,state:p,renderSlot:f,SessionProvider:y,retainSession:o,t:d,kinds:Q,drag:O,setDrag:P},_=O?se(p.layout.root).find(u=>u.id===O.panelId):null;return(0,e.jsxs)("div",{className:`np-root ${O?"is-dragging":""}`,children:[(0,e.jsxs)("header",{className:"np-topbar",children:[(0,e.jsxs)("div",{className:"np-topbar-group",children:[(0,e.jsxs)("span",{className:"np-brand",children:[(0,e.jsx)(We,{size:16}),d("panel")]}),(0,e.jsxs)("select",{className:"np-select np-project-select",value:p.project?.path??"","aria-label":d("chooseProject"),onChange:u=>{u.target.value&&t.actions.openProject(u.target.value)},children:[(0,e.jsx)("option",{value:"",children:d("chooseProject")}),E.map(u=>(0,e.jsx)("option",{value:u.path,children:u.title},u.path))]}),(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:()=>J("open"),children:d("openProject")}),(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:()=>J("new"),children:d("newProject")})]}),(0,e.jsxs)("div",{className:"np-topbar-group np-topbar-right",children:[p.project?(0,e.jsxs)("span",{className:"np-stats",children:[p.project.totalWords," ",d("words")," \xB7 ",p.project.sceneCount," ",d("scenes")]}):null,(0,e.jsxs)("select",{className:"np-select",value:"","aria-label":d("addPanel"),onChange:u=>{let W=u.target.value;W&&t.actions.addPanel(W),u.target.value=""},children:[(0,e.jsx)("option",{value:"",children:d("addPanel")}),Q.map(u=>(0,e.jsx)("option",{value:u.key,children:u.label},u.key))]}),(0,e.jsxs)("select",{className:"np-select",value:"","aria-label":d("layout"),onChange:u=>{let W=u.target.value;W&&t.actions.applyPreset(W),u.target.value=""},children:[(0,e.jsx)("option",{value:"",children:d("layout")}),(0,e.jsx)("option",{value:"default",children:d("layoutDefault")}),(0,e.jsx)("option",{value:"focus",children:d("layoutFocus")}),(0,e.jsx)("option",{value:"outline",children:d("layoutOutline")}),(0,e.jsx)("option",{value:"writeChat",children:d("layoutWriteChat")})]})]})]}),p.error?(0,e.jsxs)("div",{className:"np-banner is-error",role:"alert",children:[(0,e.jsx)("span",{children:p.error}),(0,e.jsx)("button",{type:"button",className:"np-icon-btn","aria-label":d("close"),onClick:()=>t.actions.dismissError(),children:(0,e.jsx)(Z,{name:"close",size:12})})]}):null,p.pollError?(0,e.jsx)("div",{className:"np-banner is-error",role:"alert",children:(0,e.jsx)("span",{children:p.pollError})}):null,p.notice?(0,e.jsxs)("div",{className:"np-banner is-notice",role:"status",children:[(0,e.jsx)("span",{children:p.notice}),(0,e.jsx)("button",{type:"button",className:"np-icon-btn","aria-label":d("close"),onClick:()=>t.actions.setNotice(null),children:(0,e.jsx)(Z,{name:"close",size:12})})]}):null,p.project?(0,e.jsx)("div",{className:"np-workspace",children:(0,e.jsx)(xe,{node:p.layout.root,ctx:oe})}):p.loading?(0,e.jsx)("div",{className:"np-empty",children:d("loading")}):(0,e.jsx)("div",{className:"np-empty",children:(0,e.jsxs)("div",{className:"np-empty-card",children:[(0,e.jsx)("span",{className:"np-empty-icon",children:(0,e.jsx)(Z,{name:"book",size:28})}),(0,e.jsx)("h2",{children:d("emptyTitle")}),(0,e.jsx)("p",{children:d("emptyHint")}),(0,e.jsxs)("div",{className:"np-empty-actions",children:[(0,e.jsx)("button",{type:"button",className:"np-btn is-primary",onClick:()=>J("new"),children:d("newProject")}),(0,e.jsx)("button",{type:"button",className:"np-btn",onClick:()=>J("open"),children:d("openProject")})]}),p.recentProjects.length>0?(0,e.jsxs)("div",{className:"np-empty-recent",children:[(0,e.jsx)("h3",{children:d("recentProjects")}),p.recentProjects.slice(0,4).map(u=>U(u,()=>{t.actions.openProject(u.path)}))]}):null]})}),T,O&&_?(0,e.jsx)("div",{className:"np-drag-ghost",style:{left:O.x+14,top:O.y+14},children:Oe(_,d)}):null]})}var It=["slots","locale","sessions","connection","uiWorkspace"];function Ft(n){n.effect(()=>n.locale.register(ie,{zh:yt,en:bt}),"novel-panel: dictionaries"),n.effect(()=>{let v=document.createElement("style");return v.setAttribute("data-dsh-novel-panel",""),v.textContent=Pe,document.head.appendChild(v),()=>v.remove()},"novel-panel: styles");let t=n.locale.bind(ie),g=Te((v,b)=>n.connection.rpc.call("/novel",v,b),(v,b)=>{let S=t(v);if(b)for(let[N,R]of Object.entries(b))S=S.replaceAll(`{${N}}`,R);return S}),f=v=>n.sessions.retain(v,{source:"novel-panel",facets:{conversation:!0}}),y=v=>n.sessions.create({cwd:v,agentPreset:"novel-studio"}),k=(v,b)=>{try{let S=n.sessions.binding(v),N=n.get("conversation");return!S||!N?!1:N.input.for(S.ctx).insertQuote(b)===!0}catch{return!1}},s=v=>{let b=se(g.getState().layout.root).find(S=>S.kind==="chat"&&typeof S.params.sessionId=="string");return b?k(String(b.params.sessionId),v):!1},d=()=>(n.slots.entriesOfSlot("novel.panel")??[]).map(b=>{let S=b.options??{},N=S.label;if(typeof N=="function")try{N=N()}catch{N=void 0}return{key:String(S.key??""),label:typeof N=="string"&&N?N:String(S.key??"")}}).filter(b=>b.key!==""),p=[],x=()=>{let v=d();v.length===p.length&&v.every((S,N)=>S.key===p[N]?.key&&S.label===p[N]?.label)||(p=v)},m={getSnapshot:()=>p,subscribe:v=>{let b=n.slots.subscribe("novel.panel",()=>{x(),v()}),S=n.locale.subscribe(()=>{x(),v()});return()=>{b(),S()}}};n.effect(()=>(x(),n.slots.subscribe("novel.panel",x)),"novel-panel: panel kinds"),n.effect(()=>{let v=setInterval(()=>{g.actions.refresh()},2e3);return()=>clearInterval(v)},"novel-panel: revision poll"),n.slots.inject("main",()=>n.slots.register({name:"main",key:Re,locale:ie,children:{"novel.panel":{kind:"keyed",scope:"session-maybe"}},inject:()=>({api:g,retainSession:f,pickDirectory:()=>n.uiWorkspace.pickDirectory(),hooks:{kinds:m},quoteToChat:s})},Lt)),n.slots.inject("sidebar.panellist",()=>n.slots.register({name:"sidebar.panellist",id:Re,order:20,locale:ie,label:()=>t("panel")},We)),n.slots.inject("novel.panel",()=>n.slots.register({name:"novel.panel",key:"editor",locale:ie,label:()=>t("editor"),inject:()=>({quoteToChat:s})},xt)),n.slots.inject("novel.panel",()=>n.slots.register({name:"novel.panel",key:"outline",locale:ie,label:()=>t("outline")},St)),n.slots.inject("novel.panel",()=>n.slots.register({name:"novel.panel",key:"chat",locale:ie,label:()=>t("chat"),inject:()=>({createSession:y,quoteIntoSession:k})},Nt)),n.slots.inject("novel.panel",()=>n.slots.register({name:"novel.panel",key:"anchors",locale:ie,label:()=>t("anchors")},Pt))}

    return module.exports;
  },
});

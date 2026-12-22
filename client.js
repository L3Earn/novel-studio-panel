window.__ModuleLoader__.load({
  id: "dsh-novel-panel",
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
var Qe=Object.defineProperty;var it=Object.getOwnPropertyDescriptor;var rt=Object.getOwnPropertyNames;var st=Object.prototype.hasOwnProperty;var lt=(t,e)=>{for(var o in e)Qe(t,o,{get:e[o],enumerable:!0})},ct=(t,e,o,u)=>{if(e&&typeof e=="object"||typeof e=="function")for(let l of rt(e))!st.call(t,l)&&l!==o&&Qe(t,l,{get:()=>e[l],enumerable:!(u=it(e,l))||u.enumerable});return t};var pt=t=>ct(Qe({},"__esModule",{value:!0}),t);var ao={};lt(ao,{apply:()=>oo,inject:()=>to});module.exports=pt(ao);var N=require("react");var cn=`/* Novel Panel styles: DSH theme tokens only, no literal colors. */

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

/* Outline / Binder */

.np-outline {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 6px 4px 8px;
  overflow: hidden;
}

.np-outline-toolbar {
  display: flex;
  flex: none;
  gap: 4px;
  align-items: center;
  padding: 0 4px 6px;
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
  max-width: 96px;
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

.np-binder {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1px;
  min-height: 0;
  overflow: auto;
  outline: none;
}

.np-binder-row {
  display: flex;
  flex: none;
  gap: 4px;
  align-items: center;
  box-sizing: border-box;
  min-height: 28px;
  padding-top: 2px;
  padding-right: 4px;
  padding-bottom: 2px;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 1.35;
  border-radius: 6px;
  cursor: default;
  user-select: none;
}

.np-binder-row:hover {
  background: var(--dsw-alias-bg-layer-2);
}

.np-binder-row:focus-visible {
  outline: 1px solid var(--dsw-alias-brand-primary);
  outline-offset: -1px;
}

.np-binder-row.is-active {
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary);
}

.np-binder-row.is-scene {
  cursor: pointer;
}

.np-binder-chevron {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--dsw-alias-label-secondary);
  border-radius: 4px;
  cursor: pointer;
}

.np-binder-chevron.is-empty {
  cursor: default;
}

.np-binder-chevron:hover:not(.is-empty) {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-border-l1);
}

.np-binder-chevron svg {
  transform: rotate(0deg);
  transition: transform 120ms ease;
}

.np-binder-chevron.is-open svg {
  transform: rotate(90deg);
}

.np-binder-icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  color: var(--dsw-alias-label-secondary);
}

.np-binder-icon.is-folder {
  color: var(--dsw-alias-brand-primary);
}

.np-binder-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.np-binder-row.is-project .np-binder-title {
  font-weight: 600;
}

.np-binder-action,
.np-binder-more {
  flex: none;
  width: 20px;
  height: 20px;
  opacity: 0;
}

.np-binder-row:hover .np-binder-action,
.np-binder-row:hover .np-binder-more,
.np-binder-row:focus-visible .np-binder-action,
.np-binder-row:focus-visible .np-binder-more,
.np-binder-action:focus-visible,
.np-binder-more:focus-visible {
  opacity: 0.75;
}

.np-binder-action:hover,
.np-binder-more:hover {
  opacity: 1;
}

.np-binder-row .np-status-dot {
  flex: none;
  margin-right: 2px;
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

.np-rename-input {
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  height: 24px;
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

.np-editor-usage {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: 2px 12px;
  align-items: center;
  padding: 3px 10px 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.4;
}

.np-editor-usage-total {
  color: var(--dsw-alias-label-primary);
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
  flex-wrap: wrap;
  gap: 2px 12px;
  align-items: center;
  justify-content: flex-end;
  padding: 3px 10px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}

.np-editor-foot-selection {
  color: var(--dsw-alias-brand-primary);
}

.np-editor-foot-total {
  margin-left: auto;
  color: var(--dsw-alias-label-primary);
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

.np-modal-tabs {
  display: flex;
  flex: none;
  padding: 0 14px 8px;
  overflow-x: auto;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.np-settings-tabs {
  display: flex;
  gap: 2px;
  min-width: 0;
}

.np-settings-tab {
  padding: 5px 10px;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  white-space: nowrap;
  background: transparent;
  border: 0;
  border-bottom: 2px solid transparent;
  border-radius: 4px 4px 0 0;
  cursor: pointer;
}

.np-settings-tab:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-2);
}

.np-settings-tab.is-active {
  color: var(--dsw-alias-brand-primary);
  border-bottom-color: var(--dsw-alias-brand-primary);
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

.np-modal.is-wide {
  max-width: 640px;
}

.np-settings-btn {
  display: inline-flex;
  gap: 4px;
  align-items: center;
}

.np-companion-toggle {
  display: inline-flex;
  gap: 4px;
  align-items: center;
}

.np-companion-toggle.is-active {
  color: var(--dsw-alias-brand-primary);
  border-color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
}

.np-companion-controls {
  display: inline-flex;
  gap: 2px;
  align-items: center;
}

.np-companion-config-btn {
  box-sizing: border-box;
  width: 28px;
  height: 28px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
}

.np-settings-intro {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.6;
}

.np-settings-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}

.np-settings-section[hidden] {
  display: none;
}

.np-settings-section h3 {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
}

.np-settings-hint {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.5;
}

.np-settings-prompt {
  min-height: 120px;
}

.np-settings-prompt-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}

.np-settings-prompt-actions .np-settings-hint {
  flex-basis: 100%;
}

.np-ai-complete-btn {
  display: inline-flex;
  gap: 4px;
  align-items: center;
}

.np-ai-complete-btn svg {
  color: var(--dsw-alias-brand-primary);
}

.np-settings-checks {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  align-items: center;
}

.np-selection-action-card,
.np-companion-action-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
}

.np-selection-action-head {
  display: flex;
  gap: 4px;
  align-items: center;
}

.np-settings-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.np-checkbox-row {
  display: flex;
  gap: 6px;
  align-items: center;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  cursor: pointer;
}

.np-checkbox-row input {
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary);
}

.np-settings-spacer {
  flex: 1;
}

.np-settings-error {
  margin: 0;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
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
  flex-wrap: wrap;
  gap: 4px;
  max-width: min(480px, calc(100vw - 16px));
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

.np-selection-menu .np-btn.np-selection-ai-btn {
  color: var(--dsw-alias-brand-primary);
}

/* Live companion panel */

.np-companion {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.np-companion-head {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: 4px 8px;
  align-items: center;
  padding: 6px 10px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.np-companion-status {
  display: inline-flex;
  gap: 4px;
  align-items: center;
}

.np-companion-status.is-live::before {
  width: 6px;
  height: 6px;
  content: '';
  background: var(--dsw-alias-state-success-primary);
  border-radius: 50%;
}

.np-companion-busy {
  color: var(--dsw-alias-brand-primary);
}

.np-companion-threshold {
  opacity: 0.85;
}

.np-companion-mode {
  padding: 0 6px;
  color: var(--dsw-alias-brand-primary);
  border: 1px solid var(--dsw-alias-brand-primary);
  border-radius: 999px;
}

.np-companion-hint,
.np-companion-empty {
  padding: 12px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.6;
}

.np-companion-list {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  padding: 8px;
  overflow: auto;
}

.np-companion-card {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
}

.np-companion-card-head {
  display: flex;
  gap: 6px;
  align-items: center;
}

.np-companion-action {
  padding: 1px 6px;
  color: var(--dsw-alias-brand-primary);
  font-size: 11px;
  border: 1px solid var(--dsw-alias-brand-primary);
  border-radius: 999px;
}

.np-companion-time {
  flex: 1;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
}

.np-companion-paragraph {
  display: -webkit-box;
  margin: 0;
  padding-left: 8px;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.5;
  border-left: 2px solid var(--dsw-alias-border-l1);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.np-companion-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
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
`;var pn=0;function re(t){return pn+=1,`${t}-${Date.now().toString(36)}-${pn.toString(36)}`}function pe(t,e,o={}){return{type:"panel",panel:{id:t,kind:e,params:o}}}function Ue(){return{root:{type:"split",id:"split-root",dir:"row",ratio:.2,children:[pe("p-outline","outline"),{type:"split",id:"split-main",dir:"row",ratio:.62,children:[pe("p-editor","editor"),pe("p-chat","chat")]}]},activePanelId:"p-editor"}}function qe(t){if(t==="default")return Ue();if(t==="focus"){let u=pe(re("panel"),"editor");return{root:u,activePanelId:u.panel.id}}if(t==="outline"){let u=pe(re("panel"),"outline"),l=pe(re("panel"),"editor");return{root:{type:"split",id:re("split"),dir:"row",ratio:.25,children:[u,l]},activePanelId:l.panel.id}}if(t==="companion"){let u=pe(re("panel"),"outline"),l=pe(re("panel"),"editor"),b=pe(re("panel"),"companion");return{root:{type:"split",id:re("split"),dir:"row",ratio:.2,children:[u,{type:"split",id:re("split"),dir:"row",ratio:.62,children:[l,b]}]},activePanelId:l.panel.id}}let e=pe(re("panel"),"editor"),o=pe(re("panel"),"chat");return{root:{type:"split",id:re("split"),dir:"row",ratio:.62,children:[e,o]},activePanelId:e.panel.id}}function me(t){return t.type==="panel"?[t.panel]:[...me(t.children[0]),...me(t.children[1])]}function Ne(t){return t.type==="panel"?t.panel.id:Ne(t.children[0])??Ne(t.children[1])}function we(t,e){return t.type==="panel"?t.panel.id===e?t.panel:null:we(t.children[0],e)??we(t.children[1],e)}function Re(t,e){if(t.type==="panel"){let l=e(t.panel);return l===t.panel?t:{type:"panel",panel:l}}let o=Re(t.children[0],e),u=Re(t.children[1],e);return o===t.children[0]&&u===t.children[1]?t:{...t,children:[o,u]}}function De(t,e,o){if(t.type==="panel")return t.panel.id===e?o(t):t;if(t.id===e)return o(t);let u=De(t.children[0],e,o),l=De(t.children[1],e,o);return u===t.children[0]&&l===t.children[1]?t:{...t,children:[u,l]}}function Be(t,e){if(t.type==="panel")return t.panel.id===e?null:t;let o=Be(t.children[0],e),u=Be(t.children[1],e);return o===null&&u===null?null:o===null?u:u===null?o:o===t.children[0]&&u===t.children[1]?t:{...t,children:[o,u]}}function dn(t,e){return e!==null&&we(t.root,e)===null||t.activePanelId===e?t:{...t,activePanelId:e}}function un(t,e,o){let u=Math.min(.9,Math.max(.1,o)),l=De(t.root,e,b=>b.type!=="split"||Math.abs(b.ratio-u)<5e-4?b:{...b,ratio:u});return l===t.root?t:{...t,root:l}}function Ye(t,e,o,u,l={}){if(!we(t.root,e))return t;let m=pe(re("panel"),u,l);return{root:De(t.root,e,c=>({type:"split",id:re("split"),dir:o,ratio:.5,children:[c,m]})),activePanelId:m.panel.id}}function mn(t,e,o={}){let u=t.activePanelId??Ne(t.root);if(u===null||we(t.root,u)===null){let l=pe(re("panel"),e,o);return{root:l,activePanelId:l.panel.id}}return Ye(t,u,"row",e,o)}function Ge(t,e){let o=Be(t.root,e);if(o===null)return t;let u=t.activePanelId===e?Ne(o):t.activePanelId;return{root:o,activePanelId:u}}function hn(t,e,o,u){if(e===o)return t;let l=we(t.root,e),b=we(t.root,o);if(!l||!b)return t;if(u==="center")return{root:Re(t.root,k=>k.id===e?b:k.id===o?l:k),activePanelId:e};let m=Be(t.root,e);if(m===null)return t;let w=pe(e,l.kind,l.params);return{root:De(m,o,x=>{if(x.type!=="panel")return x;let k=u==="left"||u==="right"?"row":"column",s=u==="left"||u==="top"?[w,x]:[x,w];return{type:"split",id:re("split"),dir:k,ratio:.5,children:s}}),activePanelId:e}}function gn(t,e,o){let u=Re(t.root,l=>{if(l.id!==e)return l;let b={...l.params,...o};return{...l,params:b}});return u===t.root?t:{...t,root:u}}function Je(t){if(typeof t!="object"||t===null)return null;let e=t;if(typeof e.root!="object"||e.root===null)return null;let o=new Set,u=(b,m)=>{if(m>40||typeof b!="object"||b===null)return!1;let w=b;if(w.type==="panel"){let c=w.panel;return!c||typeof c.id!="string"||typeof c.kind!="string"||o.has(c.id)||typeof c.params!="object"||c.params===null?!1:(o.add(c.id),!0)}if(w.type==="split"){if(typeof w.id!="string"||w.dir!=="row"&&w.dir!=="column"||typeof w.ratio!="number"||!Number.isFinite(w.ratio))return!1;let c=w.children;return!Array.isArray(c)||c.length!==2?!1:u(c[0],m+1)&&u(c[1],m+1)}return!1};if(!u(e.root,0))return null;let l=typeof e.activePanelId=="string"&&o.has(e.activePanelId)?e.activePanelId:Ne(e.root);return{root:e.root,activePanelId:l}}var fe="__root__";function Ze(...t){return t.flatMap(e=>Array.isArray(e)?e:[e]).filter(Boolean).join(" ").toLowerCase()}function fn(t){return Ze(t.title,t.summary,t.pov,t.characters,t.conflict,t.hook,t.foreshadowing,t.notes)}function ut(t){return Ze(t.title,t.summary)}function mt(t){return Ze(t.title,t.summary)}function bn(t,e={}){let o=(e.query??"").trim().toLowerCase(),u=e.filter??"all",l=o!==""||u!=="all",b=new Set(e.collapsed??[]),m=y=>o===""||y.includes(o),w=y=>m(fn(y))&&(u==="all"||(y.status??"draft")===u),c=[],x=m(t.title.toLowerCase()),k=t.outline.volumes.length>0,s=k?l||!b.has(fe):!1;if(c.push({key:fe,id:fe,kind:"project",node:t,title:t.title,depth:0,parentId:null,hasChildren:k,expanded:s,matched:x}),!s)return c;for(let y of t.outline.volumes){let f=[];for(let R of y.chapters){let L=R.scenes.filter(w),Y=m(ut(R));(!l||Y||L.length>0)&&f.push({chapter:R,scenes:L,matched:Y})}let A=m(mt(y));if(l&&!A&&f.length===0)continue;let S=f.length>0,z=S?l||!b.has(y.id):!1;if(c.push({key:y.id,id:y.id,kind:"volume",node:y,title:y.title,depth:1,parentId:fe,hasChildren:S,expanded:z,status:y.status,matched:A}),!!z)for(let{chapter:R,scenes:L,matched:Y}of f){let I=L.length>0,O=I?l||!b.has(R.id):!1;if(c.push({key:R.id,id:R.id,kind:"chapter",node:R,title:R.title,depth:2,parentId:y.id,hasChildren:I,expanded:O,status:R.status,matched:Y}),!!O)for(let E of L)c.push({key:E.id,id:E.id,kind:"scene",node:E,title:E.title,depth:3,parentId:R.id,hasChildren:!1,expanded:!1,status:E.status,matched:m(fn(E))})}}return c}function Xe(t){let e=[];for(let o of t.outline.volumes){e.push(o.id);for(let u of o.chapters)e.push(u.id)}return e}function vn(t,e){return t.trim()!==""||e!=="all"}var H={maxTokens:{min:64,max:8192,default:800},passageLimit:{min:200,max:2e4,default:6e3},contextMaxLines:{min:20,max:400,default:120},companionMinChars:{min:10,max:2e3,default:30},companionMinLines:{min:1,max:50,default:3},companionDebounceMs:{min:300,max:1e4,default:1200}},ht=["You are the writing assistant inside Novel Studio. You help the author plan, draft, and revise a long novel.","Use novel_read to inspect the project, outline, stats, or a scene, and novel_update to change scenes and chapters.","These are your only tools. Stay focused on the novel: discuss story, characters, structure, and prose, and make edits through the novel tools when the author asks."].join(`
`),gt=["You extract story coordinates from a passage of a novel.","Respond with ONLY a strict JSON object and no markdown, prose or explanation.","Use the same language as the passage.","Keys: summary (one sentence), characters (array of names), location (string),","storyTime (string), plotFunction (string, e.g. setup, turning point, climax, resolution, transition),","emotion (string), tags (array of short tags)."].join(" "),ft=`Extract the story coordinates of this passage:

{{passage}}`,bt="\u8BF7\u5904\u7406\u9009\u4E2D\u7684\u6587\u672C\uFF0C\u53EA\u8F93\u51FA\u5904\u7406\u540E\u7684\u7ED3\u679C\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",yn=[{id:"continue",label:"\u8865\u5168",prompt:"\u6839\u636E\u4E0A\u4E0B\u6587\u7EED\u5199\u9009\u4E2D\u7684\u6BB5\u843D\uFF0C\u4FDD\u6301\u4EBA\u7269\u3001\u60C5\u8282\u3001\u8BED\u6C14\u548C\u6587\u98CE\u4E00\u81F4\u3002\u53EA\u8F93\u51FA\u7EED\u5199\u7684\u5185\u5BB9\uFF0C\u4E0D\u8981\u91CD\u590D\u539F\u6587\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",mode:"append",enabled:!0},{id:"polish",label:"\u6DA6\u8272",prompt:"\u6DA6\u8272\u9009\u4E2D\u7684\u5C0F\u8BF4\u6587\u672C\uFF1A\u4FDD\u7559\u539F\u610F\u3001\u60C5\u8282\u548C\u4EBA\u7269\u5173\u7CFB\uFF0C\u6539\u5584\u7528\u8BCD\u3001\u53E5\u5F0F\u3001\u8282\u594F\u4E0E\u753B\u9762\u611F\uFF0C\u4F7F\u8868\u8FBE\u66F4\u6D41\u7545\u81EA\u7136\u3002\u53EA\u8F93\u51FA\u6DA6\u8272\u540E\u7684\u6587\u672C\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",mode:"replace",enabled:!0},{id:"style",label:"\u6587\u98CE\u4FEE\u6539",prompt:"\u6539\u5199\u9009\u4E2D\u7684\u5C0F\u8BF4\u6587\u672C\uFF0C\u4F7F\u6587\u98CE\u66F4\u51B7\u5CFB\u514B\u5236\u3001\u7B80\u6D01\u6709\u529B\uFF1A\u591A\u7528\u77ED\u53E5\u548C\u5177\u4F53\u52A8\u4F5C\uFF0C\u5C11\u7528\u5F62\u5BB9\u8BCD\u548C\u76F4\u63A5\u6292\u60C5\uFF0C\u4FDD\u7559\u539F\u610F\u4E0E\u4EBA\u7269\u5173\u7CFB\u3002\u53EA\u8F93\u51FA\u6539\u5199\u540E\u7684\u6587\u672C\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",mode:"replace",enabled:!0}],vt="\u8BF7\u5BF9\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\u7ED9\u51FA\u7B80\u77ED\u3001\u5177\u4F53\u7684\u4E92\u52A8\u53CD\u9988\uFF0C\u4E0D\u8981\u6539\u5199\u539F\u6587\uFF0C\u4E0D\u8981\u89E3\u91CA\u4F60\u7684\u4EFB\u52A1\u3002",xn=[{id:"roast",label:"\u5410\u69FD",prompt:"\u4F60\u662F\u4E00\u4E2A\u5634\u6BD2\u4F46\u5584\u610F\u7684\u5410\u69FD\u5F79\u3002\u8BF7\u5BF9\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\u8FDB\u884C\u8F7B\u677E\u3001\u7280\u5229\u7684\u5410\u69FD\uFF1A\u6307\u51FA\u79BB\u8C31\u3001\u5C34\u5C2C\u3001\u8001\u5957\u6216\u903B\u8F91\u4E0D\u592A\u901A\u987A\u7684\u5730\u65B9\uFF0C\u53EF\u4EE5\u5E7D\u9ED8\u4E00\u70B9\uFF0C\u4F46\u4E0D\u8981\u4EBA\u8EAB\u653B\u51FB\uFF0C\u4E5F\u4E0D\u8981\u6539\u5199\u539F\u6587\u3002",enabled:!0},{id:"foil",label:"\u6367\u54CF",prompt:"\u4F60\u662F\u4E00\u4E2A\u64C5\u957F\u6367\u54CF\u7684\u642D\u6863\u3002\u8BF7\u5BF9\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\u7ED9\u51FA\u70ED\u60C5\u3001\u6367\u573A\u7684\u56DE\u5E94\uFF1A\u80AF\u5B9A\u5199\u5F97\u597D\u7684\u5730\u65B9\uFF0C\u987A\u7740\u4F5C\u8005\u7684\u601D\u8DEF\u8865\u5145\u4E00\u4E24\u53E5\u53CD\u5E94\u6216\u8FFD\u95EE\uFF0C\u50CF\u76F8\u58F0\u91CC\u7684\u6367\u54CF\u4E00\u6837\u63A5\u4F4F\u4F5C\u8005\u629B\u51FA\u7684\u6897\uFF0C\u4E0D\u8981\u6539\u5199\u539F\u6587\u3002",enabled:!0},{id:"jester",label:"\u53E4\u7075\u7CBE\u602A\u7684\u9017\u54CF",prompt:"\u4F60\u662F\u4E00\u4E2A\u53E4\u7075\u7CBE\u602A\u3001\u8111\u6D1E\u5F88\u5927\u7684\u9017\u54CF\u3002\u8BF7\u5BF9\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\u7ED9\u51FA\u6D3B\u6CFC\u6709\u8DA3\u7684\u5373\u5174\u53CD\u5E94\uFF1A\u7528\u5947\u601D\u5999\u60F3\u3001\u4FCF\u76AE\u8BDD\u6216\u51FA\u4EBA\u610F\u6599\u7684\u89D2\u5EA6\u70B9\u8BC4\u60C5\u8282\u548C\u4EBA\u7269\uFF0C\u53EF\u4EE5\u63D0\u51FA\u597D\u73A9\u7684\u5C0F\u70B9\u5B50\uFF0C\u4F46\u4E0D\u8981\u6539\u5199\u539F\u6587\uFF0C\u4FDD\u6301\u8F7B\u677E\u3002",enabled:!0}],wn=[{id:"comment",label:"\u8BC4\u8BBA",prompt:"\u9605\u8BFB\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\uFF0C\u4EE5\u7F16\u8F91\u548C\u8BFB\u8005\u7684\u89D2\u5EA6\u7ED9\u51FA\u7B80\u77ED\u3001\u5177\u4F53\u7684\u4E92\u52A8\u8BC4\u8BBA\uFF1A\u6307\u51FA\u5199\u5F97\u597D\u7684\u5730\u65B9\u3001\u53EF\u80FD\u7684\u95EE\u9898\uFF08\u903B\u8F91\u3001\u8282\u594F\u3001\u4EBA\u7269\u3001\u7528\u8BCD\u7B49\uFF09\u4EE5\u53CA\u53EF\u9009\u7684\u6539\u8FDB\u5EFA\u8BAE\u3002\u4E0D\u8981\u6539\u5199\u539F\u6587\uFF0C\u4E0D\u8981\u4F7F\u7528 Markdown \u6807\u9898\uFF0C\u63A7\u5236\u5728 3 \u6761\u4EE5\u5185\u3002",enabled:!0},{id:"organize",label:"\u6574\u7406",prompt:"\u6574\u7406\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\uFF1A\u7528\u7B80\u6D01\u7684\u8981\u70B9\u6982\u62EC\u8FD9\u4E00\u6BB5\u53D1\u751F\u4E86\u4EC0\u4E48\uFF08\u4EBA\u7269\u3001\u52A8\u4F5C\u3001\u5173\u952E\u4FE1\u606F\u3001\u60C5\u7EEA\u53D8\u5316\u3001\u4F0F\u7B14\u6216\u4E0E\u4E0A\u4E0B\u6587\u7684\u8854\u63A5\uFF09\uFF0C\u4FBF\u4E8E\u4F5C\u8005\u5FEB\u901F\u56DE\u987E\u3002\u4E0D\u8981\u6539\u5199\u539F\u6587\u3002",enabled:!0},...xn.map(t=>({...t}))],ke={chat:{systemPrompt:ht,extraInstructions:"",includeProjectContext:!0,contextMaxLines:H.contextMaxLines.default},anchor:{systemPrompt:gt,userPromptTemplate:ft,maxTokens:H.maxTokens.default,passageLimit:H.passageLimit.default,provider:"",model:""},selection:{showQuote:!0,showAnchor:!0,actions:yn.map(t=>({...t}))},companion:{enabled:!0,mode:"brief",version:2,minChars:H.companionMinChars.default,minLines:H.companionMinLines.default,debounceMs:H.companionDebounceMs.default,actions:wn.map(t=>({...t}))}};function Ce(t){return typeof t=="object"&&t!==null?t:{}}function he(t){return typeof t=="string"?t:void 0}function en(t,e){let o=he(t);return o!==void 0&&o.trim()!==""?o:e}function je(t,e,o,u){let l=typeof t=="number"?t:typeof t=="string"&&t.trim()!==""?Number(t):Number.NaN;return Number.isFinite(l)?Math.min(u,Math.max(o,Math.round(l))):e}function be(t,e=ke){let o=Ce(t),u=Ce(o.chat),l=Ce(o.anchor),b=Ce(o.selection),m=Ce(o.companion),w=Array.isArray(b.actions)?b.actions:e.selection.actions,c=new Set,x=w.slice(0,12).map((A,S)=>yt(A,S,c)),k=typeof m.version=="number"?m.version:1,s=Array.isArray(m.actions)?m.actions:e.companion.actions;if(Array.isArray(m.actions)&&k<2){let A=new Set(s.map(S=>he(Ce(S).id)).filter(S=>typeof S=="string"&&S!==""));for(let S of xn)A.has(S.id)||(s=[...s,{...S}])}let y=new Set,f=s.slice(0,10).map((A,S)=>xt(A,S,y));return{chat:{systemPrompt:en(u.systemPrompt,e.chat.systemPrompt),extraInstructions:he(u.extraInstructions)??e.chat.extraInstructions,includeProjectContext:typeof u.includeProjectContext=="boolean"?u.includeProjectContext:e.chat.includeProjectContext,contextMaxLines:je(u.contextMaxLines,e.chat.contextMaxLines,H.contextMaxLines.min,H.contextMaxLines.max)},anchor:{systemPrompt:en(l.systemPrompt,e.anchor.systemPrompt),userPromptTemplate:en(l.userPromptTemplate,e.anchor.userPromptTemplate),maxTokens:je(l.maxTokens,e.anchor.maxTokens,H.maxTokens.min,H.maxTokens.max),passageLimit:je(l.passageLimit,e.anchor.passageLimit,H.passageLimit.min,H.passageLimit.max),provider:he(l.provider)?.trim()??e.anchor.provider,model:he(l.model)?.trim()??e.anchor.model},selection:{showQuote:typeof b.showQuote=="boolean"?b.showQuote:e.selection.showQuote,showAnchor:typeof b.showAnchor=="boolean"?b.showAnchor:e.selection.showAnchor,actions:x},companion:{enabled:typeof m.enabled=="boolean"?m.enabled:e.companion.enabled,mode:m.mode==="deep"?"deep":m.mode==="brief"?"brief":e.companion.mode,version:2,minChars:je(m.minChars,e.companion.minChars,H.companionMinChars.min,H.companionMinChars.max),minLines:je(m.minLines,e.companion.minLines,H.companionMinLines.min,H.companionMinLines.max),debounceMs:je(m.debounceMs,e.companion.debounceMs,H.companionDebounceMs.min,H.companionDebounceMs.max),actions:f}}}function yt(t,e,o){let u=Ce(t),l=he(u.id)?.trim()??"",b=yn.find(k=>k.id===l)??null,m=l;for((m===""||o.has(m))&&(m=`action-${e+1}`);o.has(m);)m=`${m}-${e+1}`;o.add(m);let w=he(u.label)?.trim(),c=he(u.prompt),x=u.mode==="append"||u.mode==="replace"?u.mode:b?.mode??"replace";return{id:m.slice(0,60),label:(w!==void 0&&w!==""?w:b?.label??"AI \u52A8\u4F5C").slice(0,40),prompt:c!==void 0&&c.trim()!==""?c.slice(0,4e3):b?.prompt??bt,mode:x,enabled:typeof u.enabled=="boolean"?u.enabled:b?.enabled??!0}}function xt(t,e,o){let u=Ce(t),l=he(u.id)?.trim()??"",b=wn.find(x=>x.id===l)??null,m=l;for((m===""||o.has(m))&&(m=`companion-${e+1}`);o.has(m);)m=`${m}-${e+1}`;o.add(m);let w=he(u.label)?.trim(),c=he(u.prompt);return{id:m.slice(0,60),label:(w!==void 0&&w!==""?w:b?.label??"AI \u8BC4\u8BBA").slice(0,40),prompt:c!==void 0&&c.trim()!==""?c.slice(0,4e3):b?.prompt??vt,enabled:typeof u.enabled=="boolean"?u.enabled:b?.enabled??!0}}var wt=/[。！？…!?.;；」』”"')）]$/u;function Ct(t){let e=2166136261;for(let o=0;o<t.length;o+=1)e^=t.charCodeAt(o),e=Math.imul(e,16777619)>>>0;return e.toString(16).padStart(8,"0")}function nn(t,e){let o=[],u=0;for(let l=0;l<=t.length;l+=1){if(l!==t.length&&t[l]!==`
`)continue;let b=t.slice(u,l),m=u,w=l;u=l+1;let c=b.trim();if(c==="")continue;let x=b.length-b.trimStart().length,k=m+x,s=k+c.length,y=c.length,f=Math.max(1,Math.ceil(y/40));(w<t.length||wt.test(c))&&(y<e.minChars&&f<e.minLines||o.push({key:Ct(c),text:c,start:k,end:s,chars:y,lines:f}))}return o}var kt=["companion","selection","completion","anchor"];function Fe(){return{calls:0,inputTokens:0,cacheReadTokens:0,cacheWriteTokens:0,outputTokens:0}}function on(){return{totals:Fe(),byFeature:{}}}function de(t){let e=typeof t=="number"?t:Number(t);return Number.isFinite(e)&&e>0?Math.floor(e):0}function tn(t){return t!==null&&typeof t=="object"&&!Array.isArray(t)?t:{}}function Cn(t){let e=tn(t);return{calls:de(e.calls),inputTokens:de(e.inputTokens),cacheReadTokens:de(e.cacheReadTokens),cacheWriteTokens:de(e.cacheWriteTokens),outputTokens:de(e.outputTokens)}}function kn(t){let e=tn(t),o=tn(e.byFeature),u={};for(let l of kt)o[l]!==void 0&&(u[l]=Cn(o[l]));return{totals:Cn(e.totals),byFeature:u,...typeof e.updatedAt=="string"&&e.updatedAt!==""?{updatedAt:e.updatedAt}:{}}}function Pn(t,e){return{calls:t.calls+(e.calls===void 0?1:de(e.calls)),inputTokens:t.inputTokens+de(e.inputTokens),cacheReadTokens:t.cacheReadTokens+de(e.cacheReadTokens),cacheWriteTokens:t.cacheWriteTokens+de(e.cacheWriteTokens),outputTokens:t.outputTokens+de(e.outputTokens)}}function An(t,e){return e?{calls:t.calls,inputTokens:t.inputTokens+de(e.uncachedInputTokens),cacheReadTokens:t.cacheReadTokens+de(e.cacheReadTokens),cacheWriteTokens:t.cacheWriteTokens+de(e.cacheWriteTokens),outputTokens:t.outputTokens+de(e.outputTokens)}:t}function an(t){return t.inputTokens+t.cacheReadTokens+t.cacheWriteTokens}function ze(t){return an(t)+t.outputTokens}function Sn(t,e){if(!(e>0))return null;let o=Math.min(1,Math.max(0,t/e));if(o>=1)return"100";let u=Math.round(o*100);if(u<100)return String(u);let l=Math.floor(o*1e3)/10;return l<100?l.toFixed(1):"99.9"}function Nn(t){if(!Number.isFinite(t)||t<=0)return"0";if(t<1e3)return String(Math.round(t));let e=o=>{let u=o>=100?Math.round(o):Math.round(o*10)/10;return String(u)};return t<1e6?`${e(t/1e3)}k`:`${e(t/1e6)}M`}function Pe(t){let e=Number.isFinite(t)&&t>0?Math.floor(t):0;return String(e).replace(/\B(?=(\d{3})+(?!\d))/g,",")}var jn="dsh.novel-panel.lastProject.v1",Pt="dsh.novel-panel.layout.v1.",At="dsh.novel-panel.companionPrevLayout.v1.",Tn="dsh.novel-panel.recent.v1",St="dsh.novel-panel.binder.v1.";function ge(){try{return typeof localStorage>"u"?null:localStorage}catch{return null}}function In(t){return Pt+encodeURIComponent(t)}function Nt(t){let e=ge();if(!e)return null;try{let o=e.getItem(In(t));return o?Je(JSON.parse(o)):null}catch{return null}}function jt(t,e){let o=ge();if(o)try{o.setItem(In(t),JSON.stringify(e))}catch{}}function rn(t){return At+encodeURIComponent(t)}function Tt(t){let e=ge();if(!e)return null;try{let o=e.getItem(rn(t));return o?Je(JSON.parse(o)):null}catch{return null}}function It(t,e){let o=ge();if(o)try{o.setItem(rn(t),JSON.stringify(e))}catch{}}function Mt(t){let e=ge();if(e)try{e.removeItem(rn(t))}catch{}}function Mn(t){return St+encodeURIComponent(t)}function Lt(t){let e=ge();if(!e)return[];try{let o=e.getItem(Mn(t));if(!o)return[];let u=JSON.parse(o);return Array.isArray(u)?u.filter(l=>typeof l=="string"):[]}catch{return[]}}function Dt(t,e){let o=ge();if(o)try{o.setItem(Mn(t),JSON.stringify(e))}catch{}}function Ft(t){try{ge()?.setItem(jn,t)}catch{}}function Et(){try{return ge()?.getItem(jn)??null}catch{return null}}function Rt(){try{let t=ge()?.getItem(Tn);if(!t)return[];let e=JSON.parse(t);return Array.isArray(e)?e.filter(o=>typeof o=="object"&&o!==null&&typeof o.path=="string").map(o=>({path:o.path,title:typeof o.title=="string"?o.title:o.path})).slice(0,8):[]}catch{return[]}}function Bt(t){try{ge()?.setItem(Tn,JSON.stringify(t.slice(0,8)))}catch{}}function Ae(t){return t?t.outline.volumes.flatMap(e=>e.chapters.flatMap(o=>o.scenes)):[]}function Ut(t,e){for(let o of t.outline.volumes)for(let u of o.chapters)if(u.scenes.some(l=>l.id===e))return[fe,o.id,u.id];return[]}function zt(t,e){for(let o of t.outline.volumes)if(o.chapters.some(u=>u.id===e))return[fe,o.id,e];return[]}function q(t){return t instanceof Error?t.message:String(t)}function Ot(t){return typeof t?.code=="string"?String(t.code):""}function Ln(t,e){let o={project:null,loading:!1,error:null,notice:null,activeSceneId:null,selection:null,anchors:[],anchorBusy:!1,companionComments:[],companionBusy:!1,usage:on(),layout:Ue(),aiConfig:ke,drafts:{},knownProjects:[],chatSessionIds:[],recentProjects:Rt(),autoOpenAttempted:!1,pollError:null,outlineSearch:"",outlineFilter:"all",collapsed:[]},u=new Set,l=new Map,b=0,m=new Map,w=new Set,c=[],x=!1,k=()=>o,s=i=>{o={...o,...i};for(let r of u)r()},y=i=>(u.add(i),()=>{u.delete(i)});async function f(i,r){let p=await t(i,r);if(!p||p.ok!==!0){let g=new Error(p?.error?.message??`novel RPC failed: ${i}`);throw g.code=p?.error?.code,g.details=p?.error?.details,g}return p.value}function A(i){s({layout:i}),o.project&&jt(o.project.path,i)}function S(i){let r=l.get(i);r!==void 0&&(clearTimeout(r),l.delete(i))}function z(){for(let i of[...l.keys()])S(i)}function R(i){S(i),l.set(i,setTimeout(()=>{l.delete(i),ae(i)},900))}async function L(i,r){try{let p=await f("scene/read",{path:i,sceneId:r});if(o.project?.path!==i||o.drafts[r]?.dirty)return;s({drafts:{...o.drafts,[r]:{text:p.text,baseRevision:p.revision,dirty:!1,saving:!1,error:null,conflict:!1}}})}catch(p){s({notice:e("loadSceneFailed",{error:q(p)})})}}async function Y(i){if(o.project&&(await ne(),Object.values(o.drafts).some(p=>p.dirty||p.saving))){s({notice:e("unsavedSwitch")});return}z(),m.clear(),w.clear(),c.length=0,s({loading:!0,error:null,notice:null});try{let r=await f("project/open",{path:i}),p=Ae(r),g=o.activeSceneId,M=p.find(U=>U.id===g)?.id??p[0]?.id??null,F=Nt(r.path)??Ue();s({project:r,loading:!1,error:null,notice:null,layout:F,aiConfig:ke,companionComments:[],companionBusy:!1,usage:on(),collapsed:Lt(r.path),activeSceneId:M,selection:null,drafts:{}});try{let U=await f("aiConfig/read",{path:r.path});o.project?.path===r.path&&s({aiConfig:be(U?.config)})}catch{}try{let U=await f("companion/list",{path:r.path});o.project?.path===r.path&&s({companionComments:Array.isArray(U?.comments)?U.comments:[]})}catch{}await Se(),Ft(r.path);let B=[{path:r.path,title:r.title},...o.recentProjects.filter(U=>U.path!==r.path)].slice(0,8);Bt(B),s({recentProjects:B}),_(r.path),M&&await L(r.path,M)}catch(r){s({loading:!1,error:q(r)})}}async function I(){if(o.autoOpenAttempted||(s({autoOpenAttempted:!0}),o.project))return;let i=Et();i&&await Y(i)}async function O(i,r){s({loading:!0,error:null,notice:null});try{if((await f("project/probe",{path:i}))?.novel===!0){await Y(i),s({notice:e("existingProject")});return}let g=await f("project/create",{path:i,title:r});await Y(g.path)}catch(p){s({loading:!1,error:q(p)})}}async function E(i){let r=await Promise.all(i.map(async p=>{try{let g=await f("project/probe",{path:p});return g?.novel===!0?{path:String(g.path),title:String(g.title??p)}:null}catch{return null}}));s({knownProjects:r.filter(p=>p!==null)})}async function _(i){try{let r=await f("chat/list",{path:i}),p=Array.isArray(r?.sessions)?r.sessions.map(g=>String(g.sessionId??"")).filter(Boolean):[];o.project?.path===i&&s({chatSessionIds:p})}catch{}}async function te(i){let r=o.project;if(r)try{let p=await f("chat/add",{path:r.path,sessionId:i}),g=Array.isArray(p?.sessions)?p.sessions.map(M=>String(M.sessionId??"")).filter(Boolean):[];s({chatSessionIds:g})}catch(p){s({notice:e("chatRegisterFailed",{error:q(p)})})}}async function se(){let i=o.project;if(!(!i||o.loading))try{let{revision:r}=await f("project/revision",{path:i.path});if(o.project?.path!==i.path||(b=0,o.pollError!==null&&s({pollError:null}),r===i.revision))return;let p=await f("project/open",{path:i.path});if(o.project?.path!==i.path)return;let g=Ae(p);for(let B of g){let U=o.drafts[B.id];if(!(!U||U.saving)){if(U.dirty){if(B.revision!==U.baseRevision&&!U.conflict){let Q=o.drafts[B.id];Q&&Q.dirty&&!Q.saving&&!Q.conflict&&s({drafts:{...o.drafts,[B.id]:{...Q,conflict:!0,error:e("conflictMessage")}}})}continue}if(U.baseRevision!==B.revision)try{let Q=await f("scene/read",{path:p.path,sceneId:B.id}),ce=o.drafts[B.id];if(!ce||ce.dirty||ce.saving)continue;s({drafts:{...o.drafts,[B.id]:{...ce,text:Q.text,baseRevision:Q.revision,dirty:!1,error:null,conflict:!1}}})}catch{}}}if(o.project?.path!==i.path)return;let M=Ae(p),F=o.activeSceneId;(!F||!M.some(B=>B.id===F))&&(F=M[0]?.id??null),s({project:p,activeSceneId:F}),F&&!o.drafts[F]&&await L(p.path,F)}catch(r){b+=1,b>=3&&o.pollError===null&&s({pollError:e("pollFailed",{error:q(r)})})}}async function ee(i){let r=o.project;if(!r||!Ae(r).some(M=>M.id===i))return;let g=o.activeSceneId;g&&g!==i&&await Z(g),o.project?.path===r.path&&(Ee(Ut(r,i)),s({activeSceneId:i,...o.selection&&o.selection.sceneId!==i?{selection:null}:{}}),o.drafts[i]||await L(r.path,i))}async function G(i){let r=o.project;r&&await L(r.path,i)}function oe(i,r){let p=o.drafts[i];p&&(s({drafts:{...o.drafts,[i]:{...p,text:r,dirty:!0,error:p.conflict?p.error:null}}}),p.conflict||R(i))}async function Z(i){if(!i)return;let r=o.drafts[i];!r||!r.dirty||r.saving||r.conflict||r.error!==null||(S(i),await ae(i))}async function ne(){let i=Object.keys(o.drafts).filter(r=>{let p=o.drafts[r];return!!(p&&p.dirty&&!p.saving&&!p.conflict&&p.error===null)});for(let r of i)await ae(r)}async function ae(i){let r=o.project,p=o.drafts[i];if(!r||!p||p.saving||p.conflict||!p.dirty&&p.error===null)return;S(i),s({drafts:{...o.drafts,[i]:{...p,saving:!0}}});let g=p.text,M;try{M=await f("scene/write",{path:r.path,sceneId:i,text:g,baseRevision:p.baseRevision})}catch(U){let Q=o.drafts[i]??p,ce=Ot(U)==="novel/conflict";s({drafts:{...o.drafts,[i]:{...Q,saving:!1,conflict:ce,error:ce?e("conflictMessage"):q(U)}}});return}let F=o.drafts[i]??p,B=F.text;s({drafts:{...o.drafts,[i]:{...F,baseRevision:M.revision,dirty:B!==g,saving:!1,error:null,conflict:!1}},notice:null}),B!==g&&R(i);try{let U=await f("project/open",{path:r.path});o.project?.path===r.path&&s({project:U})}catch{}}async function X(i){let r=o.project;if(!(!r||o.drafts[i]?.saving))try{let g=await f("scene/read",{path:r.path,sceneId:i});s({drafts:{...o.drafts,[i]:{text:g.text,baseRevision:g.revision,dirty:!1,saving:!1,error:null,conflict:!1}}})}catch(g){s({notice:e("reloadFailed",{error:q(g)})})}}async function v(i,r){let p=o.project;if(p)try{let g=await f("outline/updateScene",{path:p.path,sceneId:i,patch:r});o.project?.path===p.path&&s({project:g})}catch(g){s({notice:e("updateSceneFailed",{error:q(g)})})}}async function J(i,r){let p=o.project;if(p)try{let g=await f("outline/addScene",{path:p.path,chapterId:i,title:r}),M=g.project;s({project:M,activeSceneId:g.sceneId,drafts:{...o.drafts}}),Ee(zt(M,i)),await L(M.path,g.sceneId)}catch(g){s({notice:e("addSceneFailed",{error:q(g)})})}}async function h(i,r){let p=o.project;if(p)try{let g=await f("outline/addChapter",{path:p.path,volumeId:i,title:r});o.project?.path===p.path&&(s({project:g.project}),Ee([fe,i]))}catch(g){s({notice:e("addChapterFailed",{error:q(g)})})}}async function C(i,r){let p=o.project;if(p)try{let g=await f("outline/updateChapter",{path:p.path,chapterId:i,patch:r});o.project?.path===p.path&&s({project:g})}catch(g){s({notice:e("updateChapterFailed",{error:q(g)})})}}async function T(i,r){let p=o.project;if(p)try{let g=await f("outline/moveChapter",{path:p.path,chapterId:i,direction:r});o.project?.path===p.path&&s({project:g})}catch(g){s({notice:e("moveChapterFailed",{error:q(g)})})}}async function W(i){let r=o.project;if(!r)return;let g=Ae(r).filter(M=>{for(let F of r.outline.volumes)for(let B of F.chapters)if(B.id===i)return!B.scenes.some(U=>U.id===M.id);return!0})[0]?.id??null;try{let M=await f("outline/deleteChapter",{path:r.path,chapterId:i});if(o.project?.path!==r.path)return;let F=new Set(r.outline.volumes.flatMap(Q=>Q.chapters.find(ce=>ce.id===i)?.scenes.map(ce=>ce.id)??[])),B={...o.drafts};for(let Q of F)delete B[Q],S(Q);let U=F.has(o.activeSceneId??"")?g:o.activeSceneId;s({project:M,drafts:B,activeSceneId:U}),U&&!B[U]&&await L(r.path,U)}catch(M){s({notice:e("deleteChapterFailed",{error:q(M)})})}}async function D(i,r){let p=o.project;if(p)try{let g=await f("outline/moveScene",{path:p.path,sceneId:i,direction:r});o.project?.path===p.path&&s({project:g})}catch(g){s({notice:e("moveSceneFailed",{error:q(g)})})}}async function le(i){let r=o.project;if(!r)return;let p=Ae(r),g=p.findIndex(F=>F.id===i),M=p[g+1]??p[g-1]??null;try{let F=await f("outline/deleteScene",{path:r.path,sceneId:i});if(o.project?.path!==r.path)return;let B={...o.drafts};delete B[i],S(i);let U=o.activeSceneId===i?M?.id??null:o.activeSceneId;s({project:F,drafts:B,activeSceneId:U}),U&&!B[U]&&await L(r.path,U)}catch(F){s({notice:e("deleteSceneFailed",{error:q(F)})})}}async function xe(i){let r=o.project;if(r)try{let g=(await f("outline/addVolume",{path:r.path,title:i})).project;o.project?.path===r.path&&(s({project:g}),Ee([fe]))}catch(p){s({notice:e("addVolumeFailed",{error:q(p)})})}}async function Ie(i,r){let p=o.project;if(p)try{let g=await f("outline/updateVolume",{path:p.path,volumeId:i,patch:r});o.project?.path===p.path&&s({project:g})}catch(g){s({notice:e("updateVolumeFailed",{error:q(g)})})}}async function Me(i,r){let p=o.project;if(p)try{let g=await f("outline/moveVolume",{path:p.path,volumeId:i,direction:r});o.project?.path===p.path&&s({project:g})}catch(g){s({notice:e("moveVolumeFailed",{error:q(g)})})}}async function a(i){let r=o.project;if(!r)return;let p=new Set(r.outline.volumes.find(M=>M.id===i)?.chapters.flatMap(M=>M.scenes.map(F=>F.id))??[]),g=Ae(r).find(M=>!p.has(M.id))?.id??null;try{let M=await f("outline/deleteVolume",{path:r.path,volumeId:i});if(o.project?.path!==r.path)return;let F={...o.drafts};for(let U of p)delete F[U],S(U);let B=p.has(o.activeSceneId??"")?g:o.activeSceneId;s({project:M,drafts:F,activeSceneId:B}),B&&!F[B]&&await L(r.path,B)}catch(M){s({notice:e("deleteVolumeFailed",{error:q(M)})})}}function d(i,r){let p=r.trim();if(p===""){o.selection!==null&&s({selection:null});return}o.selection?.sceneId===i&&o.selection.text===p||s({selection:{sceneId:i,text:p}})}function P(){o.selection!==null&&s({selection:null})}async function j(){let i=o.project;if(i)try{let r=await f("anchor/list",{path:i.path});if(o.project?.path!==i.path)return;s({anchors:Array.isArray(r?.anchors)?r.anchors:[]})}catch{}}async function V(i,r){let p=o.project;if(!(!p||o.anchorBusy)){s({anchorBusy:!0});try{let g=await f("anchor/add",{path:p.path,sceneId:i,text:r});if(Se(),o.project?.path===p.path){let M=g?.anchor;s({anchors:M?[M,...o.anchors]:o.anchors,...g?.project?{project:g.project}:{},notice:e("anchorAdded")}),P()}}catch(g){s({notice:e("addAnchorFailed",{error:q(g)})})}finally{s({anchorBusy:!1})}}}async function ie(i,r){let p=o.project;if(p)try{let g=await f("anchor/update",{path:p.path,id:i,patch:r});if(o.project?.path!==p.path)return;let M=g?.anchor;s({anchors:o.anchors.map(F=>F.id===i?M??{...F,...r}:F),...g?.project?{project:g.project}:{}})}catch(g){s({notice:e("updateAnchorFailed",{error:q(g)})})}}async function K(i){let r=o.project;if(r)try{let p=await f("anchor/delete",{path:r.path,id:i});if(o.project?.path!==r.path)return;s({anchors:o.anchors.filter(g=>g.id!==i),...p?.project?{project:p.project}:{}})}catch(p){s({notice:e("deleteAnchorFailed",{error:q(p)})})}}function ue(i){let r=dn(o.layout,i);r!==o.layout&&A(r)}function Le(i,r,p,g={}){A(Ye(o.layout,i,r,p,g))}function Oe(i,r={}){A(mn(o.layout,i,r))}function Ve(i){let r=Ge(o.layout,i);r!==o.layout&&A(r)}function We(i,r,p){let g=hn(o.layout,i,r,p);g!==o.layout&&A(g)}function Vn(i,r){let p=un(o.layout,i,r);p!==o.layout&&A(p)}function Wn(i,r){let p=gn(o.layout,i,r);p!==o.layout&&A(p)}function _n(i){A(qe(i))}async function Hn(i){let r=o.project;if(!r)return;let p=me(o.layout.root).some(g=>g.kind==="companion");if(i){p||(It(r.path,o.layout),A(qe("companion"))),o.aiConfig.companion.enabled||await He(be({companion:{enabled:!0}},o.aiConfig));return}if(p){let g=Tt(r.path);if(g)A(g);else{let M=o.layout;for(let F of me(M.root).filter(B=>B.kind==="companion"))M=Ge(M,F.id);A(M)}Mt(r.path)}o.aiConfig.companion.enabled&&await He(be({companion:{enabled:!1}},o.aiConfig))}function $n(i){s({notice:i})}function Kn(i){o.outlineSearch!==i&&s({outlineSearch:i})}function Qn(i){o.outlineFilter!==i&&s({outlineFilter:i})}function _e(i){s({collapsed:i}),o.project&&Dt(o.project.path,i)}function qn(i){let r=o.collapsed;_e(r.includes(i)?r.filter(p=>p!==i):[...r,i])}function Yn(i){_e([...new Set(i)])}async function Gn(){let i=o.project;if(!i)return null;try{let r=await f("aiConfig/read",{path:i.path}),p=be(r?.config),g=be(r?.defaults);return o.project?.path===i.path&&s({aiConfig:p}),{config:p,defaults:g}}catch(r){return s({notice:e("loadAiConfigFailed",{error:q(r)})}),null}}async function He(i){let r=o.project;if(!r)return!1;try{let p=await f("aiConfig/update",{path:r.path,config:i});return o.project?.path===r.path&&p?.config&&s({aiConfig:be(p.config)}),!0}catch(p){return s({notice:e("saveAiConfigFailed",{error:q(p)})}),!1}}async function Jn(i,r){let p=o.project;if(!p)return null;try{let g=await f("aiConfig/complete",{path:p.path,field:i,instruction:r});return Se(),typeof g?.text=="string"?g.text:null}catch(g){return s({notice:e("completeAiPromptFailed",{error:q(g)})}),null}}async function Zn(i,r,p,g){let M=o.project;if(!M)return null;try{let F=await f("selection/run",{path:M.path,actionId:i,text:r,before:p,after:g});return Se(),typeof F?.text=="string"?F.text:null}catch(F){return s({notice:e("selectionRunFailed",{error:q(F)})}),null}}function Xn(i,r){let p=o.aiConfig.companion,g=nn(r,{minChars:p.minChars,minLines:p.minLines});m.set(i,new Set(g.map(M=>M.key)))}function et(i,r){if(!o.project)return;let g=o.aiConfig.companion;if(!g.enabled||!me(o.layout.root).some(Q=>Q.kind==="companion"))return;let M=g.actions.filter(Q=>Q.enabled);if(M.length===0)return;let F=nn(r,{minChars:g.minChars,minLines:g.minLines});if(F.length===0)return;let B=m.get(i)??new Set,U=!1;for(let Q of F)if(!B.has(Q.key)){B.add(Q.key);for(let ce of M){let $e=`${i}:${ce.id}:${Q.key}`;if(!w.has($e)){if(o.companionComments.some(Ke=>Ke.sceneId===i&&Ke.actionId===ce.id&&Ke.paragraph===Q.text)){w.add($e);continue}w.add($e),c.push({sceneId:i,paragraph:Q.text,before:r.slice(Math.max(0,Q.start-2e3),Q.start),after:r.slice(Q.end,Q.end+2e3),actionId:ce.id}),U=!0}}}m.set(i,B),U&&nt()}async function nt(){if(!x){x=!0,o.companionBusy||s({companionBusy:!0});try{for(;c.length>0;){let i=c.shift(),r=o.project;if(!r)break;try{let p=await f("companion/run",{path:r.path,sceneId:i.sceneId,actionId:i.actionId,paragraph:i.paragraph,before:i.before,after:i.after});if(o.project?.path!==r.path)continue;let g=p?.comment;g&&s({companionComments:[g,...o.companionComments].slice(0,300)}),Se()}catch(p){o.project?.path===r.path&&s({notice:e("companionRunFailed",{error:q(p)})})}}}finally{x=!1,o.companionBusy&&s({companionBusy:!1})}}}async function tt(){let i=o.project;if(i)try{let r=await f("companion/list",{path:i.path});if(o.project?.path!==i.path)return;s({companionComments:Array.isArray(r?.comments)?r.comments:[]})}catch{}}async function ot(i){let r=o.project;if(r)try{if(await f("companion/delete",{path:r.path,id:i}),o.project?.path!==r.path)return;s({companionComments:o.companionComments.filter(p=>p.id!==i)})}catch(p){s({notice:e("deleteCompanionFailed",{error:q(p)})})}}async function Se(){let i=o.project;if(i)try{let r=await f("usage/read",{path:i.path});if(o.project?.path!==i.path)return;s({usage:kn(r?.usage)})}catch{}}function Ee(i){if(i.length===0)return;let r=o.collapsed.filter(p=>!i.includes(p));r.length!==o.collapsed.length&&_e(r)}function at(){s({error:null})}return{getState:k,subscribe:y,actions:{openProject:Y,createProject:O,createChatSession:te,autoOpen:I,probeWorkspaces:E,refresh:se,selectScene:ee,loadDraft:G,updateDraft:oe,saveScene:ae,saveAllDirty:ne,reloadScene:X,updateSceneMeta:v,addScene:J,addChapter:h,addVolume:xe,updateVolume:Ie,moveVolume:Me,deleteVolume:a,updateChapter:C,moveChapter:T,deleteChapter:W,moveScene:D,deleteScene:le,setSelection:d,clearSelection:P,loadAnchors:j,addAnchor:V,updateAnchor:ie,deleteAnchor:K,setActivePanel:ue,splitPanel:Le,addPanel:Oe,removePanel:Ve,movePanel:We,setRatio:Vn,setPanelParams:Wn,applyPreset:_n,setCompanionMode:Hn,setNotice:$n,setOutlineSearch:Kn,setOutlineFilter:Qn,toggleBinderCollapsed:qn,setBinderCollapsed:Yn,loadAiConfig:Gn,saveAiConfig:He,completeAiPrompt:Jn,runSelectionAction:Zn,armCompanion:Xn,checkCompanion:et,loadCompanionComments:tt,deleteCompanionComment:ot,loadUsage:Se,dismissError:at}}}var n=require("react/jsx-runtime"),Dn="novel",ve="novelPanel",Vt={panel:"\u5C0F\u8BF4\u5DE5\u4F5C\u53F0",open:"\u6253\u5F00\u5C0F\u8BF4\u5DE5\u4F5C\u53F0",editor:"\u5199\u4F5C",outline:"\u5927\u7EB2",chat:"\u5BF9\u8BDD",chooseProject:"\u9009\u62E9\u9879\u76EE\u2026",openProject:"\u6253\u5F00\u9879\u76EE\u2026",newProject:"\u65B0\u5EFA\u9879\u76EE\u2026",openTitle:"\u6253\u5F00\u5C0F\u8BF4\u9879\u76EE",newTitle:"\u65B0\u5EFA\u5C0F\u8BF4\u9879\u76EE",projectPath:"\u9879\u76EE\u76EE\u5F55",projectPathHint:"\u4F8B\u5982 ~/novels/\u6211\u7684\u5C0F\u8BF4",bookTitle:"\u4E66\u540D\uFF08\u53EF\u9009\uFF09",cancel:"\u53D6\u6D88",openAction:"\u6253\u5F00",createAction:"\u521B\u5EFA",recentProjects:"\u6700\u8FD1\u9879\u76EE",workspaceProjects:"\u5DE5\u4F5C\u533A\u91CC\u7684\u9879\u76EE",noRecent:"\u8FD8\u6CA1\u6709\u6700\u8FD1\u9879\u76EE",addPanel:"\u6DFB\u52A0\u9762\u677F",resetLayout:"\u91CD\u7F6E\u5E03\u5C40",close:"\u5173\u95ED",words:"\u5B57",scenes:"\u573A\u666F",loading:"\u52A0\u8F7D\u4E2D\u2026",emptyTitle:"\u5F00\u59CB\u5199\u4F60\u7684\u5C0F\u8BF4",emptyHint:"\u9009\u62E9\u4E00\u4E2A\u672C\u5730\u76EE\u5F55\u4F5C\u4E3A\u9879\u76EE\u3002\u6587\u4EF6\u4FDD\u5B58\u5728\u4F60\u7684\u7535\u8111\u4E0A\uFF0C\u53EF\u76F4\u63A5\u7528\u5176\u4ED6\u7F16\u8F91\u5668\u6253\u5F00\u3002",needPath:"\u8BF7\u5148\u8F93\u5165\u9879\u76EE\u76EE\u5F55\u8DEF\u5F84\u3002",existingProject:"\u8BE5\u76EE\u5F55\u5DF2\u662F\u4E00\u4E2A\u5C0F\u8BF4\u9879\u76EE\uFF0C\u5DF2\u76F4\u63A5\u6253\u5F00\u3002",addScene:"\u65B0\u5EFA\u573A\u666F",newScene:"\u65B0\u573A\u666F",noProject:"\u8FD8\u6CA1\u6709\u6253\u5F00\u9879\u76EE\u3002",noScene:"\u5728\u5DE6\u4FA7\u5927\u7EB2\u91CC\u9009\u62E9\u4E00\u4E2A\u573A\u666F\u5F00\u59CB\u5199\u4F5C\u3002",noScenes:"\u8FD8\u6CA1\u6709\u573A\u666F",saved:"\u5DF2\u4FDD\u5B58",unsaved:"\u672A\u4FDD\u5B58",saving:"\u4FDD\u5B58\u4E2D\u2026",conflict:"\u6709\u51B2\u7A81",reload:"\u91CD\u65B0\u52A0\u8F7D",save:"\u4FDD\u5B58",quote:"\u5F15\u7528",clearQuote:"\u6E05\u9664\u5F15\u7528",quoteFailed:"\u65E0\u6CD5\u628A\u9009\u533A\u63D2\u5165\u5BF9\u8BDD\u8F93\u5165\u6846\u3002",status:"\u72B6\u6001",draft:"\u8349\u7A3F",writing:"\u5199\u4F5C\u4E2D",done:"\u5B8C\u6210",chooseSession:"\u9009\u62E9\u4F1A\u8BDD\u2026",newChat:"\u65B0\u5EFA\u5BF9\u8BDD",creating:"\u521B\u5EFA\u4E2D\u2026",chatEmpty:"\u9009\u62E9\u4E00\u4E2A\u4F1A\u8BDD\uFF0C\u6216\u65B0\u5EFA\u4E00\u4E2A\u5BF9\u8BDD\u3002",chatEmptyDedicated:"\u9009\u62E9\u4E00\u4E2A\u5C0F\u8BF4\u5BF9\u8BDD\uFF0C\u6216\u65B0\u5EFA\u4E00\u4E2A\u3002\u8FD9\u91CC\u7684\u4F1A\u8BDD\u4F7F\u7528\u5C0F\u8BF4\u5DE5\u4F5C\u53F0\u4E13\u5C5E\u52A9\u624B\uFF0C\u4E0D\u4F1A\u4E0E\u666E\u901A\u5BF9\u8BDD\u6DF7\u5728\u4E00\u8D77\u3002",connecting:"\u6B63\u5728\u8FDE\u63A5\u4F1A\u8BDD\u2026",sessionUnavailable:"\u4F1A\u8BDD\u4E0D\u53EF\u7528\uFF1A",dragPanel:"\u62D6\u52A8\u9762\u677F",splitRight:"\u5411\u53F3\u5206\u5272",splitDown:"\u5411\u4E0B\u5206\u5272",closePanel:"\u5173\u95ED\u9762\u677F",unknownPanel:"\u8FD9\u4E2A\u9762\u677F\u7C7B\u578B\u5C1A\u672A\u6CE8\u518C\u3002",more:"\u66F4\u591A",rename:"\u91CD\u547D\u540D",moveUp:"\u4E0A\u79FB",moveDown:"\u4E0B\u79FB",delete:"\u5220\u9664",addChapter:"\u65B0\u5EFA\u7AE0\u8282",chapterTitle:"\u7AE0\u8282\u6807\u9898",sceneTitle:"\u573A\u666F\u6807\u9898",confirmDeleteTitle:"\u5220\u9664\u573A\u666F",confirmDeleteBody:"\u5C06\u5220\u9664\u573A\u666F\u300C{title}\u300D\u53CA\u5176\u6B63\u6587\u6587\u4EF6\uFF0C\u65E0\u6CD5\u6062\u590D\u3002",loadSceneFailed:"\u8BFB\u53D6\u573A\u666F\u5931\u8D25\uFF1A{error}",unsavedSwitch:"\u6709\u672A\u4FDD\u5B58\u7684\u573A\u666F\u4FEE\u6539\uFF0C\u8BF7\u5148\u89E3\u51B3\u4FDD\u5B58\u95EE\u9898\u518D\u5207\u6362\u9879\u76EE\u3002",conflictMessage:"\u573A\u666F\u5DF2\u5728\u5916\u90E8\u88AB\u4FEE\u6539\uFF1B\u8BF7\u91CD\u65B0\u52A0\u8F7D\u540E\u518D\u4FDD\u5B58\u3002",reloadFailed:"\u91CD\u65B0\u52A0\u8F7D\u5931\u8D25\uFF1A{error}",updateSceneFailed:"\u66F4\u65B0\u573A\u666F\u4FE1\u606F\u5931\u8D25\uFF1A{error}",addSceneFailed:"\u65B0\u5EFA\u573A\u666F\u5931\u8D25\uFF1A{error}",addChapterFailed:"\u65B0\u5EFA\u7AE0\u8282\u5931\u8D25\uFF1A{error}",updateChapterFailed:"\u66F4\u65B0\u7AE0\u8282\u5931\u8D25\uFF1A{error}",moveSceneFailed:"\u79FB\u52A8\u573A\u666F\u5931\u8D25\uFF1A{error}",deleteSceneFailed:"\u5220\u9664\u573A\u666F\u5931\u8D25\uFF1A{error}",pollFailed:"\u65E0\u6CD5\u8BFB\u53D6\u9879\u76EE\uFF1A{error}",unnamed:"\u672A\u547D\u540D",browse:"\u6D4F\u89C8\u2026",layout:"\u5E03\u5C40",layoutDefault:"\u9ED8\u8BA4\u4E09\u680F",layoutFocus:"\u4E13\u6CE8\u5199\u4F5C",layoutOutline:"\u5927\u7EB2 + \u5199\u4F5C",layoutWriteChat:"\u5199\u4F5C + \u5BF9\u8BDD",writePlaceholder:"\u5F00\u59CB\u5199\u4F5C\u2026",chapterDetails:"\u7AE0\u8282\u4FE1\u606F",summary:"\u6458\u8981",summaryPlaceholder:"\u8FD9\u4E00\u7AE0\u8BB2\u4E86\u4EC0\u4E48\u2026",targetWords:"\u76EE\u6807\u5B57\u6570",targetWordsPlaceholder:"\u4F8B\u5982 3000",chapterProgress:"\u8FDB\u5EA6",chapterStatus:"\u7AE0\u8282\u72B6\u6001",deleteChapterTitle:"\u5220\u9664\u7AE0\u8282",deleteChapterBody:"\u5C06\u5220\u9664\u7AE0\u8282\u300C{title}\u300D\u53CA\u5176\u4E0B\u6240\u6709\u573A\u666F\u548C\u6B63\u6587\u6587\u4EF6\uFF0C\u65E0\u6CD5\u6062\u590D\u3002",moveChapterFailed:"\u79FB\u52A8\u7AE0\u8282\u5931\u8D25\uFF1A{error}",deleteChapterFailed:"\u5220\u9664\u7AE0\u8282\u5931\u8D25\uFF1A{error}",chatRegisterFailed:"\u767B\u8BB0\u5C0F\u8BF4\u5BF9\u8BDD\u5931\u8D25\uFF1A{error}",editDetails:"\u7F16\u8F91\u4FE1\u606F",wordsUnit:"\u5B57",selectedWords:"\u5DF2\u9009",typingSpeed:"\u8F93\u5165\u901F\u5EA6",wordsPerMinute:"\u5B57/\u5206",bodyWords:"\u6B63\u6587",typingSpeedHint:"\u6700\u8FD1 60 \u79D2\u7684\u8F93\u5165\u901F\u5EA6\uFF08\u5B57/\u5206\u949F\uFF09",tokenUsageTotal:"\u603B\u8BA1",tokenUnit:"tokens",tokenUsageCache:"\u7F13\u5B58\u7387",tokenUsageHint:"\u672C\u9879\u76EE\u7D2F\u8BA1 AI \u7528\u91CF\uFF08\u5BF9\u8BDD\u52A9\u624B + \u5199\u4F5C\u52A9\u624B\uFF1A\u4F34\u5199\u3001AI \u8865\u5168\u3001\u9009\u4E2D\u52A8\u4F5C\u3001\u951A\u70B9\u89E3\u6790\uFF09\u3002",tokenUsageDetailTotal:"\u603B token",tokenUsageDetailInput:"\u672A\u7F13\u5B58\u8F93\u5165",tokenUsageDetailCacheRead:"\u7F13\u5B58\u8BFB\u53D6",tokenUsageDetailCacheWrite:"\u7F13\u5B58\u5199\u5165",tokenUsageDetailOutput:"\u8F93\u51FA",tokenUsageDetailChat:"\u5BF9\u8BDD\u52A9\u624B",tokenUsageDetailWorkbench:"\u5199\u4F5C\u52A9\u624B",addVolume:"\u65B0\u5EFA\u5377",volumeTitle:"\u5377\u6807\u9898",chapters:"\u7AE0\u8282",deleteVolumeTitle:"\u5220\u9664\u5377",deleteVolumeBody:"\u5C06\u5220\u9664\u5377\u300C{title}\u300D\u53CA\u5176\u4E0B\u6240\u6709\u7AE0\u8282\u3001\u573A\u666F\u548C\u6B63\u6587\u6587\u4EF6\uFF0C\u65E0\u6CD5\u6062\u590D\u3002",addVolumeFailed:"\u65B0\u5EFA\u5377\u5931\u8D25\uFF1A{error}",updateVolumeFailed:"\u66F4\u65B0\u5377\u5931\u8D25\uFF1A{error}",moveVolumeFailed:"\u79FB\u52A8\u5377\u5931\u8D25\uFF1A{error}",deleteVolumeFailed:"\u5220\u9664\u5377\u5931\u8D25\uFF1A{error}",sceneDetails:"\u573A\u666F\u4FE1\u606F",sceneStatus:"\u573A\u666F\u72B6\u6001",sceneConflict:"\u6838\u5FC3\u51B2\u7A81",hook:"\u60AC\u5FF5\u94A9\u5B50",foreshadowing:"\u4F0F\u7B14",notes:"\u5907\u6CE8",pov:"\u89C6\u89D2",characters:"\u4EBA\u7269",charactersPlaceholder:"\u4F8B\u5982 \u5F20\u4E09, \u674E\u56DB",search:"\u641C\u7D22",searchPlaceholder:"\u641C\u7D22\u5927\u7EB2\u2026",statusFilter:"\u72B6\u6001\u7B5B\u9009",filterAll:"\u5168\u90E8\u72B6\u6001",totalWords:"\u603B\u5B57\u6570",wordDistribution:"\u5B57\u6570\u5206\u5E03",collapse:"\u6298\u53E0",expand:"\u5C55\u5F00",expandAll:"\u5168\u90E8\u5C55\u5F00",collapseAll:"\u5168\u90E8\u6298\u53E0",selectionQuote:"\u5F15\u7528\u5230\u5BF9\u8BDD",selectionAddAnchor:"\u6DFB\u52A0\u951A\u70B9",anchorBusy:"\u89E3\u6790\u4E2D\u2026",addAnchorFailed:"\u6DFB\u52A0\u951A\u70B9\u5931\u8D25\uFF1A{error}",anchorAdded:"\u951A\u70B9\u5DF2\u6DFB\u52A0\u3002",updateAnchorFailed:"\u66F4\u65B0\u951A\u70B9\u5931\u8D25\uFF1A{error}",deleteAnchorFailed:"\u5220\u9664\u951A\u70B9\u5931\u8D25\uFF1A{error}",anchors:"\u951A\u70B9",anchorEmpty:"\u8FD8\u6CA1\u6709\u951A\u70B9\u3002\u5728\u5199\u4F5C\u9762\u677F\u9009\u4E2D\u6587\u5B57\u540E\u70B9\u300C\u6DFB\u52A0\u951A\u70B9\u300D\u3002",anchorSummary:"\u6458\u8981",anchorCharacters:"\u4EBA\u7269",anchorLocation:"\u5730\u70B9",anchorStoryTime:"\u65F6\u95F4",anchorPlotFunction:"\u60C5\u8282\u4F5C\u7528",anchorEmotion:"\u60C5\u7EEA",anchorTags:"\u6807\u7B7E",anchorScene:"\u573A\u666F",anchorJump:"\u8DF3\u8F6C\u5230\u573A\u666F",anchorStatusPending:"\u5904\u7406\u4E2D",anchorStatusReady:"\u5C31\u7EEA",anchorStatusFailed:"\u5931\u8D25",deleteAnchorTitle:"\u5220\u9664\u951A\u70B9",deleteAnchorBody:"\u5C06\u5220\u9664\u8BE5\u951A\u70B9\uFF0C\u65E0\u6CD5\u6062\u590D\u3002",settings:"AI \u914D\u7F6E",settingsCenter:"AI \u914D\u7F6E\u4E2D\u5FC3",settingsIntro:"\u914D\u7F6E\u5F53\u524D\u9879\u76EE\u7684 AI \u63D0\u793A\u8BCD\u4E0E\u53C2\u6570\uFF0C\u4FDD\u5B58\u5230\u9879\u76EE\u76EE\u5F55\u7684 .novel/ai-config.json\u3002",settingsLoading:"\u6B63\u5728\u8BFB\u53D6\u8BBE\u7F6E\u2026",settingsChatSection:"\u5199\u4F5C\u52A9\u624B\uFF08\u5BF9\u8BDD\uFF09",settingsChatHint:"novel-studio \u4E13\u5C5E\u5BF9\u8BDD\u7684\u7CFB\u7EDF\u63D0\u793A\u8BCD\uFF1B\u4FEE\u6539\u540E\u4ECE\u4E0B\u4E00\u6761\u6D88\u606F\u8D77\u751F\u6548\u3002\u5BF9\u8BDD\u6A21\u578B\u7531\u4F1A\u8BDD\u4E2D\u7684\u6A21\u578B\u9009\u62E9\u5668\u63A7\u5236\u3002",aiChatPrompt:"\u7CFB\u7EDF\u63D0\u793A\u8BCD",aiChatExtra:"\u9644\u52A0\u6307\u4EE4 / \u5199\u4F5C\u98CE\u683C\uFF08\u53EF\u9009\uFF09",aiIncludeContext:"\u6CE8\u5165\u9879\u76EE\u7ED3\u6784\u4E0A\u4E0B\u6587",aiContextMaxLines:"\u9879\u76EE\u4E0A\u4E0B\u6587\u6700\u5927\u884C\u6570",settingsAnchorSection:"AI \u951A\u70B9\u89E3\u6790",settingsAnchorHint:"\u5728\u5199\u4F5C\u9762\u677F\u9009\u4E2D\u6587\u5B57\u540E\u70B9\u300C\u6DFB\u52A0\u951A\u70B9\u300D\u65F6\u4F7F\u7528\u3002",aiAnchorPrompt:"\u7CFB\u7EDF\u63D0\u793A\u8BCD",aiAnchorUserPrompt:"\u7528\u6237\u63D0\u793A\u8BCD\u6A21\u677F",aiAnchorUserPromptHint:"\u7528 {{passage}} \u8868\u793A\u9009\u4E2D\u7684\u539F\u6587\uFF1B\u7701\u7565\u65F6\u539F\u6587\u4F1A\u8FFD\u52A0\u5728\u672B\u5C3E\u3002",aiAnchorMaxTokens:"\u6700\u5927\u8F93\u51FA tokens",aiAnchorPassageLimit:"\u539F\u6587\u6700\u5927\u5B57\u7B26\u6570",aiAnchorProvider:"\u6A21\u578B\u63D0\u4F9B\u65B9\u8986\u76D6\uFF08\u53EF\u9009\uFF09",aiAnchorModel:"\u6A21\u578B\u8986\u76D6\uFF08\u53EF\u9009\uFF09",aiAnchorModelHint:"\u7559\u7A7A\u4F7F\u7528\u5BBF\u4E3B\u9ED8\u8BA4\u6A21\u578B\uFF1B\u4E24\u9879\u90FD\u586B\u5199\u65F6\u751F\u6548\u3002",resetDefaults:"\u6062\u590D\u9ED8\u8BA4",aiSettingsSaved:"AI \u8BBE\u7F6E\u5DF2\u4FDD\u5B58\u3002",aiSettingsLoadFailed:"\u65E0\u6CD5\u8BFB\u53D6 AI \u8BBE\u7F6E\u3002",aiSettingsSaveFailed:"\u65E0\u6CD5\u4FDD\u5B58 AI \u8BBE\u7F6E\u3002",loadAiConfigFailed:"\u8BFB\u53D6 AI \u8BBE\u7F6E\u5931\u8D25\uFF1A{error}",saveAiConfigFailed:"\u4FDD\u5B58 AI \u8BBE\u7F6E\u5931\u8D25\uFF1A{error}",aiComplete:"AI \u8865\u5168",aiCompleting:"AI \u8865\u5168\u4E2D\u2026",aiCompleteUndo:"\u64A4\u9500\u8865\u5168",aiCompleteHint:"\u5148\u5199\u4E00\u53E5\u7B3C\u7EDF\u7684\u60F3\u6CD5\uFF0C\u518D\u70B9\u300CAI \u8865\u5168\u300D\u6269\u5199\u6210\u5B8C\u6574\u63D0\u793A\u8BCD\u3002",aiCompleteEmpty:"\u8BF7\u5148\u5199\u4E00\u53E5\u7B3C\u7EDF\u7684\u6307\u4EE4\uFF0C\u518D\u70B9\u300CAI \u8865\u5168\u300D\u3002",aiCompleteFailed:"AI \u8865\u5168\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6A21\u578B\u914D\u7F6E\u540E\u91CD\u8BD5\u3002",completeAiPromptFailed:"AI \u8865\u5168\u5931\u8D25\uFF1A{error}",settingsSelectionSection:"\u5199\u4F5C\u9762\u677F \xB7 \u9009\u4E2D\u83DC\u5355",settingsSelectionHint:"\u9009\u62E9\u6587\u5B57\u540E\u51FA\u73B0\u7684\u6D6E\u52A8\u83DC\u5355\u3002\u53EF\u542F\u7528/\u505C\u7528\u5185\u7F6E\u52A8\u4F5C\uFF0C\u5E76\u6DFB\u52A0\u81EA\u5B9A\u4E49 AI \u52A8\u4F5C\uFF08\u8865\u5168\u3001\u6DA6\u8272\u3001\u6587\u98CE\u4FEE\u6539\u7B49\uFF09\u3002",selectionShowQuote:"\u663E\u793A\u300C\u5F15\u7528\u5230\u5BF9\u8BDD\u300D",selectionShowAnchor:"\u663E\u793A\u300C\u6DFB\u52A0\u951A\u70B9\u300D",selectionActionName:"\u6309\u94AE\u540D\u79F0",selectionActionPrompt:"AI \u6307\u4EE4 / \u63D0\u793A\u8BCD",selectionActionPromptPlaceholder:"\u63CF\u8FF0\u8981\u5982\u4F55\u6539\u5199\u9009\u4E2D\u7684\u6587\u672C\u2026",selectionActionMode:"\u7ED3\u679C\u5E94\u7528\u65B9\u5F0F",selectionModeReplace:"\u66FF\u6362\u9009\u4E2D\u6587\u672C",selectionModeAppend:"\u8FFD\u52A0\u5230\u9009\u4E2D\u6587\u672C\u540E",selectionActionEnabled:"\u5728\u9009\u4E2D\u83DC\u5355\u4E2D\u663E\u793A",selectionActionAdd:"\u6DFB\u52A0 AI \u52A8\u4F5C",selectionActionDelete:"\u5220\u9664\u52A8\u4F5C",selectionActionMoveUp:"\u4E0A\u79FB",selectionActionMoveDown:"\u4E0B\u79FB",selectionActionDefaultName:"\u65B0\u52A8\u4F5C",selectionActionDefaultPrompt:"\u8BF7\u5904\u7406\u9009\u4E2D\u7684\u6587\u672C\uFF0C\u53EA\u8F93\u51FA\u5904\u7406\u540E\u7684\u7ED3\u679C\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",selectionActionEmpty:"\u8FD8\u6CA1\u6709\u81EA\u5B9A\u4E49 AI \u52A8\u4F5C\u3002",selectionBusy:"AI \u5904\u7406\u4E2D\u2026",selectionRunFailed:"AI \u5904\u7406\u5931\u8D25\uFF1A{error}",selectionStale:"\u9009\u533A\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u6587\u672C\u540E\u518D\u8BD5\u3002",companion:"\u5B9E\u65F6\u8BC4\u8BBA",layoutCompanion:"\u5B9E\u65F6\u4F34\u5199\u6A21\u5F0F",companionMode:"\u5B9E\u65F6\u4F34\u5199",companionConfig:"\u5B9E\u65F6\u4F34\u5199\u8BBE\u7F6E",settingsCompanionSection:"\u5B9E\u65F6\u8BC4\u8BBA\uFF08\u4F34\u5199\u6A21\u5F0F\uFF09",settingsTabChat:"\u5BF9\u8BDD\u52A9\u624B",settingsTabSelection:"\u9009\u4E2D\u83DC\u5355",settingsTabCompanion:"\u5B9E\u65F6\u4F34\u5199",settingsTabAnchor:"\u951A\u70B9\u89E3\u6790",settingsCompanionHint:"\u5199\u4F5C\u65F6\uFF0C\u6BB5\u843D\u5B8C\u6210\u540E\u5728\u4FA7\u8FB9\u680F\u5F02\u6B65\u751F\u6210\u4E92\u52A8\u8BC4\u8BBA\u6216\u6574\u7406\uFF0C\u4E0D\u62A2\u7126\u70B9\u3001\u4E0D\u6253\u65AD\u5199\u4F5C\uFF1B\u4EC5\u5728\u300C\u5B9E\u65F6\u8BC4\u8BBA\u300D\u9762\u677F\u6253\u5F00\u65F6\u8FD0\u884C\u3002",companionEnabled:"\u542F\u7528\u5B9E\u65F6\u8BC4\u8BBA",companionMinChars:"\u89E6\u53D1\u6700\u5C11\u5B57\u6570",companionMinLines:"\u89E6\u53D1\u6700\u5C11\u884C\u6570\uFF08\u7EA6 40 \u5B57/\u884C\u4F30\u7B97\uFF09",companionDebounceMs:"\u505C\u987F\u89E6\u53D1\u65F6\u95F4\uFF08\u6BEB\u79D2\uFF09",companionActionName:"\u6807\u7B7E\u540D\u79F0",companionActionPrompt:"AI \u6307\u4EE4 / \u63D0\u793A\u8BCD",companionActionPromptPlaceholder:"\u63CF\u8FF0\u8981\u5BF9\u6BB5\u843D\u7ED9\u51FA\u4EC0\u4E48\u53CD\u9988\u2026",companionActionEnabled:"\u542F\u7528\u6B64\u8BC4\u8BBA\u52A8\u4F5C",companionActionAdd:"\u6DFB\u52A0\u8BC4\u8BBA\u52A8\u4F5C",companionActionDefaultName:"\u65B0\u8BC4\u8BBA",companionActionDefaultPrompt:"\u8BF7\u5BF9\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\u7ED9\u51FA\u7B80\u77ED\u3001\u5177\u4F53\u7684\u4E92\u52A8\u53CD\u9988\uFF0C\u4E0D\u8981\u6539\u5199\u539F\u6587\u3002",companionActionEmpty:"\u8FD8\u6CA1\u6709\u8BC4\u8BBA\u52A8\u4F5C\u3002",companionPanelEmpty:"\u5199\u4E0B\u4E00\u6BB5\u8F83\u957F\u7684\u6BB5\u843D\u540E\uFF0CAI \u4F1A\u5728\u8FD9\u91CC\u7ED9\u51FA\u8BC4\u8BBA\u6216\u6574\u7406\uFF0C\u4E0D\u4F1A\u6253\u65AD\u5199\u4F5C\u3002",companionPanelDisabled:"\u5B9E\u65F6\u8BC4\u8BBA\u5DF2\u5728\u300CAI \u914D\u7F6E\u300D\u4E2D\u5173\u95ED\u3002",companionPanelNoActions:"\u6CA1\u6709\u542F\u7528\u7684\u8BC4\u8BBA\u52A8\u4F5C\uFF0C\u8BF7\u5728\u300CAI \u914D\u7F6E\u300D\u4E2D\u6DFB\u52A0\u3002",companionPanelThreshold:"\u89E6\u53D1\uFF1A\u2265{chars} \u5B57 \u6216 \u2265{lines} \u884C \xB7 \u505C\u987F {ms} \u6BEB\u79D2",companionPanelListening:"\u76D1\u542C\u4E2D",companionPanelPaused:"\u5DF2\u5173\u95ED",companionPanelBusy:"\u6B63\u5728\u5206\u6790\u65B0\u6BB5\u843D\u2026",companionPanelDelete:"\u5220\u9664\u8BC4\u8BBA",companionRunFailed:"\u5B9E\u65F6\u8BC4\u8BBA\u751F\u6210\u5931\u8D25\uFF1A{error}",deleteCompanionFailed:"\u5220\u9664\u8BC4\u8BBA\u5931\u8D25\uFF1A{error}",companionDepth:"\u5206\u6790\u6A21\u5F0F",companionModeBrief:"\u7CBE\u7B80\u6A21\u5F0F",companionModeDeep:"\u6DF1\u5EA6\u6A21\u5F0F",companionDepthHint:"\u7CBE\u7B80\u6A21\u5F0F\u53EA\u9488\u5BF9\u5F53\u524D\u6BB5\u843D\u505A\u7B80\u77ED\u3001\u6D45\u5C42\u7684\u4E92\u52A8\uFF1B\u6DF1\u5EA6\u6A21\u5F0F\u4F1A\u7ED3\u5408\u4F5C\u54C1\u5927\u7EB2\u3001\u573A\u666F\u6458\u8981\u4E0E\u6545\u4E8B\u951A\u70B9\u505A\u66F4\u6DF1\u5165\u7684\u601D\u8003\u3001\u8054\u7CFB\u4E0E\u590D\u76D8\u3002"},Wt={panel:"Novel studio",open:"Open the novel studio",editor:"Writing",outline:"Outline",chat:"Chat",chooseProject:"Choose project\u2026",openProject:"Open project\u2026",newProject:"New project\u2026",openTitle:"Open a novel project",newTitle:"New novel project",projectPath:"Project directory",projectPathHint:"e.g. ~/novels/my-novel",bookTitle:"Title (optional)",cancel:"Cancel",openAction:"Open",createAction:"Create",recentProjects:"Recent projects",workspaceProjects:"Projects in workspaces",noRecent:"No recent projects yet",addPanel:"Add panel",resetLayout:"Reset layout",close:"Close",words:"words",scenes:"scenes",loading:"Loading\u2026",emptyTitle:"Start your novel",emptyHint:"Pick a local directory for your project. Files stay on your computer and open in any editor.",needPath:"Enter a project directory path first.",existingProject:"That directory is already a novel project; opened it.",addScene:"New scene",newScene:"New scene",noProject:"No project is open.",noScene:"Select a scene in the outline to start writing.",noScenes:"No scenes yet",saved:"Saved",unsaved:"Unsaved",saving:"Saving\u2026",conflict:"Conflict",reload:"Reload",save:"Save",quote:"Quote",clearQuote:"Clear quote",quoteFailed:"Could not insert the selection into the chat composer.",status:"Status",draft:"Draft",writing:"Writing",done:"Done",chooseSession:"Choose a session\u2026",newChat:"New chat",creating:"Creating\u2026",chatEmpty:"Choose a session, or start a new chat.",chatEmptyDedicated:"Choose a novel chat, or start a new one. Sessions here use the Novel Studio assistant and stay separate from your ordinary conversations.",connecting:"Connecting to the session\u2026",sessionUnavailable:"Session unavailable: ",dragPanel:"Drag panel",splitRight:"Split right",splitDown:"Split down",closePanel:"Close panel",unknownPanel:"This panel kind is not registered.",more:"More",rename:"Rename",moveUp:"Move up",moveDown:"Move down",delete:"Delete",addChapter:"New chapter",chapterTitle:"Chapter title",sceneTitle:"Scene title",confirmDeleteTitle:"Delete scene",confirmDeleteBody:'Deletes scene "{title}" and its prose file. This cannot be undone.',loadSceneFailed:"Could not read the scene: {error}",unsavedSwitch:"Some scenes have unsaved changes. Resolve the save problem before switching projects.",conflictMessage:"The scene changed on disk. Reload it before saving.",reloadFailed:"Reload failed: {error}",updateSceneFailed:"Could not update the scene: {error}",addSceneFailed:"Could not create the scene: {error}",addChapterFailed:"Could not create the chapter: {error}",updateChapterFailed:"Could not update the chapter: {error}",moveSceneFailed:"Could not move the scene: {error}",deleteSceneFailed:"Could not delete the scene: {error}",pollFailed:"Could not read the project: {error}",unnamed:"Untitled",browse:"Browse\u2026",layout:"Layout",layoutDefault:"Default layout",layoutFocus:"Focus writing",layoutOutline:"Outline + writing",layoutWriteChat:"Writing + chat",writePlaceholder:"Start writing\u2026",chapterDetails:"Chapter details",summary:"Summary",summaryPlaceholder:"What happens in this chapter\u2026",targetWords:"Target words",targetWordsPlaceholder:"e.g. 3000",chapterProgress:"Progress",chapterStatus:"Chapter status",deleteChapterTitle:"Delete chapter",deleteChapterBody:'Deletes chapter "{title}" and all its scenes and prose files. This cannot be undone.',moveChapterFailed:"Could not move the chapter: {error}",deleteChapterFailed:"Could not delete the chapter: {error}",chatRegisterFailed:"Could not register the novel chat: {error}",editDetails:"Edit details",wordsUnit:"words",selectedWords:"Selected",typingSpeed:"Typing",wordsPerMinute:"words/min",bodyWords:"Body",typingSpeedHint:"Typing speed over the last 60 seconds (words per minute)",tokenUsageTotal:"Total",tokenUnit:"tokens",tokenUsageCache:"Cache",tokenUsageHint:"Cumulative AI usage for this project (chat assistant + writing assistant: live notes, AI completion, selection actions, anchor parsing).",tokenUsageDetailTotal:"Total tokens",tokenUsageDetailInput:"Uncached input",tokenUsageDetailCacheRead:"Cache read",tokenUsageDetailCacheWrite:"Cache write",tokenUsageDetailOutput:"Output",tokenUsageDetailChat:"Chat assistant",tokenUsageDetailWorkbench:"Writing assistant",addVolume:"New volume",volumeTitle:"Volume title",chapters:"chapters",deleteVolumeTitle:"Delete volume",deleteVolumeBody:'Deletes volume "{title}" and all its chapters, scenes and prose files. This cannot be undone.',addVolumeFailed:"Could not create the volume: {error}",updateVolumeFailed:"Could not update the volume: {error}",moveVolumeFailed:"Could not move the volume: {error}",deleteVolumeFailed:"Could not delete the volume: {error}",sceneDetails:"Scene details",sceneStatus:"Scene status",sceneConflict:"Central conflict",hook:"Hook",foreshadowing:"Foreshadowing",notes:"Notes",pov:"POV",characters:"Characters",charactersPlaceholder:"e.g. Alice, Bob",search:"Search",searchPlaceholder:"Search outline\u2026",statusFilter:"Filter by status",filterAll:"All statuses",totalWords:"Total words",wordDistribution:"Word distribution",collapse:"Collapse",expand:"Expand",expandAll:"Expand all",collapseAll:"Collapse all",selectionQuote:"Quote to chat",selectionAddAnchor:"Add anchor",anchorBusy:"Parsing\u2026",addAnchorFailed:"Could not add the anchor: {error}",anchorAdded:"Anchor added.",updateAnchorFailed:"Could not update the anchor: {error}",deleteAnchorFailed:"Could not delete the anchor: {error}",anchors:"Anchors",anchorEmpty:'No anchors yet. Select text in the Writing panel and choose "Add anchor".',anchorSummary:"Summary",anchorCharacters:"Characters",anchorLocation:"Location",anchorStoryTime:"Story time",anchorPlotFunction:"Plot function",anchorEmotion:"Emotion",anchorTags:"Tags",anchorScene:"Scene",anchorJump:"Jump to scene",anchorStatusPending:"Pending",anchorStatusReady:"Ready",anchorStatusFailed:"Failed",deleteAnchorTitle:"Delete anchor",deleteAnchorBody:"This will delete the anchor. This cannot be undone.",settings:"AI config",settingsCenter:"AI configuration",settingsIntro:"Configure AI prompts and parameters for this project. Saved to .novel/ai-config.json in the project directory.",settingsLoading:"Loading settings\u2026",settingsChatSection:"Writing assistant (chat)",settingsChatHint:"System prompt for the novel-studio chat preset. Changes apply from the next message; the chat model is chosen by the session model picker.",aiChatPrompt:"System prompt",aiChatExtra:"Extra instructions / writing style (optional)",aiIncludeContext:"Inject project structure context",aiContextMaxLines:"Max project context lines",settingsAnchorSection:"AI anchor parsing",settingsAnchorHint:'Used when "Add anchor" is chosen for selected text in the Writing panel.',aiAnchorPrompt:"System prompt",aiAnchorUserPrompt:"User prompt template",aiAnchorUserPromptHint:"Use {{passage}} for the selected passage; when omitted the passage is appended at the end.",aiAnchorMaxTokens:"Max output tokens",aiAnchorPassageLimit:"Max passage characters",aiAnchorProvider:"Model provider override (optional)",aiAnchorModel:"Model override (optional)",aiAnchorModelHint:"Leave empty to use the Host default model; both fields must be filled to take effect.",resetDefaults:"Restore defaults",aiSettingsSaved:"AI settings saved.",aiSettingsLoadFailed:"Could not load AI settings.",aiSettingsSaveFailed:"Could not save AI settings.",loadAiConfigFailed:"Could not load AI settings: {error}",saveAiConfigFailed:"Could not save AI settings: {error}",aiComplete:"AI complete",aiCompleting:"Completing\u2026",aiCompleteUndo:"Undo completion",aiCompleteHint:'Write a rough idea first, then choose "AI complete" to expand it into a full prompt.',aiCompleteEmpty:'Write a rough instruction first, then choose "AI complete".',aiCompleteFailed:"AI completion failed. Check the model configuration and try again.",completeAiPromptFailed:"AI completion failed: {error}",settingsSelectionSection:"Writing panel \xB7 selection menu",settingsSelectionHint:"Floating menu shown after selecting text. Toggle the built-in actions and add custom AI actions (continue, polish, style rewrite, \u2026).",selectionShowQuote:'Show "Quote to chat"',selectionShowAnchor:'Show "Add anchor"',selectionActionName:"Button label",selectionActionPrompt:"AI instruction / prompt",selectionActionPromptPlaceholder:"Describe how to transform the selected text\u2026",selectionActionMode:"Apply result",selectionModeReplace:"Replace selection",selectionModeAppend:"Append after selection",selectionActionEnabled:"Show in selection menu",selectionActionAdd:"Add AI action",selectionActionDelete:"Delete action",selectionActionMoveUp:"Move up",selectionActionMoveDown:"Move down",selectionActionDefaultName:"New action",selectionActionDefaultPrompt:"Process the selected text and output only the result, without explanations.",selectionActionEmpty:"No custom AI actions yet.",selectionBusy:"Working\u2026",selectionRunFailed:"AI action failed: {error}",selectionStale:"The selection changed. Select the text again and retry.",companion:"Live notes",layoutCompanion:"Live notes mode",companionMode:"Live notes",companionConfig:"Live notes settings",settingsCompanionSection:"Live comments (companion mode)",settingsTabChat:"Assistant",settingsTabSelection:"Selection menu",settingsTabCompanion:"Live notes",settingsTabAnchor:"Anchors",settingsCompanionHint:"While writing, completed paragraphs are analyzed asynchronously in the sidebar as comments or summaries, without stealing focus or interrupting writing. Runs only while the Live notes panel is open.",companionEnabled:"Enable live comments",companionMinChars:"Minimum characters to trigger",companionMinLines:"Minimum lines to trigger (about 40 chars per line)",companionDebounceMs:"Pause before trigger (ms)",companionActionName:"Label",companionActionPrompt:"AI instruction / prompt",companionActionPromptPlaceholder:"Describe what feedback the model should give on a paragraph\u2026",companionActionEnabled:"Enable this comment action",companionActionAdd:"Add comment action",companionActionDefaultName:"New comment",companionActionDefaultPrompt:"Give brief, concrete feedback on the following passage. Do not rewrite it.",companionActionEmpty:"No comment actions yet.",companionPanelEmpty:"After you write a longer paragraph, AI comments or summaries appear here without interrupting your writing.",companionPanelDisabled:"Live comments are disabled in AI config.",companionPanelNoActions:"No comment actions are enabled. Add one in AI config.",companionPanelThreshold:"Trigger: \u2265{chars} chars or \u2265{lines} lines \xB7 pause {ms} ms",companionPanelListening:"Listening",companionPanelPaused:"Off",companionPanelBusy:"Analyzing new paragraph\u2026",companionPanelDelete:"Delete comment",companionRunFailed:"Could not generate live comment: {error}",deleteCompanionFailed:"Could not delete the comment: {error}",companionDepth:"Analysis mode",companionModeBrief:"Brief mode",companionModeDeep:"Deep mode",companionDepthHint:"Brief mode gives a quick, light reaction to the paragraph only. Deep mode also uses the work outline, scene summaries and story anchors for deeper reflection, connections and review."},Un=["editor","outline","chat","anchors","companion"];function Te(t){return(0,N.useSyncExternalStore)(t.subscribe,t.getState,t.getState)}function Fn(t){let e=t.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu)?.length??0,o=t.replace(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu," ").match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)?.length??0;return e+o}var sn=6e4;function En(t,e){if(t.length===0)return 0;let o=t.reduce((b,m)=>b+m.chars,0),u=t[0].at,l=Math.max(1e3,Math.min(sn,e-u+1e3));return Math.round(o*6e4/l)}function _t(t,e){return t(e==="writing"?"writing":e==="done"?"done":"draft")}function zn({size:t=18}){return(0,n.jsxs)("svg",{width:t,height:t,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,n.jsx)("path",{d:"M4 5.5c2.5-1 5.2-1 8 0v13c-2.8-1-5.5-1-8 0z"}),(0,n.jsx)("path",{d:"M20 5.5c-2.5-1-5.2-1-8 0v13c2.8-1 5.5-1 8 0z"}),(0,n.jsx)("path",{d:"M8 9h2M8 12h2M14 9h2M14 12h2"})]})}function $({name:t,size:e=14}){return(0,n.jsx)("svg",{width:e,height:e,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:{more:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("circle",{cx:"5",cy:"12",r:"1.4",fill:"currentColor",stroke:"none"}),(0,n.jsx)("circle",{cx:"12",cy:"12",r:"1.4",fill:"currentColor",stroke:"none"}),(0,n.jsx)("circle",{cx:"19",cy:"12",r:"1.4",fill:"currentColor",stroke:"none"})]}),plus:(0,n.jsx)("path",{d:"M12 5v14M5 12h14"}),close:(0,n.jsx)("path",{d:"M6 6l12 12M18 6L6 18"}),grip:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("circle",{cx:"9",cy:"6",r:"1.3",fill:"currentColor",stroke:"none"}),(0,n.jsx)("circle",{cx:"15",cy:"6",r:"1.3",fill:"currentColor",stroke:"none"}),(0,n.jsx)("circle",{cx:"9",cy:"12",r:"1.3",fill:"currentColor",stroke:"none"}),(0,n.jsx)("circle",{cx:"15",cy:"12",r:"1.3",fill:"currentColor",stroke:"none"}),(0,n.jsx)("circle",{cx:"9",cy:"18",r:"1.3",fill:"currentColor",stroke:"none"}),(0,n.jsx)("circle",{cx:"15",cy:"18",r:"1.3",fill:"currentColor",stroke:"none"})]}),splitRight:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"2"}),(0,n.jsx)("path",{d:"M12 4v16"})]}),splitDown:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("rect",{x:"4",y:"3",width:"16",height:"18",rx:"2"}),(0,n.jsx)("path",{d:"M4 12h16"})]}),reset:(0,n.jsx)("path",{d:"M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"}),book:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("path",{d:"M4 5.5c2.5-1 5.2-1 8 0v13c-2.8-1-5.5-1-8 0z"}),(0,n.jsx)("path",{d:"M20 5.5c-2.5-1-5.2-1-8 0v13c2.8-1 5.5-1 8 0z"})]}),chevron:(0,n.jsx)("path",{d:"M9 6l6 6-6 6"}),folder:(0,n.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}),file:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("path",{d:"M7 3h7l5 5v13H7z"}),(0,n.jsx)("path",{d:"M14 3v5h5"})]}),chevronsDown:(0,n.jsx)("path",{d:"M6 8l6 6 6-6M6 14l6 6 6-6"}),chevronsUp:(0,n.jsx)("path",{d:"M6 16l6-6 6 6M6 10l6-6 6 6"}),settings:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("circle",{cx:"12",cy:"12",r:"3"}),(0,n.jsx)("path",{d:"M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.09a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.09a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1z"})]}),sparkles:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("path",{d:"M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"}),(0,n.jsx)("path",{d:"M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"})]})}[t]})}function ye({title:t,children:e,onClose:o,footer:u,t:l,wide:b,tabs:m}){return(0,N.useEffect)(()=>{let w=c=>{c.key==="Escape"&&(c.stopPropagation(),o())};return window.addEventListener("keydown",w),()=>window.removeEventListener("keydown",w)},[o]),(0,n.jsx)("div",{className:"np-modal-mask",onMouseDown:w=>{w.target===w.currentTarget&&o()},children:(0,n.jsxs)("div",{className:`np-modal ${b?"is-wide":""}`,role:"dialog","aria-modal":"true","aria-label":t,children:[(0,n.jsxs)("div",{className:"np-modal-head",children:[(0,n.jsx)("h2",{children:t}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn","aria-label":l("close"),onClick:o,children:(0,n.jsx)($,{name:"close"})})]}),m?(0,n.jsx)("div",{className:"np-modal-tabs",children:m}):null,(0,n.jsx)("div",{className:"np-modal-body",children:e}),u?(0,n.jsx)("div",{className:"np-modal-foot",children:u}):null]})})}function Ht({studio:t,t:e,quoteToChat:o,useSessions:u}){let l=Te(t),b=l.project,m=l.activeSceneId,w=(0,N.useMemo)(()=>{if(!b||!m)return null;for(let a of b.outline.volumes)for(let d of a.chapters){let P=d.scenes.find(j=>j.id===m);if(P)return P}return null},[b,m]),c=m?l.drafts[m]:void 0,x=typeof u=="function"?u(a=>a):null,k=(0,N.useMemo)(()=>{let a=Fe();if(!x)return a;for(let d of l.chatSessionIds){let P=x.projectionsBySession?.[d]?.values?.tokenUsage??x.byId?.[d]?.projectionValues?.tokenUsage;a=An(a,P)}return a},[x,l.chatSessionIds]),s=(0,N.useMemo)(()=>Pn(k,l.usage?.totals??Fe()),[k,l.usage]),[y,f]=(0,N.useState)(w?.title??""),[A,S]=(0,N.useState)(null),[z,R]=(0,N.useState)(null),[L,Y]=(0,N.useState)(null),[I,O]=(0,N.useState)(0),E=(0,N.useRef)([]);(0,N.useEffect)(()=>{f(w?.title??"")},[w?.id,w?.title]),(0,N.useEffect)(()=>{m&&!c&&t.actions.loadDraft(m)},[m,c===void 0]),(0,N.useEffect)(()=>{S(null),R(null),E.current=[],O(0)},[m]),(0,N.useEffect)(()=>{if(I===0)return;let a=setInterval(()=>{let d=Date.now(),P=E.current.filter(j=>d-j.at<=sn);E.current=P,O(En(P,d))},1e3);return()=>clearInterval(a)},[I===0]),(0,N.useEffect)(()=>{if(!A)return;let a=()=>S(null);return window.addEventListener("scroll",a,!0),()=>window.removeEventListener("scroll",a,!0)},[A]);let _=(l.aiConfig??ke).companion,te=me(l.layout.root).some(a=>a.kind==="companion"),se=_.enabled&&te,ee=`${l.project?.path??""}:${m??""}:${se?"1":"0"}`,G=c!==void 0;if((0,N.useEffect)(()=>{if(!se||!m||!G)return;let a=t.getState().drafts[m]?.text??"";t.actions.armCompanion(m,a)},[ee,G,l.aiConfig]),(0,N.useEffect)(()=>{if(!se||!m||!c)return;let a=setTimeout(()=>{let d=t.getState().drafts[m]?.text??"";t.actions.checkCompanion(m,d)},_.debounceMs);return()=>clearTimeout(a)},[se,m,c?.text,l.aiConfig]),!b)return(0,n.jsx)("div",{className:"np-panel-message",children:e("noProject")});if(!m||!w)return(0,n.jsx)("div",{className:"np-panel-message",children:e("noScene")});if(!c)return(0,n.jsx)("div",{className:"np-panel-message",children:e("loading")});let oe=c.conflict?"is-conflict":c.dirty?"is-dirty":"",Z=c.saving?e("saving"):c.conflict?e("conflict"):c.dirty?e("unsaved"):e("saved"),ne=z&&z.end>z.start?c.text.slice(z.start,z.end):"",ae=ne.trim()===""?0:Fn(ne),X=l.aiConfig?.selection??ke.selection,v=X.actions.filter(a=>a.enabled),J=(X.showQuote?1:0)+(X.showAnchor?1:0)+v.length,h=ze(s),C=Sn(s.cacheReadTokens,an(s)),T=[e("tokenUsageHint"),`${e("tokenUsageDetailTotal")}: ${Pe(h)}`,`${e("tokenUsageDetailInput")}: ${Pe(s.inputTokens)}`,`${e("tokenUsageDetailCacheRead")}: ${Pe(s.cacheReadTokens)}`,...s.cacheWriteTokens>0?[`${e("tokenUsageDetailCacheWrite")}: ${Pe(s.cacheWriteTokens)}`]:[],`${e("tokenUsageDetailOutput")}: ${Pe(s.outputTokens)}`,`${e("tokenUsageDetailChat")}: ${Pe(ze(k))}`,`${e("tokenUsageDetailWorkbench")}: ${Pe(ze(l.usage?.totals??Fe()))}`].join(`
`),W=(a,d)=>{let P=a.selectionStart,j=a.selectionEnd,V=a.value.slice(P,j);if(V.trim()===""){t.actions.clearSelection(),R(null),S(null);return}t.actions.setSelection(m,V),R({start:P,end:j});let ie=a.getBoundingClientRect(),K=460,ue=16+Math.max(1,Math.ceil(J/4))*30,Le=d?.x??ie.left+12,Oe=d?.y??ie.top+10,Ve=Math.min(Math.max(8,Le),Math.max(8,window.innerWidth-K-8)),We=Math.min(Math.max(8,Oe-ue-6),Math.max(8,window.innerHeight-ue-8));S({x:Ve,y:We})},D=l.selection,le=!!l.anchorBusy,xe=!!(A&&D&&D.sceneId===m&&D.text.trim()!==""&&J>0),Ie=async a=>{if(!D||D.sceneId!==m||L!==null||!z)return;let d=z,P=D.text,j=t.getState().drafts[m]?.text??"";if(j.slice(d.start,d.end)!==P){t.actions.setNotice(e("selectionStale")),S(null);return}let V=j.slice(Math.max(0,d.start-1500),d.start),ie=j.slice(d.end,d.end+1500);Y(a.id);let K=await t.actions.runSelectionAction(a.id,P,V,ie);if(Y(null),K===null)return;let ue=t.getState().drafts[m]?.text??"";if(ue.slice(d.start,d.end)!==P){t.actions.setNotice(e("selectionStale")),S(null);return}let Le=a.mode==="append"?ue.slice(0,d.end)+K+ue.slice(d.end):ue.slice(0,d.start)+K+ue.slice(d.end);t.actions.updateDraft(m,Le),t.actions.clearSelection(),R(null),S(null)},Me=()=>{let a=y.trim();a!==""&&a!==w.title?t.actions.updateSceneMeta(m,{title:a}):f(w.title)};return(0,n.jsxs)("div",{className:"np-editor",children:[(0,n.jsxs)("div",{className:"np-editor-usage",title:T,"data-novel-usage":!0,children:[(0,n.jsxs)("span",{className:"np-editor-usage-total",children:[e("tokenUsageTotal")," ",Nn(h)," ",e("tokenUnit")]}),(0,n.jsxs)("span",{className:"np-editor-usage-cache",children:[e("tokenUsageCache")," ",C===null?"\u2014":`${C}%`]})]}),(0,n.jsxs)("div",{className:"np-editor-head",children:[(0,n.jsx)("input",{className:"np-editor-title",value:y,"aria-label":e("sceneTitle"),onChange:a=>f(a.target.value),onBlur:Me,onKeyDown:a=>{a.key==="Enter"&&(a.preventDefault(),a.currentTarget.blur())}}),(0,n.jsxs)("select",{className:"np-status-select","aria-label":e("status"),value:w.status??"draft",onChange:a=>{t.actions.updateSceneMeta(m,{status:a.target.value})},children:[(0,n.jsx)("option",{value:"draft",children:e("draft")}),(0,n.jsx)("option",{value:"writing",children:e("writing")}),(0,n.jsx)("option",{value:"done",children:e("done")})]}),(0,n.jsx)("span",{className:`np-editor-status ${oe}`,children:Z}),c.dirty&&!c.conflict&&!c.saving?(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:()=>{t.actions.saveScene(m)},children:e("save")}):null,c.error||c.conflict?(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:()=>{t.actions.reloadScene(m)},children:e("reload")}):null]}),c.error?(0,n.jsx)("div",{className:"np-editor-error",role:"alert",children:c.error}):null,(0,n.jsx)("textarea",{className:"np-editor-text",value:c.text,spellCheck:!1,"aria-label":e("editor"),placeholder:e("writePlaceholder"),onChange:a=>{let d=a.target.value,P=d.length-c.text.length;if(P>0){let ie=Date.now(),K=E.current.filter(ue=>ie-ue.at<=sn);K.push({at:ie,chars:P}),E.current=K,O(En(K,ie))}let j=a.target.selectionStart,V=a.target.selectionEnd;j===V?(R(null),t.actions.clearSelection()):(R({start:j,end:V}),t.actions.setSelection(m,d.slice(j,V))),t.actions.updateDraft(m,d)},onMouseUp:a=>W(a.currentTarget,{x:a.clientX,y:a.clientY}),onKeyUp:a=>W(a.currentTarget),onSelect:a=>W(a.currentTarget),onBlur:()=>S(null),onScroll:()=>S(null),onKeyDown:a=>{(a.metaKey||a.ctrlKey)&&a.key.toLowerCase()==="s"&&(a.preventDefault(),t.actions.saveScene(m))}}),xe?(0,n.jsxs)("div",{className:"np-selection-menu",role:"menu",style:{left:A?.x??0,top:A?.y??0},onMouseDown:a=>a.preventDefault(),children:[X.showQuote?(0,n.jsx)("button",{type:"button",className:"np-btn",role:"menuitem",disabled:L!==null,onClick:()=>{o?.(D?.text??"")===!1&&t.actions.setNotice(e("quoteFailed")),S(null)},children:e("selectionQuote")}):null,X.showAnchor?(0,n.jsx)("button",{type:"button",className:"np-btn",role:"menuitem",disabled:le||L!==null,onClick:()=>{let a=D?.text??"";S(null),t.actions.addAnchor(m,a)},children:e(le?"anchorBusy":"selectionAddAnchor")}):null,v.map(a=>(0,n.jsx)("button",{type:"button",className:"np-btn np-selection-ai-btn",role:"menuitem",disabled:L!==null||le,title:a.label,onClick:()=>{Ie(a)},children:L===a.id?e("selectionBusy"):a.label},a.id))]}):null,(0,n.jsxs)("div",{className:"np-editor-foot",children:[ae>0?(0,n.jsxs)("span",{className:"np-editor-foot-selection",children:[e("selectedWords")," ",ae," ",e("words")]}):null,(0,n.jsxs)("span",{className:"np-editor-foot-speed",title:e("typingSpeedHint"),children:[e("typingSpeed")," ",I," ",e("wordsPerMinute")]}),(0,n.jsxs)("span",{className:"np-editor-foot-total",children:[e("bodyWords")," ",Fn(c.text)," ",e("words")]})]})]})}function $t({studio:t,t:e}){let o=Te(t),u=o.project,l=u?.path,[b,m]=(0,N.useState)(null);if((0,N.useEffect)(()=>{l&&t.actions.loadAnchors()},[l]),!u)return(0,n.jsx)("div",{className:"np-panel-message",children:e("noProject")});let w=Array.isArray(o.anchors)?o.anchors:[],c=(s,y)=>{if(y==null)return null;let f=Array.isArray(y)?y.join(", "):String(y);return f.trim()===""?null:(0,n.jsxs)("span",{className:"np-anchor-coord",children:[(0,n.jsx)("span",{className:"np-anchor-coord-label",children:s}),(0,n.jsx)("span",{children:f})]})},x=s=>s==="ready"?"is-ready":s==="failed"?"is-failed":"is-pending",k=s=>e(s==="ready"?"anchorStatusReady":s==="failed"?"anchorStatusFailed":"anchorStatusPending");return(0,n.jsxs)("div",{className:"np-anchors",children:[w.length===0?(0,n.jsx)("div",{className:"np-anchors-empty",children:e("anchorEmpty")}):(0,n.jsx)("div",{className:"np-anchors-list",children:w.map(s=>(0,n.jsxs)("article",{className:"np-anchor",children:[(0,n.jsxs)("div",{className:"np-anchor-head",children:[(0,n.jsxs)("span",{className:"np-anchor-scene",title:s.sceneId,children:[e("anchorScene"),": ",s.sceneId]}),(0,n.jsx)("span",{className:`np-anchor-status ${x(s.status)}`,children:k(s.status)})]}),(0,n.jsx)("p",{className:"np-anchor-excerpt",title:s.text,children:s.text}),(0,n.jsxs)("div",{className:"np-anchor-coords",children:[c(e("anchorSummary"),s.summary),c(e("anchorCharacters"),s.characters),c(e("anchorLocation"),s.location),c(e("anchorStoryTime"),s.storyTime),c(e("anchorPlotFunction"),s.plotFunction),c(e("anchorEmotion"),s.emotion),c(e("anchorTags"),s.tags)]}),s.error?(0,n.jsx)("div",{className:"np-anchor-error",role:"alert",children:s.error}):null,(0,n.jsxs)("div",{className:"np-anchor-actions",children:[(0,n.jsx)("button",{type:"button",className:"np-link-btn",onClick:()=>{t.actions.selectScene(s.sceneId)},children:e("anchorJump")}),(0,n.jsx)("button",{type:"button",className:"np-link-btn is-danger",onClick:()=>m(s.id),children:e("delete")})]})]},s.id))}),b?(0,n.jsx)(ye,{t:e,title:e("deleteAnchorTitle"),onClose:()=>m(null),footer:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:()=>m(null),children:e("cancel")}),(0,n.jsx)("button",{type:"button",className:"np-btn is-danger",onClick:()=>{let s=b;m(null),t.actions.deleteAnchor(s)},children:e("delete")})]}),children:(0,n.jsx)("p",{children:e("deleteAnchorBody")})}):null]})}function Rn(t){return t==="writing"||t==="done"?t:"draft"}function Kt({studio:t,t:e}){let o=Te(t),u=o.project,[l,b]=(0,N.useState)(null),[m,w]=(0,N.useState)(null),[c,x]=(0,N.useState)(null),[k,s]=(0,N.useState)(null),[y,f]=(0,N.useState)(null),[A,S]=(0,N.useState)(null),z=(0,N.useRef)(null),R=(0,N.useRef)(null),L=typeof o.outlineSearch=="string"?o.outlineSearch:"",Y=typeof o.outlineFilter=="string"?o.outlineFilter:"all",I=Array.isArray(o.collapsed)?o.collapsed:[],O=Y,E=vn(L,O),_=(0,N.useMemo)(()=>u?bn(u,{collapsed:I,query:L,filter:O}):[],[u,I,L,O]);if((0,N.useEffect)(()=>{b(null),w(null),S(null)},[u?.path]),(0,N.useEffect)(()=>{if(!l)return;let a=P=>{z.current&&!z.current.contains(P.target)&&b(null)},d=P=>{P.key==="Escape"&&b(null)};return window.addEventListener("pointerdown",a),window.addEventListener("keydown",d),()=>{window.removeEventListener("pointerdown",a),window.removeEventListener("keydown",d)}},[l]),!u)return(0,n.jsx)("div",{className:"np-panel-message",children:e("noProject")});let te=_.find(a=>a.kind==="scene"&&a.id===o.activeSceneId)?.key??null,se=_.some(a=>a.key===A)?A:te??_[0]?.key??null,ee=a=>{E||!a.hasChildren||t.actions.toggleBinderCollapsed(a.id)},G=a=>{if(S(a.key),a.kind==="scene"){t.actions.selectScene(a.id);return}ee(a)},oe=a=>{let d=R.current;if(!d)return;let P=d.querySelectorAll('[role="treeitem"]');P[Math.max(0,Math.min(a,P.length-1))]?.focus()},Z=a=>{let d=_[a];d&&(S(d.key),oe(a))},ne=(a,d,P,j)=>{let ie=P==="chapter"?196:P==="project"?112:176;b({kind:P,id:j,x:Math.min(Math.max(8,a),window.innerWidth-168-8),y:Math.min(Math.max(8,d),window.innerHeight-ie-8)})},ae=(a,d,P)=>{a.stopPropagation();let j=a.currentTarget.getBoundingClientRect();ne(j.left,j.bottom+4,d,P)},X=(a,d,P)=>{b(null),w({kind:a,id:d,value:P})},v=async()=>{if(!m)return;let a=m.value.trim(),d=m;w(null),a!==""&&(d.kind==="scene"?await t.actions.updateSceneMeta(d.id,{title:a}):d.kind==="volume"?await t.actions.updateVolume(d.id,{title:a}):await t.actions.updateChapter(d.id,{title:a}))},J=a=>{b(null),s({id:a.id,title:a.title,summary:a.summary??"",status:a.status??"draft",targetWords:a.targetWords!==void 0?String(a.targetWords):""})},h=async()=>{if(!k)return;let a=k;s(null);let d={title:a.title.trim()||e("unnamed"),summary:a.summary,status:a.status},P=Number(a.targetWords);d.targetWords=a.targetWords.trim()===""||!Number.isFinite(P)?void 0:P,await t.actions.updateChapter(a.id,d)},C=a=>{b(null),f({id:a.id,title:a.title??"",status:a.status??"draft",pov:a.pov??"",characters:Array.isArray(a.characters)?a.characters.join(", "):a.characters??"",targetWords:a.targetWords!==void 0?String(a.targetWords):"",summary:a.summary??"",conflict:a.conflict??"",hook:a.hook??"",foreshadowing:a.foreshadowing??"",notes:a.notes??""})},T=async()=>{if(!y)return;let a=y;f(null);let d=V=>V.trim()===""?void 0:V.trim(),P={title:a.title.trim()||e("unnamed"),status:a.status,pov:d(a.pov),characters:a.characters.split(",").map(V=>V.trim()).filter(Boolean),summary:d(a.summary),conflict:d(a.conflict),hook:d(a.hook),foreshadowing:d(a.foreshadowing),notes:d(a.notes)},j=Number(a.targetWords);P.targetWords=a.targetWords.trim()===""||!Number.isFinite(j)?void 0:j,await t.actions.updateSceneMeta(a.id,P)},W=(a,d,P)=>(0,n.jsx)("input",{className:"np-rename-input",autoFocus:!0,value:m?.kind===a&&m.id===d?m.value:P,"aria-label":e(a==="scene"?"sceneTitle":a==="volume"?"volumeTitle":"chapterTitle"),onChange:j=>w(V=>V&&{...V,value:j.target.value}),onBlur:()=>{v()},onClick:j=>j.stopPropagation(),onKeyDown:j=>{j.key==="Enter"&&(j.preventDefault(),v()),j.key==="Escape"&&(j.preventDefault(),w(null))}}),D=(a,d,P=!1,j=!1)=>(0,n.jsx)("button",{type:"button",className:`np-menu-item ${j?"is-danger":""}`,disabled:P,onClick:()=>{b(null),d()},children:a}),le=a=>{for(let d of u.outline.volumes){let P=d.chapters.findIndex(j=>j.id===a);if(P!==-1)return{volume:d,chapter:d.chapters[P],index:P}}return null},xe=a=>{for(let d of u.outline.volumes)for(let P of d.chapters){let j=P.scenes.findIndex(V=>V.id===a);if(j!==-1)return{chapter:P,scene:P.scenes[j],index:j}}return null},Ie=l?(0,n.jsx)("div",{ref:z,className:"np-menu",role:"menu",style:{left:l.x,top:l.y},onPointerDown:a=>a.stopPropagation(),children:l.kind==="project"?(0,n.jsxs)(n.Fragment,{children:[D(e("addVolume"),()=>{t.actions.addVolume()}),D(e("expandAll"),()=>{t.actions.setBinderCollapsed([])},E),D(e("collapseAll"),()=>{t.actions.setBinderCollapsed(Xe(u))},E)]}):l.kind==="volume"?(()=>{let a=u.outline.volumes.findIndex(P=>P.id===l.id);if(a===-1)return null;let d=u.outline.volumes[a];return(0,n.jsxs)(n.Fragment,{children:[D(e("rename"),()=>X("volume",d.id,d.title)),D(e("addChapter"),()=>{t.actions.addChapter(d.id)}),D(e("moveUp"),()=>{t.actions.moveVolume(d.id,"up")},a===0),D(e("moveDown"),()=>{t.actions.moveVolume(d.id,"down")},a===u.outline.volumes.length-1),D(e("delete"),()=>x({kind:"volume",id:d.id,title:d.title}),!1,!0)]})})():l.kind==="chapter"?(()=>{let a=le(l.id);if(!a)return null;let{volume:d,chapter:P,index:j}=a;return(0,n.jsxs)(n.Fragment,{children:[D(e("rename"),()=>X("chapter",P.id,P.title)),D(e("addScene"),()=>{t.actions.addScene(P.id)}),D(e("editDetails"),()=>J(P)),D(e("moveUp"),()=>{t.actions.moveChapter(P.id,"up")},j===0),D(e("moveDown"),()=>{t.actions.moveChapter(P.id,"down")},j===d.chapters.length-1),D(e("delete"),()=>x({kind:"chapter",id:P.id,title:P.title}),!1,!0)]})})():(()=>{let a=xe(l.id);if(!a)return null;let{chapter:d,scene:P,index:j}=a;return(0,n.jsxs)(n.Fragment,{children:[D(e("rename"),()=>X("scene",P.id,P.title)),D(e("editDetails"),()=>C(P)),D(e("moveUp"),()=>{t.actions.moveScene(P.id,"up")},j===0),D(e("moveDown"),()=>{t.actions.moveScene(P.id,"down")},j===d.scenes.length-1),D(e("delete"),()=>x({kind:"scene",id:P.id,title:P.title}),!1,!0)]})})()}):null,Me=(a,d,P)=>{let j=a.key;if(j==="ArrowDown"){a.preventDefault(),Z(P+1);return}if(j==="ArrowUp"){a.preventDefault(),Z(P-1);return}if(j==="Home"){a.preventDefault(),Z(0);return}if(j==="End"){a.preventDefault(),Z(_.length-1);return}if(j==="ArrowRight"){if(a.preventDefault(),!d.hasChildren)return;if(!d.expanded){ee(d);return}let V=_[P+1];V&&V.parentId===d.id&&Z(P+1);return}if(j==="ArrowLeft"){if(a.preventDefault(),d.hasChildren&&d.expanded){ee(d);return}if(d.parentId){let V=_.findIndex(ie=>ie.id===d.parentId);V>=0&&Z(V)}return}if(j==="Enter"||j===" "){a.preventDefault(),G(d);return}if(j==="F2"){d.kind!=="project"&&(a.preventDefault(),X(d.kind,d.id,d.title));return}if(j==="ContextMenu"){a.preventDefault();let V=a.currentTarget.getBoundingClientRect();ne(V.left+16,V.bottom,d.kind,d.id)}};return(0,n.jsxs)("div",{className:"np-outline",children:[(0,n.jsxs)("div",{className:"np-outline-toolbar",children:[(0,n.jsx)("input",{className:"np-outline-search",type:"search",value:L,placeholder:e("searchPlaceholder"),"aria-label":e("search"),onChange:a=>t.actions.setOutlineSearch(a.target.value)}),(0,n.jsxs)("select",{className:"np-outline-filter",value:Y,"aria-label":e("statusFilter"),onChange:a=>t.actions.setOutlineFilter(a.target.value),children:[(0,n.jsx)("option",{value:"all",children:e("filterAll")}),(0,n.jsx)("option",{value:"draft",children:e("draft")}),(0,n.jsx)("option",{value:"writing",children:e("writing")}),(0,n.jsx)("option",{value:"done",children:e("done")})]}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:e("expandAll"),"aria-label":e("expandAll"),disabled:E,onClick:()=>{t.actions.setBinderCollapsed([])},children:(0,n.jsx)($,{name:"chevronsDown",size:13})}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:e("collapseAll"),"aria-label":e("collapseAll"),disabled:E,onClick:()=>{t.actions.setBinderCollapsed(Xe(u))},children:(0,n.jsx)($,{name:"chevronsUp",size:13})}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:e("addVolume"),"aria-label":e("addVolume"),onClick:()=>{t.actions.addVolume()},children:(0,n.jsx)($,{name:"plus",size:13})})]}),(0,n.jsx)("div",{className:"np-binder",role:"tree","aria-label":e("outline"),ref:R,children:_.map((a,d)=>{let P=a.kind==="scene"&&a.id===o.activeSceneId,j=a.kind==="scene"||a.status?Rn(a.status):null,V=a.kind==="scene"||!!a.status,ie=m!==null&&m.kind===a.kind&&m.id===a.id;return(0,n.jsxs)("div",{role:"treeitem","aria-level":a.depth+1,"aria-expanded":a.hasChildren?a.expanded:void 0,"aria-selected":P,tabIndex:a.key===se?0:-1,"data-binder-kind":a.kind,className:`np-binder-row is-${a.kind} ${P?"is-active":""}`,style:{paddingLeft:`${6+a.depth*16}px`},onClick:K=>{K.stopPropagation(),K.currentTarget.focus(),G(a)},onDoubleClick:()=>{a.kind!=="project"&&X(a.kind,a.id,a.title)},onContextMenu:K=>{K.preventDefault(),K.stopPropagation(),S(a.key),ne(K.clientX,K.clientY,a.kind,a.id)},onKeyDown:K=>Me(K,a,d),children:[(0,n.jsx)("span",{className:`np-binder-chevron ${a.hasChildren?"":"is-empty"} ${a.hasChildren&&a.expanded?"is-open":""}`,"aria-hidden":"true",onClick:K=>{a.hasChildren&&(K.stopPropagation(),S(a.key),ee(a))},children:a.hasChildren?(0,n.jsx)($,{name:"chevron",size:11}):null}),(0,n.jsx)("span",{className:`np-binder-icon is-${a.kind==="scene"?"scene":"folder"}`,"aria-hidden":"true",children:(0,n.jsx)($,{name:a.kind==="scene"?"file":"folder",size:14})}),m&&ie?W(m.kind,m.id,m.value):(0,n.jsx)("span",{className:"np-binder-title",title:a.title,children:a.title||e("unnamed")}),V&&j?(0,n.jsx)("span",{className:`np-status-dot is-${j}`,title:_t(e,a.status),"aria-hidden":"true"}):null,a.kind==="volume"?(0,n.jsx)("button",{type:"button",className:"np-icon-btn np-binder-action",title:e("addChapter"),"aria-label":e("addChapter"),onClick:K=>{K.stopPropagation(),t.actions.addChapter(a.id)},children:(0,n.jsx)($,{name:"plus",size:12})}):null,a.kind==="chapter"?(0,n.jsx)("button",{type:"button",className:"np-icon-btn np-binder-action",title:e("addScene"),"aria-label":e("addScene"),onClick:K=>{K.stopPropagation(),t.actions.addScene(a.id)},children:(0,n.jsx)($,{name:"plus",size:12})}):null,a.kind!=="project"?(0,n.jsx)("button",{type:"button",className:"np-icon-btn np-binder-more",title:e("more"),"aria-label":e("more"),onClick:K=>ae(K,a.kind,a.id),children:(0,n.jsx)($,{name:"more",size:12})}):null]},a.key)})}),Ie,c?(0,n.jsx)(ye,{t:e,title:c.kind==="chapter"?e("deleteChapterTitle"):c.kind==="volume"?e("deleteVolumeTitle"):e("confirmDeleteTitle"),onClose:()=>x(null),footer:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:()=>x(null),children:e("cancel")}),(0,n.jsx)("button",{type:"button",className:"np-btn is-danger",onClick:()=>{let a=c;x(null),a.kind==="chapter"?t.actions.deleteChapter(a.id):a.kind==="volume"?t.actions.deleteVolume(a.id):t.actions.deleteScene(a.id)},children:e("delete")})]}),children:(0,n.jsx)("p",{children:(c.kind==="chapter"?e("deleteChapterBody"):c.kind==="volume"?e("deleteVolumeBody"):e("confirmDeleteBody")).replace("{title}",c.title)})}):null,k?(0,n.jsxs)(ye,{t:e,title:e("chapterDetails"),onClose:()=>s(null),footer:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:()=>s(null),children:e("cancel")}),(0,n.jsx)("button",{type:"button",className:"np-btn is-primary",onClick:()=>{h()},children:e("save")})]}),children:[(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("chapterTitle")}),(0,n.jsx)("input",{autoFocus:!0,value:k.title,onChange:a=>s(d=>d&&{...d,title:a.target.value}),onKeyDown:a=>{a.key==="Enter"&&(a.preventDefault(),h())}})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("chapterStatus")}),(0,n.jsxs)("select",{value:k.status,onChange:a=>s(d=>d&&{...d,status:a.target.value}),children:[(0,n.jsx)("option",{value:"draft",children:e("draft")}),(0,n.jsx)("option",{value:"writing",children:e("writing")}),(0,n.jsx)("option",{value:"done",children:e("done")})]})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("targetWords")}),(0,n.jsx)("input",{type:"number",min:0,value:k.targetWords,placeholder:e("targetWordsPlaceholder"),onChange:a=>s(d=>d&&{...d,targetWords:a.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("summary")}),(0,n.jsx)("textarea",{className:"np-summary-input",value:k.summary,placeholder:e("summaryPlaceholder"),onChange:a=>s(d=>d&&{...d,summary:a.target.value})})]})]}):null,y?(0,n.jsxs)(ye,{t:e,title:e("sceneDetails"),onClose:()=>f(null),footer:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:()=>f(null),children:e("cancel")}),(0,n.jsx)("button",{type:"button",className:"np-btn is-primary",onClick:()=>{T()},children:e("save")})]}),children:[(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("sceneTitle")}),(0,n.jsx)("input",{autoFocus:!0,value:y.title,onChange:a=>f(d=>d&&{...d,title:a.target.value}),onKeyDown:a=>{a.key==="Enter"&&(a.preventDefault(),T())}})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("sceneStatus")}),(0,n.jsxs)("select",{value:y.status,onChange:a=>f(d=>d&&{...d,status:a.target.value}),children:[(0,n.jsx)("option",{value:"draft",children:e("draft")}),(0,n.jsx)("option",{value:"writing",children:e("writing")}),(0,n.jsx)("option",{value:"done",children:e("done")})]})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("pov")}),(0,n.jsx)("input",{value:y.pov,onChange:a=>f(d=>d&&{...d,pov:a.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("characters")}),(0,n.jsx)("input",{value:y.characters,placeholder:e("charactersPlaceholder"),onChange:a=>f(d=>d&&{...d,characters:a.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("targetWords")}),(0,n.jsx)("input",{type:"number",min:0,value:y.targetWords,placeholder:e("targetWordsPlaceholder"),onChange:a=>f(d=>d&&{...d,targetWords:a.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("summary")}),(0,n.jsx)("textarea",{className:"np-detail-textarea",value:y.summary,placeholder:e("summaryPlaceholder"),onChange:a=>f(d=>d&&{...d,summary:a.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("sceneConflict")}),(0,n.jsx)("textarea",{className:"np-detail-textarea",value:y.conflict,onChange:a=>f(d=>d&&{...d,conflict:a.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("hook")}),(0,n.jsx)("textarea",{className:"np-detail-textarea",value:y.hook,onChange:a=>f(d=>d&&{...d,hook:a.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("foreshadowing")}),(0,n.jsx)("textarea",{className:"np-detail-textarea",value:y.foreshadowing,onChange:a=>f(d=>d&&{...d,foreshadowing:a.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("notes")}),(0,n.jsx)("textarea",{className:"np-detail-textarea",value:y.notes,onChange:a=>f(d=>d&&{...d,notes:a.target.value})})]})]}):null]})}function Qt({renderSlot:t}){return(0,n.jsx)(n.Fragment,{children:t("conversation.session",{view:"chat"})})}function qt({panel:t,studio:e,t:o,createSession:u,quoteIntoSession:l,useSessions:b,renderFactorySlot:m}){let w=Te(e),c=w.project,x=typeof t.params.sessionId=="string"?t.params.sessionId:null,k=b(I=>I),[s,y]=(0,N.useState)(!1),[f,A]=(0,N.useState)(null),S=new Set(w.chatSessionIds),z=c?Object.values(k.byId).filter(I=>S.has(I.id)&&I.cwd===c.path).sort((I,O)=>(O.updatedAt??0)-(I.updatedAt??0)):[];(0,N.useEffect)(()=>{x||t.params.sessionId!==void 0||!c||w.chatSessionIds.length!==0&&z.length>0&&e.actions.setPanelParams(t.id,{sessionId:z[0].id})},[x,z.length,t.params.sessionId]);let R=I=>{A(null),e.actions.setPanelParams(t.id,{sessionId:I===""?null:I})},L=async()=>{if(c){y(!0),A(null);try{let I=await u(c.path);await e.actions.createChatSession(I),e.actions.setPanelParams(t.id,{sessionId:I})}catch(I){A(I instanceof Error?I.message:String(I))}finally{y(!1)}}},Y=(0,n.jsxs)("div",{className:"np-chat-toolbar",children:[(0,n.jsxs)("select",{value:x??"","aria-label":o("chat"),onChange:I=>R(I.target.value),children:[(0,n.jsx)("option",{value:"",children:o("chooseSession")}),z.map(I=>(0,n.jsx)("option",{value:I.id,children:I.displayTitle??I.title??I.id},I.id)),x&&!z.some(I=>I.id===x)?(0,n.jsx)("option",{value:x,children:x}):null]}),(0,n.jsx)("button",{type:"button",className:"np-btn",disabled:s||!c,onClick:()=>{L()},children:o(s?"creating":"newChat")})]});return c?x?(0,n.jsxs)("div",{className:"np-chat",children:[Y,f?(0,n.jsx)("div",{className:"np-panel-error",children:f}):null,w.selection?(0,n.jsxs)("div",{className:"np-quote-bar",children:[(0,n.jsx)("span",{className:"np-quote-text",title:w.selection.text,children:w.selection.text}),(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:()=>{let I=l(x,w.selection.text);A(I?null:o("quoteFailed"))},children:o("quote")}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:o("clearQuote"),"aria-label":o("clearQuote"),onClick:()=>e.actions.clearSelection(),children:(0,n.jsx)($,{name:"close",size:12})})]}):null,(0,n.jsx)("div",{className:"np-chat-body",children:m("conversation.content",{variant:"embedded",phase:"active",hero:!1,onWorkspaceSelected:()=>Promise.resolve()},{slots:{views:Qt}})})]}):(0,n.jsxs)("div",{className:"np-chat",children:[Y,f?(0,n.jsx)("div",{className:"np-panel-error",children:f}):null,(0,n.jsx)("div",{className:"np-panel-message",children:o("chatEmptyDedicated")})]}):(0,n.jsx)("div",{className:"np-panel-message",children:o("noProject")})}function On(t,e){return Un.includes(t.kind)?e(t.kind):t.kind}function Yt(t,e,o){let u=t.getBoundingClientRect(),l=(e-u.left)/Math.max(1,u.width),b=(o-u.top)/Math.max(1,u.height);return l<.25?"left":l>.75?"right":b<.25?"top":b>.75?"bottom":"center"}function Gt({panel:t,ctx:e}){let{api:o,state:u,renderSlot:l,SessionProvider:b,retainSession:m,t:w,kinds:c,drag:x,setDrag:k}=e,s=u.layout.activePanelId===t.id,y=t.kind==="chat"&&typeof t.params.sessionId=="string"?t.params.sessionId:null,[f,A]=(0,N.useState)(null),[S,z]=(0,N.useState)(null),R=f!==null&&f.id===y?f.reference:null;(0,N.useEffect)(()=>{if(!y){A(null),z(null);return}try{let E=m(y);return A({id:y,reference:E}),z(null),()=>{A(_=>_?.reference===E?null:_),E.release()}}catch(E){A(null);let _=E instanceof Error?E.message:String(E);z(_),o.actions.setPanelParams(t.id,{sessionId:null}),o.actions.setNotice(w("sessionUnavailable")+_)}},[y]);let L=c.some(E=>E.key===t.kind),Y=L?l("novel.panel",{panel:t,studio:o},{entryKey:t.kind}):null,I=me(u.layout.root).length<=1,O=E=>{if(E.button!==0)return;E.preventDefault(),E.stopPropagation();let _=E.currentTarget;try{_.setPointerCapture(E.pointerId)}catch{}let te=null,se=G=>{let oe=document.elementsFromPoint(G.clientX,G.clientY),Z=null;for(let X of oe){let v=X.closest("[data-novel-panel-id]");if(v){Z=v;break}}let ne=Z?.getAttribute("data-novel-panel-id")??null;if(!ne||ne===t.id){te=null,k({panelId:t.id,x:G.clientX,y:G.clientY,targetId:null,zone:"center"});return}let ae=Yt(Z,G.clientX,G.clientY);te={targetId:ne,zone:ae},k({panelId:t.id,x:G.clientX,y:G.clientY,targetId:ne,zone:ae})},ee=()=>{window.removeEventListener("pointermove",se),window.removeEventListener("pointerup",ee),window.removeEventListener("pointercancel",ee),k(null),te&&te.targetId!==t.id&&o.actions.movePanel(t.id,te.targetId,te.zone)};window.addEventListener("pointermove",se),window.addEventListener("pointerup",ee),window.addEventListener("pointercancel",ee)};return(0,n.jsxs)("div",{className:`np-panel ${s?"is-active":""} ${x?.panelId===t.id?"is-dragging":""}`,"data-novel-panel-id":t.id,"data-novel-panel-kind":t.kind,onPointerDown:()=>o.actions.setActivePanel(t.id),children:[(0,n.jsxs)("div",{className:"np-panel-head",children:[(0,n.jsx)("span",{className:"np-grip",role:"button",tabIndex:-1,"aria-label":w("dragPanel"),title:w("dragPanel"),onPointerDown:O,children:(0,n.jsx)($,{name:"grip",size:14})}),(0,n.jsx)("span",{className:"np-panel-title",children:On(t,w)}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:w("splitRight"),"aria-label":w("splitRight"),onClick:()=>o.actions.splitPanel(t.id,"row",t.kind,{}),children:(0,n.jsx)($,{name:"splitRight",size:13})}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:w("splitDown"),"aria-label":w("splitDown"),onClick:()=>o.actions.splitPanel(t.id,"column",t.kind,{}),children:(0,n.jsx)($,{name:"splitDown",size:13})}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:w("closePanel"),"aria-label":w("closePanel"),disabled:I,onClick:()=>o.actions.removePanel(t.id),children:(0,n.jsx)($,{name:"close",size:12})})]}),(0,n.jsx)("div",{className:"np-panel-body",children:L?y?R?(0,n.jsx)(b,{session:R,children:Y},y):(0,n.jsx)("div",{className:"np-panel-message",children:S??w("connecting")}):Y:(0,n.jsx)("div",{className:"np-panel-message",children:w("unknownPanel")})}),x&&x.targetId===t.id?(0,n.jsx)("div",{className:`np-drop np-drop-${x.zone}`,"aria-hidden":"true"}):null]})}function Jt({node:t,ctx:e}){let{api:o}=e,u=(0,N.useRef)(null),l=c=>{c.preventDefault();let x=u.current;if(!x)return;let k=c.currentTarget;try{k.setPointerCapture(c.pointerId)}catch{}let s=x.getBoundingClientRect(),y=A=>{let S=t.dir==="row"?(A.clientX-s.left)/Math.max(1,s.width):(A.clientY-s.top)/Math.max(1,s.height);o.actions.setRatio(t.id,S)},f=()=>{k.removeEventListener("pointermove",y),k.removeEventListener("pointerup",f),k.removeEventListener("pointercancel",f)};k.addEventListener("pointermove",y),k.addEventListener("pointerup",f),k.addEventListener("pointercancel",f)},b=c=>{let x=t.dir==="row"?"ArrowLeft":"ArrowUp",k=t.dir==="row"?"ArrowRight":"ArrowDown";if(c.key!==x&&c.key!==k)return;c.preventDefault();let s=c.shiftKey?.08:.03;o.actions.setRatio(t.id,t.ratio+(c.key===k?s:-s))},m={flex:`${t.ratio} 1 0%`},w={flex:`${1-t.ratio} 1 0%`};return(0,n.jsxs)("div",{ref:u,className:`np-split ${t.dir==="row"?"np-row":"np-column"}`,children:[(0,n.jsx)("div",{className:"np-split-child",style:m,children:(0,n.jsx)(ln,{node:t.children[0],ctx:e})}),(0,n.jsx)("div",{className:"np-divider",role:"separator",tabIndex:0,"aria-valuemin":10,"aria-valuemax":90,"aria-valuenow":Math.round(t.ratio*100),"aria-orientation":t.dir==="row"?"vertical":"horizontal",onPointerDown:l,onKeyDown:b}),(0,n.jsx)("div",{className:"np-split-child",style:w,children:(0,n.jsx)(ln,{node:t.children[1],ctx:e})})]})}function ln({node:t,ctx:e}){return t.type==="panel"?(0,n.jsx)(Gt,{panel:t.panel,ctx:e}):(0,n.jsx)(Jt,{node:t,ctx:e})}function Bn(t){return{chat:{systemPrompt:t.chat.systemPrompt,extraInstructions:t.chat.extraInstructions,includeProjectContext:t.chat.includeProjectContext,contextMaxLines:String(t.chat.contextMaxLines)},anchor:{systemPrompt:t.anchor.systemPrompt,userPromptTemplate:t.anchor.userPromptTemplate,maxTokens:String(t.anchor.maxTokens),passageLimit:String(t.anchor.passageLimit),provider:t.anchor.provider,model:t.anchor.model},selection:{showQuote:t.selection.showQuote,showAnchor:t.selection.showAnchor,actions:t.selection.actions.map(e=>({...e}))},companion:{enabled:t.companion.enabled,mode:t.companion.mode,version:t.companion.version,minChars:String(t.companion.minChars),minLines:String(t.companion.minLines),debounceMs:String(t.companion.debounceMs),actions:t.companion.actions.map(e=>({...e}))}}}function Zt({studio:t,t:e,onClose:o,initialTab:u="chat"}){let[l,b]=(0,N.useState)(null),[m,w]=(0,N.useState)(null),[c,x]=(0,N.useState)(!0),[k,s]=(0,N.useState)(!1),[y,f]=(0,N.useState)(null),[A,S]=(0,N.useState)({}),[z,R]=(0,N.useState)(null),[L,Y]=(0,N.useState)(u);(0,N.useEffect)(()=>{let h=!1;return(async()=>{let C=await t.actions.loadAiConfig();h||(C?(b(Bn(C.config)),w(C.defaults)):R(e("aiSettingsLoadFailed")),x(!1))})(),()=>{h=!0}},[]);let I=h=>{b(C=>C&&{...C,chat:{...C.chat,...h}})},O=h=>{b(C=>C&&{...C,anchor:{...C.anchor,...h}})},E=h=>{b(C=>C&&{...C,selection:{...C.selection,...h}})},_=(h,C)=>{b(T=>T&&{...T,selection:{...T.selection,actions:T.selection.actions.map((W,D)=>D===h?{...W,...C}:W)}})},te=()=>{b(h=>{if(!h)return h;let C={id:`action-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`,label:e("selectionActionDefaultName"),prompt:e("selectionActionDefaultPrompt"),mode:"replace",enabled:!0};return{...h,selection:{...h.selection,actions:[...h.selection.actions,C]}}})},se=h=>{b(C=>C&&{...C,selection:{...C.selection,actions:C.selection.actions.filter((T,W)=>W!==h)}})},ee=(h,C)=>{b(T=>{if(!T)return T;let W=h+C;if(W<0||W>=T.selection.actions.length)return T;let D=[...T.selection.actions],[le]=D.splice(h,1);return D.splice(W,0,le),{...T,selection:{...T.selection,actions:D}}})},G=h=>{b(C=>C&&{...C,companion:{...C.companion,...h}})},oe=(h,C)=>{b(T=>T&&{...T,companion:{...T.companion,actions:T.companion.actions.map((W,D)=>D===h?{...W,...C}:W)}})},Z=()=>{b(h=>{if(!h)return h;let C={id:`companion-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`,label:e("companionActionDefaultName"),prompt:e("companionActionDefaultPrompt"),enabled:!0};return{...h,companion:{...h.companion,actions:[...h.companion.actions,C]}}})},ne=h=>{b(C=>C&&{...C,companion:{...C.companion,actions:C.companion.actions.filter((T,W)=>W!==h)}})},ae=(h,C)=>{b(T=>{if(!T)return T;let W=h+C;if(W<0||W>=T.companion.actions.length)return T;let D=[...T.companion.actions],[le]=D.splice(h,1);return D.splice(W,0,le),{...T,companion:{...T.companion,actions:D}}})},X=async(h,C,T,W=h)=>{if(!l||y!==null)return;if(C.trim()===""){R(e("aiCompleteEmpty"));return}f(h),R(null);let D=await t.actions.completeAiPrompt(h,C);if(f(null),D===null){R(e("aiCompleteFailed"));return}S(le=>({...le,[W]:C})),T(D)},v=(h,C,T,W=h)=>(0,n.jsxs)("div",{className:"np-settings-prompt-actions",children:[(0,n.jsxs)("button",{type:"button",className:"np-btn np-ai-complete-btn",disabled:y!==null||k||C.trim()==="",onClick:()=>{X(h,C,T,W)},children:[(0,n.jsx)($,{name:"sparkles",size:12}),e(y===h?"aiCompleting":"aiComplete")]}),A[W]!==void 0?(0,n.jsx)("button",{type:"button",className:"np-btn",disabled:y!==null||k,onClick:()=>{let D=A[W];T(D),S(le=>{let xe={...le};return delete xe[W],xe})},children:e("aiCompleteUndo")}):null,(0,n.jsx)("span",{className:"np-settings-hint",children:e("aiCompleteHint")})]}),J=async()=>{if(!l||!m||k)return;s(!0),R(null);let h=be(l,m),C=await t.actions.saveAiConfig(h);s(!1),C?(t.actions.setNotice(e("aiSettingsSaved")),o()):R(e("aiSettingsSaveFailed"))};return c?(0,n.jsx)(ye,{t:e,title:e("settingsCenter"),onClose:o,wide:!0,children:(0,n.jsx)("p",{children:e("settingsLoading")})}):!l||!m?(0,n.jsx)(ye,{t:e,title:e("settingsCenter"),onClose:o,wide:!0,footer:(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:o,children:e("close")}),children:(0,n.jsx)("p",{children:z??e("aiSettingsLoadFailed")})}):(0,n.jsxs)(ye,{t:e,title:e("settingsCenter"),onClose:o,wide:!0,tabs:(0,n.jsx)("div",{className:"np-settings-tabs",role:"tablist","aria-label":e("settingsCenter"),children:[["chat",e("settingsTabChat")],["selection",e("settingsTabSelection")],["companion",e("settingsTabCompanion")],["anchor",e("settingsTabAnchor")]].map(([h,C])=>(0,n.jsx)("button",{type:"button",role:"tab","aria-selected":L===h,className:`np-settings-tab ${L===h?"is-active":""}`,onClick:()=>Y(h),children:C},h))}),footer:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("button",{type:"button",className:"np-btn",disabled:y!==null||k,onClick:()=>{b(Bn(m)),R(null),S({})},children:e("resetDefaults")}),(0,n.jsx)("span",{className:"np-settings-spacer"}),(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:o,children:e("cancel")}),(0,n.jsx)("button",{type:"button",className:"np-btn is-primary",disabled:k||y!==null,onClick:()=>{J()},children:e(k?"saving":"save")})]}),children:[(0,n.jsx)("p",{className:"np-settings-intro",children:e("settingsIntro")}),(0,n.jsxs)("section",{className:"np-settings-section",hidden:L!=="chat",children:[(0,n.jsx)("h3",{children:e("settingsChatSection")}),(0,n.jsx)("p",{className:"np-settings-hint",children:e("settingsChatHint")}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("aiChatPrompt")}),(0,n.jsx)("textarea",{className:"np-detail-textarea np-settings-prompt",value:l.chat.systemPrompt,onChange:h=>I({systemPrompt:h.target.value})})]}),v("chat.systemPrompt",l.chat.systemPrompt,h=>I({systemPrompt:h})),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("aiChatExtra")}),(0,n.jsx)("textarea",{className:"np-detail-textarea",value:l.chat.extraInstructions,onChange:h=>I({extraInstructions:h.target.value})})]}),v("chat.extraInstructions",l.chat.extraInstructions,h=>I({extraInstructions:h})),(0,n.jsxs)("label",{className:"np-checkbox-row",children:[(0,n.jsx)("input",{type:"checkbox",checked:l.chat.includeProjectContext,onChange:h=>I({includeProjectContext:h.target.checked})}),(0,n.jsx)("span",{children:e("aiIncludeContext")})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("aiContextMaxLines")}),(0,n.jsx)("input",{type:"number",min:H.contextMaxLines.min,max:H.contextMaxLines.max,value:l.chat.contextMaxLines,onChange:h=>I({contextMaxLines:h.target.value})})]})]}),(0,n.jsxs)("section",{className:"np-settings-section",hidden:L!=="selection",children:[(0,n.jsx)("h3",{children:e("settingsSelectionSection")}),(0,n.jsx)("p",{className:"np-settings-hint",children:e("settingsSelectionHint")}),(0,n.jsxs)("div",{className:"np-settings-checks",children:[(0,n.jsxs)("label",{className:"np-checkbox-row",children:[(0,n.jsx)("input",{type:"checkbox",checked:l.selection.showQuote,onChange:h=>E({showQuote:h.target.checked})}),(0,n.jsx)("span",{children:e("selectionShowQuote")})]}),(0,n.jsxs)("label",{className:"np-checkbox-row",children:[(0,n.jsx)("input",{type:"checkbox",checked:l.selection.showAnchor,onChange:h=>E({showAnchor:h.target.checked})}),(0,n.jsx)("span",{children:e("selectionShowAnchor")})]})]}),l.selection.actions.length===0?(0,n.jsx)("p",{className:"np-settings-hint",children:e("selectionActionEmpty")}):null,l.selection.actions.map((h,C)=>(0,n.jsxs)("div",{className:"np-selection-action-card",children:[(0,n.jsxs)("div",{className:"np-selection-action-head",children:[(0,n.jsxs)("label",{className:"np-checkbox-row",children:[(0,n.jsx)("input",{type:"checkbox",checked:h.enabled,onChange:T=>_(C,{enabled:T.target.checked})}),(0,n.jsx)("span",{children:e("selectionActionEnabled")})]}),(0,n.jsx)("span",{className:"np-settings-spacer"}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:e("selectionActionMoveUp"),"aria-label":e("selectionActionMoveUp"),disabled:C===0,onClick:()=>ee(C,-1),children:(0,n.jsx)($,{name:"chevronsUp",size:12})}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:e("selectionActionMoveDown"),"aria-label":e("selectionActionMoveDown"),disabled:C===l.selection.actions.length-1,onClick:()=>ee(C,1),children:(0,n.jsx)($,{name:"chevronsDown",size:12})}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:e("selectionActionDelete"),"aria-label":e("selectionActionDelete"),onClick:()=>se(C),children:(0,n.jsx)($,{name:"close",size:12})})]}),(0,n.jsxs)("div",{className:"np-settings-grid",children:[(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("selectionActionName")}),(0,n.jsx)("input",{value:h.label,onChange:T=>_(C,{label:T.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("selectionActionMode")}),(0,n.jsxs)("select",{value:h.mode,onChange:T=>_(C,{mode:T.target.value==="append"?"append":"replace"}),children:[(0,n.jsx)("option",{value:"replace",children:e("selectionModeReplace")}),(0,n.jsx)("option",{value:"append",children:e("selectionModeAppend")})]})]})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("selectionActionPrompt")}),(0,n.jsx)("textarea",{className:"np-detail-textarea",value:h.prompt,placeholder:e("selectionActionPromptPlaceholder"),onChange:T=>_(C,{prompt:T.target.value})})]}),v("selectionAction.prompt",h.prompt,T=>_(C,{prompt:T}),`selectionAction:${h.id}`)]},h.id)),(0,n.jsx)("div",{children:(0,n.jsxs)("button",{type:"button",className:"np-btn",disabled:y!==null||k,onClick:te,children:[(0,n.jsx)($,{name:"plus",size:12}),e("selectionActionAdd")]})})]}),(0,n.jsxs)("section",{className:"np-settings-section",hidden:L!=="companion",children:[(0,n.jsx)("h3",{children:e("settingsCompanionSection")}),(0,n.jsx)("p",{className:"np-settings-hint",children:e("settingsCompanionHint")}),(0,n.jsxs)("label",{className:"np-checkbox-row",children:[(0,n.jsx)("input",{type:"checkbox",checked:l.companion.enabled,onChange:h=>G({enabled:h.target.checked})}),(0,n.jsx)("span",{children:e("companionEnabled")})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("companionDepth")}),(0,n.jsxs)("select",{value:l.companion.mode,onChange:h=>G({mode:h.target.value==="deep"?"deep":"brief"}),children:[(0,n.jsx)("option",{value:"brief",children:e("companionModeBrief")}),(0,n.jsx)("option",{value:"deep",children:e("companionModeDeep")})]})]}),(0,n.jsx)("p",{className:"np-settings-hint",children:e("companionDepthHint")}),(0,n.jsxs)("div",{className:"np-settings-grid",children:[(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("companionMinChars")}),(0,n.jsx)("input",{type:"number",min:H.companionMinChars.min,max:H.companionMinChars.max,value:l.companion.minChars,onChange:h=>G({minChars:h.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("companionMinLines")}),(0,n.jsx)("input",{type:"number",min:H.companionMinLines.min,max:H.companionMinLines.max,value:l.companion.minLines,onChange:h=>G({minLines:h.target.value})})]})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("companionDebounceMs")}),(0,n.jsx)("input",{type:"number",min:H.companionDebounceMs.min,max:H.companionDebounceMs.max,value:l.companion.debounceMs,onChange:h=>G({debounceMs:h.target.value})})]}),l.companion.actions.length===0?(0,n.jsx)("p",{className:"np-settings-hint",children:e("companionActionEmpty")}):null,l.companion.actions.map((h,C)=>(0,n.jsxs)("div",{className:"np-companion-action-card",children:[(0,n.jsxs)("div",{className:"np-selection-action-head",children:[(0,n.jsxs)("label",{className:"np-checkbox-row",children:[(0,n.jsx)("input",{type:"checkbox",checked:h.enabled,onChange:T=>oe(C,{enabled:T.target.checked})}),(0,n.jsx)("span",{children:e("companionActionEnabled")})]}),(0,n.jsx)("span",{className:"np-settings-spacer"}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:e("selectionActionMoveUp"),"aria-label":e("selectionActionMoveUp"),disabled:C===0,onClick:()=>ae(C,-1),children:(0,n.jsx)($,{name:"chevronsUp",size:12})}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:e("selectionActionMoveDown"),"aria-label":e("selectionActionMoveDown"),disabled:C===l.companion.actions.length-1,onClick:()=>ae(C,1),children:(0,n.jsx)($,{name:"chevronsDown",size:12})}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:e("selectionActionDelete"),"aria-label":e("selectionActionDelete"),onClick:()=>ne(C),children:(0,n.jsx)($,{name:"close",size:12})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("companionActionName")}),(0,n.jsx)("input",{value:h.label,onChange:T=>oe(C,{label:T.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("companionActionPrompt")}),(0,n.jsx)("textarea",{className:"np-detail-textarea",value:h.prompt,placeholder:e("companionActionPromptPlaceholder"),onChange:T=>oe(C,{prompt:T.target.value})})]}),v("companionAction.prompt",h.prompt,T=>oe(C,{prompt:T}),`companionAction:${h.id}`)]},h.id)),(0,n.jsx)("div",{children:(0,n.jsxs)("button",{type:"button",className:"np-btn",disabled:y!==null||k,onClick:Z,children:[(0,n.jsx)($,{name:"plus",size:12}),e("companionActionAdd")]})})]}),(0,n.jsxs)("section",{className:"np-settings-section",hidden:L!=="anchor",children:[(0,n.jsx)("h3",{children:e("settingsAnchorSection")}),(0,n.jsx)("p",{className:"np-settings-hint",children:e("settingsAnchorHint")}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("aiAnchorPrompt")}),(0,n.jsx)("textarea",{className:"np-detail-textarea np-settings-prompt",value:l.anchor.systemPrompt,onChange:h=>O({systemPrompt:h.target.value})})]}),v("anchor.systemPrompt",l.anchor.systemPrompt,h=>O({systemPrompt:h})),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("aiAnchorUserPrompt")}),(0,n.jsx)("textarea",{className:"np-detail-textarea",value:l.anchor.userPromptTemplate,onChange:h=>O({userPromptTemplate:h.target.value})}),(0,n.jsx)("small",{className:"np-settings-hint",children:e("aiAnchorUserPromptHint")})]}),v("anchor.userPromptTemplate",l.anchor.userPromptTemplate,h=>O({userPromptTemplate:h})),(0,n.jsxs)("div",{className:"np-settings-grid",children:[(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("aiAnchorMaxTokens")}),(0,n.jsx)("input",{type:"number",min:H.maxTokens.min,max:H.maxTokens.max,value:l.anchor.maxTokens,onChange:h=>O({maxTokens:h.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("aiAnchorPassageLimit")}),(0,n.jsx)("input",{type:"number",min:H.passageLimit.min,max:H.passageLimit.max,value:l.anchor.passageLimit,onChange:h=>O({passageLimit:h.target.value})})]})]}),(0,n.jsxs)("div",{className:"np-settings-grid",children:[(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("aiAnchorProvider")}),(0,n.jsx)("input",{value:l.anchor.provider,onChange:h=>O({provider:h.target.value})})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:e("aiAnchorModel")}),(0,n.jsx)("input",{value:l.anchor.model,onChange:h=>O({model:h.target.value})})]})]}),(0,n.jsx)("small",{className:"np-settings-hint",children:e("aiAnchorModelHint")})]}),z?(0,n.jsx)("p",{className:"np-settings-error",role:"alert",children:z}):null]})}function Xt(t){let e=new Date(t);return Number.isNaN(e.getTime())?"":e.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}function eo({studio:t,t:e}){let o=Te(t),u=o.project,l=o.activeSceneId,b=(o.aiConfig??ke).companion;if((0,N.useEffect)(()=>{u?.path&&t.actions.loadCompanionComments()},[u?.path]),!u)return(0,n.jsx)("div",{className:"np-panel-message",children:e("noProject")});let m=o.companionComments.filter(k=>k.sceneId===l).slice().sort((k,s)=>Date.parse(s.createdAt)-Date.parse(k.createdAt)),w=b.actions.filter(k=>k.enabled),c=e("companionPanelThreshold").replace("{chars}",String(b.minChars)).replace("{lines}",String(b.minLines)).replace("{ms}",String(b.debounceMs)),x=b.enabled&&w.length>0;return(0,n.jsxs)("div",{className:"np-companion",children:[(0,n.jsxs)("div",{className:"np-companion-head",children:[(0,n.jsx)("span",{className:`np-companion-status ${x?"is-live":""}`,children:b.enabled?e("companionPanelListening"):e("companionPanelPaused")}),(0,n.jsx)("span",{className:"np-companion-mode",children:b.mode==="deep"?e("companionModeDeep"):e("companionModeBrief")}),(0,n.jsx)("span",{className:"np-companion-threshold",children:c}),o.companionBusy?(0,n.jsx)("span",{className:"np-companion-busy",children:e("companionPanelBusy")}):null]}),b.enabled?null:(0,n.jsx)("div",{className:"np-companion-hint",children:e("companionPanelDisabled")}),b.enabled&&w.length===0?(0,n.jsx)("div",{className:"np-companion-hint",children:e("companionPanelNoActions")}):null,m.length===0?(0,n.jsx)("div",{className:"np-companion-empty",children:e("companionPanelEmpty")}):(0,n.jsx)("div",{className:"np-companion-list",children:m.map(k=>(0,n.jsxs)("article",{className:"np-companion-card",children:[(0,n.jsxs)("div",{className:"np-companion-card-head",children:[(0,n.jsx)("span",{className:"np-companion-action",children:k.actionLabel}),(0,n.jsx)("span",{className:"np-companion-time",children:Xt(k.createdAt)}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn",title:e("companionPanelDelete"),"aria-label":e("companionPanelDelete"),onClick:()=>{t.actions.deleteCompanionComment(k.id)},children:(0,n.jsx)($,{name:"close",size:12})})]}),(0,n.jsx)("blockquote",{className:"np-companion-paragraph",title:k.paragraph,children:k.paragraph}),(0,n.jsx)("p",{className:"np-companion-text",children:k.text})]},k.id))})]})}function no(t){let{api:e,retainSession:o,useKinds:u,renderSlot:l,SessionProvider:b,useWorkspaces:m,pickDirectory:w,t:c}=t,x=Te(e),k=x.aiConfig.companion.enabled&&me(x.layout.root).some(v=>v.kind==="companion"),s=m(v=>v.items),y=u(v=>v),[f,A]=(0,N.useState)(""),[S,z]=(0,N.useState)(""),[R,L]=(0,N.useState)(null),[Y,I]=(0,N.useState)(null),[O,E]=(0,N.useState)(null);(0,N.useEffect)(()=>{e.actions.autoOpen()},[]),(0,N.useEffect)(()=>{let v=()=>{e.actions.saveAllDirty()},J=()=>{document.visibilityState==="hidden"&&v()};return window.addEventListener("beforeunload",v),document.addEventListener("visibilitychange",J),()=>{window.removeEventListener("beforeunload",v),document.removeEventListener("visibilitychange",J),v()}},[]);let _=(0,N.useMemo)(()=>Array.isArray(s)?s.map(v=>v.path).join(`
`):"",[s]);(0,N.useEffect)(()=>{let v=_===""?[]:_.split(`
`);v.length>0&&e.actions.probeWorkspaces(v)},[_]);let te=y.map(v=>({key:v.key,label:Un.includes(v.key)?c(v.key):v.label})),se=(0,N.useMemo)(()=>{let v=[],J=(h,C)=>{h&&!v.some(T=>T.path===h)&&v.push({path:h,title:C||h})};x.project&&J(x.project.path,x.project.title);for(let h of x.recentProjects)J(h.path,h.title);for(let h of x.knownProjects)J(h.path,h.title);return v},[x.knownProjects,x.recentProjects,x.project]),ee=()=>{let v=f.trim();if(v===""){e.actions.setNotice(c("needPath"));return}L(null),e.actions.openProject(v)},G=()=>{let v=f.trim();if(v===""){e.actions.setNotice(c("needPath"));return}L(null),e.actions.createProject(v,S.trim()||void 0)},oe=v=>{A(""),z(""),L(v)},Z=(v,J)=>(0,n.jsxs)("button",{type:"button",className:"np-project-row",onClick:J,title:v.path,children:[(0,n.jsx)("span",{className:"np-project-row-title",children:v.title}),(0,n.jsx)("span",{className:"np-project-row-path",children:v.path})]},v.path),ne=R==="open"?(0,n.jsxs)(ye,{t:c,title:c("openTitle"),onClose:()=>L(null),footer:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:()=>L(null),children:c("cancel")}),(0,n.jsx)("button",{type:"button",className:"np-btn is-primary",onClick:ee,children:c("openAction")})]}),children:[(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:c("projectPath")}),(0,n.jsxs)("div",{className:"np-field-row",children:[(0,n.jsx)("input",{autoFocus:!0,value:f,placeholder:c("projectPathHint"),onChange:v=>A(v.target.value),onKeyDown:v=>{v.key==="Enter"&&ee()}}),(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:async()=>{let v=await w();v&&A(v)},children:c("browse")})]})]}),x.recentProjects.length>0?(0,n.jsxs)("div",{className:"np-dialog-section",children:[(0,n.jsx)("h3",{children:c("recentProjects")}),x.recentProjects.map(v=>Z(v,()=>{L(null),e.actions.openProject(v.path)}))]}):null,x.knownProjects.length>0?(0,n.jsxs)("div",{className:"np-dialog-section",children:[(0,n.jsx)("h3",{children:c("workspaceProjects")}),x.knownProjects.map(v=>Z(v,()=>{L(null),e.actions.openProject(v.path)}))]}):null]}):R==="new"?(0,n.jsxs)(ye,{t:c,title:c("newTitle"),onClose:()=>L(null),footer:(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:()=>L(null),children:c("cancel")}),(0,n.jsx)("button",{type:"button",className:"np-btn is-primary",onClick:G,children:c("createAction")})]}),children:[(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:c("projectPath")}),(0,n.jsxs)("div",{className:"np-field-row",children:[(0,n.jsx)("input",{autoFocus:!0,value:f,placeholder:c("projectPathHint"),onChange:v=>A(v.target.value),onKeyDown:v=>{v.key==="Enter"&&G()}}),(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:async()=>{let v=await w();v&&(A(v),S.trim()===""&&z(v.split("/").filter(Boolean).pop()??""))},children:c("browse")})]})]}),(0,n.jsxs)("label",{className:"np-field",children:[(0,n.jsx)("span",{children:c("bookTitle")}),(0,n.jsx)("input",{value:S,onChange:v=>z(v.target.value),onKeyDown:v=>{v.key==="Enter"&&G()}})]})]}):null,ae={api:e,state:x,renderSlot:l,SessionProvider:b,retainSession:o,t:c,kinds:te,drag:O,setDrag:E},X=O?me(x.layout.root).find(v=>v.id===O.panelId):null;return(0,n.jsxs)("div",{className:`np-root ${O?"is-dragging":""}`,children:[(0,n.jsxs)("header",{className:"np-topbar",children:[(0,n.jsxs)("div",{className:"np-topbar-group",children:[(0,n.jsxs)("span",{className:"np-brand",children:[(0,n.jsx)(zn,{size:16}),c("panel")]}),(0,n.jsxs)("select",{className:"np-select np-project-select",value:x.project?.path??"","aria-label":c("chooseProject"),onChange:v=>{v.target.value&&e.actions.openProject(v.target.value)},children:[(0,n.jsx)("option",{value:"",children:c("chooseProject")}),se.map(v=>(0,n.jsx)("option",{value:v.path,children:v.title},v.path))]}),(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:()=>oe("open"),children:c("openProject")}),(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:()=>oe("new"),children:c("newProject")})]}),(0,n.jsxs)("div",{className:"np-topbar-group np-topbar-right",children:[x.project?(0,n.jsxs)("span",{className:"np-stats",children:[x.project.totalWords," ",c("words")," \xB7 ",x.project.sceneCount," ",c("scenes")]}):null,x.project?(0,n.jsxs)("button",{type:"button",className:"np-btn np-settings-btn",title:c("settingsCenter"),onClick:()=>I("chat"),children:[(0,n.jsx)($,{name:"settings",size:12}),c("settings")]}):null,x.project?(0,n.jsxs)("span",{className:"np-companion-controls",children:[(0,n.jsxs)("button",{type:"button",className:`np-btn np-companion-toggle ${k?"is-active":""}`,title:c("layoutCompanion"),"aria-label":c("companionMode"),"aria-pressed":k,onClick:()=>{e.actions.setCompanionMode(!k)},children:[(0,n.jsx)($,{name:"sparkles",size:12}),c("companionMode")]}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn np-companion-config-btn",title:c("companionConfig"),"aria-label":c("companionConfig"),onClick:()=>I("companion"),children:(0,n.jsx)($,{name:"settings",size:12})})]}):null,(0,n.jsxs)("select",{className:"np-select",value:"","aria-label":c("addPanel"),onChange:v=>{let J=v.target.value;J&&e.actions.addPanel(J),v.target.value=""},children:[(0,n.jsx)("option",{value:"",children:c("addPanel")}),te.map(v=>(0,n.jsx)("option",{value:v.key,children:v.label},v.key))]}),(0,n.jsxs)("select",{className:"np-select",value:"","aria-label":c("layout"),onChange:v=>{let J=v.target.value;J&&e.actions.applyPreset(J),v.target.value=""},children:[(0,n.jsx)("option",{value:"",children:c("layout")}),(0,n.jsx)("option",{value:"default",children:c("layoutDefault")}),(0,n.jsx)("option",{value:"focus",children:c("layoutFocus")}),(0,n.jsx)("option",{value:"outline",children:c("layoutOutline")}),(0,n.jsx)("option",{value:"writeChat",children:c("layoutWriteChat")})]})]})]}),x.error?(0,n.jsxs)("div",{className:"np-banner is-error",role:"alert",children:[(0,n.jsx)("span",{children:x.error}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn","aria-label":c("close"),onClick:()=>e.actions.dismissError(),children:(0,n.jsx)($,{name:"close",size:12})})]}):null,x.pollError?(0,n.jsx)("div",{className:"np-banner is-error",role:"alert",children:(0,n.jsx)("span",{children:x.pollError})}):null,x.notice?(0,n.jsxs)("div",{className:"np-banner is-notice",role:"status",children:[(0,n.jsx)("span",{children:x.notice}),(0,n.jsx)("button",{type:"button",className:"np-icon-btn","aria-label":c("close"),onClick:()=>e.actions.setNotice(null),children:(0,n.jsx)($,{name:"close",size:12})})]}):null,x.project?(0,n.jsx)("div",{className:"np-workspace",children:(0,n.jsx)(ln,{node:x.layout.root,ctx:ae})}):x.loading?(0,n.jsx)("div",{className:"np-empty",children:c("loading")}):(0,n.jsx)("div",{className:"np-empty",children:(0,n.jsxs)("div",{className:"np-empty-card",children:[(0,n.jsx)("span",{className:"np-empty-icon",children:(0,n.jsx)($,{name:"book",size:28})}),(0,n.jsx)("h2",{children:c("emptyTitle")}),(0,n.jsx)("p",{children:c("emptyHint")}),(0,n.jsxs)("div",{className:"np-empty-actions",children:[(0,n.jsx)("button",{type:"button",className:"np-btn is-primary",onClick:()=>oe("new"),children:c("newProject")}),(0,n.jsx)("button",{type:"button",className:"np-btn",onClick:()=>oe("open"),children:c("openProject")})]}),x.recentProjects.length>0?(0,n.jsxs)("div",{className:"np-empty-recent",children:[(0,n.jsx)("h3",{children:c("recentProjects")}),x.recentProjects.slice(0,4).map(v=>Z(v,()=>{e.actions.openProject(v.path)}))]}):null]})}),ne,Y&&x.project?(0,n.jsx)(Zt,{studio:e,t:c,initialTab:Y,onClose:()=>I(null)}):null,O&&X?(0,n.jsx)("div",{className:"np-drag-ghost",style:{left:O.x+14,top:O.y+14},children:On(X,c)}):null]})}var to=["slots","locale","sessions","connection"];function oo(t){t.effect(()=>t.locale.register(ve,{zh:Vt,en:Wt}),"novel-panel: dictionaries"),t.effect(()=>{let y=document.createElement("style");return y.setAttribute("data-dsh-novel-panel",""),y.textContent=cn,document.head.appendChild(y),()=>y.remove()},"novel-panel: styles");let e=t.locale.bind(ve),u=Ln((y,f)=>t.connection.rpc.call("/novel",y,f),(y,f)=>{let A=e(y);if(f)for(let[S,z]of Object.entries(f))A=A.replaceAll(`{${S}}`,z);return A}),l=y=>t.sessions.retain(y,{source:"novel-panel",facets:{conversation:!0}}),b=y=>t.sessions.create({cwd:y,agentPreset:"novel-studio"}),m=(y,f)=>{try{let A=t.sessions.binding(y),S=t.get("conversation");return!A||!S?!1:S.input.for(A.ctx).insertQuote(f)===!0}catch{return!1}},w=y=>{let f=me(u.getState().layout.root).find(A=>A.kind==="chat"&&typeof A.params.sessionId=="string");return f?m(String(f.params.sessionId),y):!1},c=()=>(t.slots.entriesOfSlot("novel.panel")??[]).map(f=>{let A=f.options??{},S=A.label;if(typeof S=="function")try{S=S()}catch{S=void 0}return{key:String(A.key??""),label:typeof S=="string"&&S?S:String(A.key??"")}}).filter(f=>f.key!==""),x=[],k=()=>{let y=c();y.length===x.length&&y.every((A,S)=>A.key===x[S]?.key&&A.label===x[S]?.label)||(x=y)},s={getSnapshot:()=>x,subscribe:y=>{let f=t.slots.subscribe("novel.panel",()=>{k(),y()}),A=t.locale.subscribe(()=>{k(),y()});return()=>{f(),A()}}};t.effect(()=>(k(),t.slots.subscribe("novel.panel",k)),"novel-panel: panel kinds"),t.effect(()=>{let y=setInterval(()=>{u.actions.refresh()},2e3);return()=>clearInterval(y)},"novel-panel: revision poll"),t.slots.inject("main",()=>t.slots.register({name:"main",key:Dn,locale:ve,children:{"novel.panel":{kind:"keyed",scope:"session-maybe"}},inject:()=>({api:u,retainSession:l,pickDirectory:async()=>{let y=t.get("uiWorkspace");return y?await y.pickDirectory():null},hooks:{kinds:s},quoteToChat:w})},no)),t.slots.inject("sidebar.panellist",()=>t.slots.register({name:"sidebar.panellist",id:Dn,order:20,locale:ve,label:()=>e("panel")},zn)),t.slots.inject("novel.panel",()=>t.slots.register({name:"novel.panel",key:"editor",locale:ve,label:()=>e("editor"),inject:()=>({quoteToChat:w})},Ht)),t.slots.inject("novel.panel",()=>t.slots.register({name:"novel.panel",key:"outline",locale:ve,label:()=>e("outline")},Kt)),t.slots.inject("novel.panel",()=>t.slots.register({name:"novel.panel",key:"chat",locale:ve,label:()=>e("chat"),inject:()=>({createSession:b,quoteIntoSession:m})},qt)),t.slots.inject("novel.panel",()=>t.slots.register({name:"novel.panel",key:"anchors",locale:ve,label:()=>e("anchors")},$t)),t.slots.inject("novel.panel",()=>t.slots.register({name:"novel.panel",key:"companion",locale:ve,label:()=>e("companion")},eo))}

    return module.exports;
  },
});

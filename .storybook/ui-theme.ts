// Storybook's own UI (sidebar, toolbar, panels, docs pages) follows the
// component theme picked in the toolbar: light themes get a light UI.
const LIGHT_THEMES = new Set(['light', 'pink']);

export type UiBase = 'light' | 'dark';

export const uiBase = (theme: unknown): UiBase => LIGHT_THEMES.has(String(theme)) ? 'light' : 'dark';

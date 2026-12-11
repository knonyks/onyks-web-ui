import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { uiBase, type UiBase } from './ui-theme';

const theme = (base: UiBase) => create({
    base,

    brandTitle: 'ONYKS WebUI',
    brandUrl: 'https://github.com/knonyks/onyks-web-ui',

    brandImage: './logo.png',
    brandTarget: '_self'
});

// manager-head.html inverts the logo on a light UI
const markUi = (base: UiBase) => document.documentElement.setAttribute('data-onyks-ui', base);

addons.setConfig({ theme: theme('dark') });
markUi('dark');

addons.register('onyks/ui-theme', (api) =>
{
    let current: UiBase = 'dark';

    const apply = ({ globals }: { globals?: { theme?: string } }) =>
    {
        const base = uiBase(globals?.theme);

        if (base !== current)
        {
            current = base;
            api.setOptions({ theme: theme(base) });
            markUi(base);
        }
    };

    api.on(SET_GLOBALS, apply);
    api.on(GLOBALS_UPDATED, apply);
});

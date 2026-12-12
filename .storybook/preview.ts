import type { Preview } from '@storybook/web-components-vite';
import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks';
import { addons } from 'storybook/preview-api';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { themes } from 'storybook/theming';
import { createElement, useEffect, useState, type PropsWithChildren } from 'react';
import { uiBase, type UiBase } from './ui-theme';
import { prettySource } from '../src/stories/source';
import '../src/index.ts';

// Docs pages follow the component theme from the toolbar, like the rest of the UI (see manager.ts)
let docsBase: UiBase = 'dark';
const docsListeners = new Set<(base: UiBase) => void>();

const onGlobals = ({ globals }: { globals?: { theme?: string } }) =>
{
    docsBase = uiBase(globals?.theme);
    docsListeners.forEach((listener) => listener(docsBase));
};

addons.getChannel().on(SET_GLOBALS, onGlobals);
addons.getChannel().on(GLOBALS_UPDATED, onGlobals);

const ThemedDocsContainer = (props: PropsWithChildren<DocsContainerProps>) =>
{
    const [base, setBase] = useState(docsBase);

    useEffect(() =>
    {
        docsListeners.add(setBase);
        setBase(docsBase);

        return () =>
        {
            docsListeners.delete(setBase);
        };
    }, []);

    return createElement(DocsContainer, { ...props, theme: base === 'light' ? themes.light : themes.dark }, props.children);
};

const preview: Preview = {
    parameters: {
        options: {
            storySort: {
                order:[
                    'Introduction',
                    'Installation and Usage',
                    'Development'
                ]
            }
        },
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i
            }
        },
        a11y: {
            test: 'todo'
        },
        docs: {
            container: ThemedDocsContainer,
            // "Show code" is the rendered story, so it always matches the example
            source: {
                transform: (code: string) => prettySource(code)
            }
        }
    },
    globalTypes:
  {
      theme:
    {
        description: 'Global theme for the components',
        defaultValue: 'dark',
        toolbar:
      {
          title: 'Theme',
          icon: 'paintbrush',
          items:
        [
            { value: 'dark', title: 'Dark' },
            { value: 'light', title: 'Light' },
            { value: 'green', title: 'Green' },
            { value: 'blue', title: 'Blue' },
            { value: 'pink', title: 'Pink (Uwu)' }
        ],
          dynamicTitle: true
      }
    }
  },

    decorators:
  [
      (story, context) =>
      {
          const selectedTheme = context.globals.theme;
          const body = document.querySelector('body');

          if (body)
          {
              body.setAttribute('data-onyks-theme', selectedTheme);
          }

          return story();
      }
  ]
};

export default preview;

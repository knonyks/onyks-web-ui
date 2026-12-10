import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';

const meta: Meta =
    {
        title: 'ONYKS WebUI/Unstable or unverified/File Explorer',
        component: 'onyks-file-explorer',
        tags: ['autodocs'],
        argTypes:
    {
        size:
        {
            control: { type: 'select' },
            options: ['s', 'm', 'l', 'xl'],
            table:
            {
                category: 'parameters'
            }
        },
        multiple:
        {
            control: { type: 'boolean' },
            table:
            {
                category: 'parameters'
            }
        },
        content:
        {
            table:
            {
                category: 'parameters'
            }
        },
        'types':
        {
            description: '**Property  in JavaScript:** `types`',
            table:
            {
                category: 'parameters'
            }
        },
        'empty-alert':
        {
            control: { type: 'text' },
            table:
            {
                category: 'parameters'
            }
        },
        'enter-folder':
        {
            action: 'enter-folder',
            description: 'Emit when user enter the folder; double click on the folder',
            table:
            {
                category: 'events',
                type: { summary: '{ folder: {type, name} }' }

            }
        },
        'getSelectedItems()':
        {
            action: 'getSelectedItems()',
            description: 'Gives a list of selected files and folders',
            table:
            {
                category: 'functions',
                type: { summary: '[{type, name}]' }

            }
        }
    },
        render: (args) => html`
        <onyks-file-explorer id="x"
        size=${args.size} 
        ?multiple=${args.multiple} 
        .content=${args.content} 
        empty-alert=${args['empty-alert']} 
        .types=${args['types']}
        @select=${(e: CustomEvent) => console.log(e.detail.items)}
        >
        
        </onyks-file-explorer>
        
        <onyks-button style="margin-top: var(--onyks-spacing-md)" @click=${() => {console.log((document.querySelector('#x') as any)?.getSelectedItems());}}>Get Selected</onyks-button>
        `,
        parameters:
    {
        docs:
        {
            source:
            {
                transform: (_originalCode: string, storyContext: any) =>
                {
                    const { args } = storyContext;
                    return `
                    <script>
                        const explorer = document.querySelector('onyks-file-explorer')
                        explorer.content = [{type: 'folder', name: "Kanye West"}, {type: 'file', name: "Shakira - Waka Waka.mp3"}, {type: 'folder', name: "Marek Grechuta"}]
                    
                        const btn = document.querySelector('onyks-button')
                        btn.addEventListener('click', (e) => {
                            console.log(document.querySelector('#x').getSelectedItems()))
                        })
                    </script>

                    <onyks-file-explorer size="${args.size}"${args.multiple ? ' multiple' : ''} empty-alert="${args['empty-alert']}"></onyks-file-explorer>       
                    
                    <onyks-button>Get Selected</onyks-button>
                    `;
                }
            }
        }
    }
    };

export default meta;
type Story = StoryObj;

export const Base: Story =
    {
        args:
  {
      size: 'm',
      multiple: false,
      content: [
          { type: 'folder', name: 'Kanye West' },
          { type: 'file', name: 'Shakira - Waka Waka.mp3' },
          { type: 'folder', name: 'Marek Grechuta' },
          { type: 'file', name: 'The Weeknd - Blinding Lights.mp3' },
          { type: 'file', name: 'Adele - Someone Like You.mp3' },
          { type: 'file', name: 'Ed Sheeran - Shape of You.mp3' },
          { type: 'file', name: 'Taylor Swift - Love Story.mp3' },
          { type: 'file', name: 'Beyoncé - Halo.mp3' },
          { type: 'file', name: 'Rihanna - Work.mp3' },
          { type: 'file', name: 'Bruno Mars - Uptown Funk.mp3' },
          { type: 'file', name: 'Sia - Cheap Thrills.mp3' },
          { type: 'file', name: 'Justin Bieber - Sorry.mp3' },
          { type: 'file', name: 'Selena Gomez - Good for You.mp3' },
          { type: 'file', name: 'Katy Perry - Roar.mp3' },
          { type: 'file', name: 'Lady Gaga - Poker Face.mp3' },
          { type: 'file', name: 'Ariana Grande - Thank U, Next.mp3' },
          { type: 'file', name: "Dua Lipa - Don't Start Now.mp3" },
          { type: 'file', name: 'Harry Styles - Adore You.mp3' },
          { type: 'file', name: 'Billie Eilish - Bad Guy.mp3' }
      ],
      'empty-alert': 'This folder is empty!',
      'types': [{ type: 'folder', icon: 'F3D9', isLikeDir: true }, { type: 'file', icon: 'F389', isLikeDir: false }]
  }
    };

export const ExampleInUseWithPathElement: Story =
    {
        args:
  {
      size: 'm',
      multiple: false,
      content: [{ type: 'folder', name: 'Kanye West' }, { type: 'file', name: 'Shakira - Waka Waka.mp3' }, { type: 'folder', name: 'Marek Grechuta' }],
      'empty-alert': 'This folder is empty!'
  },
        render: (_args) =>
        {
            const updateExplorer = (folderName: string) =>
            {
                const explorer = document.querySelector('#explorer') as any;
                switch (folderName)
                {
                    case 'Zenek Martyniuk':
                        explorer.content = [{ type: 'file', name: 'Przez Twe oczy zielone.mp3' }, { type: 'file', name: 'Przekorny los.avi' }];
                        break;
                    case 'Music':
                        explorer.content = [{ type: 'folder', name: 'Shakira' }, { type: 'folder', name: 'Zenek Martyniuk' }];
                        break;
                    case 'Shakira':
                        explorer.content = [{ type: 'file', name: 'La La La (Brazil 2014).mp3' }, { type: 'file', name: 'Waka Waka.flac' }];
                        break;
                }
            };
            return html`
    <div style="display: flex; gap: var(--onyks-spacing-md); flex-direction: column;">
        <onyks-path id="path" @path-change=${(e:any) =>
        {
            console.log(e.detail.path[e.detail.path.length - 1]);
            updateExplorer(e.detail.path[e.detail.path.length - 1]);
        }} .content=${['Music']}></onyks-path>
        <onyks-file-explorer id="explorer" style="width: 100%"
            .content=${[{ type: 'folder', name: 'Shakira' }, { type: 'folder', name: 'Zenek Martyniuk' }]}
            @enter-folder=${(e:any) =>
            {
                const path = document.querySelector('#path') as any;
                path.content = [...path.content, e.detail.folder.name];
                updateExplorer(e.detail.folder.name);
            }}
        >
        </onyks-file-explorer>
    </div>
  `;
        },
        parameters:
    {
        docs:
        {
            source:
            {
                transform: (_originalCode: string, _storyContext: any) =>
                {
                    return `
<script>
    let updateExplorer = (folderName) => 
    {
        const explorer = document.querySelector('#explorer')
        switch(folderName)
        {
            case 'Zenek Martyniuk':
                explorer.content = [{type: 'file', name: 'Przez Twe oczy zielone.mp3'}, {type: 'file', name: 'Przekorny los.avi'}]
                break;
            case 'Music':
                explorer.content = [{type: 'folder', name: 'Shakira'}, {type: 'folder', name: 'Zenek Martyniuk'}]
                break;
            case 'Shakira':
                explorer.content = [{type: 'file', name: 'La La La (Brazil 2014).mp3'}, {type: 'file', name: 'Waka Waka.flac'}]
                break;
        }
    }

    const path = document.querySelector('#path')
    path.addEventListener('path-change', (e) => {updateExplorer(e.detail.path[e.detail.path.length - 1])})
    path.content = ['Music']

    const explorer = document.querySelector('#explorer')
    explorer.content = [{type: 'folder', name: 'Shakira'}, {type: 'folder', name: 'Zenek Martyniuk'}]
    explorer.addEventListener('enter-folder', (e) => {
        const path = document.querySelector('#path')
        path.content = [...path.content, e.detail.folder.name];
        updateExplorer(e.detail.folder.name)
    })
</script>

<div style="display: flex; gap: var(--onyks-spacing-md); flex-direction: column;">
    <onyks-path id="path"></onyks-path>
    <onyks-file-explorer id="explorer" style="width: 100%"></onyks-file-explorer>
</div>
`;
                }
            }
        }
    }
    };

export class OnyksSchemas
{
    static background = [
        'red',
        'blue',
        'green',
        'yellow',
        'gray',
        'purple',
        'orange',
        'pink',
        'cyan',
        'teal',
        'indigo',
        'lime',
        'accent',
        'error',
        'warning',
        'info',
        'success'
    ] as const;

    static size = [
        's',
        'm',
        'l',
        'xl'
    ] as const;

    static textSize = [
        's',
        'm',
        'l',
        'xl',
        '2xl',
        '3xl',
        '4xl'
    ] as const;

    static padding =
        [
            's',
            'm',
            'l',
            'xl'
        ] as const;

    static side =
        [
            'none',
            'left',
            'right',
            'top',
            'bottom'
        ] as const;

    static radius =
        [
            'none',
            's',
            'm',
            'l',
            'xl'
        ] as const;

    static color = [
        'none',
        'red',
        'blue',
        'green',
        'yellow',
        'gray',
        'purple',
        'orange',
        'pink',
        'cyan',
        'teal',
        'indigo',
        'lime',
        'accent',
        'error',
        'warning',
        'info',
        'success'
    ] as const;
}

export type OnyksSize = typeof OnyksSchemas.size[number];
export type OnyksTextSize = typeof OnyksSchemas.textSize[number];
export type OnyksBackground = typeof OnyksSchemas.background[number];
export type OnyksColor = typeof OnyksSchemas.color[number];

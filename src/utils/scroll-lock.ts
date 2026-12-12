let locks = 0;

export function lockScroll()
{
    if (locks++ > 0)
    {
        return;
    }

    const root = document.documentElement;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.setProperty('--onyks-scrollbar-gap', `${scrollbar}px`);
    root.style.overflow = 'hidden';

    if (scrollbar > 0)
    {
        root.style.paddingRight = `${scrollbar}px`;
    }
}

export function unlockScroll()
{
    if (locks === 0 || --locks > 0)
    {
        return;
    }

    const root = document.documentElement;
    root.style.overflow = '';
    root.style.paddingRight = '';
    root.style.removeProperty('--onyks-scrollbar-gap');
}

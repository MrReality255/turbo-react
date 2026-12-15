import usePalette from '../../hooks/usePalette'
import { TButtonProps } from '.'
import styles from './Buttons.module.css'

import { useRef } from 'react'

export function TButton(p: TButtonProps) {
    // const ctx = useFormContext();
    const plt = usePalette(styles, p)
    const ref = useRef<HTMLButtonElement>(null)

    return (
        <button
            type="button"
            data-default={p.default ? 'true' : undefined}
            ref={ref}
            type="button"
            onClick={p.onClick}
            disabled={p.disabled}
            data-default={p.default ? 'true' : undefined}
            className={plt.styles({
                [styles.default]: !!p.default,
                [styles.disabled]: !!p.disabled,
                [styles.down]: !!p.down,
                [styles.fill]: !!p.fill,
                [styles.btn]: !p.variant || p.variant == 'standard',
                [styles.plain]: p.variant == 'plain',
                [styles.link]: p.variant == 'link' || p.variant == 'text',
                [styles.text]: p.variant == 'text',
            })}
            style={{ width: p.width ?? getWidth(p) }}
        >
            {p.children}
        </button>
    )
}

function getWidth(p: TButtonProps) {
    switch (true) {
        case p.w0:
            return '80px'
        case p.w1:
            return '120px'
    }

    return undefined
}

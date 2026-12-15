import { useClosingEffect } from '@mrreality255/turbo-react-forms'
import { TControlWrapperProps } from '.'

export function ControlWrapper(p: TControlWrapperProps) {
    const ce = useClosingEffect({
        initialState: p.visible,
        initialTargetState: p.visible,
        mode: 'fall',
        visible: p.visible,
    })

    if (!ce.isVisible) {
        return <></>
    }

    return (
        <div
            onKeyDown={handleKeyDown}
            style={{
                ...ce.get(),
                gridColumn: p.renderProps?.column,
                gridTemplateColumns: p.renderProps?.columns,
                gap: p.renderProps?.gap,
            }}
        >
            {p.children}
        </div>
    )

    function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
        if (
            e.key !== 'Enter' ||
            e.defaultPrevented ||
            e.nativeEvent.isComposing
        ) {
            return
        }
        const target = e.target as HTMLElement
        if (target.tagName === 'BUTTON') {
            return
        }
        const type = (target as HTMLInputElement).type
        if (
            type === 'button' ||
            type === 'submit' ||
            type === 'checkbox' ||
            type === 'radio'
        ) {
            return
        }

        // Look for the default button in the closest ancestor containing one
        let node: HTMLElement | null = e.currentTarget
        while (node) {
            const btn = node.querySelector<HTMLButtonElement>(
                'button[data-default="true"]'
            )
            if (btn) {
                if (!btn.disabled) {
                    e.preventDefault()
                    btn.click()
                }
                return
            }
            node = node.parentElement
        }
    }
}

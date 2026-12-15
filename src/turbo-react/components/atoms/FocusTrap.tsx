import { KeyboardEvent, PropsWithChildren, useEffect, useRef } from 'react'

const FOCUSABLE =
    'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'

function getFocusable(root: HTMLElement) {
    return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) =>
            !el.hasAttribute('disabled') &&
            el.tabIndex >= 0 &&
            (el as HTMLInputElement).type !== 'hidden' &&
            el.getClientRects().length > 0
    )
}

function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== 'Tab' || e.defaultPrevented) {
        return
    }
    const items = getFocusable(e.currentTarget)
    if (items.length === 0) {
        e.preventDefault()
        return
    }
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement

    if (e.shiftKey && (active === first || !e.currentTarget.contains(active))) {
        e.preventDefault()
        last.focus()
    } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
    }
}

/** Keeps Tab / Shift+Tab navigation within its children. */
export function TFocusTrap(p: PropsWithChildren<{ noAutoFocus?: boolean }>) {
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (p.noAutoFocus) {
            return
        }
        const id = requestAnimationFrame(() => {
            const root = ref.current
            if (!root || root.contains(document.activeElement)) {
                return
            }
            getFocusable(root)[0]?.focus()
        })
        return () => cancelAnimationFrame(id)
    }, [p.noAutoFocus])

    return (
        <div
            ref={ref}
            onKeyDown={handleKeyDown}
            style={{ display: 'contents' }}
        >
            {p.children}
        </div>
    )
}

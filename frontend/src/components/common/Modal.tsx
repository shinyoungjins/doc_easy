
import { useEffect, useId } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'

interface ModalProps {
    isOpen: boolean
    onClose: () => void
    children: ReactNode
    title?: string
    maxWidth?: string
}

export default function Modal({
                                  isOpen,
                                  onClose,
                                  children,
                                  title,
                                  maxWidth = 'max-w-md',
                              }: ModalProps) {
    const titleId = useId()
    const reduceMotion = useReducedMotion()

    useEffect(() => {
        if (!isOpen) return

        const previousOverflow = document.body.style.overflow
        const previousFocus = document.activeElement as HTMLElement | null

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose()
            }
        }

        document.body.style.overflow = 'hidden'
        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.body.style.overflow = previousOverflow
            document.removeEventListener('keydown', handleKeyDown)
            previousFocus?.focus()
        }
    }, [isOpen, onClose])

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.12 }}
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
                    onClick={onClose}
                >
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={title ? titleId : undefined}
                        aria-label={title ? undefined : '대화 상자'}
                        initial={{
                            opacity: 0,
                            scale: reduceMotion ? 1 : 0.98,
                        }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{
                            opacity: 0,
                            scale: reduceMotion ? 1 : 0.98,
                        }}
                        transition={{
                            duration: reduceMotion ? 0 : 0.15,
                            ease: 'easeOut',
                        }}
                        onClick={(event) => event.stopPropagation()}
                        className={`relative w-full ${maxWidth} max-h-[90dvh] overflow-y-auto rounded-2xl bg-white p-8 shadow-2xl`}
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="모달 닫기"
                            autoFocus
                            className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X size={20} />
                        </button>

                        {title && (
                            <h2
                                id={titleId}
                                className="mb-6 pr-8 text-xl font-bold text-slate-900"
                            >
                                {title}
                            </h2>
                        )}

                        {children}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body,
    )
}

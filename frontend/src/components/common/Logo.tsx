
interface LogoProps {
    size?: number
    showText?: boolean
    variant?: 'light' | 'dark'
    className?: string
}

export default function Logo({
                                 size = 40,
                                 showText = true,
                                 variant = 'light',
                                 className = '',
                             }: LogoProps) {
    const isDark = variant === 'dark'

    return (
        <span
            className={`inline-flex shrink-0 items-center gap-2.5 ${className}`}
            aria-label="doco"
        >
      <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
      >
        <rect
            x="2"
            y="2"
            width="44"
            height="44"
            rx="12"
            fill={isDark ? '#FFFFFF' : '#0F172A'}
        />

        <path
            d="M14 13H22A11 11 0 0 1 22 35H14Z"
            stroke={isDark ? '#0F172A' : '#FFFFFF'}
            strokeWidth="4"
            strokeLinejoin="round"
        />

        <path
            d="M28 24H39"
            stroke={isDark ? '#2563EB' : '#60A5FA'}
            strokeWidth="4"
            strokeLinecap="round"
        />
      </svg>

            {showText && (
                <span
                    style={{
                        fontSize: size * 0.8,
                        fontWeight: 800,
                        letterSpacing: '-0.055em',
                        lineHeight: 1,
                        color: isDark ? '#FFFFFF' : '#0F172A',
                    }}
                >
          doco
        </span>
            )}
    </span>
    )
}

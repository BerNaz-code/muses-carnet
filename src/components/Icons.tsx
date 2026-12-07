import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function base(props: IconProps, children: React.ReactNode) {
  const { size = 20, ...rest } = props
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const IconPlus = (p: IconProps) =>
  base(p, (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ))

export const IconSearch = (p: IconProps) =>
  base(p, (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </>
  ))

export const IconClose = (p: IconProps) =>
  base(p, (
    <>
      <path d="M6 6l12 12M18 6 6 18" />
    </>
  ))

export const IconEdit = (p: IconProps) =>
  base(p, (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </>
  ))

export const IconTrash = (p: IconProps) =>
  base(p, (
    <>
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </>
  ))

export const IconLogout = (p: IconProps) =>
  base(p, (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </>
  ))

export const IconArrowLeft = (p: IconProps) =>
  base(p, (
    <>
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </>
  ))

export const IconChevronLeft = (p: IconProps) =>
  base(p, <path d="m15 18-6-6 6-6" />)

export const IconChevronRight = (p: IconProps) =>
  base(p, <path d="m9 18 6-6-6-6" />)

export const IconCamera = (p: IconProps) =>
  base(p, (
    <>
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
      <circle cx="12" cy="13" r="3" />
    </>
  ))

export const IconGrid = (p: IconProps) =>
  base(p, (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </>
  ))

export const IconGallery = (p: IconProps) =>
  base(p, (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="m21 15-5-5L5 21" />
    </>
  ))

export const IconUser = (p: IconProps) =>
  base(p, (
    <>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ))

export const IconFilter = (p: IconProps) =>
  base(p, (
    <path d="M3 5h18M6 12h12M9 19h6" />
  ))

export const IconSparkle = (p: IconProps) =>
  base(p, (
    <path d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z" />
  ))

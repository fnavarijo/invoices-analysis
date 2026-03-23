import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const textVariants = cva("", {
  variants: {
    size: {
      h1:   "scroll-m-20 text-4xl font-extrabold tracking-tight text-balance",
      h2:   "scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0",
      h3:   "scroll-m-20 text-2xl font-semibold tracking-tight",
      h4:   "scroll-m-20 text-xl font-semibold tracking-tight",
      body: "leading-7 [&:not(:first-child)]:mt-6",
    },
  },
  defaultVariants: {
    size: "body",
  },
})

/** Maps each size to its default semantic HTML element. */
const defaultElement = {
  h1:   "h1",
  h2:   "h2",
  h3:   "h3",
  h4:   "h4",
  body: "p",
} as const

type TextProps = React.HTMLAttributes<HTMLElement> &
  VariantProps<typeof textVariants> & {
    /**
     * When true, the component renders its child element instead of the
     * default semantic element, merging all props and className onto it.
     * Useful for rendering heading styles on a non-heading element (e.g. a <span>).
     */
    asChild?: boolean
  }

function Text({ size = "body", asChild = false, className, ...props }: TextProps) {
  const Comp = asChild ? Slot.Root : defaultElement[size ?? "body"]

  return (
    <Comp
      data-slot="text"
      data-size={size}
      className={cn(textVariants({ size }), className)}
      {...props}
    />
  )
}

export { Text, textVariants }

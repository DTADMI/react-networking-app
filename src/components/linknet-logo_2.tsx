import { cn } from "@/lib/utils"

interface LinkNetLogoProps {
  size?: "sm" | "md" | "lg" | "xl"
  className?: string
  showText?: boolean
}

export function LinkNetLogo2({ size = "md", className, showText = false }: LinkNetLogoProps) {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-12 w-12",
    lg: "h-16 w-16",
    xl: "h-24 w-24",
  }

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl",
    xl: "text-4xl",
  }

  const iconSizeClasses = {
    sm: "text-base",
    md: "text-2xl",
    lg: "text-3xl",
    xl: "text-5xl",
  }

  return (
      <div className={cn("flex items-center gap-3", className)}>
        <div
            className={cn("flex items-center justify-center rounded-xl bg-gradient-to-br from-royal-auburn via-royal-purple to-royal-blue shadow-lg shadow-royal-purple/30 relative overflow-hidden h-24 w-24",
                sizeClasses[size],
            )}
        >
          <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <line x1="20" y1="20" x2="80" y2="80" stroke="white" strokeWidth="2"></line>
            <line x1="80" y1="20" x2="20" y2="80" stroke="white" strokeWidth="2"></line>
            <line x1="50" y1="10" x2="50" y2="90" stroke="white" strokeWidth="2"></line>
            <line x1="10" y1="50" x2="90" y2="50" stroke="white" strokeWidth="2"></line>
            <circle cx="20" cy="20" r="4" fill="white"></circle>
            <circle cx="80" cy="20" r="4" fill="white"></circle>
            <circle cx="20" cy="80" r="4" fill="white"></circle>
            <circle cx="80" cy="80" r="4" fill="white"></circle>
            <circle cx="50" cy="50" r="6" fill="white"></circle>
          </svg>
          <span className={cn("font-bold text-white relative z-10 text-5xl tracking-tight", iconSizeClasses[size])}>L<span className="text-royal-orange">N</span></span>
        </div>
    {showText && (
        <span
            className={cn(
                "font-bold bg-gradient-to-r from-white dark:from-royal-auburn via-royal-orange dark:via-purple-900 to-royal-auburn dark:to-royal-orange bg-clip-text text-transparent",
                textSizeClasses[size],
            )}
        >
          LinkNet
        </span>
  )}
</div>
  )
}

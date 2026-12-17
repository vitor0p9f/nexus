import { cn } from "@/lib/utils"
import { FC, ReactNode, } from "react"

type ContainerProps = {
  children: ReactNode
} & React.HTMLAttributes<HTMLDivElement>

export const Container: FC<ContainerProps> = ({ children, className, ...props }) => {
  return (
    <div {...props} className={cn("flex", className)}>
      {children}
    </div>
  )
}

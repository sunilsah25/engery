import * as React from "react"
import { cn } from "./button"

const Slider = React.forwardRef<
    HTMLInputElement,
    React.InputHTMLAttributes<HTMLInputElement> & { onValueChange?: (val: number) => void }
>(({ className, value, onValueChange, min = 0, max = 100, step = 1, ...props }, ref) => (
    <div className={cn("relative flex w-full touch-none select-none items-center", className)}>
        <input
            type="range"
            ref={ref}
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onValueChange?.(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            {...props}
        />
    </div>
))
Slider.displayName = "Slider"

export { Slider }

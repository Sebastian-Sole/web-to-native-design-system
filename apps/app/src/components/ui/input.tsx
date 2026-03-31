import React from "react";
import { TextInput, type TextInputProps } from "react-native";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<TextInput, TextInputProps & { className?: string }>(
  ({ className, ...props }, ref) => (
    <TextInput
      ref={ref}
      className={cn(
        "h-10 rounded-full border border-input bg-background-element px-4 text-sm text-text placeholder:text-text-secondary",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export { Input };

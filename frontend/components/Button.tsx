"use client";

import { ButtonHTMLAttributes } from "react";

type Variant = "ghost-dark" | "ghost-light" | "filled-cool";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "md" | "sm";
}

const variantClass: Record<Variant, string> = {
  "ghost-dark": "btn-ghost-dark",
  "ghost-light": "btn-ghost-light",
  "filled-cool": "btn-filled-cool",
};

export default function Button({
  variant = "ghost-dark",
  size = "md",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`btn ${variantClass[variant]} ${size === "sm" ? "btn-sm" : ""} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

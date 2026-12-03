"use client";
import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { Input } from "@/features/cms/components/ui/Input";
import { Icons } from "@/features/cms/components/ui/Icons";
interface Props extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  label: string;
}
export const PasswordInput = forwardRef<HTMLInputElement, Props>(
  function PasswordInput({ label, ...props }, ref) {
    const [visible, setVisible] = useState(false);
    return (
      <div className="relative">
        <Input
          {...props}
          ref={ref}
          type={visible ? "text" : "password"}
          className="pr-12"
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
          aria-label={`${visible ? "Sembunyikan" : "Tampilkan"} ${label.toLowerCase()}`}
          onClick={() => setVisible((value) => !value)}
        >
          <Icons.eye className="h-5 w-5" />
        </button>
      </div>
    );
  },
);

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
          className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-md text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50"
          aria-label={`${visible ? "Sembunyikan" : "Tampilkan"} ${label.toLowerCase()}`}
          aria-pressed={visible}
          disabled={props.disabled}
          onClick={() => setVisible((value) => !value)}
        >
          <Icons.eye className="h-5 w-5" />
        </button>
      </div>
    );
  },
);

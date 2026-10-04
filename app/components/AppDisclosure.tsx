"use client";
import { forwardRef, type ComponentPropsWithoutRef } from "react";
export const AppDisclosure = forwardRef<HTMLDetailsElement, ComponentPropsWithoutRef<"details">>(function AppDisclosure({className = "", ...props}, ref) {
 return <details {...props} ref={ref} className={`${className} ui-disclosure`}/>;
});
export const DisclosureTitle = forwardRef<HTMLElement, ComponentPropsWithoutRef<"summary">>(function DisclosureTitle({className = "", ...props}, ref) {
 return <summary {...props} ref={ref} className={`${className} ui-disclosure-title`}/>;
});

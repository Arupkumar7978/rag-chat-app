import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cx } from "../../lib/utils";

type BadgeVariant =
  "default" | "secondary" | "destructive" | "outline" | "ghost" | "link";

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: Omit<useRender.ComponentProps<"span">, "className"> & {
  className?: string;
  variant?: BadgeVariant;
}) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cx(`ui-badge ui-badge--${variant}`, className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge };

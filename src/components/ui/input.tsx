import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cx } from "../../lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cx("ui-input", className)}
      {...props}
    />
  );
}

export { Input };

import * as React from "react";
import { cx } from "../../lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cx("ui-textarea", className)}
      {...props}
    />
  );
}

export { Textarea };

export function cx(...classNames: Array<string | undefined | false>) {
  return classNames.filter(Boolean).join(" ");
}

export function cxState<State>(
  baseClass: string,
  className?: string | ((state: State) => string | undefined),
) {
  if (typeof className === "function") {
    return (state: State) => cx(baseClass, className(state));
  }

  return cx(baseClass, className);
}

export function MarkdownLite({ text }: { text: string }) {
  return (
    <div className="prose-chat whitespace-pre-wrap break-words text-sm leading-7">
      {text.split(/\n/).map((line, i) => {
        const heading = line.match(/^(#{1,3})\s+(.*)$/);
        if (heading) {
          const Tag =
            heading[1].length === 1
              ? "h2"
              : heading[1].length === 2
                ? "h3"
                : "h4";

          return (
            <Tag key={i} className="mb-2 mt-4 font-semibold">
              {heading[2]}
            </Tag>
          );
        }

        if (/^[-*]\s/.test(line)) {
          return (
            <div key={i} className="pl-4 before:mr-2 before:content-['•']">
              {line.replace(/^[-*]\s/, "")}
            </div>
          );
        }

        return <p key={i}>{line || " "}</p>;
      })}
    </div>
  );
}

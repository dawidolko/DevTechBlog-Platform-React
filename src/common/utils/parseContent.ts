/*
  Turns the text of a post into blocks. A line that starts with "## " is a heading,
  "- " an item of a list, "1. " an item of a numbered list, any other line is a
  paragraph. Neighbouring items of one kind share one list.
*/
export type ContentBlock =
  | { type: "h2" | "p"; text: string }
  | { type: "ul" | "ol"; items: string[] };

const markers: [RegExp, "h2" | "ul" | "ol"][] = [
  [/^## /, "h2"],
  [/^- /, "ul"],
  [/^\d+\. /, "ol"],
];

export const parseContent = (content: string): ContentBlock[] => {
  const blocks: ContentBlock[] = [];
  let open: string[] | undefined;
  let openType = "";

  content.split("\n").forEach((line) => {
    const marker = markers.find(([pattern]) => pattern.test(line));
    const type = marker ? marker[1] : "p";
    const text = marker ? line.replace(marker[0], "") : line.trim();

    if (type === "ul" || type === "ol") {
      if (!open || openType !== type) {
        open = [];
        openType = type;
        blocks.push({ type, items: open });
      }
      open.push(text);
      return;
    }
    open = undefined;
    if (text) blocks.push({ type, text });
  });

  return blocks;
};

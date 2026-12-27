/*
  navigator.clipboard exists only in secure contexts (HTTPS or localhost). Over plain http the text is
  copied through a hidden textarea and the older execCommand("copy"), which browsers still allow on a click.
*/

const copyWithTextarea = (text: string) => {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  const isCopied = document.execCommand("copy");
  textarea.remove();

  if (!isCopied) throw new Error("Copy failed.");
};

/** Copies text to the clipboard; rejects when the browser refuses. */
export const copyText = async (text: string): Promise<void> => {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);

  copyWithTextarea(text);
};

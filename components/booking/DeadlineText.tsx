/** Text with the last free cancellation day in bold and underlined (owner, 2027-01-02). */
export function DeadlineText({ text, date }: { text: string; date?: string }) {
  const at = date ? text.indexOf(date) : -1;
  if (!date || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <strong className="font-bold underline underline-offset-2">{date}</strong>
      {text.slice(at + date.length)}
    </>
  );
}

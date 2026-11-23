function QuillText({
  text = "",
  className = "",
}: {
  text: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <div
        className="quill-text"
        dangerouslySetInnerHTML={{
          __html: text,
        }}
      />
    </div>
  );
}

export default QuillText;

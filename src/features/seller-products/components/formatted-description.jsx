const INLINE_PATTERN = /(\*\*[^*]+\*\*|_[^_]+_|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;

const renderInline = (text, keyPrefix) =>
  text.split(INLINE_PATTERN).map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={key}>{part.slice(2, -2)}</strong>;
    if (/^_[^_]+_$/.test(part)) return <em key={key}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) {
      return (
        <a
          key={key}
          href={link[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#FE6807] underline"
        >
          {link[1]}
        </a>
      );
    }
    return part;
  });

/**
 * Hiển thị mô tả sản phẩm với định dạng đơn giản từ thanh công cụ của form
 * (**đậm**, _nghiêng_, "- " danh sách, [liên kết](https://...)). Không dùng HTML thô.
 */
export const FormattedDescription = ({ text, className }) => {
  const blocks = [];
  let list = [];
  const flushList = () => {
    if (list.length) {
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="list-disc space-y-0.5 pl-5">
          {list.map((item, i) => (
            <li key={i}>{renderInline(item, `li-${blocks.length}-${i}`)}</li>
          ))}
        </ul>,
      );
      list = [];
    }
  };
  String(text || '')
    .split('\n')
    .forEach((line, idx) => {
      if (/^\s*-\s+/.test(line)) {
        list.push(line.replace(/^\s*-\s+/, ''));
        return;
      }
      flushList();
      blocks.push(
        line.trim() ? (
          <p key={`p-${idx}`}>{renderInline(line, `p-${idx}`)}</p>
        ) : (
          <br key={`br-${idx}`} />
        ),
      );
    });
  flushList();
  return <div className={className}>{blocks}</div>;
};

import { useEffect } from 'react';
import { useLocation } from 'react-router';

/** Trang văn bản có mục lục bên trái (quy chế, điều khoản). Mục có `items` hiển thị dạng danh sách. */
export const DocumentPage = ({
  title,
  description,
  navLabel,
  sections,
  ordered = false,
  children,
}) => {
  const List = ordered ? 'ol' : 'ul';
  const { hash, key } = useLocation();

  // Chuyển trang trong app giữ nguyên vị trí cuộn cũ, nên tự cuộn tới mục trong link hoặc về đầu trang.
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else document.documentElement.scrollTop = 0;
  }, [hash, key]);

  return (
    <div className="mx-auto max-w-6xl">
      <header className="border-b border-[#E5E5E9] pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#09080E]">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#62626C]">{description}</p>
      </header>

      <div className="grid gap-8 pt-8 lg:grid-cols-[220px_1fr]">
        <nav
          aria-label={navLabel}
          className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-y-auto"
        >
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm lg:flex-col">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="font-medium text-[#62626C] hover:text-[#a23f00]">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-10">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#09080E]">
                {s.icon && (
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-xl text-[#FE6807]"
                  >
                    {s.icon}
                  </span>
                )}
                {s.title}
              </h2>
              {s.text && <p className="mt-3 text-sm leading-relaxed text-[#3f3f46]">{s.text}</p>}
              {s.items && (
                <List
                  className={`mt-3 space-y-2 pl-5 text-sm leading-relaxed text-[#3f3f46] marker:text-[#FE6807] ${
                    ordered ? 'list-decimal' : 'list-disc'
                  }`}
                >
                  {s.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </List>
              )}
            </section>
          ))}

          {children}
        </div>
      </div>
    </div>
  );
};

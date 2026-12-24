import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { paths } from '@/config/paths';

// Nội dung mô tả đúng cách hệ thống đang chạy (BiddingService, AuctionDepositService,
// AuctionLifecycleService, OrderPaymentService). Đổi quy tắc ở BE thì cập nhật cả trang này.
const SECTIONS = [
  {
    id: 'hinh-thuc',
    icon: 'gavel',
    title: 'Hình thức đấu giá',
    rules: [
      'AuctionHub áp dụng đấu giá trả giá lên: người trả giá hợp lệ cao nhất khi phiên kết thúc là người thắng.',
      'Mỗi phiên công bố trước giá khởi điểm, bước giá, thời gian bắt đầu và thời gian kết thúc.',
      'Phiên có thể có giá sàn. Nếu giá cao nhất chưa đạt giá sàn, phiên kết thúc không có người thắng.',
      'Sản phẩm và phiên đấu giá phải được quản trị viên duyệt trước khi mở.',
    ],
  },
  {
    id: 'dang-ky',
    icon: 'how_to_reg',
    title: 'Điều kiện tham gia',
    rules: [
      'Người tham gia cần có tài khoản đã xác minh email và ví AuctionHub.',
      'Phải đăng ký tham gia và khóa tiền cọc trước khi đặt giá.',
      'Phải tích đồng ý với quy chế này khi đăng ký tham gia mỗi phiên.',
      'Người bán không được đặt giá trong phiên của chính mình.',
    ],
  },
  {
    id: 'dat-coc',
    icon: 'lock',
    title: 'Quy định đặt cọc',
    rules: [
      'Tiền cọc bằng 10% giá khởi điểm, làm tròn lên đến đồng, và được khóa từ số dư ví.',
      'Người không thắng được hoàn cọc tự động về ví sau khi phiên kết thúc hoặc bị hủy.',
      'Tiền cọc của người thắng được trừ vào số tiền phải thanh toán.',
    ],
  },
  {
    id: 'huy-tham-gia',
    icon: 'event_busy',
    title: 'Hủy tham gia phiên',
    rules: [
      'Đã đăng ký nhưng chưa đặt cọc: bạn được tự hủy đăng ký khi phiên chưa kết thúc.',
      'Đã đặt cọc từ lần đầu tiên trở đi: bạn không được tự hủy tham gia phiên, kể cả khi chưa đặt giá lượt nào.',
      'Muốn ngừng tham gia sau khi đã đặt cọc, bạn phải gửi khiếu nại kèm mã phiên để bộ phận hỗ trợ xem xét.',
      'Trong thời gian chờ xử lý khiếu nại, tiền cọc vẫn bị khóa và các lượt đặt giá của bạn vẫn có hiệu lực.',
    ],
  },
  {
    id: 'dat-gia',
    icon: 'trending_up',
    title: 'Đặt giá',
    rules: [
      'Lượt đầu tiên phải từ giá khởi điểm trở lên. Các lượt sau phải cao hơn giá hiện tại ít nhất một bước giá.',
      'Khi bạn dẫn đầu, hệ thống giữ trong ví số tiền bằng giá bạn đặt. Nếu tự nâng giá, chỉ phần chênh lệch bị giữ thêm.',
      'Khi có người trả giá cao hơn, toàn bộ tiền giữ giá được hoàn ngay về ví của bạn.',
      'Nếu có lượt đặt giá hợp lệ trong 2 phút cuối, phiên được gia hạn để còn đủ 2 phút.',
    ],
  },
  {
    id: 'thanh-toan',
    icon: 'payments',
    title: 'Kết quả và thanh toán',
    rules: [
      'Khi phiên kết thúc, hệ thống tạo đơn hàng và gửi thông báo cho người thắng.',
      'Số tiền phải thanh toán bằng giá trúng trừ tiền cọc.',
      'Tiền đang giữ cho giá trúng được dùng để thanh toán đơn. Phần dư được trả lại ví, bạn không bị trừ tiền hai lần.',
      'Thanh toán được xác nhận bằng mã OTP gửi qua email, có hiệu lực trong 5 phút.',
    ],
  },
  {
    id: 'khieu-nai',
    icon: 'balance',
    title: 'Hủy phiên và khiếu nại',
    rules: [
      'Quản trị viên có thể tạm dừng hoặc hủy phiên khi phát hiện vi phạm. Khi phiên bị hủy, tiền cọc và tiền giữ giá được hoàn về ví.',
      'Người tham gia có thể gửi khiếu nại về phiên đấu giá hoặc đơn hàng của mình và theo dõi kết quả trong tài khoản.',
      'Khoản hoàn tiền được duyệt sẽ được cộng vào ví AuctionHub.',
    ],
  },
];

const RulesRoute = () => (
  <>
    <Head title="Quy chế đấu giá" />
    <div className="mx-auto max-w-6xl">
      <header className="border-b border-[#E5E5E9] pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#09080E]">Quy chế đấu giá</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#62626C]">
          Các quy tắc áp dụng cho mọi phiên đấu giá trên AuctionHub, từ lúc đăng ký tham gia đến khi
          thanh toán.
        </p>
      </header>

      <div className="grid gap-8 pt-8 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Mục lục quy chế" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm lg:flex-col">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="font-medium text-[#62626C] hover:text-[#a23f00]">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-10">
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#09080E]">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-xl text-[#FE6807]"
                >
                  {s.icon}
                </span>
                {s.title}
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#3f3f46] marker:text-[#FE6807]">
                {s.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </section>
          ))}

          <Link
            to={paths.auctions.getHref()}
            className="inline-flex h-11 items-center rounded-lg bg-[#FE6807] px-5 text-sm font-bold text-[#09080E] hover:bg-[#e55d05]"
          >
            Xem các phiên đấu giá
          </Link>
        </div>
      </div>
    </div>
  </>
);

export default RulesRoute;

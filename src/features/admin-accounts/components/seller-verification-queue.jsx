import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button/button';
import {
  getVerificationImage,
  useDecideSellerVerification,
  useSellerVerificationDetail,
  useSellerVerificationQueue,
} from '@/features/admin-accounts/api/seller-verifications';
import { getErrorMessage } from '@/lib/api-client';

const labels = { PENDING: 'Chờ duyệt', VERIFIED: 'Đã duyệt', REJECTED: 'Đã từ chối' };
const pageSize = 10;

const PrivateImage = ({ id, revision, side, label }) => {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    let objectUrl;
    getVerificationImage(id, revision, side, request.signal)
      .then((image) => {
        if (request.signal.aborted) return;
        objectUrl = URL.createObjectURL(image);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (!request.signal.aborted) setFailed(true);
      });
    return () => {
      request.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id, revision, side]);

  return (
    <figure className="space-y-2 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3">
      <figcaption className="text-sm font-semibold">{label}</figcaption>
      {url && <img className="max-h-80 w-full object-contain" src={url} alt={label} />}
      {!url && (
        <p className="text-sm text-[#62626C]">{failed ? 'Không tải được ảnh' : 'Đang tải ảnh…'}</p>
      )}
    </figure>
  );
};

const LegacyImage = ({ url, label }) =>
  url ? (
    <a href={url} target="_blank" rel="noreferrer" className="text-sm font-semibold underline">
      {label} (liên kết ngoài)
    </a>
  ) : (
    <span className="text-sm text-[#62626C]">{label} không có liên kết hợp lệ</span>
  );

const ReviewDecision = ({ detail, onSuccess }) => {
  const [status, setStatus] = useState('VERIFIED');
  const decision = useDecideSellerVerification(detail.seller.userId, onSuccess);

  const handleSubmit = (event) => {
    event.preventDefault();
    const reason = new FormData(event.currentTarget).get('reason')?.trim() ?? '';
    decision.mutate({ status, revision: detail.revision, reason });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 border-t border-[#E5E5E9] pt-4">
      <label className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        Quyết định
        <select
          className="rounded-lg border border-[#7B7B85] bg-white p-2"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="VERIFIED">Chấp thuận và cấp quyền bán</option>
          <option value="REJECTED">Từ chối hồ sơ</option>
        </select>
      </label>
      {status === 'REJECTED' && (
        <label className="block space-y-1 text-sm font-semibold">
          <span>Lý do từ chối</span>
          <textarea
            name="reason"
            maxLength={500}
            rows={3}
            required
            className="block w-full rounded-lg border border-[#7B7B85] p-2"
          />
        </label>
      )}
      {decision.isError && (
        <p className="text-sm text-[#991B1B]" role="alert">
          {getErrorMessage(decision.error)}
        </p>
      )}
      <Button
        type="submit"
        variant={status === 'REJECTED' ? 'destructive' : 'default'}
        isLoading={decision.isPending}
      >
        Lưu quyết định
      </Button>
    </form>
  );
};

const ReviewPanel = ({ id, onClose, onSuccess }) => {
  const detail = useSellerVerificationDetail(id);
  return (
    <section
      className="space-y-4 rounded-xl border border-[#E5E5E9] bg-white p-5"
      aria-label="Chi tiết hồ sơ"
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-bold">{detail.data?.seller.fullName ?? 'Chi tiết hồ sơ'}</h2>
          <p className="text-sm text-[#62626C]">{detail.data?.seller.email}</p>
        </div>
        <Button size="sm" variant="outline" onClick={onClose}>
          Đóng hồ sơ
        </Button>
      </header>
      {detail.isPending && (
        <p role="status" className="text-sm">
          Đang tải hồ sơ…
        </p>
      )}
      {detail.isError && (
        <p role="alert" className="text-sm text-[#991B1B]">
          {getErrorMessage(detail.error)}
        </p>
      )}
      {detail.data && (
        <>
          <p className="text-sm">
            CCCD / CMND <strong className="ml-2 font-mono">{detail.data.idCardNumber}</strong>
          </p>
          <div key={detail.data.revision} className="grid gap-3 sm:grid-cols-2">
            {detail.data.privateImages ? (
              <>
                <PrivateImage
                  id={id}
                  revision={detail.data.revision}
                  side="front"
                  label="Ảnh mặt trước"
                />
                <PrivateImage
                  id={id}
                  revision={detail.data.revision}
                  side="back"
                  label="Ảnh mặt sau"
                />
              </>
            ) : (
              <>
                <LegacyImage url={detail.data.frontUrl} label="Ảnh mặt trước" />
                <LegacyImage url={detail.data.backUrl} label="Ảnh mặt sau" />
              </>
            )}
          </div>
          {detail.data.seller.status === 'PENDING' ? (
            <ReviewDecision key={detail.data.revision} detail={detail.data} onSuccess={onSuccess} />
          ) : (
            <p className="break-words text-sm">
              <strong>{labels[detail.data.seller.status]}</strong>
              {detail.data.reason && ` · ${detail.data.reason}`}
            </p>
          )}
        </>
      )}
    </section>
  );
};

export const SellerVerificationQueue = () => {
  const [status, setStatus] = useState('PENDING');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('');
  const queue = useSellerVerificationQueue(status, page, pageSize);
  const items = queue.data?.items ?? [];

  const handleDecision = () => {
    setSelected(null);
    setMessage('Đã lưu quyết định và gửi thông báo cho người nộp hồ sơ.');
    if (items.length === 1 && page > 0) setPage(page - 1);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 text-[#09080E]">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Xác minh người bán</h1>
        <label className="flex items-center gap-2 text-sm font-semibold">
          Trạng thái
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(0);
              setSelected(null);
              setMessage('');
            }}
            className="rounded-lg border border-[#7B7B85] bg-white p-2"
          >
            {Object.entries(labels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </header>
      {message && (
        <p role="status" className="rounded-lg bg-[#F0FDF4] p-3 text-sm text-[#166534]">
          {message}
        </p>
      )}
      <div className="overflow-x-auto rounded-xl border border-[#E5E5E9] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F7F7F5]">
            <tr>
              <th scope="col" className="p-3">
                Người nộp
              </th>
              <th scope="col" className="p-3">
                Trạng thái
              </th>
              <th scope="col" className="p-3 text-right">
                Hồ sơ
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.userId} className="border-t border-[#E5E5E9]">
                <td className="p-3">
                  <strong>{item.fullName}</strong>
                  <p className="text-[#62626C]">{item.email}</p>
                </td>
                <td className="p-3 whitespace-nowrap">{labels[item.status]}</td>
                <td className="p-3 text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelected(item.userId);
                      setMessage('');
                    }}
                  >
                    Xem hồ sơ
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {queue.isPending && (
          <p role="status" className="p-4 text-sm">
            Đang tải hồ sơ…
          </p>
        )}
        {queue.isError && (
          <p role="alert" className="p-4 text-sm text-[#991B1B]">
            {getErrorMessage(queue.error)}
          </p>
        )}
        {queue.isSuccess && !items.length && (
          <p className="p-4 text-sm text-[#62626C]">Không có hồ sơ ở trạng thái này.</p>
        )}
      </div>
      {(page > 0 || queue.data?.totalElements > pageSize) && (
        <div className="flex items-center justify-end gap-3 text-sm">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => {
              setPage(page - 1);
              setSelected(null);
            }}
          >
            Trang trước
          </Button>
          <span>Trang {page + 1}</span>
          <Button
            variant="outline"
            size="sm"
            disabled={(page + 1) * pageSize >= (queue.data?.totalElements ?? 0)}
            onClick={() => {
              setPage(page + 1);
              setSelected(null);
            }}
          >
            Trang sau
          </Button>
        </div>
      )}
      {selected !== null && (
        <ReviewPanel
          key={selected}
          id={selected}
          onClose={() => setSelected(null)}
          onSuccess={handleDecision}
        />
      )}
    </div>
  );
};

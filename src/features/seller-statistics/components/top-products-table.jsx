import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { formatCurrency } from '@/utils/format';

export const TopProductsTable = ({ products = [] }) => {
  return (
    <section className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-[#E5E5E9] px-6 py-4">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="material-symbols-outlined text-xl text-[#FE6807]">
            workspace_premium
          </span>
          <div>
            <h2 className="text-base font-bold text-[#09080E]">Top sản phẩm giá thắng cao nhất</h2>
            <p className="text-xs text-[#62626C]">Xếp hạng theo giá trị chốt phiên trong kỳ</p>
          </div>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-[#62626C]">
          Chưa có sản phẩm chốt phiên trong khoảng thời gian này.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="h-10 border-b border-[#E5E5E9] bg-[#F7F7F5] text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                <th className="w-12 px-4 py-2.5 text-center">#</th>
                <th className="px-4 py-2.5">Sản phẩm</th>
                <th className="px-6 py-2.5 text-right">Giá thắng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F2] text-sm">
              {products.map((product, index) => (
                <tr
                  key={product.productId ?? index}
                  className="transition-colors hover:bg-[#FAFAF9]"
                >
                  <td className="px-4 py-3 text-center">
                    <span
                      className={
                        index === 0
                          ? 'inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#FE6807] text-xs font-extrabold text-[#09080E]'
                          : 'inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F7F7F5] text-xs font-bold text-[#62626C]'
                      }
                    >
                      {index + 1}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {product.productId ? (
                      <Link
                        to={paths.sellerPortal.productDetail.getHref(product.productId)}
                        className="font-semibold text-[#09080E] transition-colors hover:text-[#FE6807]"
                      >
                        {product.productInformation || `Sản phẩm #${product.productId}`}
                      </Link>
                    ) : (
                      <span className="font-semibold text-[#09080E]">
                        {product.productInformation || '—'}
                      </span>
                    )}
                    {product.productId && (
                      <p className="font-mono text-[11px] text-[#62626C]">
                        #PRD-{product.productId}
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-3 text-right font-bold text-[#09080E]">
                    {formatCurrency(product.winningPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

import { useMemo } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';

import { paths } from '@/config/paths';

// Lazy-load từng route: mỗi module route export default component
const convert = (m) => ({ Component: m.default });

export const createAppRouter = () =>
  createBrowserRouter([
    {
      path: paths.auth.login.path,
      lazy: () => import('./routes/auth/login').then(convert),
    },
    {
      path: paths.auth.register.path,
      lazy: () => import('./routes/auth/register').then(convert),
    },
    {
      path: paths.auth.verifyEmail.path,
      lazy: () => import('./routes/auth/verify-email').then(convert),
    },
    {
      path: paths.auth.forgotPassword.path,
      lazy: () => import('./routes/auth/forgot-password').then(convert),
    },
    // Các trang công khai, dùng layout chính
    {
      lazy: () => import('./routes/root').then(convert),
      children: [
        { path: paths.home.path, lazy: () => import('./routes/landing').then(convert) },
        { path: paths.rules.path, lazy: () => import('./routes/rules').then(convert) },
        { path: paths.terms.path, lazy: () => import('./routes/terms').then(convert) },
        {
          path: paths.auctions.path,
          lazy: () => import('./routes/auctions/auctions').then(convert),
        },
        {
          path: paths.hotAuctions.path,
          lazy: () => import('./routes/auctions/hot-auctions').then(convert),
        },
        {
          path: paths.auction.path,
          lazy: () => import('./routes/auctions/auction').then(convert),
        },
        {
          path: paths.auctionLive.path,
          lazy: () => import('./routes/auctions/auction-live').then(convert),
        },
        {
          path: paths.seller.path,
          lazy: () => import('./routes/sellers/seller').then(convert),
        },
      ],
    },
    // Các trang cần đăng nhập
    {
      path: paths.app.root.path,
      lazy: () => import('./routes/app/root').then(convert),
      children: [
        {
          path: paths.app.profile.path,
          lazy: () => import('./routes/app/profile').then(convert),
        },
        {
          path: paths.app.admin.path,
          lazy: () => import('./routes/app/admin').then(convert),
        },
        {
          path: paths.app.sellerHome.path,
          lazy: () => import('./routes/app/seller').then(convert),
        },
        {
          path: paths.app.bidding.participated.path,
          lazy: () => import('./routes/app/bidding/participated').then(convert),
        },
        {
          path: paths.app.bidding.history.path,
          lazy: () => import('./routes/app/bidding/history').then(convert),
        },
        {
          path: paths.app.bidding.results.path,
          lazy: () => import('./routes/app/bidding/results').then(convert),
        },
        {
          path: paths.app.bidding.watchlist.path,
          lazy: () => import('./routes/app/bidding/watchlist').then(convert),
        },
        {
          path: paths.app.notifications.path,
          lazy: () => import('./routes/app/notifications').then(convert),
        },
        {
          path: paths.app.refunds.path,
          lazy: () => import('./routes/app/refunds').then(convert),
        },
        {
          path: paths.app.orderReview.path,
          lazy: () => import('./routes/app/order-review').then(convert),
        },
        {
          path: paths.app.orderPay.path,
          lazy: () => import('./routes/app/order-pay').then(convert),
        },
        {
          path: paths.app.orderPaymentResult.path,
          lazy: () => import('./routes/app/order-payment-result').then(convert),
        },
        {
          path: paths.app.complaints.path,
          lazy: () => import('./routes/app/complaints').then(convert),
        },
        {
          path: paths.app.complaintNew.path,
          lazy: () => import('./routes/app/complaint-new').then(convert),
        },
        {
          path: paths.app.complaintDetail.path,
          lazy: () => import('./routes/app/complaint-detail').then(convert),
        },
        {
          path: paths.app.wallet.path,
          lazy: () => import('./routes/app/wallet').then(convert),
        },
        {
          path: paths.app.walletTopup.path,
          lazy: () => import('./routes/app/wallet-topup').then(convert),
        },
        {
          path: paths.app.walletTopupResult.path,
          lazy: () => import('./routes/app/wallet-topup-result').then(convert),
        },
        {
          path: paths.app.walletSandbox.path,
          lazy: () => import('./routes/app/wallet-sandbox').then(convert),
        },
        {
          path: paths.app.walletSepay.path,
          lazy: () => import('./routes/app/wallet-sepay').then(convert),
        },
        {
          path: paths.app.walletWithdraw.path,
          lazy: () => import('./routes/app/wallet-withdraw').then(convert),
        },
        {
          path: paths.app.walletTransactions.path,
          lazy: () => import('./routes/app/wallet-transactions').then(convert),
        },
        {
          path: paths.app.deposits.path,
          lazy: () => import('./routes/app/deposits').then(convert),
        },
        {
          path: paths.app.orders.path,
          lazy: () => import('./routes/app/orders').then(convert),
        },
        {
          path: paths.app.orderDetail.path,
          lazy: () => import('./routes/app/order-detail').then(convert),
        },
      ],
    },
    // Cổng Người bán (yêu cầu đăng nhập + ROLE_SELLER)
    {
      path: paths.sellerPortal.root.path,
      lazy: () => import('./routes/seller/root').then(convert),
      children: [
        {
          index: true,
          lazy: () => import('./routes/seller/overview').then(convert),
        },
        {
          path: paths.sellerPortal.products.path,
          lazy: () => import('./routes/seller/products').then(convert),
        },
        {
          path: paths.sellerPortal.productNew.path,
          lazy: () => import('./routes/seller/product-new').then(convert),
        },
        {
          path: paths.sellerPortal.productDetail.path,
          lazy: () => import('./routes/seller/product-detail').then(convert),
        },
        {
          path: paths.sellerPortal.productEdit.path,
          lazy: () => import('./routes/seller/product-edit').then(convert),
        },
        {
          path: paths.sellerPortal.auctions.path,
          lazy: () => import('./routes/seller/auctions').then(convert),
        },
        {
          path: paths.sellerPortal.auctionNew.path,
          lazy: () => import('./routes/seller/auction-new').then(convert),
        },
        {
          path: paths.sellerPortal.auctionDetail.path,
          lazy: () => import('./routes/seller/auction-detail').then(convert),
        },
        {
          path: paths.sellerPortal.auctionEdit.path,
          lazy: () => import('./routes/seller/auction-edit').then(convert),
        },
        {
          path: paths.sellerPortal.auctionLive.path,
          lazy: () => import('./routes/seller/auction-live').then(convert),
        },
        {
          path: paths.sellerPortal.auctionResult.path,
          lazy: () => import('./routes/seller/auction-result').then(convert),
        },
        {
          path: paths.sellerPortal.orders.path,
          lazy: () => import('./routes/seller/orders').then(convert),
        },
        {
          path: paths.sellerPortal.order.path,
          lazy: () => import('./routes/seller/order-detail').then(convert),
        },
        {
          path: paths.sellerPortal.revenue.path,
          lazy: () => import('./routes/seller/revenue').then(convert),
        },
        {
          path: paths.sellerPortal.wallet.path,
          lazy: () => import('./routes/seller/wallet').then(convert),
        },
        {
          path: paths.sellerPortal.walletWithdraw.path,
          lazy: () => import('./routes/seller/wallet-withdraw').then(convert),
        },
        {
          path: paths.sellerPortal.walletTransactions.path,
          lazy: () => import('./routes/seller/wallet-transactions').then(convert),
        },
        {
          path: paths.sellerPortal.notifications.path,
          lazy: () => import('./routes/seller/notifications').then(convert),
        },
        {
          path: paths.sellerPortal.complaints.path,
          lazy: () => import('./routes/seller/complaints').then(convert),
        },
        {
          path: paths.sellerPortal.complaintNew.path,
          lazy: () => import('./routes/seller/complaint-new').then(convert),
        },
        {
          path: paths.sellerPortal.complaintDetail.path,
          lazy: () => import('./routes/seller/complaint-detail').then(convert),
        },
      ],
    },
    // Cổng Quản trị (ADM-01/02/03)
    {
      path: paths.adminPortal.login.path,
      lazy: () => import('./routes/admin/login').then(convert),
    },
    {
      path: paths.adminPortal.activate.path,
      lazy: () => import('./routes/admin/activate').then(convert),
    },
    {
      path: paths.adminPortal.root.path,
      lazy: () => import('./routes/admin/root').then(convert),
      children: [
        { index: true, lazy: () => import('./routes/admin/overview').then(convert) },
        {
          path: paths.adminPortal.notifications.path,
          lazy: () => import('./routes/admin/notifications').then(convert),
        },
        {
          path: paths.adminPortal.accounts.path,
          lazy: () => import('./routes/admin/accounts').then(convert),
        },
        {
          path: paths.adminPortal.sellerVerifications.path,
          lazy: () => import('./routes/admin/seller-verifications').then(convert),
        },
        {
          path: paths.adminPortal.auctionProducts.path,
          lazy: () => import('./routes/admin/auction/products').then(convert),
        },
        {
          path: paths.adminPortal.auctionProduct.path,
          lazy: () => import('./routes/admin/auction/product-detail').then(convert),
        },
        {
          path: paths.adminPortal.auctionAuctions.path,
          lazy: () => import('./routes/admin/auction/auctions').then(convert),
        },
        {
          path: paths.adminPortal.auctionAuction.path,
          lazy: () => import('./routes/admin/auction/auction-detail').then(convert),
        },
        {
          path: paths.adminPortal.auctionLive.path,
          lazy: () => import('./routes/admin/auction/auction-live').then(convert),
        },
        {
          path: paths.adminPortal.auctionResult.path,
          lazy: () => import('./routes/admin/auction/auction-result').then(convert),
        },
        {
          path: paths.adminPortal.categories.path,
          lazy: () => import('./routes/admin/auction/categories').then(convert),
        },
        {
          path: paths.adminPortal.fraudAlerts.path,
          lazy: () => import('./routes/admin/auction/fraud-alerts').then(convert),
        },
        {
          path: paths.adminPortal.reports.path,
          lazy: () => import('./routes/admin/auction/reports').then(convert),
        },
        {
          path: paths.adminPortal.statistics.path,
          lazy: () => import('./routes/admin/auction/statistics').then(convert),
        },
        {
          path: paths.adminPortal.moderationHistory.path,
          lazy: () => import('./routes/admin/auction/moderation-history').then(convert),
        },
        {
          path: paths.adminPortal.supportComplaints.path,
          lazy: () => import('./routes/admin/support/complaints').then(convert),
        },
        {
          path: paths.adminPortal.supportComplaint.path,
          lazy: () => import('./routes/admin/support/complaint-detail').then(convert),
        },
        {
          path: paths.adminPortal.financeOverview.path,
          lazy: () => import('./routes/admin/finance/overview').then(convert),
        },
        {
          path: paths.adminPortal.financeTopups.path,
          lazy: () => import('./routes/admin/finance/topups').then(convert),
        },
        {
          path: paths.adminPortal.financeWithdrawals.path,
          lazy: () => import('./routes/admin/finance/withdrawals').then(convert),
        },
        {
          path: paths.adminPortal.financeWithdrawal.path,
          lazy: () => import('./routes/admin/finance/withdrawal-detail').then(convert),
        },
        {
          path: paths.adminPortal.financeDeposits.path,
          lazy: () => import('./routes/admin/finance/deposits').then(convert),
        },
        {
          path: paths.adminPortal.financeDeposit.path,
          lazy: () => import('./routes/admin/finance/deposit-detail').then(convert),
        },
        {
          path: paths.adminPortal.financePayments.path,
          lazy: () => import('./routes/admin/finance/payments').then(convert),
        },
        {
          path: paths.adminPortal.financePayment.path,
          lazy: () => import('./routes/admin/finance/payment-detail').then(convert),
        },
        {
          path: paths.adminPortal.financeRevenue.path,
          lazy: () => import('./routes/admin/finance/revenue').then(convert),
        },
        {
          path: paths.adminPortal.financeFeePolicy.path,
          lazy: () => import('./routes/admin/finance/fee-policy').then(convert),
        },
        {
          path: paths.adminPortal.financeTransactions.path,
          lazy: () => import('./routes/admin/finance/transactions').then(convert),
        },
        {
          path: paths.adminPortal.financeAbnormal.path,
          lazy: () => import('./routes/admin/finance/abnormal').then(convert),
        },
        {
          path: paths.adminPortal.financeRefunds.path,
          lazy: () => import('./routes/admin/finance/refunds').then(convert),
        },
      ],
    },
    {
      path: '*',
      lazy: () => import('./routes/not-found').then(convert),
    },
  ]);

export const AppRouter = () => {
  const router = useMemo(() => createAppRouter(), []);
  return <RouterProvider router={router} />;
};

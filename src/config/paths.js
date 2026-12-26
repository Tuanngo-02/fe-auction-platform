const withRedirect = (base, redirectTo) =>
  `${base}${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`;

export const paths = {
  home: {
    path: '/',
    getHref: () => '/',
  },
  auth: {
    login: {
      path: '/auth/login',
      getHref: (redirectTo) => withRedirect('/auth/login', redirectTo),
    },
    register: {
      path: '/auth/register',
      getHref: (redirectTo) => withRedirect('/auth/register', redirectTo),
    },
    verifyEmail: {
      path: '/auth/verify-email',
      getHref: (email, seller = false) => {
        const params = new URLSearchParams();
        if (email) params.set('email', email);
        if (seller) params.set('seller', '1');
        return `/auth/verify-email${params.size ? `?${params}` : ''}`;
      },
    },
    forgotPassword: {
      path: '/auth/forgot-password',
      getHref: () => '/auth/forgot-password',
    },
  },
  rules: {
    path: '/rules',
    getHref: (section) => `/rules${section ? `#${section}` : ''}`,
  },
  terms: {
    path: '/terms',
    getHref: (section) => `/terms${section ? `#${section}` : ''}`,
  },
  auctions: {
    path: '/auctions',
    getHref: () => '/auctions',
  },
  hotAuctions: {
    path: '/auctions/hot',
    getHref: (categoryId) => `/auctions/hot${categoryId ? `?categoryId=${categoryId}` : ''}`,
  },
  auction: {
    path: '/auctions/:auctionId',
    getHref: (id) => `/auctions/${id}`,
  },
  auctionLive: {
    path: '/auctions/:auctionId/live',
    getHref: (id) => `/auctions/${id}/live`,
  },
  seller: {
    path: '/sellers/:sellerId',
    getHref: (id) => `/sellers/${id}`,
  },
  app: {
    root: {
      path: '/app',
      getHref: () => '/app',
    },
    profile: {
      path: 'profile',
      getHref: (tab) => `/app/profile${tab ? `?tab=${encodeURIComponent(tab)}` : ''}`,
    },
    admin: {
      path: 'admin',
      getHref: () => '/app/admin',
    },
    sellerHome: {
      path: 'seller',
      getHref: () => '/app/seller',
    },
    bidding: {
      participated: {
        path: 'bidding/participated',
        getHref: () => '/app/bidding/participated',
      },
      history: {
        path: 'bidding/history',
        getHref: () => '/app/bidding/history',
      },
      results: {
        path: 'bidding/results',
        getHref: () => '/app/bidding/results',
      },
      watchlist: {
        path: 'bidding/watchlist',
        getHref: () => '/app/bidding/watchlist',
      },
    },
    notifications: {
      path: 'notifications',
      getHref: () => '/app/notifications',
    },
    refunds: {
      path: 'refunds',
      getHref: () => '/app/refunds',
    },
    orderReview: {
      path: 'orders/:orderId/review',
      getHref: (orderId) => `/app/orders/${orderId}/review`,
    },
    orderPay: {
      path: 'orders/:orderId/pay',
      getHref: (orderId) => `/app/orders/${orderId}/pay`,
    },
    orderPaymentResult: {
      path: 'orders/:orderId/payment-result',
      getHref: (orderId) => `/app/orders/${orderId}/payment-result`,
    },
    complaints: {
      path: 'complaints',
      getHref: () => '/app/complaints',
    },
    wallet: {
      path: 'wallet',
      getHref: () => '/app/wallet',
    },
    walletTopup: {
      path: 'wallet/topup',
      getHref: () => '/app/wallet/topup',
    },
    walletTopupResult: {
      path: 'wallet/topup/result',
      getHref: (ref) => `/app/wallet/topup/result${ref ? `?ref=${encodeURIComponent(ref)}` : ''}`,
    },
    walletSandbox: {
      path: 'wallet/sandbox/:referenceCode',
      getHref: (ref) => `/app/wallet/sandbox/${encodeURIComponent(ref)}`,
    },
    walletSepay: {
      path: 'wallet/sepay/:referenceCode',
      getHref: (ref) => `/app/wallet/sepay/${encodeURIComponent(ref)}`,
    },
    walletWithdraw: {
      path: 'wallet/withdraw',
      getHref: () => '/app/wallet/withdraw',
    },
    walletTransactions: {
      path: 'wallet/transactions',
      getHref: () => '/app/wallet/transactions',
    },
    deposits: {
      path: 'deposits',
      getHref: () => '/app/deposits',
    },
    orders: {
      path: 'orders',
      getHref: () => '/app/orders',
    },
    orderDetail: {
      path: 'orders/:orderId',
      getHref: (orderId) => `/app/orders/${orderId}`,
    },
    complaintNew: {
      path: 'complaints/new',
      getHref: ({ orderId, auctionId } = {}) => {
        const params = new URLSearchParams();
        if (orderId) params.set('orderId', String(orderId));
        if (auctionId) params.set('auctionId', String(auctionId));
        const query = params.toString();
        return `/app/complaints/new${query ? `?${query}` : ''}`;
      },
    },
    complaintDetail: {
      path: 'complaints/:complaintId',
      getHref: (complaintId) => `/app/complaints/${complaintId}`,
    },
  },
  sellerPortal: {
    root: {
      path: '/seller',
      getHref: () => '/seller',
    },
    products: {
      path: 'products',
      getHref: () => '/seller/products',
    },
    productNew: {
      path: 'products/new',
      getHref: () => '/seller/products/new',
    },
    productDetail: {
      path: 'products/:productId',
      getHref: (productId) => `/seller/products/${productId}`,
    },
    productEdit: {
      path: 'products/:productId/edit',
      getHref: (productId) => `/seller/products/${productId}/edit`,
    },
    auctions: {
      path: 'auctions',
      getHref: () => '/seller/auctions',
    },
    auctionNew: {
      path: 'auctions/new',
      getHref: (productId) =>
        `/seller/auctions/new${productId ? `?productId=${encodeURIComponent(productId)}` : ''}`,
      getRelistHref: (auctionId) =>
        `/seller/auctions/new?relistFrom=${encodeURIComponent(auctionId)}`,
    },
    auctionDetail: {
      path: 'auctions/:auctionId',
      getHref: (auctionId) => `/seller/auctions/${auctionId}`,
    },
    auctionEdit: {
      path: 'auctions/:auctionId/edit',
      getHref: (auctionId) => `/seller/auctions/${auctionId}/edit`,
    },
    auctionLive: {
      path: 'auctions/:auctionId/live',
      getHref: (auctionId) => `/seller/auctions/${auctionId}/live`,
    },
    auctionResult: {
      path: 'auctions/:auctionId/result',
      getHref: (auctionId) => `/seller/auctions/${auctionId}/result`,
    },
    orders: {
      path: 'orders',
      getHref: () => '/seller/orders',
    },
    order: {
      path: 'orders/:orderId',
      getHref: (orderId) => `/seller/orders/${orderId}`,
    },
    revenue: {
      path: 'revenue',
      getHref: () => '/seller/revenue',
    },
    wallet: {
      path: 'wallet',
      getHref: () => '/seller/wallet',
    },
    walletTopup: {
      path: 'wallet/topup',
      getHref: () => '/seller/wallet/topup',
    },
    walletTopupResult: {
      path: 'wallet/topup/result',
      getHref: (ref) =>
        `/seller/wallet/topup/result${ref ? `?ref=${encodeURIComponent(ref)}` : ''}`,
    },
    walletSandbox: {
      path: 'wallet/sandbox/:referenceCode',
      getHref: (ref) => `/seller/wallet/sandbox/${encodeURIComponent(ref)}`,
    },
    walletSepay: {
      path: 'wallet/sepay/:referenceCode',
      getHref: (ref) => `/seller/wallet/sepay/${encodeURIComponent(ref)}`,
    },
    walletWithdraw: {
      path: 'wallet/withdraw',
      getHref: () => '/seller/wallet/withdraw',
    },
    walletTransactions: {
      path: 'wallet/transactions',
      getHref: () => '/seller/wallet/transactions',
    },
    notifications: {
      path: 'notifications',
      getHref: () => '/seller/notifications',
    },
    complaints: {
      path: 'complaints',
      getHref: () => '/seller/complaints',
    },
    complaintNew: {
      path: 'complaints/new',
      getHref: ({ orderId, auctionId } = {}) => {
        const params = new URLSearchParams();
        if (orderId) params.set('orderId', String(orderId));
        if (auctionId) params.set('auctionId', String(auctionId));
        const query = params.toString();
        return `/seller/complaints/new${query ? `?${query}` : ''}`;
      },
    },
    complaintDetail: {
      path: 'complaints/:complaintId',
      getHref: (complaintId) => `/seller/complaints/${complaintId}`,
    },
  },
  adminPortal: {
    login: { path: '/admin/login', getHref: () => '/admin/login' },
    activate: {
      path: '/admin/activate',
      getHref: (token) => `/admin/activate${token ? `?token=${encodeURIComponent(token)}` : ''}`,
    },
    root: { path: '/admin', getHref: () => '/admin' },
    auctionProducts: {
      path: 'auction/products',
      getHref: (status) =>
        `/admin/auction/products${status ? `?status=${encodeURIComponent(status)}` : ''}`,
    },
    auctionProduct: {
      path: 'auction/products/:productId',
      getHref: (id) => `/admin/auction/products/${id}`,
    },
    auctionAuctions: {
      path: 'auction/auctions',
      getHref: (status) =>
        `/admin/auction/auctions${status ? `?status=${encodeURIComponent(status)}` : ''}`,
    },
    auctionAuction: {
      path: 'auction/auctions/:auctionId',
      getHref: (id) => `/admin/auction/auctions/${id}`,
    },
    auctionLive: {
      path: 'auction/auctions/:auctionId/live',
      getHref: (id) => `/admin/auction/auctions/${id}/live`,
    },
    auctionResult: {
      path: 'auction/auctions/:auctionId/result',
      getHref: (id) => `/admin/auction/auctions/${id}/result`,
    },
    fraudAlerts: { path: 'auction/fraud-alerts', getHref: () => '/admin/auction/fraud-alerts' },
    reports: { path: 'auction/reports', getHref: () => '/admin/auction/reports' },
    statistics: { path: 'auction/statistics', getHref: () => '/admin/auction/statistics' },
    categories: { path: 'auction/categories', getHref: () => '/admin/auction/categories' },
    moderationHistory: {
      path: 'auction/moderation-history',
      getHref: () => '/admin/auction/moderation-history',
    },
    cancellationRequests: {
      path: 'auction/cancellation-requests',
      getHref: () => '/admin/auction/cancellation-requests',
    },
    financeOverview: { path: 'finance', getHref: () => '/admin/finance' },
    financeTopups: { path: 'finance/topups', getHref: () => '/admin/finance/topups' },
    financeWithdrawals: {
      path: 'finance/withdrawals',
      getHref: () => '/admin/finance/withdrawals',
    },
    financeWithdrawal: {
      path: 'finance/withdrawals/:withdrawalId',
      getHref: (id) => `/admin/finance/withdrawals/${id}`,
    },
    financeDeposits: { path: 'finance/deposits', getHref: () => '/admin/finance/deposits' },
    financeDeposit: {
      path: 'finance/deposits/:depositId',
      getHref: (id) => `/admin/finance/deposits/${id}`,
    },
    financePayments: { path: 'finance/payments', getHref: () => '/admin/finance/payments' },
    financePayment: {
      path: 'finance/payments/:paymentId',
      getHref: (id) => `/admin/finance/payments/${id}`,
    },
    financeRevenue: { path: 'finance/revenue', getHref: () => '/admin/finance/revenue' },
    financeFeePolicy: { path: 'finance/fee-policy', getHref: () => '/admin/finance/fee-policy' },
    financeTransactions: {
      path: 'finance/transactions',
      getHref: () => '/admin/finance/transactions',
    },
    financeAbnormal: { path: 'finance/abnormal', getHref: () => '/admin/finance/abnormal' },
    financeRefunds: { path: 'finance/refunds', getHref: () => '/admin/finance/refunds' },
    supportComplaints: {
      path: 'support/complaints',
      getHref: (status) =>
        `/admin/support/complaints${status ? `?status=${encodeURIComponent(status)}` : ''}`,
    },
    supportComplaint: {
      path: 'support/complaints/:complaintId',
      getHref: (id) => `/admin/support/complaints/${id}`,
    },
    notifications: { path: 'notifications', getHref: () => '/admin/notifications' },
    accounts: { path: 'accounts', getHref: () => '/admin/accounts' },
    sellerVerifications: {
      path: 'accounts/seller-verifications',
      getHref: () => '/admin/accounts/seller-verifications',
    },
  },
};

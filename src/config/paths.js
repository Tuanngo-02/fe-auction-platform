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
      getHref: (email) => `/auth/verify-email${email ? `?email=${encodeURIComponent(email)}` : ''}`,
    },
    forgotPassword: {
      path: '/auth/forgot-password',
      getHref: () => '/auth/forgot-password',
    },
  },
  auctions: {
    path: '/auctions',
    getHref: () => '/auctions',
  },
  auction: {
    path: '/auctions/:auctionId',
    getHref: (id) => `/auctions/${id}`,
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
    complaints: {
      path: 'complaints',
      getHref: () => '/app/complaints',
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
    notifications: {
      path: 'notifications',
      getHref: () => '/seller/notifications',
    },
  },
};

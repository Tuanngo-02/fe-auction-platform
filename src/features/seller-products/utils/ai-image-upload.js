export const parseAiUploadError = (error, fallbackGetErrorMessage) => {
  const data = error?.response?.data;
  const rawTitle = typeof data?.title === 'string' ? data.title : '';
  const rawDetail = typeof data?.detail === 'string' ? data.detail : '';
  const messageCode = typeof data?.message === 'string' ? data.message : '';
  const combined = `${rawTitle} ${rawDetail} ${error?.message || ''}`;

  const probMatch = combined.match(/xác suất\s+(\d+)\s*%/i);
  const aiPercent = probMatch ? Number(probMatch[1]) : null;

  if (messageCode === 'error.aigeneratedimage' || aiPercent !== null) {
    return {
      isAiRejected: true,
      aiPercent,
      message: rawTitle || 'Ảnh có dấu hiệu do AI tạo',
    };
  }

  if (messageCode === 'error.aicheckunavailable') {
    return {
      isAiRejected: false,
      aiPercent: null,
      message: 'Không thể kết nối dịch vụ kiểm tra AI lúc này, vui lòng thử lại sau.',
    };
  }

  return {
    isAiRejected: false,
    aiPercent: null,
    message: fallbackGetErrorMessage ? fallbackGetErrorMessage(error) : 'Không thể tải ảnh lên',
  };
};

export const formatAiProbabilityPercent = (aiProbability) => {
  if (
    aiProbability === null ||
    aiProbability === undefined ||
    Number.isNaN(Number(aiProbability))
  ) {
    return null;
  }
  return Math.round(Number(aiProbability) * 100);
};

export const safeCreatePreviewUrl = (file) => {
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && file) {
    try {
      return URL.createObjectURL(file);
    } catch {
      return null;
    }
  }
  return null;
};

export const safeRevokePreviewUrl = (url) => {
  if (
    typeof URL !== 'undefined' &&
    typeof URL.revokeObjectURL === 'function' &&
    typeof url === 'string' &&
    url.startsWith('blob:')
  ) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore revoke errors
    }
  }
};

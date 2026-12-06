import { useMutation } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const uploadProductImage = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('purpose', 'PRODUCT_IMAGE');

  const res = await api.post('/files', formData, { skipErrorNotification: true });
  return unwrapResponse(res);
};

export const useUploadProductImage = ({ mutationConfig } = {}) => {
  return useMutation({
    mutationFn: uploadProductImage,
    ...mutationConfig,
  });
};

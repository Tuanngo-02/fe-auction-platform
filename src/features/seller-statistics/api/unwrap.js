export const unwrapResponse = (res) => {
  if (res && typeof res === 'object' && 'data' in res) {
    return res.data;
  }
  return res;
};

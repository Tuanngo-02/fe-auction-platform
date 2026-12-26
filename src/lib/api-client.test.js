import { describe, expect, it } from 'vitest';

import { getErrorMessage } from './api-client';

const uploadError = (key) => ({
  response: {
    status: 400,
    data: {
      title: 'Bad Request',
      detail: `400 BAD_REQUEST, ProblemDetailWithCause[properties='{message=error.${key}, params=file}']`,
      message: `error.${key}`,
    },
  },
});

describe('getErrorMessage', () => {
  it.each([
    'fileempty',
    'filetoolarge',
    'invalidfiletype',
    'invalidcontenttype',
    'invalidfilecontent',
    'filetypecontentmismatch',
    'contenttypemismatch',
    'productimagerequired',
    'invalidimagecontent',
  ])('hiển thị tiếng Việt cho lỗi tải tệp %s', (key) => {
    const message = getErrorMessage(uploadError(key));
    expect(message).not.toMatch(/ProblemDetail|Bad Request|error\./);
  });
});

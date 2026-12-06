const test = require('node:test');
const assert = require('node:assert/strict');
const {chatHeaders} = require('../src/chatAuth');

test('재연결 시 토큰을 다시 읽고 사용자 ID를 보내지 않는다', async () => {
  let token = 'first';
  const storage = {getItem: async key => key === 'userToken' ? token : null};
  assert.deepEqual(await chatHeaders(storage), {Authorization: 'Bearer first'});
  token = 'second';
  assert.deepEqual(await chatHeaders(storage, 'meeting_4'), {
    Authorization: 'Bearer second', roomId: 'meeting_4'
  });
});

test('로그아웃 상태에서는 연결 헤더를 만들지 않는다', async () => {
  await assert.rejects(chatHeaders({getItem: async () => null}));
});

const test = require('node:test');
const assert = require('node:assert/strict');
const {createRecovery, mergeMessages} = require('../src/chatRecovery');

test('연결 중 누락된 여러 페이지를 복구하고 실시간 수신분은 한 번만 표시', async () => {
  const row = id => ({messageKey: String(id), timestamp: id});
  let current = [row(1)];
  let offline = false;
  const recovery = createRecovery(async cursor => {
    if (!offline) return {chatting: [row(1)]};
    return cursor ? {chatting: [row(2), row(1)]} :
      {chatting: [row(4), row(3)], nextTimestamp: 'older'};
  }, rows => { current = mergeMessages(current, rows); });
  await recovery.sync();
  offline = true;
  current.unshift(row(4));
  await recovery.sync();
  await recovery.sync();
  assert.deepEqual(current.map(row => row.timestamp), [4,3,2,1]);
});

test('조회 실패 후 체크포인트 유지 및 화면 종료 후 응답 무시', async () => {
  let fail = true;
  let applied = 0;
  const recovery = createRecovery(async () => {
    if (fail) throw new Error('연결 끊김');
    return {chatting: []};
  }, () => applied++);
  await assert.rejects(recovery.sync());
  fail = false;
  await recovery.sync();
  const pending = recovery.sync();
  recovery.close();
  await pending;
  assert.equal(applied, 1);
});

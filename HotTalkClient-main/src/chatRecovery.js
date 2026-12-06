// 서버가 저장한 키로 비교한다. 휴대폰 시각과 DB 저장 시각은 다를 수 있다.
function mergeMessages(current, incoming) {
  const rows = current.filter(row => row.senderId !== '날짜');
  const keys = new Set(rows.map(row => row.messageKey).filter(Boolean));
  for (const row of incoming) {
    if (row.senderId === '날짜' || (row.messageKey && keys.has(row.messageKey))) continue;
    rows.push({...row});
    if (row.messageKey) keys.add(row.messageKey);
  }
  return rows.sort((a, b) => b.timestamp - a.timestamp).map(row => ({...row}));
}

function createRecovery(readPage, apply) {
  let checkpoint;
  let running = false;
  let closed = false;

  async function sync() {
    if (running || closed) return;
    running = true;
    try {
      let cursor = null;
      const seen = new Set();
      const rows = [];
      do {
        const page = await readPage(cursor);
        if (closed) return;
        const messages = page.chatting || [];
        rows.push(...messages);
        // 첫 조회는 최신 페이지를 기준으로 잡고, 이후에는 직전 확인 지점까지 거슬러 간다.
        if (checkpoint === undefined || messages.some(row => row.messageKey === checkpoint)) break;
        cursor = page.nextTimestamp || messages[0]?.nextTimestamp;
        if (cursor && seen.has(cursor)) throw new Error('채팅 조회 위치가 반복됨');
        seen.add(cursor);
      } while (cursor);
      apply(rows);
      checkpoint = rows[0]?.messageKey || checkpoint || null;
    } finally {
      running = false;
    }
  }
  return {sync, close() { closed = true; }};
}

module.exports = {mergeMessages, createRecovery};

// 재연결할 때 이전 토큰을 다시 보내지 않도록 연결 직전에 읽는다.
async function chatHeaders(storage, roomId) {
  const token = await storage.getItem('userToken');
  if (!token || !token.trim()) throw new Error('다시 로그인해 주세요.');
  const headers = {Authorization: 'Bearer ' + token};
  if (roomId) headers.roomId = roomId;
  return headers;
}

module.exports = {chatHeaders};

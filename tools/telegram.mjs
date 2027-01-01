// 채움지도 전용 텔레그램 봇으로 글 하나를 보낸다(깃허브 정기 작업용). 글은 환경변수 TEXT, 봇 설정은 깃허브 비밀값 CHAEUMJIDO_TELEGRAM_*
// 오류 글에 토큰이 든 주소가 섞일 수 있어 내용은 찍지 않는다
const { CHAEUMJIDO_TELEGRAM_BOT_TOKEN: token, CHAEUMJIDO_TELEGRAM_CHAT_ID: chat, TEXT: text } = process.env;
if (!token || !chat || !text?.trim()) { console.error('봇 설정이나 보낼 글이 없음'); process.exit(1); }
for (let k = 0; k < 3; k++) {
  if (k) await new Promise((r) => setTimeout(r, 5000 * k));
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST', signal: AbortSignal.timeout(20000), headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: text.trim().slice(0, 3900), link_preview_options: { is_disabled: true } }),
    });
    if (r.ok) { console.log('보냄'); process.exit(0); }
    console.error(`보내지 못함: HTTP ${r.status}`);
  } catch { console.error('보내지 못함: 연결 오류'); }
}
process.exit(1);

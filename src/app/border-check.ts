// 접경지역 목록을 확인한 상태. tools/border-check.mjs 가 달마다 통째로 다시 쓴다(.github/workflows/heritage.yml)
// checked = 현행 시행령의 목록과 우리 목록이 같다고 마지막으로 확인한 달(화면의 '기준') · ran = 확인을 마친 달 · law = 그때의 대통령령 번호
export const BORDER_CHECK: { checked: string; ran: string; law: number } = {
  checked: '2027-01',
  ran: '2027-01',
  law: 35372,
};

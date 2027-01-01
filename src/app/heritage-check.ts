// 세계유산 목록을 확인한 상태. tools/heritage-check.mjs 가 달마다 통째로 다시 쓴다(.github/workflows/heritage.yml)
// checked = 유네스코 목록과 우리 목록이 같다고 마지막으로 확인한 달(화면의 '기준') · ran = 확인을 마친 달
// missing = 목록에서 안 보여 다시 확인할 번호 · removed = 두 번 확인해 문제에서 뺀 번호
export const HERITAGE_CHECK: { checked: string; ran: string; missing: number[]; removed: number[] } = {
  checked: '2027-01',
  ran: '2027-01',
  missing: [],
  removed: [],
};

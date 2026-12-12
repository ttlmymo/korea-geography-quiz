// 예시 데이터: 로컬에서 PLAY_SOURCE=demo 로 띄울 때 구글 대신 쓴다. 날짜는 오늘을 기준으로 만든다.
import { addDays, todayStr } from '../public/js/progress.js';

export function makeDemoWorkspace(today = todayStr()) {
  const pkg = 'com.example.demoapp';
  const pkg2 = 'com.example.memo';
  const d = (n) => addDays(today, n);

  const names = ['김하늘', '이도윤', '박서연', '최민준', '정지우', '강예린', '조하준', '윤수아', '장은우', '임채원', '한지호', '오다인', '서유나'];
  const testers = names.map((name, i) => ({
    id: `t${i}`,
    name,
    email: `tester${i + 1}@example.com`,
    optedInDate: i < 10 ? d(-9) : i < 12 ? d(-8) : d(-3),
    leftDate: i === 4 ? d(-2) : '',
    note: '',
  }));

  const crash = [];
  const anr = [];
  for (let i = 27; i >= 0; i--) {
    const day = d(-i - 2);
    const wobble = Math.sin(i / 3) * 0.002;
    crash.push({ date: day, crashRate: 0.009 + wobble + (i < 6 ? -0.004 : 0), userPerceivedCrashRate: 0.006 + wobble * 0.7 + (i < 6 ? -0.003 : 0), distinctUsers: 14 + (i % 4) });
    anr.push({ date: day, anrRate: 0.004 + Math.cos(i / 4) * 0.0015, userPerceivedAnrRate: 0.0025 + Math.cos(i / 4) * 0.001, distinctUsers: 14 + (i % 4) });
  }

  return {
    apps: [
      { packageName: pkg, displayName: '예시 앱 · 지리 퀴즈' },
      { packageName: pkg2, displayName: '예시 앱 · 메모장' },
    ],
    manual: {
      [pkg]: {
        rule: { required: 12, days: 14 },
        testers,
        notes: [
          { id: 'n1', date: d(-5), text: '박서연: 지도 확대할 때 이름표가 겹쳐 보인다고 함 (1.0.2에서 고침)' },
          { id: 'n2', date: d(-1), text: '한지호: 다크 모드에서 글자가 잘 안 보임' },
        ],
      },
      [pkg2]: { rule: { required: 12, days: 14 }, testers: testers.slice(0, 5).map((t) => ({ ...t, optedInDate: d(-2), leftDate: '' })), notes: [] },
    },
    cache: {
      [pkg]: {
        fetchedAt: new Date().toISOString(),
        tracks: {
          data: [
            { track: 'production', releases: [] },
            {
              track: 'alpha',
              googleGroups: ['demoapp-testers@googlegroups.com'],
              releases: [
                { name: '1.0.3 (5)', versionCodes: ['5'], status: 'completed', releaseNotes: [{ language: 'ko-KR', text: '다크 모드 글자 색을 고쳤어요.' }] },
                { name: '1.0.4 (6)', versionCodes: ['6'], status: 'draft', releaseNotes: [{ language: 'ko-KR', text: '힌트 기능을 넣었어요.' }] },
              ],
            },
            {
              track: 'internal',
              googleGroups: [],
              releases: [{ name: '1.0.4 (6)', versionCodes: ['6'], status: 'completed', releaseNotes: [] }],
            },
          ],
        },
        reviews: {
          data: [
            { id: 'r1', author: '테스터', text: '문제가 잘 나와서 공부하기 좋아요. 힌트가 있으면 좋겠어요.', stars: 4, modified: new Date(Date.now() - 2 * 86400000).toISOString(), version: '1.0.3', device: 'Galaxy S24', android: '34', reply: '' },
          ],
        },
        vitals: {
          data: {
            crash,
            anr,
            issues: [
              { type: 'CRASH', cause: 'java.lang.NullPointerException', location: 'MapView.onLayout', reports: 7, users: 3, lastVersion: '5', uri: '' },
              { type: 'ANR', cause: 'Input dispatching timed out', location: 'MainActivity', reports: 2, users: 2, lastVersion: '4', uri: '' },
            ],
            warnings: [],
          },
        },
      },
      [pkg2]: {
        fetchedAt: new Date().toISOString(),
        tracks: { data: [{ track: 'alpha', googleGroups: [], releases: [{ name: '0.9.0 (1)', versionCodes: ['1'], status: 'completed', releaseNotes: [] }] }] },
        reviews: { data: [] },
        vitals: { data: { crash: [], anr: [], issues: [], warnings: [] } },
      },
    },
  };
}

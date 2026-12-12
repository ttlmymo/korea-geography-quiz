#!/bin/sh
# 사용자가 메시지를 보낼 때마다 실행된다.
# 답을 쓰기 직전에 "한국어로만 쓴다"는 규칙을 다시 넣어 준다.
cat <<'JSON'
{"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","additionalContext":"[철칙] 이번 답변과 그 안의 모든 출력은 한국어로만 쓴다. 안내 글, 명령 설명(Bash description), 진행 보고, 커밋 메시지, 코드 주석, 화면 문구, 생각(thinking)까지 전부 해당한다. 영어 문장은 한 줄도 쓰지 않는다. 고유명사(Play Console, Cloudflare 등)와 코드·명령어 자체만 예외다."}}
JSON

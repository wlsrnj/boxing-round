// 그날의 훈련 계획. 이 파일만 바꾸면 페이지의 하루 구성이 바뀐다. 누구나 볼 수 있는 파일이다.
// 이름, 운동 결과, 몸 상태, 건강 이야기는 쓰지 않는다. 날짜, 동작, 기술 지시만 쓴다.
// 한 라운드는 3분이고 1분에 동작 하나, 첫 번째가 기본 동작이다. 기본 동작을 두 번 넣어 반복을 늘려도 된다.
// 줄넘기: both 양발 / swap 번갈아 / twice 한 발에 두 번 / ahead 앞뒤로 / side 옆으로 / knees 무릎 높이
// 전진 원투: onetwo_right 오른쪽으로 빠지기 / double_jab 잽 하나 더 / onetwo_slip 오른쪽 슬립
// 앞손 훅: jab_hook 잽 다음 훅 / hook_weave 원투훅 뒤 위빙 / hook_angle 훅 뒤 옆으로 옮겨 투
// 피하고 치기: slip_cross_right 슬립하고 투 / slip_cross_hook 슬립, 투, 훅 / parry_jab 패리하고 잽, 투
// 몸통과 머리: body_hook 오른 바디 뒤 머리 훅 / body_block 잽 다음 오른 바디 / cross_body 원투 뒤 왼 바디
// 가까운 거리: upper_hook 오른 턱 어퍼, 훅 / duck_hook 위빙하고 훅 / upper_cross 앞손 턱 어퍼, 투
// 제자리 거리 싸움: sway_jab 제자리 잽, 스웨이, 다시 잽 / sway_step 스웨이 뒤 들어가며 원투 / sway_cross 스웨이 뒤 제자리 투
// 바디잽(왼손으로 몸통을 곧게): bodyjab_cross 전진 바디잽, 투 / jab_bodyjab 제자리 잽 다음 바디잽
// 턱 어퍼 두 동작과 스웨이 세 동작은 섀도우에만 넣는다. 백에 넣는 동작은 그날 섀도우에도 있어야 한다.
// 규칙은 planner.js가 검사한다. 어긋난 계획은 페이지에 나오지 않고 기본 구성이 대신 나온다. 확인: node check.js
const PLAN={
 "date":"2026-12-23",
 "focus":["전진 원투를 치고 오른쪽으로 빠지기","오른 바디를 짧게 치고 앞손 훅으로 잇기"],
 "notes":["섀도우는 가볍게, 백은 보통 세기로. 왼 바디는 오늘 섀도우에서도 백에서도 치지 마.",
  "백 1라운드는 왼손을 가볍게 쳐 보고 손목이 곧은지 확인한 뒤 세기를 올려.",
  "백 4라운드에서 손이 얼굴로 늦게 돌아오거나 발 너비가 무너지거나 많이 지치면 5라운드는 빼.",
  "어디든 아프면 펀치를 모두 멈추고 정리로 넘어가."],
 "rope":[["both","swap","twice"],["ahead","side","knees"]],
 "shadow":[["onetwo_right","double_jab","onetwo_slip"],["jab_hook","hook_weave","hook_angle"],["slip_cross_right","slip_cross_hook","parry_jab"],["body_hook","body_hook","body_block"],["upper_hook","duck_hook","upper_cross"]],
 "bag":[["onetwo_right","double_jab","onetwo_slip"],["jab_hook","hook_weave","hook_angle"],["slip_cross_right","slip_cross_hook","parry_jab"],["body_hook","body_hook","body_block"],["onetwo_right","onetwo_right","double_jab"]]
};

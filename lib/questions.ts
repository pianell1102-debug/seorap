import { callName } from './korean';

// {n} 자리에 "하은이 / 민지" 같은 부르는 이름이 들어가요.
// 순서를 바꾸면 이미 저장된 쪽지의 질문이 달라지니, 새 질문은 항상 맨 뒤에 추가해 주세요.
const TEMPLATES = [
  '{n}의 올해 키워드를 정해준다면?',
  '올해 {n}가 제일 멋있어 보였던 순간은?',
  '올해 {n}랑 제일 웃겼던 일은?',
  '{n}에게 올해 고마웠던 것 하나',
  '{n}를 처음 봤을 때 첫인상은?',
  '{n}를 동물로 표현하면? 이유도!',
  '올해 {n}가 가장 달라진 점은?',
  '{n} 하면 떠오르는 노래는?',
  '{n}에게 올해의 상을 준다면?',
  '{n}의 숨은 매력 하나만 알려줘',
  '내년의 {n}에게 바라는 것',
  '{n}랑 내년에 꼭 같이 하고 싶은 것',
  '{n}에게 꼭 해주고 싶었는데 못 한 말',
  '{n}랑 함께한 올해의 장면 하나',
  '{n}가 올해 제일 행복해 보였던 때는?'
];

export const QUESTION_COUNT = TEMPLATES.length;

export function question(idx: number, ownerName: string): string {
  const t = TEMPLATES[idx] ?? TEMPLATES[0];
  const n = callName(ownerName);
  // "하은이가 / 민지가": {n}가 는 부르는 이름이 모음으로 끝나니 항상 "가"가 자연스러워요.
  return t.replaceAll('{n}', n);
}

export function questionList(ownerName: string): string[] {
  return TEMPLATES.map((_, i) => question(i, ownerName));
}

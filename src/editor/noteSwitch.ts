// 편집기 하나로 여러 노트를 연다. 노트별 EditorState 를 Map 에 두고 view.updateState 로 바꿔 끼워
// 실행 취소 기록을 노트별로 나눈다 (setContent 는 기록에 쌓이므로 쓰지 않는다. .omc/plans/phase-4.md "API 확인").
import type { Editor } from '@tiptap/core';
import type { Node as PMNode } from '@tiptap/pm/model';
import { EditorState, TextSelection } from '@tiptap/pm/state';
import type { JSONNode } from './serialize/toLatex';
import { whileReplacingDoc } from './nodes/mathNodeView';
import { showNotice } from './status';

let editor: Editor | null = null;
/** 지금 편집기에 열린 노트 */
let currentId: string | null = null;
/** 열었던 노트의 state (실행 취소 기록 포함). 앱을 닫으면 사라진다 */
const states = new Map<string, EditorState>();
const scrollTops = new Map<string, number>();

export function attachEditor(ed: Editor): void {
  editor = ed;
  currentId = null;
  states.clear();
  scrollTops.clear();
}

export function detachEditor(): void {
  editor = null;
  currentId = null;
  states.clear();
  scrollTops.clear();
}

export const getEditor = (): Editor | null => (editor && !editor.isDestroyed ? editor : null);

/** 노트의 지금 문서 JSON: 편집기에 열려 있으면 편집기에서, 전에 열었던 노트면 보관한 state 에서. 없으면 null */
export function liveDoc(id: string): JSONNode | null {
  const ed = getEditor();
  if (!ed) return null;
  if (id === currentId) return ed.getJSON() as JSONNode;
  const st = states.get(id);
  return st ? (st.doc.toJSON() as JSONNode) : null;
}

/** 닫거나 지운 노트의 state 를 버린다 (다시 열면 저장된 문서로 새 기록) */
export function forgetNote(id: string): void {
  states.delete(id);
  scrollTops.delete(id);
}

/**
 * 노트 내용이 밖에서 바뀌었다 (백업 가져오기): 보관한 state 를 버리고, 지금 편집기에 열린 노트면 json 으로 새로 연다
 * (실행 취소 기록이 빈 채로). 편집 중인 수식 정리는 부르기 전에 호출한 쪽이 한다. 반환값은 showNote 와 같다.
 */
export function replaceNote(id: string, json: JSONNode): boolean {
  forgetNote(id);
  if (id !== currentId) return true;
  currentId = null; // 지금 state 를 보관하지 않고 새로 만든다
  return showNote(id, json);
}

/** 문서 맨 앞의 문장 위치. 문서 맨 앞이 수식이어도 노드 선택이 되지 않게 첫 문단 안에 둔다 */
function startSelection(doc: PMNode): TextSelection {
  let pos = 1;
  for (let i = 0, off = 0; i < doc.childCount; off += doc.child(i).nodeSize, i++) {
    if (doc.child(i).isTextblock) {
      pos = off + 1;
      break;
    }
  }
  return TextSelection.create(doc, pos);
}

/** JSON → 문서. 스키마에 맞지 않으면 빈 문서로 열고 readable=false */
function docFromJSON(ed: Editor, json: JSONNode): { doc: PMNode; readable: boolean } {
  const { schema } = ed;
  let doc: PMNode;
  let readable = true;
  try {
    doc = schema.nodeFromJSON(json);
    doc.check();
    // 스키마는 속성 값의 타입을 보지 않는다. 수식 latex 가 문자열이 아니면 읽지 못한 노트로 친다
    doc.descendants((n) => {
      if ((n.type.name === 'mathInline' || n.type.name === 'mathBlock') && typeof n.attrs.latex !== 'string') {
        throw new TypeError('math latex is not a string');
      }
      return !n.isAtom;
    });
  } catch {
    showNotice('노트를 읽지 못해 빈 노트로 열었습니다 (원본은 보관)', 4000);
    doc = schema.nodeFromJSON({ type: 'doc', content: [{ type: 'paragraph' }] });
    readable = false;
  }
  // 문장 위치가 하나도 없으면(블록 수식만 있는 문서) 끝에 빈 문단을 둔다
  let hasText = false;
  doc.forEach((n) => {
    if (n.isTextblock) hasText = true;
  });
  return { doc: hasText ? doc : doc.copy(doc.content.addToEnd(schema.nodes.paragraph.create())), readable };
}

/**
 * 노트 id 의 문서를 편집기에 연다. 전에 열었던 노트면 그 state(선택·실행 취소 기록)를 그대로 쓰고,
 * 처음이면 json 으로 새 state 를 만든다(기록이 빈 채로 시작). 지금 노트의 state 는 보관한다.
 * 편집 중인 수식 정리와 자동 저장은 부르기 전에 호출한 쪽이 한다.
 * json 을 스키마로 읽지 못해 빈 문서로 열었으면 false (호출한 쪽이 원본을 덮어쓰기 전에 백업한다).
 *
 * 알려진 것 (고치지 않음):
 * - 새 state 의 plugins 배열은 같은 플러그인이어도 다른 배열이라 PM 이 플러그인 view 를 지우고 다시 만든다.
 *   지금 플러그인 view 는 노트별 상태를 들고 있지 않아 문제없다.
 * - 빈 수식에 포커스를 둔 채 그 탭을 닫으면 전환 전 정리(leaveFocusedMath)가 빈 수식을 지우고 나간다.
 *   그 삭제는 닫힌 노트의 버려지는 state 에만 남는다.
 */
export function showNote(id: string, json: JSONNode): boolean {
  const ed = getEditor();
  if (!ed) return true;
  let readable = true;
  const { view } = ed;
  const host = view.dom.parentElement;
  if (currentId !== null) {
    states.set(currentId, view.state);
    if (host) scrollTops.set(currentId, host.scrollTop);
  }
  let state = states.get(id);
  if (!state) {
    const read = docFromJSON(ed, json);
    readable = read.readable;
    const { doc } = read;
    state = EditorState.create({ schema: ed.schema, doc, plugins: view.state.plugins, selection: startSelection(doc) });
  }
  // 앞 노트의 수식 NodeView 가 이 노트의 다른 노드로 재사용되지 않게 한다
  const next = state;
  whileReplacingDoc(() => view.updateState(next));
  currentId = id;
  if (host) host.scrollTop = scrollTops.get(id) ?? 0;
  view.focus();
  return readable;
}

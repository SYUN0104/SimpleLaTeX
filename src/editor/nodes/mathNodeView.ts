import type { Node as PMNode } from '@tiptap/pm/model';
import { closeHistory, redo, undo } from '@tiptap/pm/history';
import { NodeSelection, TextSelection, type Transaction } from '@tiptap/pm/state';
import type { EditorView, NodeView } from '@tiptap/pm/view';
import { MathfieldElement } from 'mathlive';
import { configureMathfield, focusMathfield, type MathDisplay } from '../mathlive/setup';
import { attachImeGuard } from '../mathlive/imeGuard';
import { attachStyledPlaceholderFix } from '../mathlive/styledPlaceholder';
import { attachAccentAutoExit } from '../mathlive/accentExit';
import { attachShortcutBackspace } from '../mathlive/shortcutBackspace';
import {
  addAlignedRow,
  atAlignedEdge,
  clampCaret,
  moveToAdjacentRow,
  removeEmptyRow,
  tidyField,
} from '../mathlive/align';
import { tidyAligned } from '../serialize/aligned';
import { setMode, showNotice } from '../status';
import { shortcutLetter } from '../keys';

const HANGUL_NOTICE = '영문으로 전환하세요';

const viewsByDom = new WeakMap<Node, MathNodeView>();
/** math-field 요소 → NodeView (포커스된 수식을 찾는 용도) */
const viewsByField = new WeakMap<Element, MathNodeView>();
const EMPTY_STYLE_GROUP = /\\(?:mathbf|bm|boldsymbol|mathrm)\{\s*\}/g;
const isMath = (node: PMNode | null | undefined): boolean =>
  node?.type.name === 'mathInline' || node?.type.name === 'mathBlock';

let insertSeq = 0;
let rowEditSeq = 0;
/**
 * 빈 수식을 넣는 트랜잭션에 실행 취소 묶음 표시를 단다. 그 수식의 첫 반영(또는 빈 채로 삭제)에 같은 값을 달면
 * prosemirror-history 가 시간 간격과 상관없이 한 단위로 묶는다 (composition 메타가 같으면 묶는 규칙).
 * 그래서 실행 취소가 "빈 수식만 있는 상태"로 돌아가지 않는다.
 *
 * 전제: 넣기와 첫 반영 사이에 다른 실행 취소 기록 트랜잭션이 없어야 한다 (prosemirror-history 1.5 는
 * composition 이 같으면 무조건 직전 묶음에 합친다). 빈 수식에 포커스가 있는 동안 문서를 바꾸는 기능을 추가하면 다시 확인할 것.
 */
export function markMathInsert(tr: Transaction): string {
  const group = `math-insert-${++insertSeq}`;
  tr.setMeta('composition', group);
  return group;
}

/** 수식 노드를 지운다. 문서에 블록이 하나도 안 남게 되면 빈 문단으로 바꾼다. */
function deleteMath(tr: Transaction, pos: number, node: PMNode): void {
  if (node.isBlock && tr.doc.childCount === 1) {
    tr.replaceWith(pos, pos + node.nodeSize, tr.doc.type.schema.nodes.paragraph.create());
  } else {
    tr.delete(pos, pos + node.nodeSize);
  }
}

/**
 * 수식을 지운 자리(pos) 옆 문장 위치에 커서를 둔다. 수식 노드 선택(NodeSelection)은 만들지 않는다
 * (다음 Backspace 가 옆 수식을 통째로 지우므로). 블록 사이에 문단이 없으면 빈 문단을 만든다 (exit 와 같은 규칙).
 */
function caretAt(tr: Transaction, pos: number, side: 'before' | 'after'): void {
  const $pos = tr.doc.resolve(pos);
  let target: number | null = pos;
  if (!$pos.parent.inlineContent) {
    const before = $pos.nodeBefore?.isTextblock ? pos - 1 : null;
    const after = $pos.nodeAfter?.isTextblock ? pos + 1 : null;
    target = side === 'before' ? (before ?? after) : (after ?? before);
  }
  if (target === null) {
    tr.insert(pos, tr.doc.type.schema.nodes.paragraph.create());
    target = pos + 1;
  }
  tr.setSelection(TextSelection.create(tr.doc, target));
}

/** 선택이 수식 노드 선택이면 그 앞 문장 위치로 바꾼다 */
function avoidMathNodeSelection(tr: Transaction): void {
  const sel = tr.selection;
  if (sel instanceof NodeSelection && isMath(sel.node)) caretAt(tr, sel.from, 'before');
}

/**
 * 실행 취소·다시 실행 뒤 문서에 남은 빈 수식 중 편집 중이 아닌 것을 지운다 (실행 취소 기록에는 넣지 않는다).
 * appendTransaction 으로 붙이면 prosemirror-history 가 실행 취소 쪽 기록의 위치를 보정하지 않으므로 따로 보낸다.
 */
export function removeStrayEmptyMath(view: EditorView): void {
  const { state } = view;
  const active = document.activeElement;
  const stray: Array<[number, PMNode]> = [];
  state.doc.descendants((node, pos) => {
    if (!isMath(node)) return true;
    const editing = active !== null && (view.nodeDOM(pos)?.contains(active) ?? false);
    // 빈 칸만 남은 여러 줄(`\begin{aligned}&\end{aligned}`)도 빈 수식이다
    if (tidyAligned(node.attrs.latex).trim() === '' && !editing) stray.push([pos, node]);
    return false;
  });
  if (stray.length === 0) return;
  const tr = state.tr.setMeta('addToHistory', false);
  for (const [pos, node] of stray.reverse()) deleteMath(tr, pos, node);
  avoidMathNodeSelection(tr);
  view.dispatch(tr);
}

/** 문서 위치 pos 에 있는 수식 노드의 NodeView (없으면 null) */
export function mathViewAt(view: EditorView, pos: number): MathNodeView | null {
  const dom = view.nodeDOM(pos);
  return dom ? (viewsByDom.get(dom) ?? null) : null;
}

/**
 * 포커스된 수식이 있으면 필드 값을 문서에 바로 반영한다 (input 이벤트가 늦게 오므로 전체 복사 전에 부른다).
 * 필드가 비어 있으면 반영하지 않고(실행 취소 때문에 commit 은 빈 값을 문서에 쓰지 않는다) 그 노드의 문서 위치를 돌려준다.
 * 호출한 쪽이 그 노드를 빈 수식으로 쳐서 직렬화한다. 비어 있지 않거나 포커스된 수식이 없으면 null.
 */
export function commitFocusedMath(): number | null {
  return focusedView()?.commitOrEmptyPos() ?? null;
}

/** 포커스가 든 수식이 `\` 로 LaTeX 명령을 치는 중이면 친 글자를 확정한다 (창을 닫을 때) */
export function completeFocusedLatex(): void {
  focusedView()?.completeLatex();
}

/**
 * 편집기 밖(단축키 일람 검색 칸)으로 나갔던 수식에 다시 들어간다. 캐럿은 전에 있던 자리(여러 줄이면 칸 안).
 * 문서에서 지워진 수식이면 false.
 */
export function refocusMath(el: Element): boolean {
  const view = el.isConnected ? viewsByField.get(el) : undefined;
  if (!view) return false;
  view.focus();
  return true;
}

/** 포커스가 든 수식의 NodeView (없으면 undefined) */
function focusedView(): MathNodeView | undefined {
  const active = document.activeElement;
  return active ? viewsByField.get(active) : undefined;
}

/** 포커스가 든 수식의 문서 위치 (상태 표시줄 줄·열). 없으면 null */
export function focusedMathPos(): number | null {
  return focusedView()?.pos() ?? null;
}

/**
 * 포커스가 든 수식에서 그 뒤 문장으로 나간다 (Esc 와 같은 처리: 반영·정리, 빈 수식은 지움).
 * 노트 전환 전에 부른다. 수식에 포커스가 없으면 아무 일도 하지 않고 false.
 */
export function leaveFocusedMath(): boolean {
  const nv = focusedView();
  if (!nv) return false;
  nv.leaveForSwitch();
  return true;
}

/** 메뉴의 실행 취소·다시 실행: 수식 편집 중이면 수식 안 Ctrl+Z/Y 와 같은 경로. 수식에 포커스가 없으면 false */
export function focusedMathHistory(kind: 'undo' | 'redo'): boolean {
  const nv = focusedView();
  if (!nv) return false;
  nv.history(kind);
  return true;
}

/** 노트를 바꿔 끼우는 중이면 true (그동안은 NodeView 를 다른 노드로 update() 해 재사용하지 않는다) */
let replacingDoc = false;

/**
 * 문서를 다른 노트의 것으로 바꿔 끼우는 동안 fn 을 부른다. 그동안 앞 노트의 수식 NodeView 가 다른 노트의 다른 노드로
 * update() 되어 재사용되지 않고 새로 만들어진다 (insertGroup·rowEditGroup 같은 인스턴스 상태와 늦게 도는 빈 수식 삭제가
 * 다른 노트에 남지 않게). 내용이 똑같은 노드(node.eq)는 PM 이 update() 없이 그대로 쓴다.
 */
export function whileReplacingDoc(fn: () => void): void {
  replacingDoc = true;
  try {
    fn();
  } finally {
    replacingDoc = false;
  }
}

/** 인라인·블록 수식이 함께 쓰는 NodeView. <math-field> 를 품고 포커스·방향키·삭제를 처리한다. */
export class MathNodeView implements NodeView {
  readonly dom: HTMLElement;
  private readonly mf: MathfieldElement;
  private node: PMNode;
  private destroyed = false;
  /** 빈 채로 막 넣은 수식이면 markMathInsert 의 값. 첫 반영·빈 채 삭제를 넣기와 한 실행 취소 단위로 묶는다 */
  insertGroup: string | null = null;
  private readonly detachImeGuard: () => void;
  private readonly styleFix: { detach: () => void; reset: () => void };
  private readonly detachAccentExit: () => void;
  private readonly shortcutBackspace: { detach: () => void; reset: () => void };
  /**
   * 직전 반영이 줄 추가·삭제였으면 그 실행 취소 묶음 이름 (composition 메타). 다음 입력 반영은 새 단위로 시작하고,
   * 나갈 때 정리(tidy)한 반영은 이 묶음에 합친다 (Enter → Esc 뒤 Ctrl+Z 한 번에 Enter 전으로).
   */
  private rowEditGroup: string | null = null;
  /** 줄 편집을 반영한 직후의 문서 (나갈 때 정리를 같은 단위로 합쳐도 되는지 판단) */
  private rowEditDoc: PMNode | null = null;

  constructor(
    node: PMNode,
    private readonly view: EditorView,
    private readonly getPos: () => number | undefined,
    private readonly display: MathDisplay,
  ) {
    this.node = node;
    this.dom = document.createElement(display === 'block' ? 'div' : 'span');
    this.dom.className = display === 'block' ? 'math-block' : 'math-inline';
    this.dom.contentEditable = 'false';

    const mf = new MathfieldElement();
    this.mf = mf;
    mf.value = node.attrs.latex;
    void configureMathfield(mf, display);
    this.dom.appendChild(mf);
    viewsByDom.set(this.dom, this);
    viewsByField.set(mf, this);

    // DOM에서 떼었다 다시 붙으면 MathLive가 내부 필드를 새로 만든다 → 옵션과 값을 다시 넣는다
    mf.addEventListener('unmount', () => {
      mf.addEventListener('mount', () => this.remount(), { once: true });
    });
    // 스타일 보정이 문서 반영보다 먼저 돌아야 한다
    this.styleFix = attachStyledPlaceholderFix(mf);
    this.detachAccentExit = attachAccentAutoExit(mf);
    this.shortcutBackspace = attachShortcutBackspace(mf);
    mf.addEventListener('input', () => this.commit());
    mf.addEventListener('move-out', (e) => {
      const dir = e.detail.direction;
      e.preventDefault();
      this.exit(dir === 'forward' || dir === 'downward' ? 'after' : 'before');
    });
    // 캐럿이 여러 줄 배열 밖(맨 앞·맨 끝)에 닿으면 칸 안으로 (명령 처리 중간에 끼어들지 않게 그 처리 뒤에)
    mf.addEventListener('selection-change', () => {
      if (this.display === 'block') queueMicrotask(() => !this.destroyed && clampCaret(mf));
    });
    mf.addEventListener('focus', () => setMode('math'));
    mf.addEventListener('blur', () => this.onBlur());
    mf.addEventListener('keydown', (e) => this.onKeyDown(e), { capture: true });
    this.detachImeGuard = attachImeGuard(mf, () => showNotice(HANGUL_NOTICE));
  }

  /** 문서 쪽 값으로 필드를 바꾼다 (input 이벤트 없이). 스타일 보정의 기억과 단축어 입력 기록도 지운다. */
  private setFieldValue(latex: string): void {
    this.forgetFieldInput();
    this.mf.setValue(latex, { silenceNotifications: true });
    if (this.display === 'block') clampCaret(this.mf);
  }

  /** 필드 값을 프로그램으로 바꿀 때 스타일 보정의 기억과 단축어 입력 기록을 지운다 */
  private forgetFieldInput(): void {
    this.styleFix.reset();
    this.shortcutBackspace.reset();
  }

  /**
   * 줄 추가·삭제(align.ts 가 필드 값을 바꿈)를 실행 취소 한 단위로 반영한다.
   * 바꾸기 전 값을 먼저 반영해 두고 불러야 한다 (그 값까지 이 단위에 섞이지 않게).
   */
  private commitRowEdit(): void {
    this.forgetFieldInput();
    this.commit('row-edit');
  }

  /** 나갈 때 여러 줄을 정리한다 (다시 맞춤, 빈 줄 삭제, 한 줄이면 aligned 해제). 반영 안 된 입력을 먼저 반영한다 */
  private tidyRows(): void {
    if (this.display !== 'block') return;
    this.commit();
    if (tidyField(this.mf)) {
      this.forgetFieldInput();
      this.commit('tidy');
    }
    // 나갈 때 묶음을 끝낸다 (정리할 것이 없었어도 다음 편집이 옛 줄 편집 단위에 붙지 않게)
    this.rowEditGroup = null;
  }

  /** 수식 안으로 포커스를 옮기고 캐럿을 처음/끝에 둔다 (where 가 없으면 전에 있던 자리, 여러 줄이면 칸 안으로) */
  focus(where?: 'start' | 'end'): void {
    focusMathfield(this.mf, where);
    if (this.display === 'block') clampCaret(this.mf);
    setMode('math');
  }

  private remount(): void {
    if (this.destroyed) return;
    void configureMathfield(this.mf, this.display);
    if (this.mf.value !== this.node.attrs.latex) {
      this.setFieldValue(this.node.attrs.latex);
    }
  }

  /**
   * 빈칸 표시(\placeholder)만 있는 수식도 비었다고 본다 (`bf` 만 치고 나간 경우 등).
   * 빈칸을 빼면 글꼴 묶음이 `\bm{}` 처럼 남으므로(0.111.4 실측) 그것도 지운다. `\frac{}{}` 처럼 보이는 구조는 남긴다.
   */
  private isEmpty(): boolean {
    // `\` 로 LaTeX 명령을 치는 중(latex 모드)에는 그 글자가 아직 값에 없어 빈 값으로 보인다
    if (this.mf.mode === 'latex') return false;
    // 빈 칸만 남은 여러 줄(`\begin{aligned}&\end{aligned}`)도 비었다
    return tidyAligned(this.mf.getValue('latex-without-placeholders')).replace(EMPTY_STYLE_GROUP, '').trim() === '';
  }

  /** 문서 위치 (지워졌으면 null) */
  pos(): number | null {
    return this.destroyed ? null : (this.getPos() ?? null);
  }

  /** 필드가 비었으면 문서 위치를, 아니면 값을 반영하고 null 을 돌려준다 */
  commitOrEmptyPos(): number | null {
    if (this.destroyed) return null;
    if (this.isEmpty()) return this.getPos() ?? null;
    this.commit();
    return null;
  }

  /** 넣은 뒤 아직 한 번도 반영되지 않은 수식이면 트랜잭션을 넣기와 같은 실행 취소 단위로 묶는다 */
  private groupWithInsert(tr: Transaction): Transaction {
    if (this.insertGroup && this.node.attrs.latex === '') tr.setMeta('composition', this.insertGroup);
    return tr;
  }

  private onKeyDown(e: KeyboardEvent): void {
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const handled = () => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    // 실행 취소는 한글 조합 중에도 문서의 기록 하나만 쓴다. 단축키 글자는 shortcutLetter (한글 입력 상태 포함)
    const letter = mod ? shortcutLetter(e) : '';
    const undoKey = letter;
    if (mod && !e.altKey && (undoKey === 'z' || undoKey === 'y')) {
      handled(); // MathLive 자체 실행 취소 대신 문서의 실행 취소 기록 하나만 쓴다
      this.history(undoKey === 'y' || e.shiftKey ? 'redo' : 'undo');
      return;
    }
    if (e.isComposing) return;
    // `\` 로 LaTeX 명령을 치는 중에는 Esc·Enter·Backspace 를 MathLive에 맡긴다
    // (Enter/Esc 는 명령 확정, Backspace 는 친 글자 지우기. 값이 비어 보여 수식째 지워지던 문제)
    if (this.mf.mode === 'latex' && !mod) return;
    if (key === 'Escape' || (mod && !e.shiftKey && !e.altKey && letter === 'm')) {
      handled();
      this.exit('after');
    } else if (mod && e.shiftKey && letter === 'm') {
      handled(); // 수식 안에서는 아무 일도 하지 않는다
    } else if (key === 'Backspace' && !mod && !e.altKey && this.display === 'block' && this.removeRow()) {
      handled(); // 빈 줄 삭제 (3.3)
    } else if (key === 'Backspace' && !mod && tidyAligned(this.mf.getValue('latex-without-placeholders')).trim() === '') {
      // (latex 모드는 위에서 이미 MathLive에 넘겼다)
      // 정말 빈 필드만. `bf` 의 \mathbf{□} 처럼 빈 상자가 남아 있으면 MathLive가 상자부터 지운다
      // 빈 칸만 남은 여러 줄(`\begin{aligned}&\end{aligned}`)도 빈 필드로 본다
      handled();
      this.remove('before');
    } else if (key === 'Enter' && !mod && !e.altKey) {
      handled();
      if (this.display === 'inline') {
        this.exit('after');
      } else {
        // 줄 추가 (3.3). 빈 수식이면 아무 일도 하지 않는다
        this.commit();
        if (addAlignedRow(this.mf)) this.commitRowEdit();
      }
    } else if (key === 'Enter') {
      // Ctrl/Alt/Cmd+Enter: MathLive 기본은 addRowAfter 라 □ 가 든 줄이 생긴다(인라인은 \displaylines). 막는다
      handled();
    } else if (this.display === 'block' && !mod && !e.altKey && !e.shiftKey && this.onAlignedArrow(key)) {
      handled();
    }
  }

  /** 여러 줄 안의 방향키: 배열 끝에서 ←/→ 는 수식 밖으로, 칸 맨 앞의 ↑/↓ 는 옆 줄로. 처리했으면 true */
  private onAlignedArrow(key: string): boolean {
    if (key === 'ArrowRight' || key === 'ArrowLeft') {
      const forward = key === 'ArrowRight';
      if (!atAlignedEdge(this.mf, forward ? 'forward' : 'backward')) return false;
      this.exit(forward ? 'after' : 'before');
      return true;
    }
    if (key === 'ArrowUp' || key === 'ArrowDown') return moveToAdjacentRow(this.mf, key === 'ArrowUp' ? 'up' : 'down');
    return false;
  }

  /** 캐럿이 있는 빈 줄을 지운다 (줄이 둘 이상일 때). 지웠으면 true */
  private removeRow(): boolean {
    this.commit();
    if (!removeEmptyRow(this.mf)) return false;
    this.commitRowEdit();
    return true;
  }

  private onBlur(): void {
    setMode('text');
    // 창 전환으로 잃은 포커스(activeElement 는 그대로)면 돌아와 이어 칠 수 있게 정리하지 않는다
    if (document.activeElement !== this.mf) {
      this.completeLatex();
      this.tidyRows();
    }
    this.commit();
    // 다른 곳을 눌러 나간 빈 수식은 지운다. 포커스가 돌아왔거나(창 전환 포함) 이미 지워졌으면 그대로 둔다.
    setTimeout(() => {
      if (this.destroyed || document.activeElement === this.mf || !this.isEmpty()) return;
      this.remove(null);
    }, 0);
  }

  /**
   * MathLive 값 → 노드 latex 속성.
   * MathLive는 input 이벤트를 setTimeout 으로 늦게 보내므로(키 입력이 몰리면 더 늦어진다) 나가거나 포커스를 잃을 때도 부른다.
   * 빈 값(빈칸만 있는 값 포함)은 반영하지 않는다. 빈 수식은 나갈 때 지워지므로, 문서와 실행 취소 기록에
   * 마지막 내용이 남아 있어야 지운 것을 되돌렸을 때 빈 수식이 아니라 그 내용이 돌아온다.
   */
  commit(kind: 'input' | 'row-edit' | 'tidy' = 'input'): void {
    if (this.destroyed || this.isEmpty()) return;
    const pos = this.getPos();
    if (pos === undefined) return;
    const latex = this.mf.value;
    if (latex === this.node.attrs.latex) return;
    const tr = this.view.state.tr.setNodeMarkup(pos, undefined, { ...this.node.attrs, latex });
    if (kind === 'row-edit') {
      // 줄 추가·삭제는 앞뒤 입력과 다른 실행 취소 단위
      closeHistory(tr);
      this.rowEditGroup = `row-edit-${++rowEditSeq}`;
      tr.setMeta('composition', this.rowEditGroup);
    } else if (this.rowEditGroup) {
      // 줄 추가·삭제 바로 다음 반영: 나갈 때 정리는 그 단위에 합치고(시간 간격과 상관없이), 입력은 새 단위로.
      // 그 사이 문서가 다른 일로 바뀌었으면 합치지 않는다 (prosemirror-history 는 같은 composition 이면 직전 묶음에 무조건 합친다)
      if (kind === 'tidy' && this.view.state.doc === this.rowEditDoc) tr.setMeta('composition', this.rowEditGroup);
      else closeHistory(tr);
      this.rowEditGroup = null;
    }
    this.view.dispatch(this.groupWithInsert(tr));
    if (kind === 'row-edit') this.rowEditDoc = this.view.state.doc;
  }

  /**
   * 수식 안의 Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z → 문서의 실행 취소 기록. 반영 안 된 값을 먼저 반영한다.
   * 바뀐 값은 update() 가 필드에 넣는다. 노드가 남아 있으면 필드에 그대로 있고, 사라졌으면 문장으로 나간다.
   */
  history(kind: 'undo' | 'redo'): void {
    const pos = this.getPos();
    if (pos === undefined) return;
    if (kind === 'undo' && this.isEmpty() && this.node.attrs.latex !== '') {
      // 문서에 반영하지 않은 마지막 편집(내용을 다 지움)을 되돌린다
      this.setFieldValue(this.node.attrs.latex);
      this.mf.executeCommand('moveToMathfieldEnd');
      return;
    }
    this.commit();
    this.rowEditGroup = null;
    let mapped: { pos: number; deleted: boolean } | null = null;
    (kind === 'undo' ? undo : redo)(this.view.state, (tr) => {
      mapped = tr.mapping.mapResult(pos);
      this.view.dispatch(tr);
    });
    if (!this.destroyed) return;
    // 부모 문단이 바뀌어 노드가 다시 만들어졌으면 새 NodeView 로, 사라졌으면 문장으로 나간다
    const m = mapped as { pos: number; deleted: boolean } | null;
    const next = m && !m.deleted ? mathViewAt(this.view, m.pos) : null;
    if (next) {
      next.focus('end');
    } else {
      this.view.focus();
      setMode('text');
    }
  }

  /** 수식 밖(앞/뒤)으로 문장 커서를 옮긴다. 빈 수식이면 지운다. */
  exit(side: 'before' | 'after'): void {
    const pos = this.getPos();
    if (pos === undefined) return;
    // Ctrl+M·move-out 등 모든 나가기 경로에서 latex 모드 입력을 먼저 확정한다 (나중에 blur 에서 반영되면 다른 실행 취소 단위에 섞인다)
    this.completeLatex();
    this.tidyRows();
    if (this.isEmpty()) {
      this.remove(side);
      return;
    }
    this.commit(); // 노드 크기는 그대로라 pos 는 유효하다
    const { state } = this.view;
    const tr = state.tr;
    let target: number;
    if (this.display === 'inline') {
      target = side === 'after' ? pos + this.node.nodeSize : pos;
    } else if (side === 'after') {
      const after = pos + this.node.nodeSize;
      if (!state.doc.resolve(after).nodeAfter?.isTextblock) tr.insert(after, state.schema.nodes.paragraph.create());
      target = after + 1;
    } else if (state.doc.resolve(pos).nodeBefore?.isTextblock) {
      target = pos - 1;
    } else {
      tr.insert(pos, state.schema.nodes.paragraph.create());
      target = pos + 1;
    }
    tr.setSelection(TextSelection.create(tr.doc, target)).scrollIntoView();
    this.leaveTo(tr);
  }

  /**
   * `\` 로 LaTeX 명령을 치는 중(latex 모드)이면 친 글자를 그대로 확정한다 (MathLive `complete` 명령의 'accept':
   * 수식 안 Esc 와 같고 제안은 받지 않는다). 확정하지 않고 수식을 떠나면 값이 비어 보여 친 글자가 사라지고
   * latex 가 빈 수식 노드가 남는다. 나갈 때(exit: Esc 외 경로·노트 전환), 진짜로 포커스를 잃을 때, 창을 닫을 때 부른다.
   */
  completeLatex(): void {
    // (포커스를 잃는 중에 불러도 편집 영역이 수식 쪽으로 스크롤되지 않는 것을 e2e 로 확인했다)
    if (this.mf.mode === 'latex') this.mf.executeCommand(['complete', 'accept']);
  }

  /** 노트 전환·닫기 전에 나간다 (exit 가 latex 모드를 먼저 확정한다). 나간 뒤에도 노드 latex 가 비어 있으면 지운다 */
  leaveForSwitch(): void {
    this.exit('after');
    if (!this.destroyed && this.node.attrs.latex === '') this.remove(null);
  }

  /** 수식 노드를 지운다. side 가 있으면 그쪽 문장으로 커서를 옮기고 편집기에 포커스를 준다. */
  remove(side: 'before' | 'after' | null): void {
    const pos = this.getPos();
    if (pos === undefined || this.destroyed) return;
    const tr = this.groupWithInsert(this.view.state.tr);
    deleteMath(tr, pos, this.node);
    if (side === null) {
      // 다른 곳을 눌러 나간 경우: 선택은 그대로 따라가되 옆 수식의 노드 선택으로 바뀌지는 않게 한다
      avoidMathNodeSelection(tr);
      this.view.dispatch(tr);
      return;
    }
    caretAt(tr, pos, side);
    this.leaveTo(tr.scrollIntoView());
  }

  private leaveTo(tr: Transaction): void {
    this.view.dispatch(tr);
    this.view.focus();
    setMode('text');
  }

  update(node: PMNode): boolean {
    if (node.type !== this.node.type || replacingDoc) return false;
    const prev = this.node.attrs.latex;
    this.node = node;
    // 문서의 latex 가 바뀐 경우(실행 취소 등)에만 필드에 넣는다. 입력 중에는 값이 같으므로 건드리지 않고(캐럿 유지),
    // 필드를 비워 반영을 미룬 동안 다른 트랜잭션이 와도 옛 내용으로 되살리지 않는다.
    if (node.attrs.latex !== prev && this.mf.value !== node.attrs.latex) {
      this.setFieldValue(node.attrs.latex);
    }
    return true;
  }

  // 노드 선택은 표시만 한다. 여기서 포커스를 옮기면 편집기 포커스와 보이지 않게 다툰다.
  selectNode(): void {
    this.dom.classList.add('ProseMirror-selectednode');
  }

  deselectNode(): void {
    this.dom.classList.remove('ProseMirror-selectednode');
  }

  stopEvent(): boolean {
    return true;
  }

  ignoreMutation(): boolean {
    return true;
  }

  destroy(): void {
    this.destroyed = true;
    viewsByField.delete(this.mf);
    this.detachImeGuard();
    this.styleFix.detach();
    this.detachAccentExit();
    this.shortcutBackspace.detach();
    if (this.dom.contains(document.activeElement)) setMode('text');
  }
}

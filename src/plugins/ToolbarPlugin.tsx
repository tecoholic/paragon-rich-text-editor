import {useLexicalComposerContext} from '@lexical/react/LexicalComposerContext';
import {
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
} from '@lexical/rich-text';
import {
  $getSelectionStyleValueForProperty,
  $patchStyleText,
  $setBlocksType,
} from '@lexical/selection';
import {$findMatchingParent, mergeRegister} from '@lexical/utils';
import {
  Button,
  ButtonGroup,
  ButtonToolbar,
  Form,
  Icon,
} from '@openedx/paragon';
import {
  FormatAlignCenter,
  FormatAlignJustify,
  FormatAlignLeft,
  FormatAlignRight,
  FormatBold,
  FormatColorText,
  FormatItalic,
  FormatUnderlined,
  Redo,
  Undo,
} from '@openedx/paragon/icons';
import {
  $createParagraphNode,
  $getSelection,
  $isRangeSelection,
  $isRootOrShadowRoot,
  CAN_REDO_COMMAND,
  CAN_UNDO_COMMAND,
  COMMAND_PRIORITY_LOW,
  FORMAT_ELEMENT_COMMAND,
  FORMAT_TEXT_COMMAND,
  HISTORY_MERGE_TAG,
  type LexicalEditor,
  REDO_COMMAND,
  UNDO_COMMAND,
} from 'lexical';
import {useCallback, useEffect, useRef, useState} from 'react';

const BLOCK_TYPES = [
  {label: 'Normal', value: 'paragraph'},
  {label: 'Heading 1', value: 'h1'},
  {label: 'Heading 2', value: 'h2'},
  {label: 'Heading 3', value: 'h3'},
  {label: 'Quote', value: 'quote'},
];

function formatParagraph(editor: LexicalEditor) {
  editor.update(() => {
    const selection = $getSelection();
    $setBlocksType(selection, () => $createParagraphNode());
  });
}

function formatHeading(editor: LexicalEditor, headingTag: 'h1' | 'h2' | 'h3') {
  editor.update(() => {
    const selection = $getSelection();
    $setBlocksType(selection, () => $createHeadingNode(headingTag));
  });
}

function formatQuote(editor: LexicalEditor) {
  editor.update(() => {
    const selection = $getSelection();
    $setBlocksType(selection, () => $createQuoteNode());
  });
}

function applyBlockType(editor: LexicalEditor, type: string) {
  if (type === 'paragraph') {
    formatParagraph(editor);
  } else if (type === 'quote') {
    formatQuote(editor);
  } else {
    formatHeading(editor, type as 'h1' | 'h2' | 'h3');
  }
}

function setTextColor(editor: LexicalEditor, color: string) {
  editor.update(() => {
    const selection = $getSelection();
    if (selection != null) {
      $patchStyleText(selection, {color});
    }
  });
}

export function ToolbarPlugin() {
  const [editor] = useLexicalComposerContext();
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [blockType, setBlockType] = useState('paragraph');
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [fontColor, setFontColor] = useState('#000000');

  const $updateToolbar = useCallback(() => {
    const selection = $getSelection();
    if ($isRangeSelection(selection)) {
      const anchorNode = selection.anchor.getNode();
      let topLevelElement = $findMatchingParent(anchorNode, e => {
        const parent = e.getParent();
        return parent !== null && $isRootOrShadowRoot(parent);
      });
      if (topLevelElement === null) {
        topLevelElement = anchorNode.getTopLevelElementOrThrow();
      }

      if ($isHeadingNode(topLevelElement)) {
        setBlockType(topLevelElement.getTag());
      } else {
        setBlockType(topLevelElement.getType());
      }
      setIsBold(selection.hasFormat('bold'));
      setIsItalic(selection.hasFormat('italic'));
      setIsUnderline(selection.hasFormat('underline'));
      setFontColor(
        $getSelectionStyleValueForProperty(selection, 'color', '#000000'),
      );
    }
  }, []);

  useEffect(() => {
    return mergeRegister(
      editor.registerUpdateListener(({editorState}) => {
        editorState.read(
          () => {
            $updateToolbar();
          },
          {editor},
        );
      }),
      editor.registerCommand(
        CAN_UNDO_COMMAND,
        payload => {
          setCanUndo(payload);
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
      editor.registerCommand(
        CAN_REDO_COMMAND,
        payload => {
          setCanRedo(payload);
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
    );
  }, [editor, $updateToolbar]);

  return (
    <ButtonToolbar
      aria-label="Editor toolbar"
      className="sticky-top align-items-center flex-wrap bg-light-200 border-bottom p-2">
      <ButtonGroup size="sm" className="mr-2" aria-label="History">
        <Button
          variant="tertiary"
          disabled={!canUndo}
          onClick={() => {
            editor.dispatchCommand(UNDO_COMMAND, undefined);
          }}
          aria-label="Undo">
          <Icon src={Undo} size="sm" />
        </Button>
        <Button
          variant="tertiary"
          disabled={!canRedo}
          onClick={() => {
            editor.dispatchCommand(REDO_COMMAND, undefined);
          }}
          aria-label="Redo">
          <Icon src={Redo} size="sm" />
        </Button>
      </ButtonGroup>
      <Form.Control
        as="select"
        size="sm"
        className="w-auto mr-2 flex-grow-0"
        value={blockType}
        onChange={e => applyBlockType(editor, e.target.value)}
        aria-label="Block type">
        {BLOCK_TYPES.map(({label, value}) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Form.Control>
      <ButtonGroup size="sm" className="mr-2" aria-label="Text formatting">
        <Button
          variant="outline-secondary"
          active={isBold}
          onClick={() => {
            editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold');
          }}
          aria-label="Format Bold"
          aria-pressed={isBold}>
          <Icon src={FormatBold} size="sm" />
        </Button>
        <Button
          variant="outline-secondary"
          active={isItalic}
          onClick={() => {
            editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic');
          }}
          aria-label="Format Italics"
          aria-pressed={isItalic}>
          <Icon src={FormatItalic} size="sm" />
        </Button>
        <Button
          variant="outline-secondary"
          active={isUnderline}
          onClick={() => {
            editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline');
          }}
          aria-label="Format Underline"
          aria-pressed={isUnderline}>
          <Icon src={FormatUnderlined} size="sm" />
        </Button>
      </ButtonGroup>
      <ButtonGroup size="sm" aria-label="Text alignment">
        <Button
          variant="outline-secondary"
          onClick={() => {
            editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'left');
          }}
          aria-label="Left Align">
          <Icon src={FormatAlignLeft} size="sm" />
        </Button>
        <Button
          variant="outline-secondary"
          onClick={() => {
            editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'center');
          }}
          aria-label="Center Align">
          <Icon src={FormatAlignCenter} size="sm" />
        </Button>
        <Button
          variant="outline-secondary"
          onClick={() => {
            editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'right');
          }}
          aria-label="Right Align">
          <Icon src={FormatAlignRight} size="sm" />
        </Button>
        <Button
          variant="outline-secondary"
          onClick={() => {
            editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'justify');
          }}
          aria-label="Justify Align">
          <Icon src={FormatAlignJustify} size="sm" />
        </Button>
      </ButtonGroup>
      <div className="position-relative">
        <Form.Control
          type="color"
          variant="outline-secondary"
          value={fontColor}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setFontColor(e.target.value);
            setTextColor(editor, e.target.value);
          }}
          style={{opacity: 0}}
          aria-label="Text Color"
        >
        </Form.Control>
        <div
          aria-hidden
          className="btn btn-outline-secondary btn-sm position-absolute"
          style={{ top: 4, left: 4, zIndex: -1 }}
        >
          <Icon src={FormatColorText} size="sm" style={{ color: fontColor }} />
        </div>
      </div>
    </ButtonToolbar>
  );
}

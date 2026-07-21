import {TabIndentationExtension} from '@lexical/extension';
import {HistoryExtension} from '@lexical/history';
import {ContentEditable} from '@lexical/react/LexicalContentEditable';
import {LexicalExtensionComposer} from '@lexical/react/LexicalExtensionComposer';
import {RichTextExtension} from '@lexical/rich-text';
import {defineExtension} from 'lexical';

import {ToolbarPlugin} from './plugins/ToolbarPlugin';
import './Editor.css';

const theme = {
  heading: {
    h1: 'mb-2',
    h2: 'mb-2',
    h3: 'mb-1',
  },
  paragraph: 'my-0',
  quote: 'editor-quote my-2 pl-3 font-italic text-muted',
  text: {
    bold: 'font-weight-bold',
    italic: 'font-italic',
    underline: 'editor-text-underline',
  },
};

const extensionSet = defineExtension({
  dependencies: [RichTextExtension, HistoryExtension, TabIndentationExtension],
  name: 'paragon-rich-text-editor',
  namespace: 'paragon-rich-text-editor',
  theme,
});

export default function Editor() {
  return (
    <LexicalExtensionComposer extension={extensionSet} contentEditable={null}>
      <div className="d-flex flex-column w-100 overflow-hidden rounded border bg-white">
        <ToolbarPlugin />
        <div className="position-relative">
          <ContentEditable
            className="editor-input p-3 overflow-auto"
            aria-label="Rich text editor"
            aria-placeholder="Enter some text..."
            placeholder={
              <div className="editor-placeholder position-absolute text-muted user-select-none">
                Enter some text...
              </div>
            }
          />
        </div>
      </div>
    </LexicalExtensionComposer>
  );
}

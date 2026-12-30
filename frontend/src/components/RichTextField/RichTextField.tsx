import type { Editor } from '@tiptap/react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useField } from 'formik';
import { useId } from 'react';
import { FieldError } from '../Field/Field';
import fieldCss from '../Field/Field.module.css';
import richText from '../RichText/RichText.module.css';
import css from './RichTextField.module.css';

// лише те, що пропускає сервер
const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    link: { openOnClick: false, defaultProtocol: 'https' },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    underline: false,
    trailingNode: false,
  }),
];

function setLink(editor: Editor) {
  if (editor.isActive('link')) {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    return;
  }
  const address = window.prompt('Link address')?.trim();
  if (!address) return;
  const href = /^(https?:\/\/|mailto:)/i.test(address)
    ? address
    : `https://${address}`;

  if (editor.state.selection.empty) {
    // нічого не виділено: текстом посилання буде сама адреса
    const marks = [{ type: 'link', attrs: { href } }];
    editor
      .chain()
      .focus()
      .insertContent({ type: 'text', text: address, marks })
      .run();
  } else {
    editor.chain().focus().setLink({ href }).run();
  }
}

const tools: {
  label: string;
  text: string;
  isActive: (editor: Editor) => boolean;
  run: (editor: Editor) => void;
}[] = [
  {
    label: 'Bold',
    text: 'B',
    isActive: (editor) => editor.isActive('bold'),
    run: (editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    label: 'Italic',
    text: 'I',
    isActive: (editor) => editor.isActive('italic'),
    run: (editor) => editor.chain().focus().toggleItalic().run(),
  },
  {
    label: 'Heading',
    text: 'H1',
    isActive: (editor) => editor.isActive('heading', { level: 2 }),
    run: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    label: 'Subheading',
    text: 'H2',
    isActive: (editor) => editor.isActive('heading', { level: 3 }),
    run: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    label: 'Bulleted list',
    text: 'List',
    isActive: (editor) => editor.isActive('bulletList'),
    run: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    label: 'Numbered list',
    text: '1. 2.',
    isActive: (editor) => editor.isActive('orderedList'),
    run: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    label: 'Link',
    text: 'Link',
    isActive: (editor) => editor.isActive('link'),
    run: setLink,
  },
];

function Toolbar({ editor, label }: { editor: Editor; label: string }) {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      tools.map(({ isActive }) => isActive(current)),
  });

  return (
    <div role="toolbar" aria-label={label} className={css.toolbar}>
      {tools.map((tool, index) => (
        <button
          key={tool.label}
          type="button"
          className={css.tool}
          aria-label={tool.label}
          aria-pressed={active[index]}
          title={tool.label}
          // щоб виділений текст не втрачав фокус
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => tool.run(editor)}
        >
          {tool.text}
        </button>
      ))}
    </div>
  );
}

interface RichTextFieldProps {
  name: string;
  label: string;
  onEdit?: () => void;
}

/** Поле з форматуванням, у Formik лежить HTML. */
export default function RichTextField({
  name,
  label,
  onEdit,
}: RichTextFieldProps) {
  const id = useId();
  const [{ value }, { touched, error }, helpers] = useField<string>(name);
  const message = touched ? error : undefined;

  const editor = useEditor({
    extensions,
    content: value,
    onUpdate: ({ editor: current }) => {
      void helpers.setValue(current.isEmpty ? '' : current.getHTML());
      onEdit?.();
    },
    onBlur: () => void helpers.setTouched(true),
    editorProps: {
      attributes: {
        class: `${richText.text} ${css.content}`,
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': `${id}-label`,
        'aria-invalid': String(Boolean(message)),
        'aria-describedby': `${id}-error`,
      },
    },
  });

  return (
    <div className={fieldCss.field}>
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <span
        id={`${id}-label`}
        className={fieldCss.label}
        onClick={() => editor.commands.focus()}
      >
        {label}
      </span>
      <div className={`${css.box} ${message ? css.invalid : ''}`}>
        <Toolbar editor={editor} label={`${label} formatting`} />
        <EditorContent editor={editor} />
      </div>
      <FieldError id={`${id}-error`} text={message} />
    </div>
  );
}

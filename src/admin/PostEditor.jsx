import { useEffect, useState, useRef } from 'react';
import {
  useEditor,
  EditorContent,
  useEditorState,
} from '@tiptap/react';

import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyleKit } from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import { TableKit } from '@tiptap/extension-table';
import CharacterCount from '@tiptap/extension-character-count';

import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Undo2,
  Redo2,
  Link2,
  Unlink,
  Image as ImageIcon,
  Upload,
  Table,
  Subscript as SubscriptIcon,
  Superscript as SuperscriptIcon,
  Eraser,
  Quote,
  Minus,
} from 'lucide-react';

import DOMPurify from 'dompurify';
import { supabase } from '../lib/supabase';
import './posts.css';

const FONT_FAMILIES = [
  'Arial',
  'Times New Roman',
  'Calibri',
  'Georgia',
  'Verdana',
  'Tahoma',
  'Courier New',
];

const FONT_SIZES = [
  12, 13, 14, 15, 16, 18, 20,
  22, 24, 28, 32, 36, 48,
];

function ToolButton({
  icon: Icon,
  label,
  action,
  active = false,
  disabled = false,
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      className={`cp-word-tool ${active ? 'active' : ''}`}
      onMouseDown={event => event.preventDefault()}
      onClick={action}
    >
      {Icon ? <Icon size={17} /> : label}
    </button>
  );
}

function RibbonGroup({ label, children }) {
  return (
    <div className="cp-word-group">
      <div className="cp-word-group-content">
        {children}
      </div>

      <span className="cp-word-group-label">
        {label}
      </span>
    </div>
  );
}

export default function PostEditor({
  value = '',
  onChange,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('home');

  const fileInputRef = useRef(null);
  const lastEmittedValue = useRef(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3, 4],
        },
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: 'https',
          HTMLAttributes: {
            target: '_blank',
            rel: 'noopener noreferrer',
          },
        },
      }),

      TextStyleKit,

      Highlight.configure({
        multicolor: true,
      }),

      Subscript,
      Superscript,

      Image.configure({
        allowBase64: false,
      }),

      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: [
          'left',
          'center',
          'right',
          'justify',
        ],
      }),

      TableKit.configure({
        table: {
          resizable: true,
        },
      }),

      CharacterCount,
    ],

    content: DOMPurify.sanitize(value || ''),

    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      lastEmittedValue.current = html;
      onChange?.(html);
    },
  });

  const editorState = useEditorState({
    editor,

    selector: ({ editor }) => {
      if (!editor) return null;

      return {
        bold: editor.isActive('bold'),
        italic: editor.isActive('italic'),
        underline: editor.isActive('underline'),
        strike: editor.isActive('strike'),

        subscript: editor.isActive('subscript'),
        superscript: editor.isActive('superscript'),

        bulletList: editor.isActive('bulletList'),
        orderedList: editor.isActive('orderedList'),

        left: editor.isActive({ textAlign: 'left' }),
        center: editor.isActive({ textAlign: 'center' }),
        right: editor.isActive({ textAlign: 'right' }),
        justify: editor.isActive({ textAlign: 'justify' }),

        heading2: editor.isActive('heading', { level: 2 }),
        heading3: editor.isActive('heading', { level: 3 }),
        heading4: editor.isActive('heading', { level: 4 }),

        paragraph: editor.isActive('paragraph'),
        link: editor.isActive('link'),
        table: editor.isActive('table'),

        fontFamily:
          editor.getAttributes('textStyle').fontFamily || 'Arial',

        fontSize:
          editor.getAttributes('textStyle').fontSize || '16px',

        color:
          editor.getAttributes('textStyle').color || '#18372a',

        highlight:
          editor.getAttributes('highlight').color || '#ffff00',

        words: editor.storage.characterCount.words(),

        characters:
          editor.storage.characterCount.characters(),

        canUndo: editor.can().undo(),
        canRedo: editor.can().redo(),
      };
    },
  });

  useEffect(() => {
    if (!editor) return;

    if (value === lastEmittedValue.current) return;

    const sanitized = DOMPurify.sanitize(value || '');

    if (
      editor.getHTML() !== sanitized &&
      !(editor.isEmpty && !sanitized)
    ) {
      editor.commands.setContent(sanitized, {
        emitUpdate: false,
      });
    }
  }, [value, editor]);

  async function uploadImage(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file || !editor) return;

    input.value = '';
    setError('');

    const extensions = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };

    if (!extensions[file.type]) {
      setError('Chỉ hỗ trợ JPG, PNG và WebP.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Hình ảnh không được vượt quá 5MB.');
      return;
    }

    try {
      setUploading(true);

      const fileName =
        `posts/${crypto.randomUUID()}.${extensions[file.type]}`;

      const { error: uploadError } =
        await supabase.storage
          .from('website-media')
          .upload(fileName, file, {
            contentType: file.type,
            upsert: false,
          });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('website-media')
        .getPublicUrl(fileName);

      const alt =
        window.prompt('Nhập mô tả hình ảnh:', '') || '';

      if (!editor.isDestroyed) {
        editor
          .chain()
          .focus()
          .setImage({
            src: data.publicUrl,
            alt,
          })
          .run();
      }

    } catch (err) {
      setError(err.message || 'Không thể tải ảnh.');
    } finally {
      setUploading(false);
    }
  }

  function insertImageUrl() {
    setError('');

    const url = window.prompt('Nhập URL hình ảnh HTTPS:');

    if (!url) return;

    try {
      const parsed = new URL(url);

      if (parsed.protocol !== 'https:') {
        throw new Error('Hình ảnh phải sử dụng HTTPS.');
      }

      const alt =
        window.prompt('Nhập mô tả hình ảnh:', '') || '';

      editor
        .chain()
        .focus()
        .setImage({
          src: parsed.href,
          alt,
        })
        .run();

    } catch (err) {
      setError(err.message);
    }
  }

  function insertLink() {
    setError('');

    const previousUrl =
      editor.getAttributes('link').href || '';

    const url = window.prompt(
      'Nhập đường dẫn HTTPS:',
      previousUrl
    );

    if (url === null) return;

    if (!url.trim()) {
      editor.chain().focus().unsetLink().run();
      return;
    }

    try {
      const parsed = new URL(url);

      if (parsed.protocol !== 'https:') {
        throw new Error('Đường dẫn phải sử dụng HTTPS.');
      }

      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({
          href: parsed.href,
        })
        .run();

    } catch (err) {
      setError(err.message);
    }
  }

  if (!editor || !editorState) {
    return <p>Đang tải trình soạn thảo...</p>;
  }

  const state = editorState;

  function run(command) {
    command(editor.chain().focus()).run();
  }

  return (
    <div className="cp-editor cp-word-editor">

      <div className="cp-word-titlebar">

        <span>
          CƯỜNG PHÁT - Soạn thảo bài viết
        </span>

        <div className="cp-word-quick-actions">

          <ToolButton
            icon={Undo2}
            label="Hoàn tác"
            disabled={!state.canUndo}
            action={() => run(c => c.undo())}
          />

          <ToolButton
            icon={Redo2}
            label="Làm lại"
            disabled={!state.canRedo}
            action={() => run(c => c.redo())}
          />

        </div>

      </div>

      <div className="cp-word-tabs">

        {[
          ['home', 'Trang đầu'],
          ['insert', 'Chèn'],
          ['format', 'Định dạng'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={activeTab === id ? 'active' : ''}
            onClick={() => setActiveTab(id)}
          >
            {label}
          </button>
        ))}

      </div>

      <div className="cp-word-ribbon">

        {activeTab === 'home' && (
          <>

            <RibbonGroup label="Font chữ">

              <div className="cp-word-row">

                <select
                  aria-label="Font chữ"
                  className="cp-word-font"
                  value={state.fontFamily}
                  onChange={event =>
                    run(c =>
                      c.setFontFamily(event.target.value)
                    )
                  }
                >
                  {FONT_FAMILIES.map(font => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Cỡ chữ"
                  className="cp-word-size"
                  value={state.fontSize}
                  onChange={event =>
                    run(c =>
                      c.setFontSize(event.target.value)
                    )
                  }
                >
                  {FONT_SIZES.map(size => (
                    <option
                      key={size}
                      value={`${size}px`}
                    >
                      {size}
                    </option>
                  ))}
                </select>

              </div>

              <div className="cp-word-row">

                <ToolButton
                  icon={Bold}
                  label="In đậm"
                  active={state.bold}
                  action={() => run(c => c.toggleBold())}
                />

                <ToolButton
                  icon={Italic}
                  label="In nghiêng"
                  active={state.italic}
                  action={() => run(c => c.toggleItalic())}
                />

                <ToolButton
                  icon={Underline}
                  label="Gạch chân"
                  active={state.underline}
                  action={() => run(c => c.toggleUnderline())}
                />

                <ToolButton
                  icon={Strikethrough}
                  label="Gạch ngang"
                  active={state.strike}
                  action={() => run(c => c.toggleStrike())}
                />

                <label
                  className="cp-word-color"
                  title="Màu chữ"
                >
                  <strong>A</strong>

                  <input
                    type="color"
                    aria-label="Màu chữ"
                    value={
                      /^#[0-9a-f]{6}$/i.test(state.color)
                        ? state.color
                        : '#18372a'
                    }
                    onChange={event =>
                      run(c =>
                        c.setColor(event.target.value)
                      )
                    }
                  />

                </label>

                <label
                  className="cp-word-color"
                  title="Màu đánh dấu"
                >
                  <strong>ab</strong>

                  <input
                    type="color"
                    aria-label="Màu đánh dấu"
                    value={
                      /^#[0-9a-f]{6}$/i.test(state.highlight)
                        ? state.highlight
                        : '#ffff00'
                    }
                    onChange={event =>
                      run(c =>
                        c.setHighlight({
                          color: event.target.value,
                        })
                      )
                    }
                  />

                </label>

              </div>

            </RibbonGroup>

            <RibbonGroup label="Đoạn văn">

              <div className="cp-word-row">

                <ToolButton
                  icon={List}
                  label="Danh sách"
                  active={state.bulletList}
                  action={() => run(c => c.toggleBulletList())}
                />

                <ToolButton
                  icon={ListOrdered}
                  label="Đánh số"
                  active={state.orderedList}
                  action={() => run(c => c.toggleOrderedList())}
                />

                <ToolButton
                  icon={Quote}
                  label="Trích dẫn"
                  action={() => run(c => c.toggleBlockquote())}
                />

                <ToolButton
                  icon={Minus}
                  label="Đường phân cách"
                  action={() => run(c => c.setHorizontalRule())}
                />

              </div>

              <div className="cp-word-row">

                <ToolButton
                  icon={AlignLeft}
                  label="Căn trái"
                  active={state.left}
                  action={() => run(c => c.setTextAlign('left'))}
                />

                <ToolButton
                  icon={AlignCenter}
                  label="Căn giữa"
                  active={state.center}
                  action={() => run(c => c.setTextAlign('center'))}
                />

                <ToolButton
                  icon={AlignRight}
                  label="Căn phải"
                  active={state.right}
                  action={() => run(c => c.setTextAlign('right'))}
                />

                <ToolButton
                  icon={AlignJustify}
                  label="Căn đều"
                  active={state.justify}
                  action={() => run(c => c.setTextAlign('justify'))}
                />

              </div>

            </RibbonGroup>

            <RibbonGroup label="Kiểu định dạng">

              <div className="cp-word-styles">

                <button
                  type="button"
                  className={state.paragraph ? 'active' : ''}
                  onMouseDown={e => e.preventDefault()}
                  onClick={() => run(c => c.setParagraph())}
                >
                  Normal
                </button>

                {[2, 3, 4].map(level => (
                  <button
                    key={level}
                    type="button"
                    className={
                      state[`heading${level}`]
                        ? 'active'
                        : ''
                    }
                    onMouseDown={e => e.preventDefault()}
                    onClick={() =>
                      run(c => c.setHeading({ level }))
                    }
                  >
                    Heading {level}
                  </button>
                ))}

              </div>

            </RibbonGroup>

          </>
        )}

        {activeTab === 'insert' && (
          <>

            <RibbonGroup label="Hình ảnh">

              <div className="cp-word-row">

                <ToolButton
                  icon={Upload}
                  label="Tải ảnh lên"
                  disabled={uploading}
                  action={() => fileInputRef.current?.click()}
                />

                <ToolButton
                  icon={ImageIcon}
                  label="Chèn URL ảnh"
                  action={insertImageUrl}
                />

                <span>
                  {uploading ? 'Đang tải ảnh...' : 'Chèn ảnh'}
                </span>

              </div>

            </RibbonGroup>

            <RibbonGroup label="Liên kết">

              <div className="cp-word-row">

                <ToolButton
                  icon={Link2}
                  label="Chèn liên kết"
                  active={state.link}
                  action={insertLink}
                />

                <ToolButton
                  icon={Unlink}
                  label="Bỏ liên kết"
                  action={() => run(c => c.unsetLink())}
                />

              </div>

            </RibbonGroup>

            <RibbonGroup label="Bảng biểu">

              <div className="cp-word-row">

                <ToolButton
                  icon={Table}
                  label="Chèn bảng 3 x 3"
                  action={() =>
                    run(c =>
                      c.insertTable({
                        rows: 3,
                        cols: 3,
                        withHeaderRow: true,
                      })
                    )
                  }
                />

                <ToolButton
                  label="+ Hàng"
                  disabled={!state.table}
                  action={() => run(c => c.addRowAfter())}
                />

                <ToolButton
                  label="+ Cột"
                  disabled={!state.table}
                  action={() => run(c => c.addColumnAfter())}
                />

                <ToolButton
                  label="- Hàng"
                  disabled={!state.table}
                  action={() => run(c => c.deleteRow())}
                />

                <ToolButton
                  label="- Cột"
                  disabled={!state.table}
                  action={() => run(c => c.deleteColumn())}
                />

                <ToolButton
                  label="Xóa bảng"
                  disabled={!state.table}
                  action={() => run(c => c.deleteTable())}
                />

              </div>

            </RibbonGroup>

          </>
        )}

        {activeTab === 'format' && (
          <>

            <RibbonGroup label="Ký tự">

              <div className="cp-word-row">

                <ToolButton
                  icon={SubscriptIcon}
                  label="Chỉ số dưới"
                  active={state.subscript}
                  action={() => run(c => c.toggleSubscript())}
                />

                <ToolButton
                  icon={SuperscriptIcon}
                  label="Chỉ số trên"
                  active={state.superscript}
                  action={() => run(c => c.toggleSuperscript())}
                />

                <ToolButton
                  icon={Eraser}
                  label="Xóa định dạng chữ"
                  action={() => run(c => c.unsetAllMarks())}
                />

                <ToolButton
                  label="Bỏ highlight"
                  action={() => run(c => c.unsetHighlight())}
                />

              </div>

            </RibbonGroup>

            <RibbonGroup label="Định dạng đoạn">

              <div className="cp-word-row">

                <ToolButton
                  label="Đoạn văn thường"
                  action={() => run(c => c.clearNodes())}
                />

                <ToolButton
                  label="Bỏ căn lề"
                  action={() => run(c => c.unsetTextAlign())}
                />

              </div>

            </RibbonGroup>

          </>
        )}

      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={uploadImage}
        disabled={uploading}
        hidden
      />

      {error && (
        <div className="cp-post-error" role="alert">
          {error}
        </div>
      )}

      <div className="cp-word-workspace">

        <EditorContent
          editor={editor}
          className="cp-editor-content cp-word-paper"
        />

      </div>

      <div className="cp-word-statusbar">

        <span>{state.words} từ</span>

        <span>{state.characters} ký tự</span>

        <span className="cp-word-language">
          Tiếng Việt
        </span>

      </div>

    </div>
  );
}

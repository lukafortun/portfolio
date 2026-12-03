import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cx } from '../../lib/cx'
import { padIndex } from '../../lib/format'
import { Button } from '../ui/Button'
import styles from './AdminItemList.module.css'

export type Badge = { label: string; on: boolean }

type Props<T extends { id: number }> = {
  items: T[]
  selectedId: number | undefined
  /** Column headers */
  columns: { title: string; meta: string }
  title: (item: T) => string
  meta?: (item: T) => ReactNode
  badges?: (item: T) => Badge[]
  onEdit: (item: T) => void
  onDelete: (item: T) => void
  /** Makes the list sortable: drag the ⠿ handle, or focus it and use the up/down arrows. */
  onMove?: (from: number, to: number) => void
}

/** Admin table, styled like `ls -l` output: (⠿ handle), #, title (+ badges), meta, edit/rm buttons. */
export function AdminItemList<T extends { id: number }>({
  items,
  selectedId,
  columns,
  title,
  meta,
  badges,
  onEdit,
  onDelete,
  onMove,
}: Props<T>) {
  const { t } = useTranslation()

  // Drag and drop (native HTML5): a row is draggable only while its handle is held,
  // so text in the other cells stays selectable.
  const [armedId, setArmedId] = useState<number | null>(null)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)
  const endDrag = () => {
    setArmedId(null)
    setDragIndex(null)
    setOverIndex(null)
  }

  // Keyboard moves: the moved row is re-inserted in the DOM, which can drop the focus. Give it back.
  const handles = useRef(new Map<number, HTMLButtonElement>())
  const [focusId, setFocusId] = useState<number | null>(null)
  useEffect(() => {
    if (focusId !== null && (document.activeElement === document.body || !document.activeElement)) {
      handles.current.get(focusId)?.focus()
    }
  }, [items, focusId])

  const onHandleKey = (e: KeyboardEvent, item: T, index: number) => {
    const to = e.key === 'ArrowUp' ? index - 1 : e.key === 'ArrowDown' ? index + 1 : null
    if (to === null || !onMove) return
    e.preventDefault()
    setFocusId(item.id)
    onMove(index, to)
  }

  // Where the dragged row would land: a line above or below the hovered row.
  const dropClass = (index: number) =>
    dragIndex === null || overIndex !== index || index === dragIndex
      ? undefined
      : index < dragIndex
        ? styles.dropBefore
        : styles.dropAfter

  return (
    <div className={cx(styles.table, onMove && styles.sortable)}>
      <div className={cx(styles.row, styles.head)} aria-hidden>
        {onMove && <span />}
        <span>#</span>
        <span>{columns.title}</span>
        <span className={styles.meta}>{columns.meta}</span>
        <span />
      </div>

      <ul className={styles.list}>
        {items.map((item, i) => (
          <li
            key={item.id}
            className={cx(
              styles.row,
              item.id === selectedId && styles.selected,
              dragIndex === i && styles.dragging,
              dropClass(i),
            )}
            draggable={onMove && armedId === item.id}
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = 'move'
              e.dataTransfer.setData('text/plain', String(item.id)) // required by Firefox
              setDragIndex(i)
            }}
            onDragOver={(e) => {
              if (dragIndex === null) return
              e.preventDefault()
              setOverIndex(i)
            }}
            onDrop={(e) => {
              e.preventDefault()
              if (dragIndex !== null) onMove?.(dragIndex, i)
              endDrag()
            }}
            onDragEnd={endDrag}
          >
            {onMove && (
              <button
                type="button"
                ref={(el) => {
                  if (el) handles.current.set(item.id, el)
                  else handles.current.delete(item.id)
                }}
                className={styles.handle}
                aria-label={t('admin.move', { title: title(item) })}
                title={t('admin.move', { title: title(item) })}
                onPointerDown={() => setArmedId(item.id)}
                onPointerUp={() => setArmedId(null)}
                onKeyDown={(e) => onHandleKey(e, item, i)}
                onBlur={(e) => e.relatedTarget && setFocusId(null)}
              >
                ⠿
              </button>
            )}
            <span className={styles.index}>{padIndex(i + 1)}</span>
            <span className={styles.titleCell}>
              <span className={styles.title}>{title(item)}</span>
              {badges && (
                <span className={styles.badges}>
                  {badges(item).map((badge) => (
                    <span key={badge.label} className={cx(styles.badge, badge.on && styles.badgeOn)}>
                      {badge.label}
                    </span>
                  ))}
                </span>
              )}
            </span>
            <span className={styles.meta}>{meta?.(item)}</span>
            <span className={styles.actions}>
              <Button variant="ghost" size="sm" onClick={() => onEdit(item)}>{t('admin.edit')}</Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => onDelete(item)}
                aria-label={t('admin.removeLabel', { title: title(item) })}
              >
                {t('admin.remove')}
              </Button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

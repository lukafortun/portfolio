import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { Alert } from '../ui/Alert'
import { Card } from '../ui/Card'
import { CommandTitle } from '../ui/CommandTitle'
import { EmptyState } from '../ui/EmptyState'
import { Loader } from '../ui/Loader'
import { SplitPane } from '../ui/SplitPane'
import styles from './AdminCrud.module.css'

type FormProps<TFull> = {
  /** The item being edited, or null to create a new one */
  editing: TFull | null
  /** Call after a successful save: closes the edit, empties the form and reloads the list. */
  onSaved: () => Promise<void>
  onCancel: () => void
}

type ListProps<TItem> = {
  items: TItem[]
  selectedId: number | undefined
  onEdit: (item: TItem) => void
  onDelete: (item: TItem) => void
  /** Only when the list can be reordered: moves the item at index `from` to index `to`. */
  onMove?: (from: number, to: number) => void
}

type Props<TItem extends { id: number }, TFull extends { id: number }> = {
  /** localStorage key for the column width */
  storageKey: string
  items: TItem[] | null
  error: string | null
  reload: () => Promise<unknown>
  /**
   * Loads the complete item before editing it (projects: the list has no Markdown content).
   * Without it, the list item itself is edited.
   */
  load?: (item: TItem) => Promise<TFull>
  remove: (id: number) => Promise<unknown>
  /** Saves a new display order (every id, in order). Without it, the list can't be reordered. */
  reorder?: (ids: number[]) => Promise<unknown>
  /** Name shown in the delete confirmation */
  itemLabel: (item: TItem) => string
  /** Title bar of the form window */
  windowTitle: (editing: TFull | null) => string
  listCommand: string
  empty: string
  renderForm: (props: FormProps<TFull>) => ReactNode
  renderList: (props: ListProps<TItem>) => ReactNode
}

/**
 * Admin page layout shared by projects, skills and experience:
 * a create/edit form on the left, the list on the right, with a resizable split.
 */
export function AdminCrud<TItem extends { id: number }, TFull extends { id: number } = TItem>({
  storageKey,
  items,
  error,
  reload,
  load,
  remove,
  reorder,
  itemLabel,
  windowTitle,
  listCommand,
  empty,
  renderForm,
  renderList,
}: Props<TItem, TFull>) {
  const { t } = useTranslation()
  const [editing, setEditing] = useState<TFull | null>(null)
  // Bumped after each save: a new form key remounts the form, which empties it.
  const [formVersion, setFormVersion] = useState(0)
  const [actionError, setActionError] = useState<string | null>(null)

  const edit = async (item: TItem) => {
    try {
      setActionError(null)
      // Without `load`, TItem and TFull are the same type (the default type argument).
      setEditing(load ? await load(item) : (item as unknown as TFull))
    } catch (e) {
      setActionError((e as Error).message)
    }
  }

  // "?edit=<id>" (e.g. the edit link on a project page) opens that item once the list is loaded.
  const [searchParams, setSearchParams] = useSearchParams()
  const editParam = searchParams.get('edit')
  useEffect(() => {
    if (!editParam || !items) return
    const item = items.find((i) => i.id === Number(editParam))
    setSearchParams(
      (params) => {
        params.delete('edit')
        return params
      },
      { replace: true },
    )
    if (item) void edit(item)
    // Only reacts to a new ?edit= value or the list arriving.
  }, [editParam, items])

  const onSaved = async () => {
    setEditing(null)
    setFormVersion((v) => v + 1)
    await reload()
  }

  // Order shown while a move is being saved, so the list doesn't jump back.
  const [moved, setMoved] = useState<TItem[] | null>(null)
  const shown = moved ?? items

  const onMove = async (from: number, to: number) => {
    if (!reorder || !shown || from === to || to < 0 || to >= shown.length) return
    const next = [...shown]
    next.splice(to, 0, ...next.splice(from, 1))
    setMoved(next)
    try {
      setActionError(null)
      await reorder(next.map((i) => i.id))
      await reload()
    } catch (e) {
      setActionError((e as Error).message)
    } finally {
      setMoved(null)
    }
  }

  const onDelete = async (item: TItem) => {
    if (!confirm(t('admin.confirmDelete', { title: itemLabel(item) }))) return
    try {
      setActionError(null)
      await remove(item.id)
      if (editing?.id === item.id) setEditing(null)
      await reload()
    } catch (e) {
      setActionError((e as Error).message)
    }
  }

  return (
    <SplitPane
      label={t('admin.resize')}
      storageKey={storageKey}
      left={
        <Card title={windowTitle(editing)} className={styles.formCard}>
          <Fragment key={`${editing?.id ?? 'new'}-${formVersion}`}>
            {renderForm({ editing, onSaved, onCancel: () => setEditing(null) })}
          </Fragment>
        </Card>
      }
      right={
        <section className={styles.listSection}>
          <CommandTitle aside={<span className={styles.count}>{items?.length ?? 0}</span>}>{listCommand}</CommandTitle>
          {reorder && shown && shown.length > 1 && <p className={styles.hint}>{t('admin.reorderHint')}</p>}

          {actionError && <Alert>{actionError}</Alert>}

          {error ? (
            <Alert>{error}</Alert>
          ) : !shown ? (
            <Loader />
          ) : shown.length === 0 ? (
            <EmptyState>{empty}</EmptyState>
          ) : (
            renderList({ items: shown, selectedId: editing?.id, onEdit: edit, onDelete, onMove: reorder && onMove })
          )}
        </section>
      }
    />
  )
}

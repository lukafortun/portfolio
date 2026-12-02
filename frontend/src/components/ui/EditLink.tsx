import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useAuth } from '../../auth/useAuth'
import { cx } from '../../lib/cx'
import styles from './EditLink.module.css'

type Props = {
  /** Admin section, e.g. "/admin/skills": the item opens there through "?edit=<id>" (see AdminCrud). */
  section: string
  id: number
  className?: string
}

/** "edit" button, shown only when signed in, that opens the item in the admin. */
export function EditLink({ section, id, className }: Props) {
  const { t } = useTranslation()
  const { email } = useAuth()
  if (!email) return null

  return (
    <Link to={`${section}?edit=${id}`} className={cx(styles.link, className)}>
      {t('common.edit')}
    </Link>
  )
}

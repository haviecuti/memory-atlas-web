import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'

export default function NotFound() {
  const { t } = useLang()
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-5 pt-28 text-center">
      <p className="label text-sky">{t('Folio missing', '找不到页面')}</p>
      <h1 className="display mt-4 text-6xl">{t('This page has left the archive', '这一页不在档案里')}</h1>
      <p className="mt-4 text-muted">{t('The record you asked for is not in the catalogue.', '你要找的记录不在目录中。')}</p>
      <Link to="/" className="btn btn-solid mt-8">
        {t('Return to Atlas', '返回地图')}
      </Link>
    </section>
  )
}

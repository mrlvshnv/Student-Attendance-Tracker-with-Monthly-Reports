import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { describe, readExport } from './results.js'

const [file = 'private/forms.csv', from, to, order = 'DMY'] = process.argv.slice(2)
const input = readExport(readFileSync(file, 'utf8'), false, { from, to, order })
if (input.repeated) {
  console.warn(
    input.repeated +
      ' repeated email entries. Check them privately before publishing. No rows were removed automatically.'
  )
}
const result = describe(input)
const article = readFileSync(new URL('../LinkedIn/article.md', import.meta.url), 'utf8')
const parts = article.split(/## Survey status[\s\S]*?(?=## From a warning)/)
if (parts.length !== 2) throw Error('Survey insertion point missing in article.md')
mkdirSync('private', { recursive: true })
writeFileSync('private/analysis.md', result.article + '\n\n' + result.table + '\n')
writeFileSync('private/article-for-review.md', parts.join(result.article + '\n\n'))
console.log(
  input.rows.length +
    ' valid rows, ' +
    input.excluded +
    ' excluded. Target 200. Check the two private drafts before sharing.'
)

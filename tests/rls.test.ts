import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const sql = readFileSync(
  resolve(process.cwd(), 'supabase/migrations/0001_creator_accounts.sql'),
  'utf8',
)

describe('políticas de seguridad en SQL', () => {
  it('activa RLS y limita SELECT/UPDATE al propio usuario', () => {
    expect(sql).toContain('alter table public.profiles enable row level security')
    expect(sql).toContain('for select to authenticated')
    expect(sql).toContain('using (auth.uid() = id)')
    expect(sql).toContain('for update to authenticated')
    expect(sql).toContain('with check (auth.uid() = id)')
  })

  it('no concede lectura pública ni deletes de perfiles desde el cliente', () => {
    expect(sql).not.toMatch(/for select to anon/)
    expect(sql).not.toMatch(/for select to public/)
    expect(sql).not.toMatch(/on public\.profiles for delete/)
  })

  it('usa auth.uid() también en Storage y en la función privilegiada', () => {
    expect(sql).toContain("(storage.foldername(name))[1] = auth.uid()::text")
    expect(sql).toContain('security definer')
    expect(sql).toContain('where id = v_user')
    expect(sql).toContain('v_user uuid := auth.uid()')
  })

  it('no incluye claves secretas en código ejecutable', () => {
    const code = sql.replace(/--.*$/gm, '').toLowerCase()
    expect(code).not.toContain('service_role')
  })
})

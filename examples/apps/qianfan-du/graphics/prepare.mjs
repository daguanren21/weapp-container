import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'

// npm 尚未发布这两个入口。固定公开源码，不改变仓库的编译器子模块。
const revision = '568964306fd49a2384a80c7f05d47f1eedb50e7f'
const packageSrc = 'packages-runtime/wevu-pixijs/src'

export async function prepareGraphics(cache) {
  const checkout = join(cache, revision)
  const src = join(checkout, packageSrc)
  if (!existsSync(src)) {
    await mkdir(cache, { recursive: true })
    const temp = await mkdtemp(join(cache, 'prepare-'))
    const git = (...args) => execFileSync('git', ['-c', 'core.autocrlf=false', ...args], { cwd: temp, stdio: 'inherit' })
    try {
      git('init', '--quiet')
      git('remote', 'add', 'origin', 'https://github.com/weapp-vite/weapp-vite.git')
      git('fetch', '--no-tags', '--depth=1', '--filter=blob:none', 'origin', revision)
      // checkout 会批量拉取缺少的 blob，逐文件 restore 会为每个源文件请求一次远端。
      git('sparse-checkout', 'set', '--no-cone', `/${packageSrc}/`, '!**/*.test.ts')
      git('checkout', '--quiet', '--detach', revision)
      await rm(join(temp, '.git'), { recursive: true })
      await rename(temp, checkout)
    }
    finally {
      await rm(temp, { force: true, recursive: true })
    }
  }
  return src
}

export function renderNotFound() {
  return `<p class="cmd"><span class="ps1">youjiali@dev</span><span class="sym"> ~ % </span>cat /404</p>
  <section class="not-found">
    <h1>404</h1>
    <p class="lede">这个页面不存在，可能是链接写错了，也可能是我把文件删了。</p>
    <p class="not-found-links"><a href="/">cd ~</a><span class="sep" aria-hidden="true"> · </span><a href="/projects/">ls projects/</a><span class="sep" aria-hidden="true"> · </span><a href="/writing/">ls writing/</a></p>
  </section>`;
}
